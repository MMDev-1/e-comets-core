// Unified Header Component - Theme-Specific Styling with Consistent UX
import { useState, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ThemeId, Category } from '@/themes/types';
import { getDemoContent } from '@/lib/demoContent';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import { Badge } from '@/components/ui/badge';
import { 
  Search, ShoppingBag, Heart, User, Menu, X, 
  ChevronDown, ChevronRight, Phone, MapPin
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { EnhancedMegaMenu } from './EnhancedMegaMenu';

interface UnifiedHeaderProps {
  storeName: string;
  logoUrl: string | null;
  storeSlug: string;
  themeId: ThemeId;
  cartCount: number;
  wishlistCount?: number;
  categories: Category[];
  onCartClick: () => void;
  onWishlistClick: () => void;
  announcement?: string;
}

// Theme-specific header configurations
const headerConfigs: Record<ThemeId, {
  layout: 'centered' | 'split' | 'stacked';
  style: string;
  navStyle: string;
  showTopBar: boolean;
  topBarStyle: string;
}> = {
  fashion: {
    layout: 'centered',
    style: 'bg-background border-b border-border',
    navStyle: 'uppercase tracking-wider text-xs font-medium',
    showTopBar: true,
    topBarStyle: 'bg-foreground text-background',
  },
  electronics: {
    layout: 'split',
    style: 'bg-primary text-primary-foreground',
    navStyle: 'font-medium text-sm',
    showTopBar: true,
    topBarStyle: 'bg-muted text-muted-foreground',
  },
  cosmetics: {
    layout: 'centered',
    style: 'bg-background border-b border-border',
    navStyle: 'text-sm font-medium tracking-wide',
    showTopBar: true,
    topBarStyle: 'bg-gradient-to-r from-pink-500 to-rose-500 text-white',
  },
  food: {
    layout: 'stacked',
    style: 'bg-background shadow-sm',
    navStyle: 'font-semibold text-sm',
    showTopBar: true,
    topBarStyle: 'bg-green-600 text-white',
  },
  home: {
    layout: 'split',
    style: 'bg-background border-b-2 border-primary',
    navStyle: 'font-medium text-sm',
    showTopBar: false,
    topBarStyle: '',
  },
  health: {
    layout: 'centered',
    style: 'bg-background border-b border-border',
    navStyle: 'text-sm font-medium tracking-widest uppercase',
    showTopBar: true,
    topBarStyle: 'bg-amber-900 text-amber-100',
  },
  toys: {
    layout: 'split',
    style: 'bg-background border-b-4 border-primary',
    navStyle: 'font-bold text-sm uppercase',
    showTopBar: true,
    topBarStyle: 'bg-gradient-to-r from-yellow-400 via-pink-500 to-purple-500 text-white',
  },
};

export function UnifiedHeader({
  storeName,
  logoUrl,
  storeSlug,
  themeId,
  cartCount,
  wishlistCount = 0,
  categories,
  onCartClick,
  onWishlistClick,
  announcement,
}: UnifiedHeaderProps) {
  const router = useRouter();
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);
  
  const demoContent = getDemoContent(themeId);
  const config = headerConfigs[themeId] || headerConfigs.fashion;
  const displayCategories = categories.length > 0 ? categories : demoContent.categories;
  const announcementText = announcement || demoContent.announcement;

  const handleSearch = useCallback((e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/store/${storeSlug}/products?search=${encodeURIComponent(searchQuery)}`);
      setSearchOpen(false);
      setSearchQuery('');
    }
  }, [searchQuery, router, storeSlug]);

  const renderLogo = () => (
    <Link href={`/store/${storeSlug}`} className="flex-shrink-0">
      {logoUrl ? (
        <img src={logoUrl} alt={storeName} className="h-8 lg:h-10 object-contain" />
      ) : (
        <span 
          className="text-xl lg:text-2xl font-bold tracking-tight"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          {storeName}
        </span>
      )}
    </Link>
  );

  const renderNav = () => (
    <nav className="hidden lg:flex items-center gap-6">
      {displayCategories.slice(0, 5).map((category) => (
        <Link
          key={category.id}
          href={`/store/${storeSlug}/category/${category.slug}`}
          className={cn(
            "hover:opacity-70 transition-opacity",
            config.navStyle
          )}
        >
          {category.name}
        </Link>
      ))}
      {displayCategories.length > 5 && (
        <button 
          onClick={() => setMegaMenuOpen(true)}
          className={cn(
            "flex items-center gap-1 hover:opacity-70 transition-opacity",
            config.navStyle
          )}
        >
          More <ChevronDown className="h-3 w-3" />
        </button>
      )}
    </nav>
  );

  const renderActions = () => (
    <div className="flex items-center gap-1 lg:gap-2">
      <Button
        variant="ghost"
        size="icon"
        onClick={() => setSearchOpen(!searchOpen)}
        className="text-current hover:bg-white/10"
      >
        <Search className="h-5 w-5" />
      </Button>

      <Button 
        variant="ghost" 
        size="icon" 
        asChild 
        className="hidden sm:flex text-current hover:bg-white/10"
      >
        <Link href={`/store/${storeSlug}/account`}>
          <User className="h-5 w-5" />
        </Link>
      </Button>

      <Button 
        variant="ghost" 
        size="icon" 
        onClick={onWishlistClick} 
        className="hidden sm:flex text-current hover:bg-white/10 relative"
      >
        <Heart className="h-5 w-5" />
        {wishlistCount > 0 && (
          <Badge className="absolute -top-1 -right-1 h-4 w-4 p-0 flex items-center justify-center text-[10px]">
            {wishlistCount}
          </Badge>
        )}
      </Button>

      <Button 
        variant="ghost" 
        size="icon" 
        onClick={onCartClick} 
        className="relative text-current hover:bg-white/10"
      >
        <ShoppingBag className="h-5 w-5" />
        {cartCount > 0 && (
          <Badge className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center text-[10px]">
            {cartCount}
          </Badge>
        )}
      </Button>
    </div>
  );

  return (
    <>
      <header className={cn("sticky top-0 z-40", config.style)}>
        {/* Top Bar / Announcement */}
        {config.showTopBar && announcementText && (
          <div className={cn("text-center py-2 text-xs tracking-wider", config.topBarStyle)}>
            {announcementText}
          </div>
        )}

        {/* Main Header */}
        <div className="container mx-auto px-4">
          {config.layout === 'centered' && (
            <div className="flex items-center justify-between h-16 lg:h-20">
              {/* Left: Mobile Menu + Nav */}
              <div className="flex items-center gap-4 lg:gap-8 flex-1">
                <Button
                  variant="ghost"
                  size="icon"
                  className="lg:hidden"
                  onClick={() => setMobileMenuOpen(true)}
                >
                  <Menu className="h-5 w-5" />
                </Button>
                {renderNav()}
              </div>

              {/* Center: Logo */}
              <div className="absolute left-1/2 -translate-x-1/2">
                {renderLogo()}
              </div>

              {/* Right: Actions */}
              <div className="flex-1 flex justify-end">
                {renderActions()}
              </div>
            </div>
          )}

          {config.layout === 'split' && (
            <div className="flex items-center justify-between h-16 lg:h-20">
              {/* Left: Logo */}
              {renderLogo()}

              {/* Center: Nav */}
              {renderNav()}

              {/* Right: Actions */}
              {renderActions()}
            </div>
          )}

          {config.layout === 'stacked' && (
            <div className="space-y-2 py-4">
              {/* Top Row: Logo + Actions */}
              <div className="flex items-center justify-between">
                <Button
                  variant="ghost"
                  size="icon"
                  className="lg:hidden"
                  onClick={() => setMobileMenuOpen(true)}
                >
                  <Menu className="h-5 w-5" />
                </Button>
                {renderLogo()}
                {renderActions()}
              </div>
              {/* Bottom Row: Nav */}
              <div className="hidden lg:flex justify-center border-t pt-4">
                {renderNav()}
              </div>
            </div>
          )}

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
              <Button type="submit" size="sm">Search</Button>
              <Button type="button" variant="ghost" size="icon" onClick={() => setSearchOpen(false)}>
                <X className="h-5 w-5" />
              </Button>
            </form>
          </div>
        </div>
      </header>

      {/* Mega Menu */}
      <EnhancedMegaMenu
        open={megaMenuOpen}
        onClose={() => setMegaMenuOpen(false)}
        categories={displayCategories}
        storeSlug={storeSlug}
        themeId={themeId}
      />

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
    </>
  );
}
