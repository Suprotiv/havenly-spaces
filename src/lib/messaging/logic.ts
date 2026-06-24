import type { Message } from "./types";
import { MAX_MESSAGE_LENGTH } from "./types";

export function validateMessageBody(body: string): { ok: true; body: string } | { ok: false; code: string } {
  const trimmed = body.trim();
  if (!trimmed) return { ok: false, code: "EMPTY_MESSAGE" };
  if (trimmed.length > MAX_MESSAGE_LENGTH) return { ok: false, code: "MESSAGE_TOO_LONG" };
  return { ok: true, body: trimmed };
}

export function mergeMessages(current: Message[], additions: Message[]): Message[] {
  const byId = new Map(current.map((message) => [message.id, message]));
  for (const message of additions) byId.set(message.id, message);
  return [...byId.values()].sort(
    (a, b) => Date.parse(a.created_at) - Date.parse(b.created_at) || a.id.localeCompare(b.id),
  );
}

export function shouldIncrementUnread(
  message: Message,
  currentUserId: string,
  activeThreadId: string | null,
  dockOpen: boolean,
  documentVisible: boolean,
): boolean {
  return (
    message.receiver_id === currentUserId &&
    !(dockOpen && documentVisible && activeThreadId === message.thread_id)
  );
}

export function isSeen(message: Message, peerLastRead: string | null | undefined): boolean {
  return Boolean(peerLastRead && Date.parse(peerLastRead) >= Date.parse(message.created_at));
}

export function isTypingEventFromPeer(
  payload: unknown,
  expectedPeerId: string,
): payload is { userId: string; typing: boolean } {
  if (!payload || typeof payload !== "object") return false;
  const value = payload as Record<string, unknown>;
  return value.userId === expectedPeerId && typeof value.typing === "boolean";
}

export function emptyMessagingState() {
  return {
    threadsByPeer: {},
    activePeerId: null,
    activeThreadId: null,
    messagesByThread: {},
    dockOpen: false,
    unreadByPeer: {},
    myLastRead: {},
    peerLastRead: {},
    peerTyping: false,
  };
}
