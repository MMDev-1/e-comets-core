// Fashion Header - Zara/ASOS Style Split Navigation
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Category } from '@/themes/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { 
  Search, ShoppingBag, Heart, User, Menu, X, ChevronDown 
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface FashionHeaderProps {
  storeName: string;
  logoUrl: string | null;
  storeSlug: string;
  cartCount: number;
  onCartClick: () => void;
  onWishlistClick: () => void;
  onMenuClick: () => void;
  categories: Category[];
}

export function FashionHeader({
  storeName,
  logoUrl,
  storeSlug,
  cartCount,
  onCartClick,
  onWishlistClick,
  onMenuClick,
  categories
}: FashionHeaderProps) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-background border-b border-border">
      {/* Announcement Bar */}
      <div className="bg-foreground text-background text-center py-2 text-xs tracking-wider">
        FREE SHIPPING ON ORDERS OVER $100 | EASY RETURNS
      </div>

      {/* Main Header */}
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Left Nav - Desktop */}
          <nav className="hidden lg:flex items-center gap-8">
            {categories.slice(0, 4).map((category) => (
              <Link
                key={category.id}
                to={`/store/${storeSlug}/category/${category.slug}`}
                className="text-sm font-medium tracking-wide hover:opacity-70 transition-opacity uppercase"
              >
                {category.name}
              </Link>
            ))}
            {categories.length > 4 && (
              <button
                onClick={onMenuClick}
                className="text-sm font-medium tracking-wide hover:opacity-70 transition-opacity uppercase flex items-center gap-1"
              >
                More <ChevronDown className="h-3 w-3" />
              </button>
            )}
          </nav>

          {/* Mobile Menu Button */}
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={() => setMobileMenuOpen(true)}
          >
            <Menu className="h-5 w-5" />
          </Button>

          {/* Center Logo */}
          <Link to={`/store/${storeSlug}`} className="absolute left-1/2 -translate-x-1/2">
            {logoUrl ? (
              <img src={logoUrl} alt={storeName} className="h-8 object-contain" />
            ) : (
              <span className="text-xl font-bold tracking-tight">{storeName}</span>
            )}
          </Link>

          {/* Right Actions */}
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSearchOpen(!searchOpen)}
              className="hidden sm:flex"
            >
              <Search className="h-5 w-5" />
            </Button>

            <Button variant="ghost" size="icon" asChild className="hidden sm:flex">
              <Link to={`/store/${storeSlug}/account`}>
                <User className="h-5 w-5" />
              </Link>
            </Button>

            <Button variant="ghost" size="icon" onClick={onWishlistClick}>
              <Heart className="h-5 w-5" />
            </Button>

            <Button variant="ghost" size="icon" onClick={onCartClick} className="relative">
              <ShoppingBag className="h-5 w-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-foreground text-background text-xs w-5 h-5 rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Button>
          </div>
        </div>

        {/* Search Bar - Expandable */}
        <div className={cn(
          "overflow-hidden transition-all duration-300",
          searchOpen ? "h-14 opacity-100" : "h-0 opacity-0"
        )}>
          <div className="flex items-center gap-4 py-3">
            <Input
              placeholder="Search for products..."
              className="flex-1 h-10 bg-muted border-0"
              autoFocus={searchOpen}
            />
            <Button variant="ghost" size="icon" onClick={() => setSearchOpen(false)}>
              <X className="h-5 w-5" />
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
        <SheetContent side="left" className="w-80 p-0">
          <div className="p-6">
            <div className="flex items-center justify-between mb-8">
              <span className="text-lg font-bold">{storeName}</span>
              <Button variant="ghost" size="icon" onClick={() => setMobileMenuOpen(false)}>
                <X className="h-5 w-5" />
              </Button>
            </div>

            <nav className="space-y-4">
              {categories.map((category) => (
                <Link
                  key={category.id}
                  to={`/store/${storeSlug}/category/${category.slug}`}
                  className="block text-lg font-medium py-2 border-b border-border"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  {category.name}
                </Link>
              ))}
            </nav>

            <div className="mt-8 space-y-4">
              <Link
                to={`/store/${storeSlug}/account`}
                className="flex items-center gap-3 text-sm"
                onClick={() => setMobileMenuOpen(false)}
              >
                <User className="h-5 w-5" />
                Account
              </Link>
              <Link
                to={`/store/${storeSlug}/wishlist`}
                className="flex items-center gap-3 text-sm"
                onClick={() => setMobileMenuOpen(false)}
              >
                <Heart className="h-5 w-5" />
                Wishlist
              </Link>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </header>
  );
}
