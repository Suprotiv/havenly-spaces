function messageFromJsonText(text: string): string | null {
  if (!text) return null;
  try {
    const j = JSON.parse(text) as { message?: string | string[] };
    if (Array.isArray(j.message)) return j.message.join(", ");
    if (typeof j.message === "string") return j.message;
  } catch {
    /* ignore */
  }
  return null;
}

export async function readErrorMessage(res: Response): Promise<string> {
  const text = await res.text();
  const parsed = messageFromJsonText(text);
  if (parsed) return parsed;
  return res.statusText.trim() || `Request failed (${res.status})`;
}

function apiBase(): string {
  return process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") || "";
}

export type CreateInquiryBody = {
  listingId: string;
  type: "visit" | "contact";
  message?: string;
  preferredAt?: string;
};

export type CreateInquiryResult =
  | { ok: true; data: { id: string; emailsSent: boolean } }
  | { ok: false; error: string };

export type ListingReview = {
  id: string;
  listingId: string;
  rating: number;
  comment: string;
  reviewerName: string;
  createdAt: string;
  updatedAt: string;
};

export type CreateReviewBody = {
  listingId: string;
  rating: number;
  comment: string;
};

export type CreateReviewResult =
  | {
      ok: true;
      data: {
        review: ListingReview;
        rating: number;
        reviewCount: number;
      };
    }
  | { ok: false; error: string };

export async function createInquiry(
  accessToken: string,
  body: CreateInquiryBody,
): Promise<CreateInquiryResult> {
  try {
    const res = await fetch(`${apiBase()}/inquiries`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        listingId: body.listingId,
        type: body.type,
        message: body.message,
        preferredAt: body.preferredAt,
      }),
      cache: "no-store",
    });
    if (!res.ok) {
      return { ok: false as const, error: await readErrorMessage(res) };
    }
    const json = (await res.json()) as { id?: string; emailsSent?: boolean };
    if (!json?.id) {
      return { ok: false as const, error: "Unexpected response from server" };
    }
    return { ok: true as const, data: { id: json.id, emailsSent: Boolean(json.emailsSent) } };
  } catch {
    return { ok: false as const, error: "Network error. Check your connection and API URL." };
  }
}

export async function fetchListingReviews(listingId: string): Promise<ListingReview[]> {
  if (!listingId?.trim()) return [];
  try {
    const res = await fetch(`${apiBase()}/public/listings/${encodeURIComponent(listingId)}/reviews`, {
      cache: "no-store",
    });
    if (!res.ok) return [];
    const json = (await res.json()) as ListingReview[];
    return Array.isArray(json) ? json : [];
  } catch {
    return [];
  }
}

export async function createListingReview(
  accessToken: string,
  body: CreateReviewBody,
): Promise<CreateReviewResult> {
  try {
    const res = await fetch(`${apiBase()}/reviews`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify(body),
      cache: "no-store",
    });
    if (!res.ok) {
      return { ok: false as const, error: await readErrorMessage(res) };
    }
    const json = (await res.json()) as Extract<CreateReviewResult, { ok: true }>["data"];
    if (!json?.review) {
      return { ok: false as const, error: "Unexpected response from server" };
    }
    return { ok: true as const, data: json };
  } catch {
    return { ok: false as const, error: "Network error. Check your connection and API URL." };
  }
}
