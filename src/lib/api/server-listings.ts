export type PublicListingDatabaseRow = Record<string, unknown> & {
  id: string; name: string; address: string; city: string; latitude: number | null;
  longitude: number | null; price: number; rating: number; review_count: number;
  amenities: string[]; gender: string; room_types: string[]; description: string | null;
  image_urls: string[]; house_rules?: string[] | null; nearby_places?: unknown;
  pg_owners?: { auth_user_id?: string | null; full_name?: string | null } | null;
};

export function publicListing(row: PublicListingDatabaseRow) {
  const nearby = Array.isArray(row.nearby_places) ? row.nearby_places.flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const value = item as Record<string, unknown>;
    const name = typeof value.name === "string" ? value.name.trim() : "";
    return name ? [{ name, distance: typeof value.distance === "string" ? value.distance : "" }] : [];
  }) : [];
  return {
    id: row.id, name: row.name, address: row.address, city: row.city,
    latitude: row.latitude ?? 0, longitude: row.longitude ?? 0, price: Number(row.price),
    rating: Number(row.rating), reviewCount: Number(row.review_count), amenities: row.amenities ?? [],
    gender: row.gender, roomTypes: row.room_types ?? [], description: row.description ?? "",
    images: row.image_urls ?? [], houseRules: row.house_rules ?? [], nearbyPlaces: nearby,
    ownerUserId: row.pg_owners?.auth_user_id ?? "",
    ownerName: row.pg_owners?.full_name?.trim() || "Property owner",
  };
}
