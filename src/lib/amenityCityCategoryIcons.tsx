import type { LucideIcon } from "lucide-react";
import {
  Battery,
  BookOpen,
  Building2,
  CircleParking,
  Dumbbell,
  Gem,
  GraduationCap,
  Home,
  IndianRupee,
  Landmark,
  Laptop,
  Refrigerator,
  Shield,
  Shirt,
  Snowflake,
  Sparkles,
  Sprout,
  Tv,
  User,
  UserRound,
  Utensils,
  Waves,
  Wifi,
} from "lucide-react";

/** City card icons from Stanza Living homepage data (asset-cdn.stanzaliving.com). */
const STANZA_CDN = "https://asset-cdn.stanzaliving.com/stanza-living/image/upload";

export const cityImageUrls: Record<string, string> = {
  Bangalore: `${STANZA_CDN}/f_auto,q_auto/v1582114420/NewWebsite/cities/bengaluru.png`,
  Mumbai: `${STANZA_CDN}/f_auto,q_auto/v1637904076/Website/CMS-Uploads/gadbjhmexjzadryrckds.png`,
  "Delhi NCR": `${STANZA_CDN}/f_auto,q_auto/v1582114421/NewWebsite/cities/delhi.png`,
  Hyderabad: `${STANZA_CDN}/f_auto,q_auto/v1582114421/NewWebsite/cities/hyderabad.png`,
  Pune: `${STANZA_CDN}/f_auto,q_auto/v1582114421/NewWebsite/cities/pune.png`,
  Chennai: `${STANZA_CDN}/v1582114421/NewWebsite/cities/chennai.png`,
};

export function getCityImageUrl(name: string): string | undefined {
  return cityImageUrls[name];
}

export const cityIcons: Record<string, LucideIcon> = {
  Bangalore: Building2,
  Mumbai: Waves,
  "Delhi NCR": Landmark,
  Hyderabad: Gem,
  Pune: GraduationCap,
  Chennai: Sprout,
};

export function getCityIcon(name: string): LucideIcon {
  return cityIcons[name] ?? Building2;
}

export const categoryIcons: Record<string, LucideIcon> = {
  coliving: Home,
  boys: User,
  girls: UserRound,
  budget: IndianRupee,
  premium: Sparkles,
  itparks: Laptop,
};

/** Keys are mirrored in owner-portal `src/lib/amenityPresets.ts` (PRESET_AMENITIES). */
export const amenityIconMap: Record<string, LucideIcon> = {
  WiFi: Wifi,
  AC: Snowflake,
  Meals: Utensils,
  Laundry: Shirt,
  Gym: Dumbbell,
  Parking: CircleParking,
  "Power Backup": Battery,
  Security: Shield,
  Cleaning: Sparkles,
  TV: Tv,
  Fridge: Refrigerator,
  "Study Room": BookOpen,
};

export const allAmenities = Object.keys(amenityIconMap);

export function getAmenityIcon(name: string): LucideIcon {
  return amenityIconMap[name] ?? Building2;
}
