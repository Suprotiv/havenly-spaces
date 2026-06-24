"use client";

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import SearchBar from '@/components/SearchBar';
import PGCard from '@/components/PGCard';
import Link from 'next/link';
import { cities, categories, PGListing } from '@/data/mockData';
import { fetchPublicListings } from '@/lib/api/listings';
import { CityLogo } from '@/components/CityLogo';
import { categoryIcons } from '@/lib/amenityCityCategoryIcons';
import { ArrowRight, Shield, Star, Zap } from 'lucide-react';
import heroImageData from '@/assets/hero-coliving.jpg';
const heroImage = typeof heroImageData === 'string' ? heroImageData : heroImageData.src;

const Index = () => {
  const [apiListings, setApiListings] = useState<PGListing[] | null>(null);

  useEffect(() => {
    void fetchPublicListings(null).then((rows) => setApiListings(rows));
  }, []);

  const trending = (apiListings ?? []).slice(0, 4);

  return (
    <div className="pb-20 md:pb-0">
      {/* Hero */}
      <section className="relative z-20 overflow-visible bg-background">
        <div className="grid lg:grid-cols-2 lg:min-h-[min(660px,88vh)]">
          {/* Text panel */}
          <div className="order-2 lg:order-1 flex flex-col justify-center px-6 py-14 sm:px-8 sm:py-16 md:py-20 lg:pl-12 lg:pr-8 xl:pl-16 xl:pr-12 2xl:pl-[max(3rem,calc((100vw-87.5rem)/2+1.5rem))] lg:border-r lg:border-border">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55 }}
              className="max-w-xl"
            >
              {/* Teal label pill */}
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-teal/10 text-teal text-xs font-semibold tracking-wide uppercase mb-5">
                <span className="w-1.5 h-1.5 rounded-full bg-teal inline-block" />
                StayNest
              </span>
              <h1 className="text-4xl sm:text-5xl xl:text-[3.25rem] font-display font-bold text-foreground leading-[1.08]">
                Your second home
                <span className="block mt-2 text-primary font-bold">
                  in a new city.
                </span>
              </h1>
              <p className="mt-6 text-base sm:text-lg text-muted-foreground leading-relaxed max-w-md">
                Professionally listed PGs, hostels, and co-living—browse with confidence, book without the noise.
              </p>
              {/* Trust badges */}
              <div className="flex flex-wrap items-center gap-4 mt-6">
                <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                  <Shield className="w-4 h-4 text-teal" />
                  Verified Listings
                </span>
                <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                  <Star className="w-4 h-4 text-accent" />
                  Real Reviews
                </span>
                <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                  <Zap className="w-4 h-4 text-primary" />
                  Instant Booking
                </span>
              </div>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.45 }}
              className="mt-8 max-w-xl w-full"
            >
              <SearchBar />
            </motion.div>
          </div>
          {/* Image panel */}
          <div className="order-1 lg:order-2 relative min-h-[240px] overflow-hidden sm:min-h-[320px] lg:min-h-full">
            <img
              src={heroImage}
              alt="Co-living space"
              className="absolute inset-0 w-full h-full object-cover"
              width={1920}
              height={1080}
            />
            {/* Subtle teal-navy gradient at bottom for mobile legibility */}
            <div className="absolute inset-0 bg-gradient-to-t from-foreground/30 via-transparent to-transparent lg:hidden" aria-hidden />
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="container py-12">
        <h2 className="text-2xl font-display font-bold text-foreground">Browse by category</h2>
        <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {categories.map((cat, i) => {
            const CatIcon = categoryIcons[cat.iconKey];
            return (
              <motion.div
                key={cat.name}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
              >
                <Link
                  href="/listings"
                  className="group flex flex-col items-center gap-2.5 p-5 rounded-2xl bg-card border border-border card-shadow hover:card-shadow-hover hover:border-teal/30 hover:bg-teal/5 transition-all duration-300"
                >
                  <div className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center group-hover:bg-teal/10 transition-colors">
                    <CatIcon className="w-5 h-5 text-foreground group-hover:text-teal transition-colors" aria-hidden />
                  </div>
                  <span className="text-sm font-medium text-foreground text-center">{cat.name}</span>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Trending */}
      <section className="container py-12">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-display font-bold text-foreground">Trending PGs</h2>
          <Link href="/listings" className="flex items-center gap-1 text-sm font-medium text-teal hover:text-teal/80 transition-colors">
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
          {cities.map((city, i) => {
            return (
              <motion.div
                key={city.name}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.05 }}
              >
                <Link
                  href="/listings"
                  className="group flex flex-col items-center gap-2 p-5 rounded-2xl bg-card border border-border card-shadow hover:card-shadow-hover hover:border-primary/30 transition-all duration-300"
                >
                  <CityLogo cityName={city.name} imageClassName="w-8 h-8 object-contain group-hover:scale-110 transition-transform duration-300" />
                  <span className="text-sm font-semibold text-foreground">{city.name}</span>
                  <span className="text-xs font-medium text-primary">{city.count}+ PGs</span>
                </Link>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Why choose us */}
      <section className="bg-secondary/70 py-14 sm:py-16">
        <div className="container">
          <div className="flex flex-col gap-10 items-center">
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.45 }}
              className="max-w-md"
            >
              <span className="inline-flex items-center text-center gap-1.5 px-3 py-1 rounded-full bg-teal/10 text-teal text-xs font-semibold tracking-wide uppercase mb-4">
                <span className="w-1.5 h-1.5 rounded-full bg-teal  text-center" />
                Why StayNest
              </span>
              <h2 className="text-2xl sm:text-2xl font-display text-center font-bold text-foreground">
                A simpler way to find your next stay.
              </h2>
              <p className="mt-3 text-sm sm:text-base text-muted-foreground leading-relaxed text-center">
                Built for students and young professionals who need verified rooms, clear details, and fewer dead-end calls.
              </p>
            </motion.div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {[
                { icon: Shield, title: 'Verified Listings', desc: 'Quality, safety, and hygiene details checked before a PG goes live.', color: 'teal' },
                { icon: Zap, title: 'Instant Booking', desc: 'Shortlist, schedule visits, or reserve a room without waiting around.', color: 'primary' },
                { icon: Star, title: 'Real Reviews', desc: 'Resident feedback helps you compare each stay with more confidence.', color: 'accent' },
              ].map((item, i) => (
                <motion.div
                  key={item.title}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.08, duration: 0.4 }}
                  className="group h-full rounded-2xl bg-card border border-border p-5 card-shadow hover:card-shadow-hover hover:border-teal/30 transition-all duration-300"
                >
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center mb-4 transition-colors ${
                    item.color === 'teal' ? 'bg-teal/10 group-hover:bg-teal/15' :
                    item.color === 'primary' ? 'bg-primary/10 group-hover:bg-primary/15' :
                    'bg-accent/15 group-hover:bg-accent/20'
                  }`}>
                    <item.icon className={`w-5 h-5 ${
                      item.color === 'teal' ? 'text-teal' :
                      item.color === 'primary' ? 'text-primary' :
                      'text-accent'
                    }`} />
                  </div>
                  <h3 className="font-display font-semibold text-foreground text-base">{item.title}</h3>
                  <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Index;
