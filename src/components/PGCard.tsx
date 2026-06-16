"use client";

import { Heart, Star, MapPin } from 'lucide-react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { PGListing } from '@/data/mockData';
import { getAmenityIcon } from '@/lib/amenityCityCategoryIcons';
import { useState } from 'react';

import pgRoom1 from '@/assets/pg-room-1.jpg';
import pgRoom2 from '@/assets/pg-room-2.jpg';
import pgRoom3 from '@/assets/pg-room-3.jpg';
import pgRoom4 from '@/assets/pg-room-4.jpg';

const images = [pgRoom1, pgRoom2, pgRoom3, pgRoom4];

const PGCard = ({ listing, index = 0 }: { listing: PGListing; index?: number }) => {
  const [saved, setSaved] = useState(false);
 
 

  const genderBadgeClass =
    listing.gender === 'boys'
      ? 'bg-foreground/80 text-background border border-transparent'
      : listing.gender === 'girls'
      ? 'bg-primary/90 text-primary-foreground border border-transparent'
      : 'bg-teal/90 text-teal-foreground border border-transparent';

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08, duration: 0.4 }}
    >
      <Link href={`/pg/${listing.id}`} className="group block">
        <div className="bg-card rounded-2xl overflow-hidden card-shadow hover:card-shadow-hover border border-transparent group-hover:border-teal/25 transition-all duration-300">
          <div className="relative aspect-[4/3] overflow-hidden">
            <img
              src={listing.images[0]}
              alt={listing.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
            <div className="absolute top-3 left-3 flex gap-1.5">
              <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${genderBadgeClass}`}>
                {listing.gender === 'coliving' ? 'Co-living' : listing.gender === 'boys' ? 'Boys' : 'Girls'}
              </span>
            </div>
            <button
              onClick={(e) => {
                 e.preventDefault();
                 setSaved(!saved);
              }}
              className="absolute top-3 right-3 p-2 rounded-full bg-card/80 backdrop-blur-sm hover:bg-card transition-colors"
            >
              <Heart className={`w-4 h-4 ${saved ? 'fill-primary text-primary' : 'text-foreground'}`} />
            </button>
            <div className="absolute bottom-3 left-3 bg-card/90 backdrop-blur-sm px-3 py-1.5 rounded-xl">
              <span className="font-display font-bold text-foreground">₹{listing.price.toLocaleString()}</span>
              <span className="text-muted-foreground text-xs">/mo</span>
            </div>
          </div>

          <div className="p-4">
            <div className="flex items-start justify-between gap-2">
              <h3 className="font-display font-semibold text-foreground text-sm leading-tight">{listing.name}</h3>
              <div className="flex items-center gap-1 flex-shrink-0">
                <Star className="w-3.5 h-3.5 fill-accent text-accent" />
                <span className="text-sm font-medium text-foreground">{listing.rating}</span>
                <span className="text-xs text-muted-foreground">({listing.reviewCount})</span>
              </div>
            </div>
            <div className="flex items-center gap-1 mt-1.5">
              <MapPin className="w-3.5 h-3.5 text-muted-foreground" />
              <span className="text-xs text-muted-foreground truncate">{listing.address}</span>
            </div>
            <div className="flex items-center gap-1.5 mt-3 flex-wrap">
              {listing.amenities.slice(0, 4).map((amenity) => {
                const AmIcon = getAmenityIcon(amenity);
                return (
                  <span
                    key={amenity}
                    className="inline-flex items-center gap-1 text-xs bg-teal/8 text-teal px-2 py-1 rounded-md border border-teal/15"
                  >
                    <AmIcon className="w-3 h-3 shrink-0" aria-hidden />
                    {amenity}
                  </span>
                );
              })}
              {listing.amenities.length > 4 && (
                <span className="text-xs text-muted-foreground">+{listing.amenities.length - 4}</span>
              )}
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );
};

export default PGCard;
