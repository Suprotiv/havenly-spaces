export type ReviewRow = {
  id: string; listing_id: string; rating: number; comment: string; created_at: string; updated_at: string;
  pg_seekers?: { full_name?: string | null; email?: string | null } | null;
};

export function publicReview(row: ReviewRow) {
  return {
    id: row.id, listingId: row.listing_id, rating: row.rating, comment: row.comment,
    reviewerName: row.pg_seekers?.full_name?.trim() || row.pg_seekers?.email?.split("@")[0]?.trim() || "Verified seeker",
    createdAt: row.created_at, updatedAt: row.updated_at,
  };
}
