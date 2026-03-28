import { motion } from 'framer-motion';
import SearchBar from '@/components/SearchBar';
import PGCard from '@/components/PGCard';
import { Link } from 'react-router-dom';
import { pgListings, cities, categories } from '@/data/mockData';
import { ArrowRight, Shield, Star, Zap, MapPin } from 'lucide-react';
import heroImage from '@/assets/hero-coliving.jpg';

const Index = () => {
  const trending = pgListings.slice(0, 4);

  return (
    <div className="pb-20 md:pb-0">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <img src={heroImage} alt="Co-living space" className="w-full h-full object-cover" width={1920} height={1080} />
          <div className="absolute inset-0 bg-gradient-to-b from-foreground/60 via-foreground/40 to-background" />
        </div>
        <div className="relative container py-24 md:py-36">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-2xl"
          >
            <h1 className="text-4xl md:text-6xl font-display font-bold text-card leading-tight">
              Find your perfect <span className="text-gradient-primary">second home</span>
            </h1>
            <p className="mt-4 text-lg text-card/80 max-w-lg">
              Discover PGs, hostels & co-living spaces trusted by thousands of students and young professionals.
            </p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="mt-8"
          >
            <SearchBar />
          </motion.div>
        </div>
      </section>

      {/* Categories */}
      <section className="container py-12">
        <h2 className="text-2xl font-display font-bold text-foreground">Browse by category</h2>
        <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {categories.map((cat, i) => (
            <motion.div
              key={cat.name}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
            >
              <Link
                to="/listings"
                className="flex flex-col items-center gap-2 p-5 rounded-2xl bg-card border border-border card-shadow hover:card-shadow-hover hover:scale-[1.03] transition-all duration-300"
              >
                <span className="text-3xl">{cat.icon}</span>
                <span className="text-sm font-medium text-foreground text-center">{cat.name}</span>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Trending */}
      <section className="container py-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-display font-bold text-foreground">Trending PGs</h2>
          <Link to="/listings" className="flex items-center gap-1 text-sm font-medium text-primary hover:underline">
            View all <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {trending.map((pg, i) => (
            <PGCard key={pg.id} listing={pg} index={i} />
          ))}
        </div>
      </section>

      {/* Featured Cities */}
      <section className="container py-12">
        <h2 className="text-2xl font-display font-bold text-foreground mb-6">Explore cities</h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {cities.map((city, i) => (
            <motion.div
              key={city.name}
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.05 }}
            >
              <Link
                to={`/listings?city=${encodeURIComponent(city.name)}`}
                className="flex flex-col items-center gap-2 p-5 rounded-2xl bg-card border border-border card-shadow hover:card-shadow-hover hover:scale-[1.03] transition-all duration-300"
              >
                <span className="text-3xl">{city.emoji}</span>
                <span className="text-sm font-semibold text-foreground">{city.name}</span>
                <span className="text-xs text-muted-foreground">{city.count}+ PGs</span>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Why choose us */}
      <section className="container py-16">
        <h2 className="text-2xl font-display font-bold text-foreground text-center mb-10">
          Why choose StayNest?
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { icon: Shield, title: 'Verified Listings', desc: 'Every PG is personally verified for quality, safety, and hygiene standards.' },
            { icon: Zap, title: 'Instant Booking', desc: 'Book your visit or reserve a room in just a few taps. No waiting.' },
            { icon: Star, title: 'Real Reviews', desc: 'Honest reviews from real residents help you make the right choice.' },
          ].map((item, i) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="text-center p-8 rounded-2xl bg-card border border-border card-shadow"
            >
              <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto">
                <item.icon className="w-7 h-7 text-primary" />
              </div>
              <h3 className="mt-4 font-display font-semibold text-foreground text-lg">{item.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-card">
        <div className="container py-10">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                <span className="text-primary-foreground font-display font-bold text-sm">S</span>
              </div>
              <span className="font-display font-bold text-lg text-foreground">StayNest</span>
            </div>
            <div className="flex items-center gap-6 text-sm text-muted-foreground">
              <a href="#" className="hover:text-foreground transition-colors">About</a>
              <a href="#" className="hover:text-foreground transition-colors">Help</a>
              <a href="#" className="hover:text-foreground transition-colors">Privacy</a>
              <a href="#" className="hover:text-foreground transition-colors">Terms</a>
            </div>
            <p className="text-xs text-muted-foreground">© 2026 StayNest. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Index;
