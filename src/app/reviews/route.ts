import { NextResponse } from "next/server";
import { z } from "zod";
import { apiError, requireSeeker } from "@/lib/api/server";
import { publicReview, type ReviewRow } from "@/lib/api/server-reviews";
import { getSupabaseAdmin } from "@/lib/supabase/server";

const schema = z.object({ listingId: z.string().uuid(), rating: z.number().int().min(1).max(5), comment: z.string().trim().min(10).max(2000) });

export async function POST(request: Request) {
  const auth = await requireSeeker(request);
  if (!auth.ok) return auth.response;
  const parsed = schema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return apiError("Rating must be 1–5 and the review must be 10–2000 characters.", 422);
  const admin = getSupabaseAdmin();
  const listing = await admin.from("pg_listings").select("id").eq("id", parsed.data.listingId).eq("status", "published").maybeSingle();
  if (listing.error) return apiError(listing.error.message, 500);
  if (!listing.data) return apiError("Listing not found or not published", 404);
  const saved = await admin.from("listing_reviews").upsert({ listing_id: parsed.data.listingId, seeker_id: auth.seeker.id, rating: parsed.data.rating, comment: parsed.data.comment, updated_at: new Date().toISOString() }, { onConflict: "listing_id,seeker_id" }).select("id,listing_id,seeker_id,rating,comment,created_at,updated_at,pg_seekers(full_name,email)").single();
  if (saved.error || !saved.data) return apiError(saved.error?.message ?? "Could not save review", 502);
  const summary = await admin.from("pg_listings").select("rating,review_count").eq("id", parsed.data.listingId).single();
  if (summary.error || !summary.data) return apiError(summary.error?.message ?? "Could not load review summary", 502);
  return NextResponse.json({ review: publicReview(saved.data as ReviewRow), rating: Number(summary.data.rating), reviewCount: Number(summary.data.review_count) });
}
