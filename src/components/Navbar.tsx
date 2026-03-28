import { Link } from 'react-router-dom';
import { Search, Heart, User } from 'lucide-react';

const Navbar = () => {
  return (
    <header className="sticky top-0 z-50 bg-card/80 backdrop-blur-xl border-b border-border nav-shadow">
      <div className="container flex items-center justify-between h-16">
        <Link to="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <span className="text-primary-foreground font-display font-bold text-sm">S</span>
          </div>
          <span className="font-display font-bold text-xl text-foreground hidden sm:block">StayNest</span>
        </Link>

        <div className="hidden md:flex items-center bg-secondary rounded-full px-4 py-2 gap-3 border border-border hover:shadow-md transition-shadow cursor-pointer">
          <span className="text-sm font-medium text-foreground border-r border-border pr-3">Anywhere</span>
          <span className="text-sm font-medium text-foreground border-r border-border pr-3">Any price</span>
          <span className="text-sm text-muted-foreground pr-1">Search</span>
          <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
            <Search className="w-4 h-4 text-primary-foreground" />
          </div>
        </div>

        <div className="hidden md:flex items-center gap-2">
          <Link to="/favorites" className="p-2.5 rounded-full hover:bg-secondary transition-colors">
            <Heart className="w-5 h-5 text-foreground" />
          </Link>
          <Link to="/profile" className="p-2.5 rounded-full hover:bg-secondary transition-colors border border-border">
            <User className="w-5 h-5 text-foreground" />
          </Link>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
