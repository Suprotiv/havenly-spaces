"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { useSeekerSession } from "@/components/SeekerAuthProvider";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import {
  fetchMyLastRead,
  fetchMyThreads,
  fetchPeerDisplayName,
  fetchPeerLastRead,
  fetchThreadMessages,
  getOrCreateThread,
  markThreadRead,
  sendMessage as insertMessage,
} from "@/lib/messaging/api";
import {
  emptyMessagingState,
  isTypingEventFromPeer,
  mergeMessages,
  shouldIncrementUnread,
} from "@/lib/messaging/logic";
import type {
  Message,
  MessagingError,
  OpenThreadInput,
  Result,
  ThreadState,
} from "@/lib/messaging/types";

type MessagingContextValue = {
  currentUserId: string | null;
  threadsByPeer: Record<string, ThreadState>;
  activePeerId: string | null;
  activeThreadId: string | null;
  activeThread: ThreadState | null;
  messages: Message[];
  dockOpen: boolean;
  loading: boolean;
  error: MessagingError | null;
  unreadByPeer: Record<string, number>;
  totalUnread: number;
  myLastRead: string | null;
  peerLastRead: string | null;
  peerTyping: boolean;
  openInbox: () => Promise<void>;
  closeDock: () => void;
  backToInbox: () => void;
  openThreadWithUser: (input: OpenThreadInput) => Promise<Result<string>>;
  selectPeer: (peerId: string) => Promise<Result<string>>;
  sendMessage: (body: string) => Promise<Result<Message>>;
  broadcastTyping: () => void;
  clearError: () => void;
};

const MessagingContext = createContext<MessagingContextValue | null>(null);

export function MessagingProvider({ children }: { children: React.ReactNode }) {
  const { session, setSession, signOut } = useSeekerSession();
  const [state, setState] = useState(emptyMessagingState);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<MessagingError | null>(null);
  const [realtimeUserId, setRealtimeUserId] = useState<string | null>(null);
  const stateRef = useRef(state);
  const userId = session?.user.id ?? null;
  const userIdRef = useRef(userId);
  const lastWrittenRead = useRef<Record<string, string>>({});
  const typingChannel = useRef<RealtimeChannel | null>(null);
  const typingThrottleTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const typingStopTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const peerTypingTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastTypingSentAt = useRef(0);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);
  useEffect(() => {
    userIdRef.current = userId;
  }, [userId]);

  const reset = useCallback(() => {
    setState(emptyMessagingState());
    setLoading(false);
    setError(null);
    setRealtimeUserId(null);
    lastWrittenRead.current = {};
  }, []);

  useEffect(() => {
    let active = true;
    let supabase;
    try {
      supabase = getSupabaseBrowserClient();
    } catch (cause) {
      setError({ code: "SUPABASE_CONFIG", message: (cause as Error).message, cause });
      return;
    }

    const sync = async () => {
      if (session?.access_token && session.refresh_token) {
        const { data: authData, error: authError } = await supabase.auth.setSession({
          access_token: session.access_token,
          refresh_token: session.refresh_token,
        });
        if (active && authError) {
          setError({ code: "SESSION_RESTORE_FAILED", message: authError.message, cause: authError });
          setRealtimeUserId(null);
        } else if (active) {
          await supabase.realtime.setAuth(authData.session?.access_token ?? session.access_token);
          if (active) setRealtimeUserId(session.user.id);
        }
      } else if (active) {
        setRealtimeUserId(null);
      }
    };
    void sync();

    const { data: listener } = supabase.auth.onAuthStateChange((event, next) => {
      if (!active) return;
      if (event === "SIGNED_OUT") {
        setRealtimeUserId(null);
        reset();
        if (session) signOut();
      } else if (next) {
        void supabase.realtime.setAuth(next.access_token).then(() => {
          if (active) setRealtimeUserId(next.user.id);
        });
        if (next.access_token !== session?.access_token) {
          setSession({
            access_token: next.access_token,
            refresh_token: next.refresh_token,
            expires_at: next.expires_at,
            expires_in: next.expires_in,
            user: { id: next.user.id, email: next.user.email },
          });
        }
      }
    });
    return () => {
      active = false;
      listener.subscription.unsubscribe();
    };
  }, [reset, session, setSession, signOut]);

  const refreshInbox = useCallback(async () => {
    if (!userIdRef.current) return;
    const result = await fetchMyThreads();
    if ("error" in result) {
      setError(result.error);
      return;
    }
    setState((current) => {
      const threadsByPeer = { ...current.threadsByPeer };
      const unreadByPeer = { ...current.unreadByPeer };
      for (const thread of result.data) {
        threadsByPeer[thread.peer_id] = {
          ...threadsByPeer[thread.peer_id],
          ...thread,
          unread_count: thread.unread_count,
        };
        unreadByPeer[thread.peer_id] = thread.unread_count;
      }
      return { ...current, threadsByPeer, unreadByPeer };
    });
  }, []);

  useEffect(() => {
    if (!userId) {
      reset();
      return;
    }
    if (realtimeUserId !== userId) return;
    const supabase = getSupabaseBrowserClient();
    let active = true;
    void refreshInbox();
    const channel = supabase
      .channel(`messaging:${userId}`)
      .on(
        "postgres_changes",
        { event: "INSERT", schema: "public", table: "messages" },
        async (payload) => {
          const message = payload.new as Partial<Message>;
          if (
            !active ||
            typeof message.id !== "string" ||
            typeof message.thread_id !== "string" ||
            typeof message.sender_id !== "string" ||
            typeof message.receiver_id !== "string" ||
            typeof message.body !== "string" ||
            typeof message.created_at !== "string" ||
            ![message.sender_id, message.receiver_id].includes(userId)
          ) return;

          const valid = message as Message;
          const peerId = valid.sender_id === userId ? valid.receiver_id : valid.sender_id;
          let peerName = stateRef.current.threadsByPeer[peerId]?.peer_name;
          if (!peerName) {
            const profile = await fetchPeerDisplayName(peerId);
            peerName = profile.ok ? profile.data : "StayNest user";
          }
          setState((current) => {
            const existing = current.messagesByThread[valid.thread_id] ?? [];
            const alreadyPresent = existing.some((item) => item.id === valid.id);
            const increment = !alreadyPresent && shouldIncrementUnread(
              valid,
              userId,
              current.activeThreadId,
              current.dockOpen,
              typeof document !== "undefined" && document.visibilityState === "visible",
            );
            const priorThread = current.threadsByPeer[peerId];
            return {
              ...current,
              threadsByPeer: {
                ...current.threadsByPeer,
                [peerId]: {
                  thread_id: valid.thread_id,
                  peer_id: peerId,
                  peer_name: peerName!,
                  created_at: priorThread?.created_at ?? valid.created_at,
                  latest_message_id: valid.id,
                  latest_body: valid.body,
                  latest_created_at: valid.created_at,
                  latest_sender_id: valid.sender_id,
                  unread_count: (current.unreadByPeer[peerId] ?? 0) + (increment ? 1 : 0),
                  contextId: priorThread?.contextId,
                  contextTitle: priorThread?.contextTitle,
                },
              },
              messagesByThread: {
                ...current.messagesByThread,
                [valid.thread_id]: mergeMessages(existing, [valid]),
              },
              unreadByPeer: {
                ...current.unreadByPeer,
                [peerId]: (current.unreadByPeer[peerId] ?? 0) + (increment ? 1 : 0),
              },
            };
          });
        },
      )
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "conversation_threads" },
        () => void refreshInbox(),
      )
      .subscribe();
    return () => {
      active = false;
      void supabase.removeChannel(channel);
    };
  }, [realtimeUserId, refreshInbox, reset, userId]);

  const loadThread = useCallback(async (peerId: string, threadId: string): Promise<Result<string>> => {
    const me = userIdRef.current;
    if (!me) return { ok: false, error: { code: "AUTH_REQUIRED", message: "Please sign in first." } };
    setLoading(true);
    const [messages, mine, theirs] = await Promise.all([
      fetchThreadMessages(threadId),
      fetchMyLastRead(threadId, me),
      fetchPeerLastRead(threadId, peerId),
    ]);
    setLoading(false);
    if ("error" in messages) { setError(messages.error); return { ok: false, error: messages.error }; }
    if ("error" in mine) { setError(mine.error); return { ok: false, error: mine.error }; }
    if ("error" in theirs) { setError(theirs.error); return { ok: false, error: theirs.error }; }
    setState((current) => ({
      ...current,
      messagesByThread: { ...current.messagesByThread, [threadId]: messages.data },
      myLastRead: { ...current.myLastRead, [threadId]: mine.data },
      peerLastRead: { ...current.peerLastRead, [threadId]: theirs.data },
    }));
    return { ok: true, data: threadId };
  }, []);

  const openThreadWithUser = useCallback(async (input: OpenThreadInput): Promise<Result<string>> => {
    const me = userIdRef.current;
    if (!me) return { ok: false, error: { code: "AUTH_REQUIRED", message: "Please sign in to message users." } };
    if (input.peerId === me) {
      return { ok: false, error: { code: "SELF_MESSAGE", message: "You cannot message yourself." } };
    }
    setError(null);
    setState((current) => ({
      ...current,
      dockOpen: true,
      activePeerId: input.peerId,
      activeThreadId: null,
      peerTyping: false,
      threadsByPeer: {
        ...current.threadsByPeer,
        [input.peerId]: {
          ...current.threadsByPeer[input.peerId],
          thread_id: current.threadsByPeer[input.peerId]?.thread_id ?? "",
          peer_id: input.peerId,
          peer_name: input.peerName || current.threadsByPeer[input.peerId]?.peer_name || "StayNest user",
          created_at: current.threadsByPeer[input.peerId]?.created_at ?? new Date().toISOString(),
          latest_message_id: current.threadsByPeer[input.peerId]?.latest_message_id ?? null,
          latest_body: current.threadsByPeer[input.peerId]?.latest_body ?? null,
          latest_created_at: current.threadsByPeer[input.peerId]?.latest_created_at ?? null,
          latest_sender_id: current.threadsByPeer[input.peerId]?.latest_sender_id ?? null,
          unread_count: current.unreadByPeer[input.peerId] ?? 0,
          contextId: input.optionalContextId,
          contextTitle: input.optionalContextTitle,
        },
      },
    }));
    const thread = await getOrCreateThread(input.peerId);
    if ("error" in thread) {
      setError(thread.error);
      return thread;
    }
    setState((current) => ({
      ...current,
      activeThreadId: thread.data,
      threadsByPeer: {
        ...current.threadsByPeer,
        [input.peerId]: { ...current.threadsByPeer[input.peerId], thread_id: thread.data },
      },
    }));
    const loaded = await loadThread(input.peerId, thread.data);
    await refreshInbox();
    return loaded;
  }, [loadThread, refreshInbox]);

  const selectPeer = useCallback(async (peerId: string) => {
    const thread = stateRef.current.threadsByPeer[peerId];
    if (!thread) return { ok: false as const, error: { code: "THREAD_NOT_FOUND", message: "Conversation not found." } };
    return openThreadWithUser({
      peerId,
      peerName: thread.peer_name,
      optionalContextId: thread.contextId,
      optionalContextTitle: thread.contextTitle,
    });
  }, [openThreadWithUser]);

  const openInbox = useCallback(async () => {
    setState((current) => ({ ...current, dockOpen: true }));
    setLoading(true);
    await refreshInbox();
    setLoading(false);
  }, [refreshInbox]);

  const closeDock = useCallback(() => {
    setState((current) => ({ ...current, dockOpen: false, peerTyping: false }));
  }, []);
  const backToInbox = useCallback(() => {
    setState((current) => ({
      ...current,
      activePeerId: null,
      activeThreadId: null,
      peerTyping: false,
    }));
  }, []);

  const sendMessage = useCallback(async (body: string) => {
    const current = stateRef.current;
    if (!current.activeThreadId || !current.activePeerId) {
      return { ok: false as const, error: { code: "THREAD_PENDING", message: "Conversation is still opening." } };
    }
    const contextId = current.threadsByPeer[current.activePeerId]?.contextId;
    const result = await insertMessage(current.activeThreadId, current.activePeerId, body, contextId);
    if ("error" in result) setError(result.error);
    return result;
  }, []);

  useEffect(() => {
    const threadId = state.activeThreadId;
    const peerId = state.activePeerId;
    if (!threadId || !peerId || !userId || realtimeUserId !== userId) return;
    const supabase = getSupabaseBrowserClient();
    const channel = supabase
      .channel(`thread-reads:${threadId}`)
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "thread_reads", filter: `thread_id=eq.${threadId}` },
        (payload) => {
          const row = payload.new as { user_id?: unknown; last_read_at?: unknown };
          if (row.user_id === peerId && typeof row.last_read_at === "string") {
            setState((current) => ({
              ...current,
              peerLastRead: { ...current.peerLastRead, [threadId]: row.last_read_at as string },
            }));
          }
        },
      )
      .subscribe();
    return () => { void supabase.removeChannel(channel); };
  }, [realtimeUserId, state.activePeerId, state.activeThreadId, userId]);

  const markVisibleRead = useCallback(async () => {
    const current = stateRef.current;
    const me = userIdRef.current;
    if (!me || !current.dockOpen || !current.activeThreadId || document.visibilityState !== "visible") return;
    const messages = current.messagesByThread[current.activeThreadId] ?? [];
    const newest = [...messages].reverse().find((message) => message.receiver_id === me);
    if (!newest || lastWrittenRead.current[current.activeThreadId] === newest.created_at) return;
    const result = await markThreadRead(current.activeThreadId, me, newest.created_at);
    if ("error" in result) return setError(result.error);
    lastWrittenRead.current[current.activeThreadId] = result.data;
    setState((value) => ({
      ...value,
      myLastRead: { ...value.myLastRead, [current.activeThreadId!]: result.data },
      unreadByPeer: value.activePeerId
        ? { ...value.unreadByPeer, [value.activePeerId]: 0 }
        : value.unreadByPeer,
    }));
  }, []);

  useEffect(() => {
    void markVisibleRead();
  }, [markVisibleRead, state.activeThreadId, state.dockOpen, state.messagesByThread]);
  useEffect(() => {
    const handleVisible = () => void markVisibleRead();
    document.addEventListener("visibilitychange", handleVisible);
    window.addEventListener("focus", handleVisible);
    return () => {
      document.removeEventListener("visibilitychange", handleVisible);
      window.removeEventListener("focus", handleVisible);
    };
  }, [markVisibleRead]);

  useEffect(() => {
    if (typingChannel.current) {
      void getSupabaseBrowserClient().removeChannel(typingChannel.current);
      typingChannel.current = null;
    }
    if (peerTypingTimer.current) clearTimeout(peerTypingTimer.current);
    setState((current) => ({ ...current, peerTyping: false }));
    if (!state.activeThreadId || !state.activePeerId || !userId || realtimeUserId !== userId) return;
    const peerId = state.activePeerId;
    const channel = getSupabaseBrowserClient()
      .channel(`typing:${state.activeThreadId}`, {
        config: { private: true, broadcast: { self: false } },
      })
      .on("broadcast", { event: "typing" }, ({ payload }) => {
        if (!isTypingEventFromPeer(payload, peerId)) return;
        if (peerTypingTimer.current) clearTimeout(peerTypingTimer.current);
        setState((current) => ({ ...current, peerTyping: payload.typing }));
        if (payload.typing) {
          peerTypingTimer.current = setTimeout(
            () => setState((current) => ({ ...current, peerTyping: false })),
            3200,
          );
        }
      })
      .subscribe();
    typingChannel.current = channel;
    return () => {
      void channel.send({ type: "broadcast", event: "typing", payload: { userId, typing: false } });
      void getSupabaseBrowserClient().removeChannel(channel);
      if (peerTypingTimer.current) clearTimeout(peerTypingTimer.current);
    };
  }, [realtimeUserId, state.activePeerId, state.activeThreadId, userId]);

  const broadcastTyping = useCallback(() => {
    const channel = typingChannel.current;
    const me = userIdRef.current;
    if (!channel || !me) return;
    const send = () => {
      lastTypingSentAt.current = Date.now();
      void channel.send({ type: "broadcast", event: "typing", payload: { userId: me, typing: true } });
    };
    const elapsed = Date.now() - lastTypingSentAt.current;
    if (elapsed >= 400) send();
    else if (!typingThrottleTimer.current) {
      typingThrottleTimer.current = setTimeout(() => {
        typingThrottleTimer.current = null;
        send();
      }, 400 - elapsed);
    }
    if (typingStopTimer.current) clearTimeout(typingStopTimer.current);
    typingStopTimer.current = setTimeout(() => {
      void channel.send({ type: "broadcast", event: "typing", payload: { userId: me, typing: false } });
    }, 2500);
  }, []);

  useEffect(() => () => {
    if (typingThrottleTimer.current) clearTimeout(typingThrottleTimer.current);
    if (typingStopTimer.current) clearTimeout(typingStopTimer.current);
    if (peerTypingTimer.current) clearTimeout(peerTypingTimer.current);
  }, []);

  const activeThread = state.activePeerId ? state.threadsByPeer[state.activePeerId] ?? null : null;
  const value = useMemo<MessagingContextValue>(() => ({
    currentUserId: userId,
    threadsByPeer: state.threadsByPeer,
    activePeerId: state.activePeerId,
    activeThreadId: state.activeThreadId,
    activeThread,
    messages: state.activeThreadId ? state.messagesByThread[state.activeThreadId] ?? [] : [],
    dockOpen: state.dockOpen,
    loading,
    error,
    unreadByPeer: state.unreadByPeer,
    totalUnread: (Object.values(state.unreadByPeer) as number[]).reduce((sum, count) => sum + count, 0),
    myLastRead: state.activeThreadId ? state.myLastRead[state.activeThreadId] ?? null : null,
    peerLastRead: state.activeThreadId ? state.peerLastRead[state.activeThreadId] ?? null : null,
    peerTyping: state.peerTyping,
    openInbox,
    closeDock,
    backToInbox,
    openThreadWithUser,
    selectPeer,
    sendMessage,
    broadcastTyping,
    clearError: () => setError(null),
  }), [
    activeThread, backToInbox, broadcastTyping, closeDock, error, loading, openInbox, openThreadWithUser,
    selectPeer, sendMessage, state, userId,
  ]);

  return <MessagingContext.Provider value={value}>{children}</MessagingContext.Provider>;
}

export function useMessaging() {
  const value = useContext(MessagingContext);
  if (!value) throw new Error("useMessaging must be used inside MessagingProvider");
  return value;
}
