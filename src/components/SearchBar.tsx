"use client";

import { useEffect, useRef, useState } from 'react';
import { IndianRupee, Loader2, LocateFixed, MapPin, Search } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { PhotonPlace, searchPhotonPlaces } from '@/lib/location/photon';
import { Slider } from '@/components/ui/slider';
import { PRICE_MAX, PRICE_MIN, PRICE_STEP } from '@/components/FilterBar';

type SearchBarProps = {
  variant?: 'hero' | 'navbar';
  autoFocus?: boolean;
  onOpenChange?: (open: boolean) => void;
};

const SearchBar = ({ variant = 'hero', autoFocus = false, onOpenChange }: SearchBarProps) => {
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const [priceOpen, setPriceOpen] = useState(false);
  const [priceRange, setPriceRange] = useState<[number, number]>([PRICE_MIN, PRICE_MAX]);
  const [places, setPlaces] = useState<PhotonPlace[]>([]);
  const [loadingPlaces, setLoadingPlaces] = useState(false);
  const previousSearchOpenRef = useRef(false);
  const router = useRouter();

  useEffect(() => {
    const trimmed = query.trim();
    if (!focused || trimmed.length < 2) {
      setPlaces([]);
      setLoadingPlaces(false);
      return;
    }

    let cancelled = false;
    setLoadingPlaces(true);
    const timeout = window.setTimeout(() => {
      void searchPhotonPlaces(trimmed)
        .then((results) => {
          if (!cancelled) setPlaces(results);
        })
        .catch(() => {
          if (!cancelled) setPlaces([]);
        })
        .finally(() => {
          if (!cancelled) setLoadingPlaces(false);
        });
    }, 350);

    return () => {
      cancelled = true;
      window.clearTimeout(timeout);
    };
  }, [focused, query]);

  const appendPriceParams = (params: URLSearchParams) => {
    if (priceRange[0] > PRICE_MIN) params.set('minPrice', String(priceRange[0]));
    if (priceRange[1] < PRICE_MAX) params.set('maxPrice', String(priceRange[1]));
  };

  const priceLabel =
    priceRange[0] === PRICE_MIN && priceRange[1] === PRICE_MAX
      ? 'Any price'
      : `₹${priceRange[0].toLocaleString('en-IN')} - ₹${priceRange[1].toLocaleString('en-IN')}`;
  const searchOpen = focused || priceOpen;

  useEffect(() => {
    if (previousSearchOpenRef.current === searchOpen) return;
    previousSearchOpenRef.current = searchOpen;
    onOpenChange?.(searchOpen);
  }, [onOpenChange, searchOpen]);

  const closeSearch = () => {
    setFocused(false);
    setPriceOpen(false);
    onOpenChange?.(false);
  };

  const handlePlaceSelect = (place: PhotonPlace) => {
    setQuery(place.label);
    closeSearch();
    const params = new URLSearchParams({
      q: place.label,
      lat: String(place.latitude),
      lng: String(place.longitude),
      radiusKm: String(place.radiusKm),
    });
    appendPriceParams(params);
    router.push(`/listings?${params.toString()}`);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    closeSearch();
  
    const trimmed = query.trim();
    const hasPriceFilter = priceRange[0] > PRICE_MIN || priceRange[1] < PRICE_MAX;
    if (trimmed || hasPriceFilter) {
      if (places[0]) {
        handlePlaceSelect(places[0]);
        return;
      }
      if (trimmed) {
        setLoadingPlaces(true);
        const results = await searchPhotonPlaces(trimmed).catch(() => []);
        setLoadingPlaces(false);
        if (results[0]) {
          handlePlaceSelect(results[0]);
          return;
        }
      }
      const params = new URLSearchParams();
      if (trimmed) params.set('q', trimmed);
      appendPriceParams(params);
      router.push(`/listings?${params.toString()}`);
    }
  };

  const trimmedQuery = query.trim();
  const hasSuggestions = places.length > 0 || loadingPlaces;
  const isNavbar = variant === 'navbar';

  return (
    <div className={`isolate relative z-[1000] w-full ${isNavbar ? 'max-w-xl' : 'max-w-2xl mx-auto'}`}>
      <AnimatePresence>
        {searchOpen && (
          <motion.button
            type="button"
            aria-label="Close search"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={closeSearch}
            className="fixed inset-0 z-[1000] cursor-default"
          />
        )}
      </AnimatePresence>

      <motion.form
        initial={{ opacity: 0, y: 14, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        onSubmit={(e) => void handleSubmit(e)}
        className="relative z-[1001]"
      >
        <div
          className={`flex items-center bg-card rounded-full border p-1.5 transition-all duration-300 ${
            focused
              ? 'border-foreground/20 card-shadow-hover ring-2 ring-teal/15'
              : 'border-border card-shadow'
          }`}
        >
          <div className={`flex min-w-0 flex-1 items-center gap-2 rounded-full sm:gap-3 ${isNavbar ? 'px-2 py-1.5 sm:px-3' : 'px-3 py-2.5 sm:px-4'}`}>
            <div className={`flex flex-shrink-0 items-center justify-center rounded-full bg-teal/10 ${isNavbar ? 'h-8 w-8' : 'h-9 w-9'}`}>
              <MapPin className="h-4 w-4 text-teal" />
            </div>
            <label className="min-w-0 flex-1">
              <span className={`block font-bold uppercase tracking-wide text-foreground ${isNavbar ? 'text-[10px]' : 'text-[11px]'}`}>
                Where
              </span>
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onFocus={() => setFocused(true)}
                onBlur={() => setTimeout(() => setFocused(false), 200)}
                autoFocus={autoFocus}
                placeholder={isNavbar ? 'Search area or landmark' : 'Search area or landmark'}
                className="mt-0.5 w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
              />
            </label>
          </div>
          <div className="relative min-w-0 flex-shrink-0 border-l border-border pl-1 sm:pl-2">
            <button
              type="button"
              onClick={() => {
                setFocused(false);
                setPriceOpen((open) => !open);
              }}
              className={`flex items-center justify-center gap-2 rounded-full px-2 text-left transition-colors hover:bg-secondary sm:px-3 ${isNavbar ? 'h-9 max-w-36 max-[420px]:w-9 max-[420px]:px-0' : 'h-12 max-w-44 max-[420px]:w-10 max-[420px]:px-0'}`}
              aria-expanded={priceOpen}
            >
              <div className={`flex flex-shrink-0 items-center justify-center rounded-full bg-primary/10 ${isNavbar ? 'h-7 w-7' : 'h-8 w-8'}`}>
                <IndianRupee className="h-4 w-4 text-primary" />
              </div>
              <span className="min-w-0 max-[420px]:hidden">
                <span className="block text-[10px] font-bold uppercase tracking-wide text-foreground">Price</span>
                <span className="block truncate text-xs text-muted-foreground">{priceLabel}</span>
              </span>
            </button>
            <AnimatePresence>
              {priceOpen && (
                <motion.div
                  initial={{ opacity: 0, y: -12, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.98 }}
                  transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                  className={`absolute right-0 top-full z-[1002] mt-3 w-72 border border-border bg-card p-4 card-shadow-hover ${isNavbar ? 'rounded-2xl' : 'rounded-3xl'}`}
                >
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <span className="text-sm font-semibold text-foreground">Monthly budget</span>
                    <span className="text-sm font-medium text-muted-foreground">{priceLabel}</span>
                  </div>
                  <div className="px-2 pb-2">
                    <Slider
                      min={PRICE_MIN}
                      max={PRICE_MAX}
                      step={PRICE_STEP}
                      minStepsBetweenThumbs={1}
                      value={priceRange}
                      onValueChange={(value) => {
                        if (value.length === 2) setPriceRange([value[0], value[1]]);
                      }}
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <button
            type="submit"
            className={`flex flex-shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground hover:opacity-90 transition-opacity ${isNavbar ? 'h-9 w-9' : 'h-11 w-11'}`}
            aria-label="Search"
          >
            <Search className={isNavbar ? 'h-4 w-4' : 'h-5 w-5'} />
          </button>
        </div>
      </motion.form>

      <AnimatePresence>
        {focused && hasSuggestions && (
          <motion.div
            initial={{ opacity: 0, y: -12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className={`absolute top-full z-[1002] mt-3 max-h-[26rem] w-full overflow-y-auto border border-border bg-card p-3 card-shadow-hover ${isNavbar ? 'rounded-2xl' : 'rounded-3xl'}`}
          >
            {places.length > 0 ? (
              <div>
                <p className="px-3 pb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Search areas
                </p>
                {places.map((place) => (
                  <button
                    key={place.id}
                    onClick={() => handlePlaceSelect(place)}
                    className="w-full flex items-center gap-3 rounded-2xl px-3 py-3 hover:bg-secondary transition-colors text-left"
                  >
                    <div className="w-11 h-11 rounded-2xl bg-teal/10 flex items-center justify-center">
                      <LocateFixed className="w-5 h-5 text-teal" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-foreground">{place.label}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {place.category ? `${place.category} match` : 'Location match'}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            ) : null}
            {loadingPlaces ? (
              <div className="flex items-center gap-3 rounded-2xl px-3 py-3 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                Searching {trimmedQuery ? `"${trimmedQuery}"` : 'areas'}
              </div>
            ) : null}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default SearchBar;
