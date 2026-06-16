export type PhotonPlace = {
  id: string;
  label: string;
  latitude: number;
  longitude: number;
  radiusKm: number;
  category?: string;
};

type PhotonFeature = {
  geometry?: {
    coordinates?: [number, number];
  };
  properties?: {
    osm_id?: number;
    osm_type?: string;
    osm_key?: string;
    osm_value?: string;
    name?: string;
    district?: string;
    city?: string;
    state?: string;
    country?: string;
    countrycode?: string;
    extent?: [number, number, number, number];
  };
};

type PhotonResponse = {
  features?: PhotonFeature[];
};

function compactPlaceLabel(feature: PhotonFeature, fallback: string): string {
  const properties = feature.properties;
  const parts = [
    properties?.name,
    properties?.district,
    properties?.city,
    properties?.state,
  ]
    .map((part) => part?.trim())
    .filter(Boolean);

  return [...new Set(parts)].slice(0, 4).join(", ") || fallback;
}

const MIN_SEARCH_RADIUS_KM = 5;
const MAX_SEARCH_RADIUS_KM = 80;
const INDIA_BBOX = {
  minLongitude: 68.1,
  minLatitude: 6.5,
  maxLongitude: 97.4,
  maxLatitude: 35.7,
};

function isWithinIndiaBounds(latitude: number, longitude: number): boolean {
  return (
    latitude >= INDIA_BBOX.minLatitude &&
    latitude <= INDIA_BBOX.maxLatitude &&
    longitude >= INDIA_BBOX.minLongitude &&
    longitude <= INDIA_BBOX.maxLongitude
  );
}

function clampRadius(radiusKm: number): number {
  return Math.min(MAX_SEARCH_RADIUS_KM, Math.max(MIN_SEARCH_RADIUS_KM, Math.round(radiusKm)));
}

function distanceKm(a: { latitude: number; longitude: number }, b: { latitude: number; longitude: number }): number {
  const earthRadiusKm = 6371;
  const toRadians = (value: number) => (value * Math.PI) / 180;
  const dLat = toRadians(b.latitude - a.latitude);
  const dLng = toRadians(b.longitude - a.longitude);
  const lat1 = toRadians(a.latitude);
  const lat2 = toRadians(b.latitude);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;

  return 2 * earthRadiusKm * Math.asin(Math.sqrt(h));
}

function radiusFromExtent(extent: PhotonFeature["properties"]["extent"]): number | null {
  if (!extent) return null;
  const [minLongitude, maxLatitude, maxLongitude, minLatitude] = extent;
  if (
    !Number.isFinite(minLatitude) ||
    !Number.isFinite(maxLatitude) ||
    !Number.isFinite(minLongitude) ||
    !Number.isFinite(maxLongitude)
  ) {
    return null;
  }

  const diagonalKm = distanceKm(
    { latitude: minLatitude, longitude: minLongitude },
    { latitude: maxLatitude, longitude: maxLongitude },
  );

  return clampRadius((diagonalKm / 2) * 1.2);
}

function fallbackRadius(feature: PhotonFeature): number {
  const value = feature.properties?.osm_value?.toLowerCase();
  const key = feature.properties?.osm_key?.toLowerCase();

  if (value === "city") return 45;
  if (value === "town") return 25;
  if (value === "village") return 12;
  if (value === "suburb" || value === "neighbourhood" || value === "quarter") return 8;
  if (key === "amenity" || key === "building" || key === "tourism") return 5;
  if (feature.properties?.city && !feature.properties?.district) return 18;

  return 15;
}

function searchRadiusKm(feature: PhotonFeature): number {
  const extentRadiusKm = radiusFromExtent(feature.properties?.extent);
  const fallbackRadiusKm = fallbackRadius(feature);

  return Math.max(extentRadiusKm ?? fallbackRadiusKm, fallbackRadiusKm);
}

export async function searchPhotonPlaces(query: string): Promise<PhotonPlace[]> {
  const q = query.trim();
  if (q.length < 2) return [];

  const params = new URLSearchParams({
    q,
    limit: "5",
    bbox: [
      INDIA_BBOX.minLongitude,
      INDIA_BBOX.minLatitude,
      INDIA_BBOX.maxLongitude,
      INDIA_BBOX.maxLatitude,
    ].join(","),
  });

  const response = await fetch(
    `https://photon.komoot.io/api/?${params.toString()}`,
    { headers: { Accept: "application/json" } },
  );

  if (!response.ok) return [];

  const data = (await response.json()) as PhotonResponse;
  const seen = new Set<string>();

  return (data.features ?? [])
    .map((feature): PhotonPlace | null => {
      const [longitude, latitude] = feature.geometry?.coordinates ?? [];
      if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;
      if (!isWithinIndiaBounds(latitude, longitude)) return null;

      const label = compactPlaceLabel(feature, q);
      const id = `${feature.properties?.osm_type ?? "place"}-${feature.properties?.osm_id ?? label}`;
      const dedupeKey = `${label}-${latitude}-${longitude}`;
      if (seen.has(dedupeKey)) return null;
      seen.add(dedupeKey);

      return {
        id,
        label,
        latitude,
        longitude,
        radiusKm: searchRadiusKm(feature),
        category: feature.properties?.osm_key,
      };
    })
    .filter((place): place is PhotonPlace => place !== null);
}
