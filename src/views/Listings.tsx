"use client";

import { useState, useMemo, useEffect, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import dynamic from 'next/dynamic';
import PGCard from '@/components/PGCard';
import FilterBar, { Filters, PRICE_MAX, PRICE_MIN, defaultFilters } from '@/components/FilterBar';
import { fetchPublicListings } from '@/lib/api/listings';
import { distanceKm, hasCoordinates, listingCoordinates, type Coordinates } from '@/lib/location/geo';
import { MapPin, SearchX } from 'lucide-react';
import { motion } from 'framer-motion';
import { PGListing } from '@/data/mockData';

const ListingsMap = dynamic(() => import('@/components/ListingsMap'), {
  ssr: false,
  loading: () => (
    <div className="h-full w-full bg-secondary animate-pulse" />
  ),
});

const DEFAULT_SEARCH_RADIUS_KM = 18;
const MIN_SEARCH_RADIUS_KM = 3;
const MAX_SEARCH_RADIUS_KM = 100;

function parseCoordinate(value: string | null): number | null {
  if (!value) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function parseRadiusKm(value: string | null): number {
  if (!value) return DEFAULT_SEARCH_RADIUS_KM;
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return DEFAULT_SEARCH_RADIUS_KM;
  return Math.min(MAX_SEARCH_RADIUS_KM, Math.max(MIN_SEARCH_RADIUS_KM, parsed));
}

function parsePrice(value: string | null, fallback: number): number {
  if (!value) return fallback;
  const parsed = Number(value);
  if (!Number.isFinite(parsed)) return fallback;
  return Math.min(PRICE_MAX, Math.max(PRICE_MIN, parsed));
}

function normalizePriceRange(minValue: string | null, maxValue: string | null): [number, number] {
  const minPrice = parsePrice(minValue, PRICE_MIN);
  const maxPrice = parsePrice(maxValue, PRICE_MAX);

  return minPrice <= maxPrice ? [minPrice, maxPrice] : [maxPrice, minPrice];
}

function listingMatchesSearchText(pg: PGListing, query: string | null): boolean {
  const terms = query
    ?.toLowerCase()
    .split(',')
    .map((term) => term.trim())
    .filter(Boolean);

  if (!terms?.length) return false;

  const haystack = [pg.name, pg.address, pg.city].join(' ').toLowerCase();
  return terms.some((term) => haystack.includes(term));
}

function compareListings(a: PGListing, b: PGListing): number {
  return (
    a.name.localeCompare(b.name) ||
    a.address.localeCompare(b.address) ||
    a.id.localeCompare(b.id)
  );
}

const Listings = () => {
  const searchParams = useSearchParams();
  const queryParam = searchParams.get('q');
  const latParam = parseCoordinate(searchParams.get('lat'));
  const lngParam = parseCoordinate(searchParams.get('lng'));
  const minPriceParam = searchParams.get('minPrice');
  const maxPriceParam = searchParams.get('maxPrice');
  const initialRadiusKm = parseRadiusKm(searchParams.get('radiusKm'));
  const initialPriceRange = useMemo(
    () => normalizePriceRange(minPriceParam, maxPriceParam),
    [minPriceParam, maxPriceParam],
  );
  const searchCenter = useMemo<Coordinates | null>(
    () =>
      latParam !== null && lngParam !== null
        ? { latitude: latParam, longitude: lngParam }
        : null,
    [latParam, lngParam],
  );
  const [activeRadiusKm, setActiveRadiusKm] = useState(initialRadiusKm);
  const [activeSearchCenter, setActiveSearchCenter] = useState<Coordinates | null>(searchCenter);
  const [filters, setFilters] = useState<Filters>({
    ...defaultFilters,
    priceRange: initialPriceRange,
  });
  const [apiListings, setApiListings] = useState<PGListing[]| null>(null);
  const searchLabel = queryParam;

  useEffect(() => {
    setActiveSearchCenter(searchCenter);
    setActiveRadiusKm(initialRadiusKm);
    setFilters((currentFilters) => ({
      ...currentFilters,
      priceRange: initialPriceRange,
    }));
  }, [initialPriceRange, initialRadiusKm, queryParam, searchCenter]);

  const handleMapViewportChange = useCallback((nextCenter: Coordinates, nextRadiusKm: number) => {
    const roundedRadiusKm = Math.ceil(nextRadiusKm / 5) * 5;
    const nextParsedRadiusKm = parseRadiusKm(String(roundedRadiusKm));
    setActiveSearchCenter((currentCenter) => {
      if (
        currentCenter &&
        distanceKm(currentCenter, nextCenter) < 0.2
      ) {
        return currentCenter;
      }
      return nextCenter;
    });
    setActiveRadiusKm((currentRadiusKm) => (
      nextParsedRadiusKm !== currentRadiusKm ? nextParsedRadiusKm : currentRadiusKm
    ));
  }, []);

  useEffect(() => {
    let cancelled = false;
    void fetchPublicListings({
      latitude: activeSearchCenter?.latitude,
      longitude: activeSearchCenter?.longitude,
      radiusKm: activeSearchCenter ? activeRadiusKm : null,
    }).then((rows) => {
      if (!cancelled) setApiListings(rows);
    });
    return () => {
      cancelled = true;
    };
  }, [activeRadiusKm, activeSearchCenter]);

  const filtered = useMemo(() => {
    const baseListings = apiListings ?? [];
    const rows = baseListings.filter((pg) => {
      if (filters.gender && pg.gender !== filters.gender) return false;
      if (filters.roomType && !pg.roomTypes.includes(filters.roomType)) return false;
      if (pg.price < filters.priceRange[0] || pg.price > filters.priceRange[1]) return false;
      if (filters.amenities.length > 0 && !filters.amenities.every((a) => pg.amenities.includes(a))) return false;
      if (activeSearchCenter) {
        if (hasCoordinates(pg)) {
          return distanceKm(activeSearchCenter, listingCoordinates(pg)) <= activeRadiusKm;
        }
        return listingMatchesSearchText(pg, queryParam);
      }
      if (queryParam) return listingMatchesSearchText(pg, queryParam);
      return true;
    });

    return [...rows].sort(compareListings);
  }, [filters, apiListings, activeSearchCenter, queryParam, activeRadiusKm]);

  return (
    <div className="pb-20 md:pb-0">
      <div className="container py-6">
        <div className="flex items-center gap-2 mb-4">
          <MapPin className="w-5 h-5 text-teal" />
          <h1 className="text-xl font-display font-bold text-foreground">
            {searchLabel ? `PGs near ${searchLabel}` : 'All Listings'}
          </h1>
          <span className="text-sm font-medium text-primary bg-primary/10 px-2 py-0.5 rounded-full">{filtered.length} results</span>
        </div>

        <FilterBar filters={filters} onChange={setFilters} />

        <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Listings */}
          <div className="lg:col-span-2">
            {filtered.length === 0 ? (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-20"
              >
                <SearchX className="w-12 h-12 mx-auto mb-3 text-muted-foreground" aria-hidden />
                <h3 className="font-display font-semibold text-foreground text-lg">No PGs found</h3>
                <p className="text-sm text-muted-foreground mt-1">Try adjusting your filters</p>
              </motion.div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                {filtered.map((pg, i) => (
                  <PGCard key={pg.id} listing={pg} index={i} />
                ))}
              </div>
            )}
          </div>

          <div className="hidden lg:block">
            <div className="sticky top-20 h-[calc(100vh-6rem)] overflow-hidden rounded-2xl border border-border bg-card card-shadow">
              <ListingsMap
                listings={filtered}
                searchCenter={activeSearchCenter}
                searchLabel={searchLabel}
                radiusKm={activeRadiusKm}
                onViewportChange={handleMapViewportChange}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Listings;
