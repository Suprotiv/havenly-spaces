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

export function SignInForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const returnTo = safeReturnTo(searchParams.get("returnTo"));
  const { setSession } = useSeekerSession();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch(`${apiBase()}/auth/signin`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      if (!res.ok) {
        setError(await readErrorMessage(res));
        setLoading(false);
        return;
      }
      const json: unknown = await res.json();
      const session = parseAuthPayload(json);
      if (!session) {
        setError("Unexpected response from server.");
        setLoading(false);
        return;
      }
      setSession(session);
      router.push(returnTo);
      router.refresh();
    } catch {
      setError("Sign-in failed. Check your network and API URL.");
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={(e) => void onSubmit(e)}
      className="mx-auto w-full max-w-md space-y-6 rounded-2xl border border-border bg-card p-8 shadow-sm"
    >
      <div>
        <h1 className="font-display text-2xl font-bold text-foreground">Sign in</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Sign in to schedule visits or contact owners.
        </p>
      </div>
      {error ? (
        <p className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      ) : null}
      <div className="space-y-2">
        <Label htmlFor="si-email">Email</Label>
        <Input
          id="si-email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(ev) => setEmail(ev.target.value)}
        />
      </div>
      <div className="space-y-2">
        <Label htmlFor="si-password">Password</Label>
        <Input
          id="si-password"
          type="password"
          autoComplete="current-password"
          required
          minLength={6}
          value={password}
          onChange={(ev) => setPassword(ev.target.value)}
        />
      </div>
      <Button type="submit" className="w-full" disabled={loading}>
        {loading ? "Signing in…" : "Sign in"}
      </Button>
      <p className="text-center text-sm text-muted-foreground">
        No account?{" "}
        <Link
          href={returnTo === "/" ? "/sign-up" : `/sign-up?returnTo=${encodeURIComponent(returnTo)}`}
          className="font-medium text-primary hover:underline"
        >
          Create a seeker account
        </Link>
      </p>
    </form>
  );
}
