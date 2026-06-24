import { NextResponse } from "next/server";
import { z } from "zod";
import { apiError } from "@/lib/api/server";
import { publicListing, type PublicListingDatabaseRow } from "@/lib/api/server-listings";
import { getSupabaseAdmin } from "@/lib/supabase/server";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const { id } = await context.params;
  if (!z.string().uuid().safeParse(id).success) return apiError("Invalid listing id", 400);
  const result = await getSupabaseAdmin().from("pg_listings").select("*, pg_owners(auth_user_id, full_name)").eq("id", id).eq("status", "published").maybeSingle();
  if (result.error) return apiError(result.error.message, 500);
  if (!result.data) return apiError("Listing not found", 404);
  return NextResponse.json(publicListing(result.data as PublicListingDatabaseRow));
}
