export const MAX_MESSAGE_LENGTH = 5000;

export type MessagingError = { code: string; message: string; cause?: unknown };
export type Result<T> = { ok: true; data: T } | { ok: false; error: MessagingError };

export type Message = {
  id: string;
  thread_id: string;
  listing_id: string | null;
  sender_id: string;
  receiver_id: string;
  body: string;
  created_at: string;
};

export type ThreadSummary = {
  thread_id: string;
  peer_id: string;
  peer_name: string;
  created_at: string;
  latest_message_id: string | null;
  latest_body: string | null;
  latest_created_at: string | null;
  latest_sender_id: string | null;
  unread_count: number;
};

export type ThreadState = ThreadSummary & {
  contextId?: string;
  contextTitle?: string;
};

export type OpenThreadInput = {
  peerId: string;
  peerName?: string;
  optionalContextId?: string;
  optionalContextTitle?: string;
};
