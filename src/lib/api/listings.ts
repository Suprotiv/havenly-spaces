import type { PGListing } from '@/data/mockData';
import { pgListings } from '@/data/mockData';

export type PublicListingRow = {
  id: string;
  name?: string;
  title?: string;
  address?: string;
  city?: string;
  latitude?: number;
  longitude?: number;
  lat?: number;
  lng?: number;
  price?: number;
  gender?: string;
  room_types?: string[];
  roomTypes?: string[];
  amenities?: string[];
  description?: string | null;
  status?: string;
  image_urls?: string[];
  images?: string[];
  rating?: number;
  review_count?: number;
  reviewCount?: number;
  house_rules?: string[];
  houseRules?: string[];
  nearby_places?: { name?: string; distance?: string }[];
  nearbyPlaces?: { name?: string; distance?: string }[];
  owner_user_id?: string;
  ownerUserId?: string;
  owner_name?: string;
  ownerName?: string;
};

function apiBase() {
  return process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, '') || '';
}

function normalizeGender(raw: string | undefined): PGListing['gender'] {
  const v = (raw ?? 'coliving').toLowerCase();
  if (v === 'boys' || v === 'male') return 'boys';
  if (v === 'girls' || v === 'female') return 'girls';
  return 'coliving';
}

function normalizeNearby(
  rows: PublicListingRow['nearby_places'] | PublicListingRow['nearbyPlaces'],
): PGListing['nearbyPlaces'] {
  if (!Array.isArray(rows)) return [];
  return rows
    .map((r) => ({
      name: String(r?.name ?? ''),
      distance: String(r?.distance ?? ''),
    }))
    .filter((r) => r.name.length > 0);
}

function normalizedCity(value: string): string {
  const city = value.trim().toLowerCase();
  if (city === 'bangalore' || city === 'bengaluru') return 'bengaluru';
  if (city === 'delhi ncr' || city === 'delhi' || city === 'new delhi') return 'delhi ncr';
  return city;
}

/** Maps a backend / public API row into the PGListing shape used by the UI. */
export function mapPublicRowToPGListing(row: PublicListingRow): PGListing {
  const lat = row.latitude ?? row.lat ?? 0;
  const lng = row.longitude ?? row.lng ?? 0;
  const roomTypes = row.room_types ?? row.roomTypes ?? [];
  const amenities = row.amenities ?? [];
  const images = row.image_urls ?? row.images ?? [];
  return {
    id: String(row.id),
    name: row.name ?? row.title ?? 'Listing',
    address: row.address ?? '',
    city: row.city ?? '',
    latitude: lat,
    longitude: lng,
    price: Number(row.price ?? 0),
    rating: typeof row.rating === 'number' ? row.rating : 4.5,
    reviewCount: row.review_count ?? row.reviewCount ?? 0,
    amenities: Array.isArray(amenities) ? amenities.map(String) : [],
    gender: normalizeGender(row.gender),
    roomTypes: Array.isArray(roomTypes) ? roomTypes.map(String) : [],
    description: row.description ?? '',
    images,
    houseRules: row.house_rules ?? row.houseRules ?? [],
    nearbyPlaces: normalizeNearby(row.nearby_places ?? row.nearbyPlaces),
    ownerUserId: row.owner_user_id ?? row.ownerUserId,
    ownerName: row.owner_name ?? row.ownerName,
  };
}

function extractRows(payload: unknown): PublicListingRow[] | null {
  if (Array.isArray(payload)) return payload as PublicListingRow[];
  if (payload && typeof payload === 'object') {
    const o = payload as Record<string, unknown>;
    const listings = o.listings ?? o.data;
    if (Array.isArray(listings)) return listings as PublicListingRow[];
  }
  return null;
}

function fallbackListings(city?: string | null): PGListing[] {
  if (!city?.trim()) return [...pgListings];
  const c = normalizedCity(city);
  return pgListings.filter((p) => normalizedCity(p.city) === c);
}

type FetchPublicListingsOptions = {
  city?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  radiusKm?: number | null;
};

/**
 * Fetches public listings from GET /public/listings with optional city or geo filters.
 * Falls back to static mockData when the API is unreachable or returns an error.
 */
export async function fetchPublicListings(
  cityOrOptions?: string | null | FetchPublicListingsOptions,
): Promise<PGListing[]> {
  const options: FetchPublicListingsOptions =
    typeof cityOrOptions === 'object' && cityOrOptions !== null
      ? cityOrOptions
      : { city: typeof cityOrOptions === 'string' ? cityOrOptions : null };
  const city = options.city;

  try {
    const params = new URLSearchParams();
    if (city?.trim()) params.set('city', city.trim());
    if (Number.isFinite(options.latitude)) {
      params.set('lat', String(options.latitude));
      params.set('latitude', String(options.latitude));
    }
    if (Number.isFinite(options.longitude)) {
      params.set('lng', String(options.longitude));
      params.set('longitude', String(options.longitude));
    }
    if (Number.isFinite(options.radiusKm)) params.set('radiusKm', String(options.radiusKm));

    const q = params.toString() ? `?${params.toString()}` : '';
    const res = await fetch(`${apiBase()}/public/listings${q}`, { cache: 'no-store' });
    if (!res.ok) return fallbackListings(city);
    const json: unknown = await res.json();
    const rows = extractRows(json);
    if (rows === null) return fallbackListings(city);
    return rows.map(mapPublicRowToPGListing);
  } catch {
    return fallbackListings(city);
  }
}

/**
 * Single published listing for detail pages (GET /public/listings/:id).
 * Returns null if API fails or listing is not published — caller may fall back to mock data.
 */
export async function fetchPublicListingById(id: string): Promise<PGListing | null> {
  if (!id?.trim()) return null;
  try {
    const res = await fetch(`${apiBase()}/public/listings/${encodeURIComponent(id.trim())}`, {
      cache: 'no-store',
    });
    if (!res.ok) return null;
    const json: unknown = await res.json();
    if (!json || typeof json !== 'object' || !('id' in json)) return null;
    return mapPublicRowToPGListing(json as PublicListingRow);
  } catch {
    return null;
  }
}
