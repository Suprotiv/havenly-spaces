"use client";

import { useEffect, useState } from 'react';
import { Loader2, LocateFixed, MapPin, Search } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { PhotonPlace, searchPhotonPlaces } from '@/lib/location/photon';

type SearchBarProps = {
  variant?: 'hero' | 'navbar';
  autoFocus?: boolean;
};

const SearchBar = ({ variant = 'hero', autoFocus = false }: SearchBarProps) => {
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const [places, setPlaces] = useState<PhotonPlace[]>([]);
  const [loadingPlaces, setLoadingPlaces] = useState(false);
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

  const handlePlaceSelect = (place: PhotonPlace) => {
    setQuery(place.label);
    setFocused(false);
    const params = new URLSearchParams({
      q: place.label,
      lat: String(place.latitude),
      lng: String(place.longitude),
      radiusKm: String(place.radiusKm),
    });
    router.push(`/listings?${params.toString()}`);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      const trimmed = query.trim();
      if (places[0]) {
        handlePlaceSelect(places[0]);
        return;
      }
      setLoadingPlaces(true);
      const results = await searchPhotonPlaces(trimmed).catch(() => []);
      setLoadingPlaces(false);
      if (results[0]) {
        handlePlaceSelect(results[0]);
        return;
      }
      router.push(`/listings?q=${encodeURIComponent(trimmed)}`);
    }
  };

  const trimmedQuery = query.trim();
  const hasSuggestions = places.length > 0 || loadingPlaces;
  const isNavbar = variant === 'navbar';

  return (
    <div className={`relative w-full ${isNavbar ? 'max-w-md' : 'max-w-xl mx-auto'}`}>
      <form onSubmit={(e) => void handleSubmit(e)} className="relative">
        <div
          className={`flex items-center bg-card rounded-full border p-1.5 transition-all duration-300 ${
            focused
              ? 'border-foreground/20 card-shadow-hover ring-2 ring-teal/15'
              : 'border-border card-shadow'
          }`}
        >
          <div className={`flex min-w-0 flex-1 items-center gap-3 rounded-full ${isNavbar ? 'px-3 py-1.5' : 'px-4 py-2.5'}`}>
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
          <button
            type="submit"
            className={`flex flex-shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground hover:opacity-90 transition-opacity ${isNavbar ? 'h-9 w-9' : 'h-11 w-11'}`}
            aria-label="Search"
          >
            <Search className={isNavbar ? 'h-4 w-4' : 'h-5 w-5'} />
          </button>
        </div>
      </form>

      <AnimatePresence>
        {focused && hasSuggestions && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className={`absolute top-full z-50 mt-3 max-h-[26rem] w-full overflow-y-auto border border-border bg-card p-3 card-shadow-hover ${isNavbar ? 'rounded-2xl' : 'rounded-3xl'}`}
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
