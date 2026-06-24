"use client";

import { useParams } from 'next/navigation';
import Link from 'next/link';
import { pgListings, type PGListing } from '@/data/mockData';
import { fetchPublicListingById } from '@/lib/api/listings';
import { getAmenityIcon } from '@/lib/amenityCityCategoryIcons';
import { ArrowLeft, Star, MapPin, Heart, Share2, ChevronRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';
import { ListingInquiryDialogs } from '@/components/pg/ListingInquiryDialogs';
import { ListingReviews } from '@/components/pg/ListingReviews';
import { MessageUserButton } from '@/components/messaging/MessageUserButton';

import pgRoom1 from '@/assets/pg-room-1.jpg';
import pgRoom2 from '@/assets/pg-room-2.jpg';
import pgRoom3 from '@/assets/pg-room-3.jpg';
import pgRoom4 from '@/assets/pg-room-4.jpg';

const galleryImageData = [pgRoom1, pgRoom2, pgRoom3, pgRoom4];
const galleryImages = galleryImageData.map((img) =>
  typeof img === 'string' ? img : img.src
);

const PGDetail = () => {
  const params = useParams();
  const id = params?.id as string;
  const [pg, setPg] = useState<PGListing | null | undefined>(undefined);
  const [activeImage, setActiveImage] = useState(0);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    let cancelled = false;
    if (!id) {
      setPg(null);
      return;
    }
    void (async () => {
      const fromApi = await fetchPublicListingById(id);
      if (cancelled) return;
      if (fromApi) {
        setPg(fromApi);
        return;
      }
      setPg(pgListings.find((p) => p.id === id) ?? null);
    })();
    return () => {
      cancelled = true;
    };
  }, [id]);

  useEffect(() => {
    setActiveImage(0);
  }, [pg?.id]);

  if (pg === undefined) {
    return (
      <div className="container py-20 text-center text-muted-foreground">
        Loading…
      </div>
    );
  }

  if (!pg) {
    return (
      <div className="container py-20 text-center">
        <h2 className="text-2xl font-display font-bold text-foreground">PG not found</h2>
        <Link href="/listings" className="text-primary mt-4 inline-block hover:underline">
          Browse all listings
        </Link>
      </div>
    );
  }

  const genderLabel = pg.gender === 'coliving' ? 'Co-living' : pg.gender === 'boys' ? 'Boys Only' : 'Girls Only';

  const displayImages = pg.images.length > 0 ? pg.images : galleryImages;

  return (
    <div className="pb-24 md:pb-20">
      {/* Top bar */}
      <div className="container py-4 flex items-center justify-between">
        <Link href="/listings" className="flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back
        </Link>
        <div className="flex items-center gap-2">
          <button className="p-2 rounded-full hover:bg-secondary transition-colors">
            <Share2 className="w-5 h-5 text-foreground" />
          </button>
          <button
            onClick={() => setSaved(!saved)}
            className="p-2 rounded-full hover:bg-secondary transition-colors"
          >
            <Heart className={`w-5 h-5 ${saved ? 'fill-primary text-primary' : 'text-foreground'}`} />
          </button>
        </div>
      </div>

      {/* Image Gallery */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="container"
      >
        <div className="grid grid-cols-1 md:grid-cols-4 gap-2 rounded-2xl overflow-hidden">
          <div className="md:col-span-2 md:row-span-2">
            <img
              src={displayImages[activeImage]}
              alt={pg.name}
              className="w-full h-64 md:h-full object-cover cursor-pointer hover:opacity-95 transition-opacity"
              width={800}
              height={600}
            />
          </div>
          {displayImages.filter((_, i) => i !== activeImage).slice(0, 2).map((img, i) => (
            <div key={i} className="hidden md:block">
              <img
                src={img}
                alt={`${pg.name} view ${i + 2}`}
                onClick={() => setActiveImage(displayImages.indexOf(img))}
                className="w-full h-full object-cover cursor-pointer hover:opacity-90 transition-opacity"
                loading="lazy"
                width={800}
                height={600}
              />
            </div>
          ))}
        </div>
        {/* Mobile image dots */}
        <div className="flex items-center justify-center gap-2 mt-3 md:hidden">
          {displayImages.map((_, i) => (
            <button
              key={i}
              onClick={() => setActiveImage(i)}
              className={`w-2 h-2 rounded-full transition-all ${
                i === activeImage ? 'bg-primary w-6' : 'bg-border'
              }`}
            />
          ))}
        </div>
      </motion.div>

      {/* Content */}
      <div className="container mt-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h1 className="text-2xl md:text-3xl font-display font-bold text-foreground">{pg.name}</h1>
                  <div className="flex items-center gap-2 mt-2 text-sm text-muted-foreground">
                    <MapPin className="w-4 h-4" />
                    <span>{pg.address}, {pg.city}</span>
                  </div>
                </div>
                <div className="flex items-center gap-1 bg-accent/15 px-3 py-1.5 rounded-xl flex-shrink-0">
                  <Star className="w-4 h-4 fill-accent text-accent" />
                  <span className="font-semibold text-foreground">{pg.rating}</span>
                  <span className="text-xs text-muted-foreground">({pg.reviewCount})</span>
                </div>
              </div>

              <div className="flex items-center gap-2 mt-4 flex-wrap">
                <span className="px-3 py-1.5 rounded-full bg-primary text-primary-foreground text-sm font-medium">
                  {genderLabel}
                </span>
                {pg.roomTypes.map((r) => (
                  <span key={r} className="px-3 py-1.5 rounded-full bg-teal/10 text-teal border border-teal/20 text-sm font-medium">
                    {r}
                  </span>
                ))}
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
              <h2 className="text-lg font-display font-semibold text-foreground mb-3">About this place</h2>
              <p className="text-sm text-muted-foreground leading-relaxed">{pg.description}</p>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
              <h2 className="text-lg font-display font-semibold text-foreground mb-4">Amenities</h2>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {pg.amenities.map((amenity) => {
                  const AmIcon = getAmenityIcon(amenity);
                  return (
                    <div key={amenity} className="flex items-center gap-3 p-3 rounded-xl bg-teal/5 border border-teal/15">
                      <AmIcon className="w-5 h-5 text-teal shrink-0" aria-hidden />
                      <span className="text-sm font-medium text-foreground">{amenity}</span>
                    </div>
                  );
                })}
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
              <h2 className="text-lg font-display font-semibold text-foreground mb-3">House Rules</h2>
              <ul className="space-y-2">
                {pg.houseRules.map((rule) => (
                  <li key={rule} className="flex items-center gap-2 text-sm text-muted-foreground">
                    <ChevronRight className="w-4 h-4 text-primary flex-shrink-0" />
                    {rule}
                  </li>
                ))}
              </ul>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
              <h2 className="text-lg font-display font-semibold text-foreground mb-3">Nearby Places</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {pg.nearbyPlaces.map((place) => (
                  <div key={place.name} className="flex items-center justify-between p-3 rounded-xl bg-secondary border border-border">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-teal" />
                      <span className="text-sm text-foreground">{place.name}</span>
                    </div>
                    <span className="text-xs text-muted-foreground">{place.distance}</span>
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
              <ListingReviews
                listingId={pg.id}
                listingTitle={pg.name}
                onSummaryChange={(summary) => {
                  setPg((current) =>
                    current
                      ? {
                          ...current,
                          rating: summary.rating,
                          reviewCount: summary.reviewCount,
                        }
                      : current,
                  );
                }}
              />
            </motion.div>
          </div>

          {/* Booking Card */}
          <div className="lg:col-span-1">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="sticky top-20 bg-card rounded-2xl border border-border card-shadow p-6 space-y-5"
            >
              <div>
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-display font-bold text-foreground">₹{pg.price.toLocaleString()}</span>
                  <span className="text-muted-foreground text-sm">/month</span>
                </div>
                <p className="text-xs text-muted-foreground mt-1">Starting price for shared room</p>
              </div>

              <ListingInquiryDialogs listingId={pg.id} listingTitle={pg.name} />

              <MessageUserButton
                peerId={pg.ownerUserId}
                peerName={pg.ownerName}
                contextId={pg.id}
                contextTitle={pg.name}
                className="w-full"
              />

              <p className="text-xs text-muted-foreground text-center">Free cancellation • No commitment</p>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PGDetail;
