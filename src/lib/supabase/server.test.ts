import { describe, expect, it } from "vitest";
import { createPasswordAuthClient, getSupabaseAdmin } from "./server";

describe("server Supabase client isolation", () => {
  it("keeps admin state separate from disposable password clients", () => {
    process.env.SUPABASE_URL = "https://example.supabase.co";
    process.env.SUPABASE_SERVICE_ROLE_KEY = "service-role-test";
    process.env.SUPABASE_ANON_KEY = "anon-test";
    expect(getSupabaseAdmin()).toBe(getSupabaseAdmin());
    expect(createPasswordAuthClient()).not.toBe(createPasswordAuthClient());
    expect(createPasswordAuthClient()).not.toBe(getSupabaseAdmin());
  });
});
