import { NextResponse } from "next/server";
import { z } from "zod";
import { apiError } from "@/lib/api/server";
import { createPasswordAuthClient, getSupabaseAdmin } from "@/lib/supabase/server";

const schema = z.object({ email: z.string().email(), password: z.string().min(6), fullName: z.string().trim().max(200).optional(), phone: z.string().trim().max(50).optional() });

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return apiError("Check your account details and try again.", 422);
  const admin = getSupabaseAdmin();
  let createdId: string | null = null;
  try {
    const created = await admin.auth.admin.createUser({ email: parsed.data.email!, password: parsed.data.password!, email_confirm: true });
    let user = created.data.user;
    let session = null;
    if (created.error || !user) {
      const signed = await createPasswordAuthClient().auth.signInWithPassword({ email: parsed.data.email!, password: parsed.data.password! });
      if (signed.error || !signed.data.user) return apiError(created.error?.message ?? signed.error?.message ?? "Signup failed", 400);
      user = signed.data.user;
      session = signed.data.session;
    } else createdId = user.id;

    const existing = await admin.from("pg_seekers").select("id").eq("auth_user_id", user.id).maybeSingle();
    if (existing.error) throw existing.error;
    if (!existing.data) {
      const inserted = await admin.from("pg_seekers").insert({ auth_user_id: user.id, email: parsed.data.email, full_name: parsed.data.fullName || null, phone: parsed.data.phone || null });
      if (inserted.error) throw inserted.error;
    }
    if (!session) {
      const signed = await createPasswordAuthClient().auth.signInWithPassword({ email: parsed.data.email!, password: parsed.data.password! });
      if (signed.error || !signed.data.session) throw signed.error ?? new Error("Could not start session");
      session = signed.data.session;
    }
    return NextResponse.json({ access_token: session.access_token, refresh_token: session.refresh_token, expires_at: session.expires_at, expires_in: session.expires_in, user: { id: session.user.id, email: session.user.email } });
  } catch (error) {
    if (createdId) await admin.auth.admin.deleteUser(createdId);
    return apiError(error instanceof Error ? error.message : "Signup failed", 500);
  }
}
