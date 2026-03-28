import { useState } from 'react';
import { Search, MapPin } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { cities } from '@/data/mockData';
import { motion, AnimatePresence } from 'framer-motion';

const SearchBar = () => {
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const navigate = useNavigate();

  const filteredCities = cities.filter((c) =>
    c.name.toLowerCase().includes(query.toLowerCase())
  );

  const handleSelect = (city: string) => {
    setQuery(city);
    setFocused(false);
    navigate(`/listings?city=${encodeURIComponent(city)}`);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      navigate(`/listings?city=${encodeURIComponent(query.trim())}`);
    }
  };

  return (
    <div className="relative w-full max-w-xl mx-auto">
      <form onSubmit={handleSubmit} className="relative">
        <div className={`flex items-center bg-card rounded-2xl border transition-all duration-300 ${
          focused ? 'border-primary shadow-lg ring-4 ring-primary/10' : 'border-border card-shadow'
        }`}>
          <MapPin className="w-5 h-5 text-muted-foreground ml-4 flex-shrink-0" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setFocused(true)}
            onBlur={() => setTimeout(() => setFocused(false), 200)}
            placeholder="Search by city, area, or college..."
            className="flex-1 px-3 py-4 bg-transparent text-foreground placeholder:text-muted-foreground text-sm focus:outline-none"
          />
          <button
            type="submit"
            className="m-1.5 p-2.5 rounded-xl bg-primary text-primary-foreground hover:opacity-90 transition-opacity"
          >
            <Search className="w-5 h-5" />
          </button>
        </div>
      </form>

      <AnimatePresence>
        {focused && filteredCities.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="absolute top-full mt-2 w-full bg-card rounded-2xl border border-border card-shadow overflow-hidden z-50"
          >
            {filteredCities.map((city) => (
              <button
                key={city.name}
                onClick={() => handleSelect(city.name)}
                className="w-full flex items-center gap-3 px-4 py-3 hover:bg-secondary transition-colors text-left"
              >
                <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center text-lg">
                  {city.emoji}
                </div>
                <div>
                  <p className="text-sm font-medium text-foreground">{city.name}</p>
                  <p className="text-xs text-muted-foreground">{city.count}+ PGs available</p>
                </div>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default SearchBar;
