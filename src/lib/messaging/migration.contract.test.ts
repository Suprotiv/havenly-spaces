import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const sql = readFileSync(
  resolve(process.cwd(), "../supabase/migrations/20260623120000_live_messaging.sql"),
  "utf8",
).toLowerCase();

describe("messaging database security contract", () => {
  it("deduplicates sorted participant pairs under concurrent creation", () => {
    expect(sql).toContain("check (participant_a < participant_b)");
    expect(sql).toContain("unique (participant_a, participant_b)");
    expect(sql).toContain("on conflict (participant_a, participant_b)");
  });
  it("rejects self messaging in both RPC and table constraints", () => {
    expect(sql).toContain("if p_peer = v_me");
    expect(sql).toContain("sender_id <> receiver_id");
  });
  it("enables RLS and scopes writes to the authenticated owner", () => {
    expect(sql.match(/enable row level security/g)).toHaveLength(3);
    expect(sql).toContain("with check ((select auth.uid()) = sender_id)");
    expect(sql).toContain("user_id = (select auth.uid())");
  });
  it("enforces participants in a database trigger", () => {
    expect(sql).toContain("messages_validate_participants");
    expect(sql).toContain("new.sender_id <> auth.uid()");
    expect(sql).toContain("message participants do not match the thread");
  });
});
