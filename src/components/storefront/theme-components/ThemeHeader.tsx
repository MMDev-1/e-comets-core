// Unified Theme Header - Single Component, Theme-Aware Styling
// Visual differences come from CSS tokens, not logic branches

import { useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ThemeId } from '@/themes/types';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import { 
  Search, ShoppingBag, Heart, User, Menu, X, ChevronDown
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { ThemeSearchBar } from './ThemeSearchBar';
import { ThemeMegaMenu, CategoryWithChildren } from './ThemeMegaMenu';

export interface ThemeHeaderProps {
  storeName: string;
  logoUrl: string | null;
  storeSlug: string;
  storeId?: string;
  themeId: ThemeId;
  cartCount: number;
  categories: CategoryWithChildren[];
  announcement?: string;
  onCartClick: () => void;
  onWishlistClick: () => void;
}

// Theme-specific header configurations
const headerConfigs: Record<ThemeId, {
  layout: 'centered' | 'left' | 'split';
  showTopBar: boolean;
  logoStyle: string;
  navStyle: string;
  buttonRadius: string;
  announcementStyle: string;
}> = {
  fashion: {
    layout: 'split',
    showTopBar: true,
    logoStyle: 'text-2xl lg:text-3xl font-bold tracking-tight uppercase',
    navStyle: 'tracking-wide uppercase text-sm',
    buttonRadius: 'rounded-none',
    announcementStyle: 'bg-foreground text-background',
  },
  cosmetics: {
    layout: 'left',
    showTopBar: true,
    logoStyle: 'text-2xl font-semibold',
    navStyle: 'text-sm font-medium',
    buttonRadius: 'rounded-full',
    announcementStyle: 'bg-accent text-accent-foreground',
  },
  electronics: {
    layout: 'left',
    showTopBar: true,
    logoStyle: 'text-xl font-bold',
    navStyle: 'text-sm font-medium',
    buttonRadius: 'rounded',
    announcementStyle: 'bg-primary text-primary-foreground',
  },
  food: {
    layout: 'left',
    showTopBar: true,
    logoStyle: 'text-2xl font-bold',
    navStyle: 'text-sm font-medium',
    buttonRadius: 'rounded-lg',
    announcementStyle: 'bg-primary text-primary-foreground',
  },
  health: {
    layout: 'centered',
    showTopBar: true,
    logoStyle: 'text-2xl lg:text-3xl tracking-[0.2em] uppercase',
    navStyle: 'tracking-wider uppercase text-sm',
    buttonRadius: 'rounded-none',
    announcementStyle: 'bg-primary text-primary-foreground',
  },
  home: {
    layout: 'left',
    showTopBar: true,
    logoStyle: 'text-2xl font-bold',
    navStyle: 'text-sm font-medium',
    buttonRadius: 'rounded-lg',
    announcementStyle: 'bg-accent text-accent-foreground',
  },
  toys: {
    layout: 'left',
    showTopBar: true,
    logoStyle: 'text-2xl font-bold text-primary',
    navStyle: 'text-sm font-bold',
    buttonRadius: 'rounded-full',
    announcementStyle: 'bg-primary text-primary-foreground',
  },
};

export function ThemeHeader({
  storeName,
  logoUrl,
  storeSlug,
  storeId,
  themeId,
  cartCount,
  categories,
  announcement,
  onCartClick,
  onWishlistClick,
}: ThemeHeaderProps) {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);

  const config = headerConfigs[themeId] || headerConfigs.fashion;

  const handleSearch = useCallback((query: string) => {
    if (query.trim()) {
      navigate(`/store/${storeSlug}/products?search=${encodeURIComponent(query)}`);
      setSearchOpen(false);
    }
  }, [navigate, storeSlug]);

  return (
    <header className="sticky top-0 z-50 bg-background">
      {/* Announcement Bar */}
      {announcement && (
        <div className={cn('text-center py-2 px-4 text-sm font-medium', config.announcementStyle)}>
          {announcement}
        </div>
      )}

      {/* Main Header */}
      <div className="border-b border-border">
        <div className="container mx-auto px-4">
          <div className="flex items-center h-16 lg:h-18 gap-4">
            {/* Mobile Menu Button */}
            <Button
              variant="ghost"
              size="icon"
              className={cn('lg:hidden', config.buttonRadius)}
              onClick={() => setMobileMenuOpen(true)}
            >
              <Menu className="h-5 w-5" />
            </Button>

            {/* Logo - Left aligned for most, centered for luxury */}
            {config.layout === 'centered' ? (
              <>
                {/* Left spacer */}
                <div className="flex-1 hidden lg:flex items-center gap-2">
                  <Button variant="ghost" size="icon" onClick={() => setSearchOpen(!searchOpen)}>
                    <Search className="h-5 w-5" />
                  </Button>
                </div>
                
                {/* Centered Logo */}
                <Link to={`/store/${storeSlug}`} className="flex-shrink-0">
                  {logoUrl ? (
                    <img src={logoUrl} alt={storeName} className="h-8 lg:h-10 object-contain" />
                  ) : (
                    <span className={config.logoStyle} style={{ fontFamily: 'var(--font-display)' }}>
                      {storeName}
                    </span>
                  )}
                </Link>
                
                {/* Right actions */}
                <div className="flex-1 flex items-center justify-end gap-2">
                  <Button variant="ghost" size="icon" className="hidden sm:flex" asChild>
                    <Link to={`/store/${storeSlug}/account`}>
                      <User className="h-5 w-5" />
                    </Link>
                  </Button>
                  <Button variant="ghost" size="icon" className="hidden sm:flex" onClick={onWishlistClick}>
                    <Heart className="h-5 w-5" />
                  </Button>
                  <Button variant="ghost" size="icon" className="relative" onClick={onCartClick}>
                    <ShoppingBag className="h-5 w-5" />
                    {cartCount > 0 && (
                      <span className="absolute -top-1 -right-1 bg-primary text-primary-foreground text-xs w-4 h-4 rounded-full flex items-center justify-center">
                        {cartCount}
                      </span>
                    )}
                  </Button>
                </div>
              </>
            ) : (
              <>
                {/* Logo */}
                <Link to={`/store/${storeSlug}`} className="flex-shrink-0">
                  {logoUrl ? (
                    <img src={logoUrl} alt={storeName} className="h-8 lg:h-10 object-contain" />
                  ) : (
                    <span className={config.logoStyle} style={{ fontFamily: 'var(--font-display)' }}>
                      {storeName}
                    </span>
                  )}
                </Link>

                {/* Desktop Navigation */}
                <nav className="hidden lg:flex items-center gap-6 ml-8">
                  {categories.slice(0, 6).map((category) => (
                    <div
                      key={category.id}
                      className="relative h-16 flex items-center"
                      onMouseEnter={() => setHoveredCategory(category.id)}
                      onMouseLeave={() => setHoveredCategory(null)}
                    >
                      <Link
                        to={`/store/${storeSlug}/category/${category.slug}`}
                        className={cn(
                          config.navStyle,
                          'hover:text-primary transition-colors flex items-center gap-1'
                        )}
                      >
                        {category.name}
                        {category.children && category.children.length > 0 && (
                          <ChevronDown className="h-3 w-3" />
                        )}
                      </Link>

                      {/* Mega Menu Dropdown */}
                      {hoveredCategory === category.id && category.children && category.children.length > 0 && (
                        <ThemeMegaMenu
                          category={category}
                          storeSlug={storeSlug}
                          themeId={themeId}
                          onClose={() => setHoveredCategory(null)}
                        />
                      )}
                    </div>
                  ))}
                </nav>

                {/* Right Actions */}
                <div className="flex items-center gap-2 ml-auto">
                  <Button
                    variant="ghost"
                    size="icon"
                    className={config.buttonRadius}
                    onClick={() => setSearchOpen(!searchOpen)}
                  >
                    <Search className="h-5 w-5" />
                  </Button>
                  <Button variant="ghost" size="icon" className={cn(config.buttonRadius, 'hidden sm:flex')} asChild>
                    <Link to={`/store/${storeSlug}/account`}>
                      <User className="h-5 w-5" />
                    </Link>
                  </Button>
                  <Button variant="ghost" size="icon" className={cn(config.buttonRadius, 'hidden sm:flex')} onClick={onWishlistClick}>
                    <Heart className="h-5 w-5" />
                  </Button>
                  <Button 
                    variant={themeId === 'toys' ? 'default' : 'ghost'} 
                    size="icon" 
                    className={cn(config.buttonRadius, 'relative')} 
                    onClick={onCartClick}
                  >
                    <ShoppingBag className="h-5 w-5" />
                    {cartCount > 0 && (
                      <span className="absolute -top-1 -right-1 bg-primary text-primary-foreground text-xs w-5 h-5 rounded-full flex items-center justify-center font-medium">
                        {cartCount}
                      </span>
                    )}
                  </Button>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Search Bar - Expandable */}
        <ThemeSearchBar
          isOpen={searchOpen}
          onClose={() => setSearchOpen(false)}
          onSearch={handleSearch}
          storeSlug={storeSlug}
          storeId={storeId}
          themeId={themeId}
        />

        {/* Desktop Navigation for centered layout */}
        {config.layout === 'centered' && (
          <div className="hidden lg:block border-t border-border">
            <div className="container mx-auto px-4">
              <nav className="flex items-center justify-center gap-12 h-12">
                {categories.slice(0, 6).map((category) => (
                  <div
                    key={category.id}
                    className="relative h-full flex items-center"
                    onMouseEnter={() => setHoveredCategory(category.id)}
                    onMouseLeave={() => setHoveredCategory(null)}
                  >
                    <Link
                      to={`/store/${storeSlug}/category/${category.slug}`}
                      className={cn(config.navStyle, 'hover:text-primary transition-colors')}
                    >
                      {category.name}
                    </Link>
                    {hoveredCategory === category.id && category.children && category.children.length > 0 && (
                      <ThemeMegaMenu
                        category={category}
                        storeSlug={storeSlug}
                        themeId={themeId}
                        onClose={() => setHoveredCategory(null)}
                      />
                    )}
                  </div>
                ))}
              </nav>
            </div>
          </div>
        )}
      </div>

      {/* Mobile Menu */}
      <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
        <SheetContent side="left" className="w-full max-w-sm p-0">
          <MobileMenu
            storeName={storeName}
            storeSlug={storeSlug}
            categories={categories}
            themeId={themeId}
            onClose={() => setMobileMenuOpen(false)}
          />
        </SheetContent>
      </Sheet>
    </header>
  );
}

// Mobile Menu Component
function MobileMenu({
  storeName,
  storeSlug,
  categories,
  themeId,
  onClose,
}: {
  storeName: string;
  storeSlug: string;
  categories: CategoryWithChildren[];
  themeId: ThemeId;
  onClose: () => void;
}) {
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);
  const config = headerConfigs[themeId] || headerConfigs.fashion;

  return (
    <div className="flex flex-col h-full">
      <div className="p-4 border-b flex items-center justify-between">
        <span className={config.logoStyle} style={{ fontFamily: 'var(--font-display)' }}>
          {storeName}
        </span>
        <Button variant="ghost" size="icon" onClick={onClose}>
          <X className="h-5 w-5" />
        </Button>
      </div>

      <nav className="flex-1 overflow-y-auto py-4">
        {categories.map((category) => (
          <div key={category.id} className="border-b border-border last:border-0">
            <div className="flex items-center px-4">
              <Link
                to={`/store/${storeSlug}/category/${category.slug}`}
                className={cn('flex-1 py-4', config.navStyle)}
                onClick={onClose}
              >
                {category.name}
              </Link>
              {category.children && category.children.length > 0 && (
                <button 
                  onClick={() => setExpandedCategory(expandedCategory === category.id ? null : category.id)}
                  className="py-4 pl-4"
                >
                  <ChevronDown className={cn(
                    'h-4 w-4 transition-transform',
                    expandedCategory === category.id && 'rotate-180'
                  )} />
                </button>
              )}
            </div>
            {expandedCategory === category.id && category.children && (
              <div className="pb-4">
                {category.children.map((child) => (
                  <Link
                    key={child.id}
                    to={`/store/${storeSlug}/category/${child.slug}`}
                    className="block px-8 py-2 text-sm text-muted-foreground hover:text-foreground"
                    onClick={onClose}
                  >
                    {child.name}
                  </Link>
                ))}
              </div>
            )}
          </div>
        ))}
      </nav>

      <div className="p-4 border-t space-y-3">
        <Link
          to={`/store/${storeSlug}/account`}
          className="flex items-center gap-3 text-sm font-medium"
          onClick={onClose}
        >
          <User className="h-4 w-4" />
          Account
        </Link>
        <Link
          to={`/store/${storeSlug}/wishlist`}
          className="flex items-center gap-3 text-sm font-medium"
          onClick={onClose}
        >
          <Heart className="h-4 w-4" />
          Wishlist
        </Link>
      </div>
    </div>
  );
}
