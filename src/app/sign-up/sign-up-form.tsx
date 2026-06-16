"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useSeekerSession } from "@/components/SeekerAuthProvider";
import { parseAuthPayload } from "@/lib/auth/session";
import { readErrorMessage } from "@/lib/api/http";

function apiBase() {
  return process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") || "http://localhost:4000";
}

function safeReturnTo(raw: string | null): string {
  if (!raw?.startsWith("/") || raw.startsWith("//")) return "/";
  return raw;
}

export function SignUpForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const returnTo = safeReturnTo(searchParams.get("returnTo"));
  const { setSession } = useSeekerSession();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const signupRes = await fetch(`${apiBase()}/auth/seeker/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email,
          password,
          fullName: fullName.trim() || undefined,
          phone: phone.trim() || undefined,
        }),
      });

      if (!signupRes.ok) {
        setError(await readErrorMessage(signupRes));
        setLoading(false);
        return;
      }

      const json: unknown = await signupRes.json();
      const session = parseAuthPayload(json);
      if (!session) {
        setError("Account may have been created, but the server did not return a session. Try signing in.");
        setLoading(false);
        return;
      }
      setSession(session);
      router.push(returnTo);
      router.refresh();
    } catch {
      setError("Sign-up failed. Check your network and API URL.");
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={(e) => void onSubmit(e)}
      className="mx-auto w-full max-w-md space-y-6 rounded-2xl border border-border bg-card p-8 shadow-sm"
    >
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">Create account</h1>
        <p className="mt-1 text-sm text-muted-foreground">Sign up as a seeker to reach property owners.</p>
      </div>
      {error ? (
        <p className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      ) : null}
      <div className="space-y-2">
        <Label htmlFor="su-email">Email</Label>
        <Input
          id="su-email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(ev) => setEmail(ev.target.value)}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="su-password">Password</Label>
        <Input
          id="su-password"
          type="password"
          autoComplete="new-password"
          required
          minLength={6}
          value={password}
          onChange={(ev) => setPassword(ev.target.value)}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="su-name">Full name (optional)</Label>
        <Input
          id="su-name"
          type="text"
          autoComplete="name"
          value={fullName}
          onChange={(ev) => setFullName(ev.target.value)}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="su-phone">Phone (optional)</Label>
        <Input
          id="su-phone"
          type="tel"
          autoComplete="tel"
          value={phone}
          onChange={(ev) => setPhone(ev.target.value)}
        />
      </div>
      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? "Creating account…" : "Sign up"}
      </Button>
      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link
          href={returnTo === "/" ? "/sign-in" : `/sign-in?returnTo=${encodeURIComponent(returnTo)}`}
          className="font-medium text-primary hover:underline"
        >
          Sign in
        </Link>
      </p>
    </form>
  );
}
