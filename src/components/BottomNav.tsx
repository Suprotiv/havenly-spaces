"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Search, Heart, MapPin, User, Home } from 'lucide-react';

const tabs = [
  { path: '/', icon: Home, label: 'Home' },
  { path: '/listings', icon: Search, label: 'Search' },
  { path: '/listings?view=map', icon: MapPin, label: 'Map' },
  { path: '/favorites', icon: Heart, label: 'Saved' },
  { path: '/profile', icon: User, label: 'Profile' },
];

const BottomNav = () => {
  const pathname = usePathname();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-card border-t border-border nav-shadow md:hidden">
      <div className="flex items-center justify-around py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
        {tabs.map((tab) => {
          const isActive =
            pathname === tab.path ||
            (tab.path === '/listings' && pathname.startsWith('/listings'));
          return (
            <Link
              key={tab.label}
              href={tab.path}
              className={`flex flex-col items-center gap-0.5 px-3 py-1 transition-colors ${
                isActive ? 'text-teal' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <tab.icon className="w-5 h-5" />
              <span className="text-[10px] font-medium">{tab.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};

export default BottomNav;
