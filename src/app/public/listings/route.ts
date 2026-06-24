import { NextResponse } from "next/server";
import { apiError } from "@/lib/api/server";
import { publicListing, type PublicListingDatabaseRow } from "@/lib/api/server-listings";
import { getSupabaseAdmin } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const city = url.searchParams.get("city")?.trim();
  const limit = Math.min(100, Math.max(1, Number(url.searchParams.get("limit")) || 50));
  let query = getSupabaseAdmin().from("pg_listings").select("*, pg_owners(auth_user_id, full_name)").eq("status", "published");
  if (city) query = query.ilike("city", `%${city}%`);
  const result = await query.order("created_at", { ascending: false }).limit(limit);
  if (result.error) return apiError(result.error.message, 500);
  return NextResponse.json(((result.data ?? []) as PublicListingDatabaseRow[]).map(publicListing));
}
