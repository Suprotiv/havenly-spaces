import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase/server";

export function apiError(message: string, status = 400) {
  return NextResponse.json({ message }, { status });
}

export async function requireSeeker(request: Request) {
  const header = request.headers.get("authorization");
  if (!header?.startsWith("Bearer ")) return { ok: false as const, response: apiError("Authentication required", 401) };
  const token = header.slice(7).trim();
  const admin = getSupabaseAdmin();
  const auth = await admin.auth.getUser(token);
  if (auth.error || !auth.data.user) return { ok: false as const, response: apiError("Invalid or expired session", 401) };
  const seeker = await admin.from("pg_seekers").select("id,auth_user_id,email,full_name,phone").eq("auth_user_id", auth.data.user.id).maybeSingle();
  if (seeker.error || !seeker.data) return { ok: false as const, response: apiError("Seeker profile not found", 401) };
  return { ok: true as const, user: auth.data.user, seeker: seeker.data };
}

export function escapeHtml(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#039;");
}

export async function sendEmail(input: { to: string; subject: string; html: string }) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!apiKey || !from) return false;
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from, ...input }),
  });
  if (!response.ok) throw new Error("Email delivery failed");
  return true;
}
