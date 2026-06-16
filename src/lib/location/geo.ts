import type { PGListing } from "@/data/mockData";

export type Coordinates = {
  latitude: number;
  longitude: number;
};

const EARTH_RADIUS_KM = 6371;

function toRadians(value: number): number {
  return (value * Math.PI) / 180;
}

export function distanceKm(a: Coordinates, b: Coordinates): number {
  const dLat = toRadians(b.latitude - a.latitude);
  const dLon = toRadians(b.longitude - a.longitude);
  const lat1 = toRadians(a.latitude);
  const lat2 = toRadians(b.latitude);

  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;

  return 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(h));
}

export function hasCoordinates(listing: PGListing): boolean {
  return (
    Number.isFinite(listing.latitude) &&
    Number.isFinite(listing.longitude) &&
    (listing.latitude !== 0 || listing.longitude !== 0)
  );
}

export function listingCoordinates(listing: PGListing): Coordinates {
  return {
    latitude: listing.latitude,
    longitude: listing.longitude,
  };
}

export function averageCoordinates(listings: PGListing[]): Coordinates | null {
  const points = listings.filter(hasCoordinates);
  if (points.length === 0) return null;

  const total = points.reduce(
    (acc, listing) => ({
      latitude: acc.latitude + listing.latitude,
      longitude: acc.longitude + listing.longitude,
    }),
    { latitude: 0, longitude: 0 },
  );

  return {
    latitude: total.latitude / points.length,
    longitude: total.longitude / points.length,
  };
}

