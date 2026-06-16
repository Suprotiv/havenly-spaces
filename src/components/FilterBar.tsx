import { useState } from 'react';
import { SlidersHorizontal, X } from 'lucide-react';
import { allAmenities, getAmenityIcon } from '@/lib/amenityCityCategoryIcons';
import { motion, AnimatePresence } from 'framer-motion';

export interface Filters {
  priceRange: [number, number];
  gender: string | null;
  amenities: string[];
  roomType: string | null;
}

const defaultFilters: Filters = {
  priceRange: [0, 20000],
  gender: null,
  amenities: [],
  roomType: null,
};

interface FilterBarProps {
  filters: Filters;
  onChange: (filters: Filters) => void;
}

const FilterBar = ({ filters, onChange }: FilterBarProps) => {
  const [open, setOpen] = useState(false);

  const genderOptions = [
    { value: 'boys', label: 'Boys' },
    { value: 'girls', label: 'Girls' },
    { value: 'coliving', label: 'Co-living' },
  ];

  const roomOptions = ['Single', 'Double', 'Triple'];

  const activeCount = [
    filters.gender,
    filters.roomType,
    filters.amenities.length > 0 ? true : null,
    filters.priceRange[0] > 0 || filters.priceRange[1] < 20000 ? true : null,
  ].filter(Boolean).length;

  const reset = () => onChange(defaultFilters);

  const toggleAmenity = (amenity: string) => {
    const next = filters.amenities.includes(amenity)
      ? filters.amenities.filter((a) => a !== amenity)
      : [...filters.amenities, amenity];
    onChange({ ...filters, amenities: next });
  };

  return (
    <div>
      <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-hide">
        <button
          onClick={() => setOpen(!open)}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-full border text-sm font-medium transition-all flex-shrink-0 ${
            activeCount > 0
              ? 'bg-primary text-primary-foreground border-primary'
              : 'bg-card text-foreground border-border hover:border-foreground/30'
          }`}
        >
          <SlidersHorizontal className="w-4 h-4" />
          Filters
          {activeCount > 0 && (
            <span className="w-5 h-5 rounded-full bg-primary-foreground text-primary text-xs flex items-center justify-center">
              {activeCount}
            </span>
          )}
        </button>

        {genderOptions.map((g) => (
          <button
            key={g.value}
            onClick={() => onChange({ ...filters, gender: filters.gender === g.value ? null : g.value })}
            className={`px-4 py-2.5 rounded-full border text-sm font-medium transition-all flex-shrink-0 ${
              filters.gender === g.value
                ? 'bg-primary text-primary-foreground border-primary'
                : 'bg-card text-foreground border-border hover:border-foreground/30'
            }`}
          >
            {g.label}
          </button>
        ))}

        {roomOptions.map((r) => (
          <button
            key={r}
            onClick={() => onChange({ ...filters, roomType: filters.roomType === r ? null : r })}
            className={`px-4 py-2.5 rounded-full border text-sm font-medium transition-all flex-shrink-0 ${
              filters.roomType === r
                ? 'bg-primary text-primary-foreground border-primary'
                : 'bg-card text-foreground border-border hover:border-foreground/30'
            }`}
          >
            {r}
          </button>
        ))}
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="overflow-hidden"
          >
            <div className="pt-4 pb-2 space-y-5">
              <div>
                <h4 className="text-sm font-semibold text-foreground mb-3">Price Range</h4>
                <div className="flex items-center gap-4">
                  <div className="flex-1">
                    <label className="text-xs text-muted-foreground">Min ₹</label>
                    <input
                      type="number"
                      value={filters.priceRange[0]}
                      onChange={(e) =>
                        onChange({ ...filters, priceRange: [Number(e.target.value), filters.priceRange[1]] })
                      }
                      className="w-full mt-1 px-3 py-2 rounded-xl border border-border bg-card text-foreground text-sm focus:outline-none focus:border-black dark:focus:border-white focus:ring-1 focus:ring-black dark:focus:ring-white focus:ring-offset-0"
                      step={500}
                    />
                  </div>
                  <span className="text-muted-foreground mt-5">—</span>
                  <div className="flex-1">
                    <label className="text-xs text-muted-foreground">Max ₹</label>
                    <input
                      type="number"
                      value={filters.priceRange[1]}
                      onChange={(e) =>
                        onChange({ ...filters, priceRange: [filters.priceRange[0], Number(e.target.value)] })
                      }
                      className="w-full mt-1 px-3 py-2 rounded-xl border border-border bg-card text-foreground text-sm focus:outline-none focus:border-black dark:focus:border-white focus:ring-1 focus:ring-black dark:focus:ring-white focus:ring-offset-0"
                      step={500}
                    />
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-sm font-semibold text-foreground mb-3">Amenities</h4>
                <div className="flex flex-wrap gap-2">
                  {allAmenities.map((amenity) => {
                    const AmIcon = getAmenityIcon(amenity);
                    return (
                      <button
                        key={amenity}
                        onClick={() => toggleAmenity(amenity)}
                        className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium transition-all ${
                          filters.amenities.includes(amenity)
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
                        }`}
                      >
                        <AmIcon className="w-3.5 h-3.5 shrink-0" aria-hidden />
                        {amenity}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={reset}
                  className="flex items-center gap-1 px-4 py-2 rounded-xl text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  <X className="w-4 h-4" /> Clear all
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default FilterBar;
export { defaultFilters };
