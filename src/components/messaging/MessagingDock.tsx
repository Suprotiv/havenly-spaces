"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { format, isToday } from "date-fns";
import { ArrowLeft, MessageCircle, Send, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { isSeen } from "@/lib/messaging/logic";
import { MAX_MESSAGE_LENGTH } from "@/lib/messaging/types";
import { useMessaging } from "./MessagingProvider";

function messageTime(value: string) {
  const date = new Date(value);
  return isToday(date) ? format(date, "h:mm a") : format(date, "MMM d");
}

export function MessagingDock() {
  const messaging = useMessaging();
  const [draft, setDraft] = useState("");
  const [sending, setSending] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  const threads = useMemo(
    () => Object.values(messaging.threadsByPeer).sort((a, b) =>
      Date.parse(b.latest_created_at ?? b.created_at) - Date.parse(a.latest_created_at ?? a.created_at),
    ),
    [messaging.threadsByPeer],
  );
  const latestOutgoing = [...messaging.messages]
    .reverse()
    .find((message) => message.sender_id === messaging.currentUserId);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messaging.messages, messaging.peerTyping]);
  useEffect(() => setDraft(""), [messaging.activeThreadId]);

  if (!messaging.dockOpen) return null;

  async function handleSend() {
    if (sending || !messaging.activeThreadId || !draft.trim()) return;
    setSending(true);
    const result = await messaging.sendMessage(draft);
    setSending(false);
    if (result.ok) setDraft("");
  }

  return (
    <section
      aria-label="Messages"
      className="fixed inset-x-2 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-[70] flex h-[min(75vh,38rem)] overflow-hidden rounded-2xl border border-border bg-card shadow-2xl md:inset-auto md:bottom-5 md:right-5 md:h-[36rem] md:w-[min(52rem,calc(100vw-2.5rem))]"
    >
      <aside
        aria-label="Conversations"
        className={`${messaging.activePeerId ? "hidden md:flex" : "flex"} w-full flex-col border-r border-border md:w-72`}
      >
        <div className="flex h-14 items-center justify-between border-b border-border px-4">
          <h2 className="font-display text-lg font-bold">Messages</h2>
          <Button variant="ghost" size="icon" onClick={messaging.closeDock} aria-label="Close messages">
            <X className="h-5 w-5" />
          </Button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto">
          {messaging.loading && threads.length === 0 ? (
            <p className="p-5 text-sm text-muted-foreground">Loading conversations…</p>
          ) : threads.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center gap-2 p-6 text-center">
              <MessageCircle className="h-8 w-8 text-muted-foreground" />
              <p className="text-sm font-medium">No conversations yet</p>
              <p className="text-xs text-muted-foreground">Message a property owner to begin.</p>
            </div>
          ) : threads.map((thread) => {
            const unread = messaging.unreadByPeer[thread.peer_id] ?? 0;
            return (
              <button
                type="button"
                key={thread.peer_id}
                onClick={() => void messaging.selectPeer(thread.peer_id)}
                className={`flex w-full gap-3 border-b border-border/70 p-3 text-left transition-colors hover:bg-secondary ${messaging.activePeerId === thread.peer_id ? "bg-secondary" : ""}`}
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-teal/10 font-semibold text-teal">
                  {thread.peer_name.slice(0, 1).toUpperCase()}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-semibold">{thread.peer_name}</span>
                    {thread.latest_created_at ? (
                      <span className="shrink-0 text-[10px] text-muted-foreground">{messageTime(thread.latest_created_at)}</span>
                    ) : null}
                  </span>
                  <span className="mt-1 flex items-center justify-between gap-2">
                    <span className="truncate text-xs text-muted-foreground">
                      {thread.latest_body ?? "New conversation"}
                    </span>
                    {unread > 0 ? (
                      <span className="min-w-5 rounded-full bg-primary px-1.5 py-0.5 text-center text-[10px] font-bold text-primary-foreground">
                        {unread > 99 ? "99+" : unread}
                      </span>
                    ) : null}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </aside>

      <div className={`${messaging.activePeerId ? "flex" : "hidden md:flex"} min-w-0 flex-1 flex-col`}>
        {messaging.activeThread ? (
          <>
            <header className="flex h-14 items-center gap-2 border-b border-border px-3">
              <Button
                variant="ghost"
                size="icon"
                className="md:hidden"
                aria-label="Back to conversations"
                onClick={messaging.backToInbox}
              >
                <ArrowLeft className="h-5 w-5" />
              </Button>
              <div className="min-w-0 flex-1">
                <h3 className="truncate text-sm font-semibold">{messaging.activeThread.peer_name}</h3>
                <p className="truncate text-xs text-muted-foreground">
                  {messaging.peerTyping ? "typing…" : messaging.activeThread.contextTitle ?? "Conversation"}
                </p>
              </div>
              <Button variant="ghost" size="icon" onClick={messaging.closeDock} aria-label="Close messages">
                <X className="h-5 w-5" />
              </Button>
            </header>

            <div aria-live="polite" className="min-h-0 flex-1 space-y-2 overflow-y-auto bg-secondary/40 p-4">
              {messaging.loading && messaging.messages.length === 0 ? (
                <p className="text-center text-sm text-muted-foreground">Loading messages…</p>
              ) : messaging.messages.length === 0 ? (
                <div className="flex h-full items-center justify-center text-center text-sm text-muted-foreground">
                  Say hello to {messaging.activeThread.peer_name}.
                </div>
              ) : messaging.messages.map((message) => {
                const outgoing = message.sender_id === messaging.currentUserId;
                const seen = outgoing && message.id === latestOutgoing?.id && isSeen(message, messaging.peerLastRead);
                return (
                  <div key={message.id} className={`flex ${outgoing ? "justify-end" : "justify-start"}`}>
                    <div className="max-w-[82%]">
                      <div className={`rounded-2xl px-3 py-2 text-sm ${outgoing ? "rounded-br-sm bg-primary text-primary-foreground" : "rounded-bl-sm border border-border bg-card"}`}>
                        <p className="whitespace-pre-wrap break-words">{message.body}</p>
                      </div>
                      <p className={`mt-0.5 text-[10px] text-muted-foreground ${outgoing ? "text-right" : "text-left"}`}>
                        {messageTime(message.created_at)}{seen ? " · Seen" : ""}
                      </p>
                    </div>
                  </div>
                );
              })}
              {messaging.peerTyping ? (
                <div className="flex w-fit gap-1 rounded-2xl rounded-bl-sm border border-border bg-card px-3 py-3" aria-label="User is typing">
                  {[0, 1, 2].map((i) => <span key={i} className="h-1.5 w-1.5 animate-bounce rounded-full bg-muted-foreground" style={{ animationDelay: `${i * 120}ms` }} />)}
                </div>
              ) : null}
              <div ref={endRef} />
            </div>

            <div className="border-t border-border bg-card p-3">
              {messaging.error ? (
                <button type="button" onClick={messaging.clearError} className="mb-2 w-full rounded-md bg-destructive/10 px-2 py-1 text-left text-xs text-destructive" aria-label="Dismiss messaging error">
                  {messaging.error.message}
                </button>
              ) : null}
              <div className="flex items-end gap-2">
                <Textarea
                  aria-label="Message"
                  placeholder="Write a message…"
                  rows={1}
                  maxLength={MAX_MESSAGE_LENGTH}
                  value={draft}
                  onChange={(event) => {
                    setDraft(event.target.value);
                    if (event.target.value) messaging.broadcastTyping();
                  }}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && !event.shiftKey) {
                      event.preventDefault();
                      void handleSend();
                    }
                  }}
                  className="max-h-28 min-h-10 resize-none"
                />
                <Button
                  type="button"
                  size="icon"
                  aria-label="Send message"
                  disabled={sending || !messaging.activeThreadId || !draft.trim()}
                  onClick={() => void handleSend()}
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
              <p className="mt-1 text-right text-[10px] text-muted-foreground">{draft.length}/{MAX_MESSAGE_LENGTH}</p>
            </div>
          </>
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-muted-foreground">Select a conversation</div>
        )}
      </div>
    </section>
  );
}
