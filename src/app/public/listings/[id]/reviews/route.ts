import { NextResponse } from "next/server";
import { z } from "zod";
import { apiError } from "@/lib/api/server";
import { publicReview, type ReviewRow } from "@/lib/api/server-reviews";
import { getSupabaseAdmin } from "@/lib/supabase/server";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (!z.string().uuid().safeParse(id).success) return apiError("Invalid listing id", 400);
  const admin = getSupabaseAdmin();
  const listing = await admin.from("pg_listings").select("id").eq("id", id).eq("status", "published").maybeSingle();
  if (listing.error) return apiError(listing.error.message, 500);
  if (!listing.data) return apiError("Listing not found", 404);
  const result = await admin.from("listing_reviews").select("id,listing_id,seeker_id,rating,comment,created_at,updated_at,pg_seekers(full_name,email)").eq("listing_id", id).order("created_at", { ascending: false });
  if (result.error) return apiError(result.error.message, 500);
  return NextResponse.json(((result.data ?? []) as ReviewRow[]).map(publicReview));
}
