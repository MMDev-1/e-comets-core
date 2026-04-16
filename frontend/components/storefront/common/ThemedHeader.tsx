// Unified Header Component for All Themes
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ThemeId, Category } from '@/themes/types';
import { getDemoContent } from '@/lib/demoContent';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import { 
  Search, ShoppingBag, Heart, User, Menu, X, ChevronDown, ChevronRight
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface ThemedHeaderProps {
  storeName: string;
  logoUrl: string | null;
  storeSlug: string;
  themeId: ThemeId;
  cartCount: number;
  categories: Category[];
  onCartClick: () => void;
  onWishlistClick: () => void;
}

export function ThemedHeader({
  storeName,
  logoUrl,
  storeSlug,
  themeId,
  cartCount,
  categories,
  onCartClick,
  onWishlistClick,
}: ThemedHeaderProps) {
  const router = useRouter();
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const demoContent = getDemoContent(themeId);
  
  const displayCategories = categories.length > 0 ? categories : demoContent.categories;

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/store/${storeSlug}/products?search=${encodeURIComponent(searchQuery)}`);
      setSearchOpen(false);
    }
  };

  // Get theme-specific header styles
  const getHeaderStyle = () => {
    switch (themeId) {
      case 'health':
        return 'bg-background border-b-0';
      case 'electronics':
        return 'bg-primary text-primary-foreground';
      case 'toys':
        return 'bg-background border-b-2 border-primary';
      default:
        return 'bg-background border-b border-border';
    }
  };

  return (
    <header className={cn("sticky top-0 z-50", getHeaderStyle())}>
      {/* Announcement Bar */}
      <div className="bg-foreground text-background text-center py-2 text-xs tracking-wider">
        {demoContent.announcement}
      </div>

      {/* Main Header */}
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16 lg:h-20">
          {/* Left: Mobile Menu + Desktop Nav */}
          <div className="flex items-center gap-4 lg:gap-8">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setMobileMenuOpen(true)}
            >
              <Menu className="h-5 w-5" />
            </Button>
            
            <nav className="hidden lg:flex items-center gap-6">
              {displayCategories.slice(0, 5).map((category) => (
                <Link
                  key={category.id}
                  href={`/store/${storeSlug}/category/${category.slug}`}
                  className="text-sm font-medium tracking-wide hover:opacity-70 transition-opacity uppercase"
                >
                  {category.name}
                </Link>
              ))}
              {displayCategories.length > 5 && (
                <button className="text-sm font-medium tracking-wide hover:opacity-70 transition-opacity uppercase flex items-center gap-1">
                  More <ChevronDown className="h-3 w-3" />
                </button>
              )}
            </nav>
          </div>

          {/* Center: Logo */}
          <Link 
            href={`/store/${storeSlug}`} 
            className="absolute left-1/2 -translate-x-1/2 lg:static lg:translate-x-0 lg:mx-auto"
          >
            {logoUrl ? (
              <img src={logoUrl} alt={storeName} className="h-8 lg:h-10 object-contain" />
            ) : (
              <span className="text-xl lg:text-2xl font-bold tracking-tight" style={{ fontFamily: 'var(--font-display)' }}>
                {storeName}
              </span>
            )}
          </Link>

          {/* Right: Actions */}
          <div className="flex items-center gap-1 lg:gap-2">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSearchOpen(!searchOpen)}
            >
              <Search className="h-5 w-5" />
            </Button>

            <Button variant="ghost" size="icon" asChild className="hidden sm:flex">
              <Link href={`/store/${storeSlug}/account`}>
                <User className="h-5 w-5" />
              </Link>
            </Button>

            <Button variant="ghost" size="icon" onClick={onWishlistClick} className="hidden sm:flex">
              <Heart className="h-5 w-5" />
            </Button>

            <Button variant="ghost" size="icon" onClick={onCartClick} className="relative">
              <ShoppingBag className="h-5 w-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-primary text-primary-foreground text-xs w-5 h-5 rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Button>
          </div>
        </div>

        {/* Search Bar - Expandable */}
        <div className={cn(
          "overflow-hidden transition-all duration-300",
          searchOpen ? "h-16 opacity-100" : "h-0 opacity-0"
        )}>
          <form onSubmit={handleSearch} className="flex items-center gap-4 py-3">
            <Input
              placeholder="Search for products..."
              className="flex-1 h-10 bg-muted border-0"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              autoFocus={searchOpen}
            />
            <Button type="submit" variant="default" size="sm">
              Search
            </Button>
            <Button type="button" variant="ghost" size="icon" onClick={() => setSearchOpen(false)}>
              <X className="h-5 w-5" />
            </Button>
          </form>
        </div>
      </div>

      {/* Mobile Menu */}
      <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
        <SheetContent side="left" className="w-80 p-0">
          <div className="flex flex-col h-full">
            <div className="p-6 border-b">
              <div className="flex items-center justify-between">
                <span className="text-lg font-bold" style={{ fontFamily: 'var(--font-display)' }}>
                  {storeName}
                </span>
                <Button variant="ghost" size="icon" onClick={() => setMobileMenuOpen(false)}>
                  <X className="h-5 w-5" />
                </Button>
              </div>
            </div>

            <nav className="flex-1 overflow-y-auto p-6">
              <div className="space-y-1">
                {displayCategories.map((category) => (
                  <Link
                    key={category.id}
                    href={`/store/${storeSlug}/category/${category.slug}`}
                    className="flex items-center justify-between py-3 text-lg font-medium border-b border-border hover:text-primary transition-colors"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {category.name}
                    <ChevronRight className="h-5 w-5 text-muted-foreground" />
                  </Link>
                ))}
              </div>
            </nav>

            <div className="p-6 border-t space-y-4">
              <Link
                href={`/store/${storeSlug}/account`}
                className="flex items-center gap-3"
                onClick={() => setMobileMenuOpen(false)}
              >
                <User className="h-5 w-5" />
                <span>My Account</span>
              </Link>
              <Link
                href={`/store/${storeSlug}/wishlist`}
                className="flex items-center gap-3"
                onClick={() => setMobileMenuOpen(false)}
              >
                <Heart className="h-5 w-5" />
                <span>Wishlist</span>
              </Link>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </header>
  );
}
