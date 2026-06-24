import pgRoom1Data from '@/assets/pg-room-1.jpg';
import pgRoom2Data from '@/assets/pg-room-2.jpg';
import pgRoom3Data from '@/assets/pg-room-3.jpg';
import pgRoom4Data from '@/assets/pg-room-4.jpg';

const pgRoom1 = typeof pgRoom1Data === 'string' ? pgRoom1Data : pgRoom1Data.src;
const pgRoom2 = typeof pgRoom2Data === 'string' ? pgRoom2Data : pgRoom2Data.src;
const pgRoom3 = typeof pgRoom3Data === 'string' ? pgRoom3Data : pgRoom3Data.src;
const pgRoom4 = typeof pgRoom4Data === 'string' ? pgRoom4Data : pgRoom4Data.src;

export interface PGListing {
  id: string;
  name: string;
  address: string;
  city: string;
  latitude: number;
  longitude: number;
  price: number;
  rating: number;
  reviewCount: number;
  amenities: string[];
  gender: 'boys' | 'girls' | 'coliving';
  roomTypes: string[];
  description: string;
  images: string[];
  houseRules: string[];
  nearbyPlaces: { name: string; distance: string }[];
  ownerUserId?: string;
  ownerName?: string;
}

export const cities = [
  { name: 'Bangalore', count: 2400 },
  { name: 'Mumbai', count: 1800 },
  { name: 'Delhi NCR', count: 2100 },
  { name: 'Hyderabad', count: 1500 },
  { name: 'Pune', count: 1200 },
  { name: 'Chennai', count: 900 },
];

export const pgListings: PGListing[] = [
  {
    id: '1',
    name: 'Sunrise Co-Living Hub',
    address: '42 Koramangala 4th Block, HSR Layout',
    city: 'Bangalore',
    latitude: 12.9352,
    longitude: 77.6245,
    price: 8500,
    rating: 4.6,
    reviewCount: 128,
    amenities: ['WiFi', 'AC', 'Meals', 'Laundry', 'Gym', 'Power Backup'],
    gender: 'coliving',
    roomTypes: ['Single', 'Double', 'Triple'],
    description: 'A vibrant co-living space in the heart of Koramangala, designed for young professionals and students who value community and comfort.',
    images: [pgRoom1],
    houseRules: ['No smoking', 'Visitors till 10 PM', 'Quiet hours after 11 PM', 'Keep common areas clean'],
    nearbyPlaces: [{ name: 'Forum Mall', distance: '0.5 km' }, { name: 'Christ University', distance: '1.2 km' }],
  },
  {
    id: '2',
    name: 'Urban Nest PG',
    address: '15 Indiranagar, 100ft Road',
    city: 'Bangalore',
    latitude: 12.9716,
    longitude: 77.6412,
    price: 12000,
    rating: 4.8,
    reviewCount: 256,
    amenities: ['WiFi', 'AC', 'Meals', 'Gym', 'Security', 'Cleaning', 'TV'],
    gender: 'girls',
    roomTypes: ['Single', 'Double'],
    description: 'Premium girls PG with top-notch amenities and a focus on safety and comfort in the vibrant Indiranagar neighborhood.',
    images: [pgRoom2],
    houseRules: ['No boys allowed beyond lobby', 'Gate closes at 10:30 PM', 'No pets'],
    nearbyPlaces: [{ name: 'Indiranagar Metro', distance: '0.3 km' }, { name: 'CMR Central', distance: '0.8 km' }],
  },
  {
    id: '3',
    name: 'Greenfield Residency',
    address: '88 Whitefield Main Road',
    city: 'Bangalore',
    latitude: 12.9698,
    longitude: 77.7499,
    price: 7000,
    rating: 4.3,
    reviewCount: 89,
    amenities: ['WiFi', 'Meals', 'Laundry', 'Power Backup', 'Parking'],
    gender: 'boys',
    roomTypes: ['Double', 'Triple'],
    description: 'Affordable boys PG near IT parks with home-style meals and a friendly atmosphere.',
    images: [pgRoom3],
    houseRules: ['No alcohol', 'Visitors in common area only', 'Maintain cleanliness'],
    nearbyPlaces: [{ name: 'ITPL', distance: '1.0 km' }, { name: 'Phoenix Marketcity', distance: '2.0 km' }],
  },
  {
    id: '4',
    name: 'Skyline Co-Living',
    address: '22 Bandra West, Hill Road',
    city: 'Mumbai',
    latitude: 19.0596,
    longitude: 72.8295,
    price: 15000,
    rating: 4.7,
    reviewCount: 312,
    amenities: ['WiFi', 'AC', 'Meals', 'Gym', 'Security', 'Cleaning', 'Laundry', 'TV'],
    gender: 'coliving',
    roomTypes: ['Single', 'Double'],
    description: 'Luxurious co-living in the heart of Bandra with stunning city views and premium amenities.',
    images: [pgRoom4],
    houseRules: ['No smoking indoors', 'Guest policy applies', 'Respect quiet hours'],
    nearbyPlaces: [{ name: 'Bandra Station', distance: '0.6 km' }, { name: 'Linking Road', distance: '0.3 km' }],
  },
  {
    id: '5',
    name: 'Zen Living Spaces',
    address: '5 Andheri East, MIDC',
    city: 'Mumbai',
    latitude: 19.1136,
    longitude: 72.8697,
    price: 9500,
    rating: 4.4,
    reviewCount: 167,
    amenities: ['WiFi', 'AC', 'Meals', 'Laundry', 'Power Backup', 'Fridge'],
    gender: 'boys',
    roomTypes: ['Single', 'Double', 'Triple'],
    description: 'Modern boys PG near MIDC with zen-inspired interiors and wholesome meals.',
    images: [pgRoom1],
    houseRules: ['No loud music after 10 PM', 'Keep room tidy', 'No outside food in rooms'],
    nearbyPlaces: [{ name: 'Andheri Metro', distance: '0.4 km' }, { name: 'Infiniti Mall', distance: '1.5 km' }],
  },
  {
    id: '6',
    name: 'Bloom Girls Hostel',
    address: '33 Hauz Khas Village',
    city: 'Delhi NCR',
    latitude: 28.5494,
    longitude: 77.2001,
    price: 11000,
    rating: 4.5,
    reviewCount: 198,
    amenities: ['WiFi', 'AC', 'Meals', 'Security', 'Cleaning', 'Study Room'],
    gender: 'girls',
    roomTypes: ['Single', 'Double'],
    description: 'Safe and stylish girls hostel in the trendy Hauz Khas area with dedicated study rooms.',
    images: [pgRoom2],
    houseRules: ['Female guests only', 'Curfew at 10 PM', 'No cooking in rooms'],
    nearbyPlaces: [{ name: 'Hauz Khas Metro', distance: '0.5 km' }, { name: 'IIT Delhi', distance: '1.0 km' }],
  },
  {
    id: '7',
    name: 'Nomad Co-Living',
    address: '12 Banjara Hills, Road No. 2',
    city: 'Hyderabad',
    latitude: 17.4156,
    longitude: 78.4347,
    price: 8000,
    rating: 4.6,
    reviewCount: 145,
    amenities: ['WiFi', 'AC', 'Meals', 'Gym', 'Laundry', 'Parking', 'TV'],
    gender: 'coliving',
    roomTypes: ['Single', 'Double'],
    description: 'Vibrant co-living space in upscale Banjara Hills, perfect for digital nomads and startup folks.',
    images: [pgRoom3],
    houseRules: ['No smoking', 'Maintain decorum', 'Respect shared spaces'],
    nearbyPlaces: [{ name: 'GVK One Mall', distance: '0.8 km' }, { name: 'HITEC City', distance: '5.0 km' }],
  },
  {
    id: '8',
    name: 'Campus Edge PG',
    address: '7 FC Road, Near Fergusson College',
    city: 'Pune',
    latitude: 18.5249,
    longitude: 73.8412,
    price: 6500,
    rating: 4.2,
    reviewCount: 76,
    amenities: ['WiFi', 'Meals', 'Laundry', 'Power Backup', 'Study Room'],
    gender: 'boys',
    roomTypes: ['Double', 'Triple'],
    description: 'Budget-friendly PG right next to Fergusson College with study-focused environment.',
    images: [pgRoom4],
    houseRules: ['No alcohol', 'Study hours 8-10 PM', 'Maintain silence in corridors'],
    nearbyPlaces: [{ name: 'Fergusson College', distance: '0.1 km' }, { name: 'JM Road', distance: '0.5 km' }],
  },
];



export const categories = [
  { name: 'Co-Living', iconKey: 'coliving', description: 'Shared spaces with community vibes' },
  { name: 'Boys PG', iconKey: 'boys', description: 'Exclusively for boys' },
  { name: 'Girls PG', iconKey: 'girls', description: 'Safe spaces for girls' },
  { name: 'Budget Friendly', iconKey: 'budget', description: 'Under ₹8,000/month' },
  { name: 'Premium', iconKey: 'premium', description: 'Luxury living spaces' },
  { name: 'Near IT Parks', iconKey: 'itparks', description: 'Close to tech hubs' },
] as const;
