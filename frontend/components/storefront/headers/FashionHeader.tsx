// Fashion Header - Premium Zara-Inspired Design
import { useState, useRef, useCallback, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { HeaderProps, CategoryWithChildren } from './types';
import { useHeaderCategories } from './useHeaderCategories';
import { getDemoContent } from '@/lib/demoContent';
import { SearchWithSuggestions } from '@/components/storefront/common/SearchWithSuggestions';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import { Search, ShoppingBag, Heart, User, Menu, X, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

export function FashionHeader({
  storeName,
  logoUrl,
  storeSlug,
  themeId,
  cartCount,
  onCartClick,
  onWishlistClick,
  storeId,
}: HeaderProps) {
  const router = useRouter();
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);
  const { categories, hasRealCategories } = useHeaderCategories(storeId, themeId);
  const demoContent = useMemo(() => getDemoContent(themeId), [themeId]);
  
  const hoverTimeoutRef = useRef<number | null>(null);

  const handleCategoryEnter = useCallback((categoryId: string) => {
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
      hoverTimeoutRef.current = null;
    }
    setHoveredCategory(categoryId);
  }, []);

  const handleCategoryLeave = useCallback(() => {
    hoverTimeoutRef.current = window.setTimeout(() => {
      setHoveredCategory(null);
    }, 150);
  }, []);

  const handleDropdownEnter = useCallback(() => {
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
      hoverTimeoutRef.current = null;
    }
  }, []);

  const handleDropdownLeave = useCallback(() => {
    setHoveredCategory(null);
  }, []);

  // Split categories for left/right navigation
  const leftCategories = categories.slice(0, Math.ceil(categories.length / 2));
  const rightCategories = categories.slice(Math.ceil(categories.length / 2));

  const hoveredCategoryData = categories.find(c => c.id === hoveredCategory);

  return (
    <header className="sticky top-0 z-50 bg-background">
      {/* Announcement Bar */}
      <div className="bg-foreground text-background text-center py-2 text-xs tracking-[0.15em] uppercase">
        {demoContent.announcement || 'Free shipping on orders over $100'}
      </div>

      {/* Main Header */}
      <div className="border-b border-border">
        <div className="container mx-auto px-4">
          <div className="flex items-center h-14 lg:h-16">
            {/* Left: Mobile Menu + Left Navigation */}
            <div className="flex items-center gap-6 flex-1">
              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden -ml-2"
                onClick={() => setMobileMenuOpen(true)}
              >
                <Menu className="h-5 w-5" />
              </Button>
              
              {/* Left Nav */}
              <nav className="hidden lg:flex items-center gap-6">
                {leftCategories.map((category) => (
                  <div
                    key={category.id}
                    className="relative"
                    onMouseEnter={() => handleCategoryEnter(category.id)}
                    onMouseLeave={handleCategoryLeave}
                  >
                    <Link
                      href={`/store/${storeSlug}/category/${category.slug}`}
                      className={cn(
                        "text-xs font-medium tracking-[0.1em] uppercase transition-opacity py-4 block",
                        hoveredCategory === category.id ? "opacity-100" : "hover:opacity-60"
                      )}
                    >
                      {category.name}
                    </Link>
                  </div>
                ))}
              </nav>
            </div>

            {/* Center: Logo */}
            <div className="flex-shrink-0 px-8">
              <Link href={`/store/${storeSlug}`} className="block">
                {logoUrl ? (
                  <img 
                    src={logoUrl} 
                    alt={storeName} 
                    className="h-6 lg:h-8 object-contain"
                    onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                  />
                ) : (
                  <span 
                    className="text-lg lg:text-xl font-bold tracking-[0.15em] uppercase"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {storeName}
                  </span>
                )}
              </Link>
            </div>

            {/* Right: Right Navigation + Actions */}
            <div className="flex items-center gap-6 flex-1 justify-end">
              {/* Right Nav */}
              <nav className="hidden lg:flex items-center gap-6">
                {rightCategories.map((category) => (
                  <div
                    key={category.id}
                    className="relative"
                    onMouseEnter={() => handleCategoryEnter(category.id)}
                    onMouseLeave={handleCategoryLeave}
                  >
                    <Link
                      href={`/store/${storeSlug}/category/${category.slug}`}
                      className={cn(
                        "text-xs font-medium tracking-[0.1em] uppercase transition-opacity py-4 block",
                        hoveredCategory === category.id ? "opacity-100" : "hover:opacity-60"
                      )}
                    >
                      {category.name}
                    </Link>
                  </div>
                ))}
              </nav>

              {/* Actions */}
              <div className="flex items-center gap-1">
                <Button variant="ghost" size="icon" onClick={() => setSearchOpen(!searchOpen)}>
                  <Search className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" asChild className="hidden sm:flex">
                  <Link href={`/store/${storeSlug}/account`}>
                    <User className="h-4 w-4" />
                  </Link>
                </Button>
                <Button variant="ghost" size="icon" onClick={onWishlistClick} className="hidden sm:flex">
                  <Heart className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" onClick={onCartClick} className="relative">
                  <ShoppingBag className="h-4 w-4" />
                  {cartCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-foreground text-background text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-medium">
                      {cartCount}
                    </span>
                  )}
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Mega Menu Dropdown */}
        {hoveredCategory && hoveredCategoryData && (
          <div 
            className="absolute left-0 right-0 bg-background border-b border-border shadow-lg z-[60]"
            onMouseEnter={handleDropdownEnter}
            onMouseLeave={handleDropdownLeave}
          >
            <div className="container mx-auto px-4 py-8">
              <div className="flex gap-12">
                {/* Subcategories */}
                {hoveredCategoryData.children && hoveredCategoryData.children.length > 0 ? (
                  <div className="flex-1 grid grid-cols-4 gap-8">
                    {hoveredCategoryData.children.map((child) => (
                      <div key={child.id}>
                        <Link
                          href={`/store/${storeSlug}/category/${child.slug}`}
                          className="block text-sm font-semibold mb-3 hover:underline"
                        >
                          {child.name}
                        </Link>
                        {child.children && child.children.length > 0 && (
                          <ul className="space-y-2">
                            {child.children.map((grandchild) => (
                              <li key={grandchild.id}>
                                <Link
                                  href={`/store/${storeSlug}/category/${grandchild.slug}`}
                                  className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                                >
                                  {grandchild.name}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex-1 flex items-center justify-center py-8">
                    <Link
                      href={`/store/${storeSlug}/category/${hoveredCategoryData.slug}`}
                      className="text-center"
                    >
                      <Button size="lg">Shop {hoveredCategoryData.name}</Button>
                    </Link>
                  </div>
                )}

                {/* Featured Image */}
                <div className="w-72 hidden xl:block">
                  {hoveredCategoryData.image ? (
                    <Link href={`/store/${storeSlug}/category/${hoveredCategoryData.slug}`}>
                      <div className="aspect-[3/4] rounded overflow-hidden">
                        <img 
                          src={hoveredCategoryData.image}
                          alt={hoveredCategoryData.name}
                          className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                          onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                        />
                      </div>
                    </Link>
                  ) : (
                    <div className="aspect-[3/4] bg-muted rounded flex items-center justify-center">
                      <span className="text-4xl font-bold text-muted-foreground/30">
                        {hoveredCategoryData.name.charAt(0)}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* View All Link */}
              <div className="mt-6 pt-4 border-t">
                <Link
                  href={`/store/${storeSlug}/category/${hoveredCategoryData.slug}`}
                  className="text-xs font-medium tracking-wide uppercase hover:underline"
                >
                  View All {hoveredCategoryData.name} →
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* Search Bar */}
        <div className={cn(
          "overflow-hidden transition-all duration-200 border-t",
          searchOpen ? "h-16 opacity-100" : "h-0 opacity-0 border-t-0"
        )}>
          <div className="container mx-auto px-4 h-full flex items-center">
            <SearchWithSuggestions
              storeId={storeId || ''}
              storeSlug={storeSlug}
              themeId={themeId}
              isOpen={searchOpen}
              onClose={() => setSearchOpen(false)}
              className="flex-1"
            />
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
        <SheetContent side="left" className="w-full max-w-sm p-0">
          <div className="flex flex-col h-full">
            <div className="p-4 border-b flex items-center justify-between">
              <span className="text-sm font-medium tracking-wider uppercase">Menu</span>
              <Button variant="ghost" size="icon" onClick={() => setMobileMenuOpen(false)}>
                <X className="h-5 w-5" />
              </Button>
            </div>

            <nav className="flex-1 overflow-y-auto py-4">
              {categories.map((category) => (
                <MobileMenuItem 
                  key={category.id} 
                  category={category} 
                  storeSlug={storeSlug}
                  onClose={() => setMobileMenuOpen(false)}
                />
              ))}
            </nav>

            <div className="p-4 border-t space-y-2">
              <Link
                href={`/store/${storeSlug}/account`}
                className="flex items-center gap-3 py-2 text-sm"
                onClick={() => setMobileMenuOpen(false)}
              >
                <User className="h-4 w-4" />
                Account
              </Link>
              <Link
                href={`/store/${storeSlug}/wishlist`}
                className="flex items-center gap-3 py-2 text-sm"
                onClick={() => setMobileMenuOpen(false)}
              >
                <Heart className="h-4 w-4" />
                Wishlist
              </Link>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </header>
  );
}

// Mobile menu item with expandable children
function MobileMenuItem({ category, storeSlug, onClose }: { category: CategoryWithChildren; storeSlug: string; onClose: () => void }) {
  const [expanded, setExpanded] = useState(false);

  if (!category.children || category.children.length === 0) {
    return (
      <Link
        href={`/store/${storeSlug}/category/${category.slug}`}
        className="block px-6 py-3 text-sm tracking-wide"
        onClick={onClose}
      >
        {category.name}
      </Link>
    );
  }

  return (
    <div>
      <button
        onClick={() => setExpanded(!expanded)}
        className="flex items-center justify-between w-full px-6 py-3 text-sm tracking-wide"
      >
        {category.name}
        <ChevronDown className={cn("h-4 w-4 transition-transform", expanded && "rotate-180")} />
      </button>
      {expanded && (
        <div className="bg-muted/50 py-2">
          {category.children.map((child) => (
            <Link
              key={child.id}
              href={`/store/${storeSlug}/category/${child.slug}`}
              className="block px-10 py-2 text-sm text-muted-foreground hover:text-foreground"
              onClick={onClose}
            >
              {child.name}
            </Link>
          ))}
          <Link
            href={`/store/${storeSlug}/category/${category.slug}`}
            className="block px-10 py-2 text-xs font-medium uppercase tracking-wider"
            onClick={onClose}
          >
            View All {category.name}
          </Link>
        </div>
      )}
    </div>
  );
}
