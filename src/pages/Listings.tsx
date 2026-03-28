import { useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import PGCard from '@/components/PGCard';
import FilterBar, { Filters, defaultFilters } from '@/components/FilterBar';
import { pgListings } from '@/data/mockData';
import { MapPin } from 'lucide-react';
import { motion } from 'framer-motion';

const Listings = () => {
  const [searchParams] = useSearchParams();
  const cityParam = searchParams.get('city');
  const [filters, setFilters] = useState<Filters>(defaultFilters);

  const filtered = useMemo(() => {
    return pgListings.filter((pg) => {
      if (cityParam && pg.city.toLowerCase() !== cityParam.toLowerCase()) return false;
      if (filters.gender && pg.gender !== filters.gender) return false;
      if (filters.roomType && !pg.roomTypes.includes(filters.roomType)) return false;
      if (pg.price < filters.priceRange[0] || pg.price > filters.priceRange[1]) return false;
      if (filters.amenities.length > 0 && !filters.amenities.every((a) => pg.amenities.includes(a))) return false;
      return true;
    });
  }, [filters, cityParam]);

  return (
    <div className="pb-20 md:pb-0">
      <div className="container py-6">
        <div className="flex items-center gap-2 mb-4">
          <MapPin className="w-5 h-5 text-primary" />
          <h1 className="text-xl font-display font-bold text-foreground">
            {cityParam ? `PGs in ${cityParam}` : 'All Listings'}
          </h1>
          <span className="text-sm text-muted-foreground">({filtered.length} results)</span>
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
                <p className="text-4xl mb-3">🏠</p>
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

          {/* Map Placeholder */}
          <div className="hidden lg:block">
            <div className="sticky top-20 h-[calc(100vh-6rem)] rounded-2xl bg-secondary border border-border overflow-hidden">
              <div className="w-full h-full flex flex-col items-center justify-center gap-3 text-muted-foreground">
                <MapPin className="w-10 h-10" />
                <p className="text-sm font-medium">Interactive Map</p>
                <p className="text-xs text-center px-6">Connect Mapbox API to enable the interactive map view</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Listings;
