import { NextResponse } from "next/server";
import { z } from "zod";
import { apiError } from "@/lib/api/server";
import { createPasswordAuthClient } from "@/lib/supabase/server";

const schema = z.object({ email: z.string().email(), password: z.string().min(6) });

export async function POST(request: Request) {
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return apiError("Enter a valid email and password.", 422);
  try {
    const result = await createPasswordAuthClient().auth.signInWithPassword({ email: parsed.data.email!, password: parsed.data.password! });
    if (result.error || !result.data.session) return apiError(result.error?.message ?? "Invalid credentials", 401);
    const session = result.data.session;
    return NextResponse.json({
      access_token: session.access_token, refresh_token: session.refresh_token,
      expires_at: session.expires_at, expires_in: session.expires_in,
      user: { id: result.data.user.id, email: result.data.user.email },
    });
  } catch (error) {
    return apiError(error instanceof Error ? error.message : "Sign-in failed", 500);
  }
}
