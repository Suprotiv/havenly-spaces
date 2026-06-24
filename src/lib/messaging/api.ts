import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { MAX_MESSAGE_LENGTH, type Message, type Result, type ThreadSummary } from "./types";
import { validateMessageBody } from "./logic";

function failure(code: string, message: string, cause?: unknown): Result<never> {
  return { ok: false, error: { code, message, cause } };
}

function messageFor(error: unknown, fallback: string): string {
  return error && typeof error === "object" && "message" in error
    ? String((error as { message: unknown }).message)
    : fallback;
}

async function authenticatedUser() {
  const supabase = getSupabaseBrowserClient();
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) return failure("AUTH_REQUIRED", "Please sign in to use messaging.", error);
  return { ok: true as const, data: data.user };
}

export async function getOrCreateThread(peerId: string): Promise<Result<string>> {
  if (!peerId) return failure("INVALID_PEER", "A recipient is required.");
  try {
    const { data, error } = await getSupabaseBrowserClient().rpc(
      "get_or_create_conversation_thread",
      { p_peer: peerId },
    );
    if (error || typeof data !== "string") {
      return failure("THREAD_CREATE_FAILED", messageFor(error, "Could not open conversation."), error);
    }
    return { ok: true, data };
  } catch (error) {
    return failure("THREAD_CREATE_FAILED", messageFor(error, "Could not open conversation."), error);
  }
}

export async function fetchThreadMessages(threadId: string): Promise<Result<Message[]>> {
  try {
    const { data, error } = await getSupabaseBrowserClient()
      .from("messages")
      .select("id,thread_id,listing_id,sender_id,receiver_id,body,created_at")
      .eq("thread_id", threadId)
      .order("created_at", { ascending: true });
    if (error) return failure("MESSAGES_FETCH_FAILED", error.message, error);
    return { ok: true, data: (data ?? []) as Message[] };
  } catch (error) {
    return failure("MESSAGES_FETCH_FAILED", messageFor(error, "Could not load messages."), error);
  }
}

export async function fetchMyThreads(): Promise<Result<ThreadSummary[]>> {
  try {
    const { data, error } = await getSupabaseBrowserClient().rpc("fetch_messaging_thread_summaries");
    if (error) return failure("THREADS_FETCH_FAILED", error.message, error);
    return {
      ok: true,
      data: ((data ?? []) as Array<Omit<ThreadSummary, "unread_count"> & { unread_count: number | string }>).map(
        (thread) => ({ ...thread, unread_count: Number(thread.unread_count) || 0 }),
      ),
    };
  } catch (error) {
    return failure("THREADS_FETCH_FAILED", messageFor(error, "Could not load inbox."), error);
  }
}

async function fetchLastRead(threadId: string, userId: string): Promise<Result<string | null>> {
  try {
    const { data, error } = await getSupabaseBrowserClient()
      .from("thread_reads")
      .select("last_read_at")
      .eq("thread_id", threadId)
      .eq("user_id", userId)
      .maybeSingle();
    if (error) return failure("READ_FETCH_FAILED", error.message, error);
    return { ok: true, data: data?.last_read_at ?? null };
  } catch (error) {
    return failure("READ_FETCH_FAILED", messageFor(error, "Could not load read receipt."), error);
  }
}

export const fetchPeerLastRead = fetchLastRead;
export const fetchMyLastRead = fetchLastRead;

export async function markThreadRead(
  threadId: string,
  userId: string,
  timestamp: string,
): Promise<Result<string>> {
  const auth = await authenticatedUser();
  if ("error" in auth) return { ok: false, error: auth.error };
  if (auth.data.id !== userId) return failure("IDENTITY_MISMATCH", "Read state must belong to you.");
  try {
    const { data, error } = await getSupabaseBrowserClient()
      .from("thread_reads")
      .upsert(
        { thread_id: threadId, user_id: auth.data.id, last_read_at: timestamp },
        { onConflict: "thread_id,user_id" },
      )
      .select("last_read_at")
      .single();
    if (error) return failure("READ_UPDATE_FAILED", error.message, error);
    return { ok: true, data: data.last_read_at as string };
  } catch (error) {
    return failure("READ_UPDATE_FAILED", messageFor(error, "Could not mark messages read."), error);
  }
}

export async function sendMessage(
  threadId: string,
  receiverId: string,
  body: string,
  optionalContextId?: string,
): Promise<Result<Message>> {
  const validation = validateMessageBody(body);
  if ("code" in validation && validation.code === "EMPTY_MESSAGE") return failure("EMPTY_MESSAGE", "Type a message first.");
  if ("code" in validation) {
    return failure("MESSAGE_TOO_LONG", `Messages can be at most ${MAX_MESSAGE_LENGTH} characters.`);
  }
  const auth = await authenticatedUser();
  if ("error" in auth) return { ok: false, error: auth.error };
  try {
    const { data, error } = await getSupabaseBrowserClient()
      .from("messages")
      .insert({
        thread_id: threadId,
        sender_id: auth.data.id,
        receiver_id: receiverId,
        body: validation.body,
        listing_id: optionalContextId || null,
      })
      .select("id,thread_id,listing_id,sender_id,receiver_id,body,created_at")
      .single();
    if (error) return failure("MESSAGE_SEND_FAILED", error.message, error);
    return { ok: true, data: data as Message };
  } catch (error) {
    return failure("MESSAGE_SEND_FAILED", messageFor(error, "Could not send message."), error);
  }
}

export async function fetchPeerDisplayName(peerId: string): Promise<Result<string>> {
  try {
    const { data, error } = await getSupabaseBrowserClient().rpc("get_messaging_display_name", {
      p_user: peerId,
    });
    if (error) return failure("PROFILE_FETCH_FAILED", error.message, error);
    return { ok: true, data: typeof data === "string" && data ? data : "StayNest user" };
  } catch (error) {
    return failure("PROFILE_FETCH_FAILED", messageFor(error, "Could not load user."), error);
  }
}
