const STORAGE_KEY = "havenly_auth_v1";

export type HavenlyAuthSession = {
  access_token: string;
  refresh_token: string;
  expires_at?: number;
  expires_in?: number;
  user: { id: string; email?: string | null };
};

export function parseAuthPayload(json: unknown): HavenlyAuthSession | null {
  if (!json || typeof json !== "object") return null;
  const o = json as Record<string, unknown>;
  const access = o.access_token;
  const refresh = o.refresh_token;
  const user = o.user;
  if (typeof access !== "string" || typeof refresh !== "string") return null;
  if (!user || typeof user !== "object") return null;
  const u = user as Record<string, unknown>;
  if (typeof u.id !== "string") return null;
  return {
    access_token: access,
    refresh_token: refresh,
    expires_at: typeof o.expires_at === "number" ? o.expires_at : undefined,
    expires_in: typeof o.expires_in === "number" ? o.expires_in : undefined,
    user: {
      id: u.id,
      email: typeof u.email === "string" ? u.email : u.email === null ? null : undefined,
    },
  };
}

function isExpired(s: HavenlyAuthSession): boolean {
  if (s.expires_at == null) return false;
  return s.expires_at * 1000 < Date.now() + 60_000;
}

export function loadStoredSession(): HavenlyAuthSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const j = JSON.parse(raw) as unknown;
    const parsed = parseAuthPayload(j);
    if (!parsed || isExpired(parsed)) {
      localStorage.removeItem(STORAGE_KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function persistSession(s: HavenlyAuthSession): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
}

export function clearStoredSession(): void {
  localStorage.removeItem(STORAGE_KEY);
}
