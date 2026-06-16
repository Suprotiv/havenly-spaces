export type NominatimPlace = {
  id: string;
  label: string;
  shortLabel: string;
  latitude: number;
  longitude: number;
  category?: string;
};

type RawNominatimPlace = {
  place_id?: number;
  osm_type?: string;
  osm_id?: number;
  display_name?: string;
  name?: string;
  lat?: string;
  lon?: string;
  type?: string;
  address?: {
    city?: string;
    town?: string;
    village?: string;
    suburb?: string;
    neighbourhood?: string;
    state_district?: string;
    state?: string;
  };
};

function compactLabel(place: RawNominatimPlace): string {
  const address = place.address;
  const parts = [
    place.name,
    address?.suburb ?? address?.neighbourhood,
    address?.city ?? address?.town ?? address?.village ?? address?.state_district,
    address?.state,
  ]
    .map((part) => part?.trim())
    .filter(Boolean);

  return [...new Set(parts)].slice(0, 3).join(", ");
}

export async function searchPlaces(query: string): Promise<NominatimPlace[]> {
  const q = query.trim();
  if (q.length < 2) return [];

  const params = new URLSearchParams({
    q,
    format: "jsonv2",
    addressdetails: "1",
    limit: "6",
    countrycodes: "in",
  });

  const res = await fetch(`https://nominatim.openstreetmap.org/search?${params.toString()}`, {
    headers: { Accept: "application/json" },
  });

  if (!res.ok) return [];

  const rows = (await res.json()) as RawNominatimPlace[];
  return rows
    .map((row): NominatimPlace | null => {
      const latitude = Number(row.lat);
      const longitude = Number(row.lon);
      if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;

      const fallbackLabel = row.display_name ?? q;
      return {
        id: `${row.osm_type ?? "place"}-${row.osm_id ?? row.place_id ?? fallbackLabel}`,
        label: fallbackLabel,
        shortLabel: compactLabel(row) || fallbackLabel.split(",").slice(0, 3).join(","),
        latitude,
        longitude,
        category: row.type,
      };
    })
    .filter((place): place is NominatimPlace => place !== null);
}
