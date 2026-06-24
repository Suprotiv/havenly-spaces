import { describe, expect, it } from "vitest";
import {
  emptyMessagingState,
  isSeen,
  isTypingEventFromPeer,
  mergeMessages,
  shouldIncrementUnread,
  validateMessageBody,
} from "./logic";
import { MAX_MESSAGE_LENGTH, type Message } from "./types";

const incoming: Message = {
  id: "m2",
  thread_id: "t1",
  listing_id: null,
  sender_id: "peer",
  receiver_id: "me",
  body: "hello",
  created_at: "2026-06-23T10:00:00.000Z",
};
const outgoing: Message = {
  ...incoming,
  id: "m1",
  sender_id: "me",
  receiver_id: "peer",
  created_at: "2026-06-23T09:00:00.000Z",
};

describe("message validation", () => {
  it("rejects empty messages", () => expect(validateMessageBody("  \n")).toEqual({ ok: false, code: "EMPTY_MESSAGE" }));
  it("rejects oversized messages", () => expect(validateMessageBody("x".repeat(MAX_MESSAGE_LENGTH + 1))).toEqual({ ok: false, code: "MESSAGE_TOO_LONG" }));
  it("trims accepted messages", () => expect(validateMessageBody(" hi ")).toEqual({ ok: true, body: "hi" }));
});

describe("Realtime state", () => {
  it("adds incoming messages chronologically", () => expect(mergeMessages([incoming], [outgoing]).map((m) => m.id)).toEqual(["m1", "m2"]));
  it("deduplicates Realtime messages by id", () => expect(mergeMessages([incoming], [incoming])).toHaveLength(1));
  it("increments unread only when the incoming thread is not open and visible", () => {
    expect(shouldIncrementUnread(incoming, "me", "other", true, true)).toBe(true);
    expect(shouldIncrementUnread(incoming, "me", "t1", true, true)).toBe(false);
    expect(shouldIncrementUnread(outgoing, "me", "other", false, false)).toBe(false);
  });
});

it("compares read receipts against outgoing message time", () => {
  expect(isSeen(outgoing, "2026-06-23T09:00:00.000Z")).toBe(true);
  expect(isSeen(outgoing, "2026-06-23T08:59:59.000Z")).toBe(false);
});

it("accepts typing events only from the expected peer", () => {
  expect(isTypingEventFromPeer({ userId: "peer", typing: true }, "peer")).toBe(true);
  expect(isTypingEventFromPeer({ userId: "stranger", typing: true }, "peer")).toBe(false);
  expect(isTypingEventFromPeer({ userId: "peer", typing: "yes" }, "peer")).toBe(false);
});

it("returns a completely cleared logout state", () => {
  expect(emptyMessagingState()).toEqual({
    threadsByPeer: {}, activePeerId: null, activeThreadId: null, messagesByThread: {},
    dockOpen: false, unreadByPeer: {}, myLastRead: {}, peerLastRead: {}, peerTyping: false,
  });
});
