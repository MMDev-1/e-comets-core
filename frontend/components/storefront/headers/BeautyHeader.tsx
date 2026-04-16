// Beauty Header - Sephora/Ulta Inspired with Enhanced Search
import { useState, useRef, useCallback, useMemo } from 'react';
import Link from 'next/link';
import { HeaderProps, CategoryWithChildren } from './types';
import { useHeaderCategories } from './useHeaderCategories';
import { getDemoContent } from '@/lib/demoContent';
import { SearchWithSuggestions } from '@/components/storefront/common/SearchWithSuggestions';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import { 
  Search, ShoppingBag, Heart, User, Menu, X, ChevronRight, ChevronDown
} from 'lucide-react';
import { cn } from '@/lib/utils';

export function BeautyHeader({
  storeName,
  logoUrl,
  storeSlug,
  themeId,
  cartCount,
  onCartClick,
  onWishlistClick,
  storeId,
}: HeaderProps) {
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

  const hoveredCategoryData = categories.find(c => c.id === hoveredCategory);

  return (
    <header className="sticky top-0 z-50">
      {/* Promo Banner */}
      <div className="bg-accent text-accent-foreground text-center py-2 text-xs font-medium">
        {demoContent.announcement || '✨ Free shipping on orders $50+ | Join our rewards program ✨'}
      </div>

      {/* Main Header - Black */}
      <div className="bg-foreground text-background">
        <div className="container mx-auto px-4">
          <div className="flex items-center h-14 gap-4">
            {/* Mobile Menu */}
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden text-background hover:bg-background/10"
              onClick={() => setMobileMenuOpen(true)}
            >
              <Menu className="h-5 w-5" />
            </Button>

            {/* Logo */}
            <Link href={`/store/${storeSlug}`} className="flex-shrink-0">
              {logoUrl ? (
                <img 
                  src={logoUrl} 
                  alt={storeName} 
                  className="h-7 object-contain brightness-0 invert"
                  onError={(e) => { (e.target as HTMLImageElement).style.display = 'none'; }}
                />
              ) : (
                <span 
                  className="text-xl font-bold tracking-wider"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {storeName}
                </span>
              )}
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-1 ml-8">
              {categories.map((category) => (
                <div
                  key={category.id}
                  className="relative"
                  onMouseEnter={() => handleCategoryEnter(category.id)}
                  onMouseLeave={handleCategoryLeave}
                >
                  <Link
                    href={`/store/${storeSlug}/category/${category.slug}`}
                    className={cn(
                      "px-3 py-4 text-sm font-medium transition-colors block",
                      hoveredCategory === category.id ? "text-accent" : "hover:text-accent"
                    )}
                  >
                    {category.name}
                  </Link>
                </div>
              ))}
            </nav>

            {/* Search and Actions */}
            <div className="flex items-center gap-2 ml-auto">
              <Button 
                variant="ghost" 
                size="icon" 
                className="text-background hover:bg-background/10"
                onClick={() => setSearchOpen(!searchOpen)}
              >
                <Search className="h-5 w-5" />
              </Button>

              <Button 
                variant="ghost" 
                size="icon" 
                className="text-background hover:bg-background/10 hidden sm:flex"
                asChild
              >
                <Link href={`/store/${storeSlug}/account`}>
                  <User className="h-5 w-5" />
                </Link>
              </Button>

              <Button 
                variant="ghost" 
                size="icon" 
                className="text-background hover:bg-background/10 hidden sm:flex"
                onClick={onWishlistClick}
              >
                <Heart className="h-5 w-5" />
              </Button>

              <Button 
                variant="ghost" 
                size="icon" 
                className="text-background hover:bg-background/10 relative"
                onClick={onCartClick}
              >
                <ShoppingBag className="h-5 w-5" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-accent text-accent-foreground text-xs w-5 h-5 rounded-full flex items-center justify-center font-bold">
                    {cartCount}
                  </span>
                )}
              </Button>
            </div>
          </div>
        </div>

        {/* Mega Menu */}
        {hoveredCategory && hoveredCategoryData && (
          <div 
            className="absolute left-0 right-0 bg-background text-foreground border-b shadow-lg z-[60]"
            onMouseEnter={handleDropdownEnter}
            onMouseLeave={handleDropdownLeave}
          >
            <div className="container mx-auto px-4 py-8">
              <div className="grid grid-cols-4 gap-8">
                {/* Subcategories */}
                <div className="col-span-3 grid grid-cols-3 gap-8">
                  {hoveredCategoryData.children && hoveredCategoryData.children.length > 0 ? (
                    hoveredCategoryData.children.map((child) => (
                      <div key={child.id}>
                        <Link
                          href={`/store/${storeSlug}/category/${child.slug}`}
                          className="font-semibold text-sm hover:text-accent block mb-3"
                        >
                          {child.name}
                        </Link>
                        {child.children && (
                          <div className="space-y-2">
                            {child.children.slice(0, 6).map((grandchild) => (
                              <Link
                                key={grandchild.id}
                                href={`/store/${storeSlug}/category/${grandchild.slug}`}
                                className="block text-sm text-muted-foreground hover:text-accent"
                              >
                                {grandchild.name}
                              </Link>
                            ))}
                          </div>
                        )}
                      </div>
                    ))
                  ) : (
                    <div className="col-span-3 flex items-center justify-center py-8">
                      <Link href={`/store/${storeSlug}/category/${hoveredCategoryData.slug}`}>
                        <Button size="lg">Shop {hoveredCategoryData.name}</Button>
                      </Link>
                    </div>
                  )}
                </div>

                {/* Featured Section */}
                <div className="border-l pl-8">
                  <div className="aspect-square bg-secondary rounded-lg overflow-hidden mb-4">
                    {hoveredCategoryData.image ? (
                      <img 
                        src={hoveredCategoryData.image}
                        alt={hoveredCategoryData.name}
                        className="w-full h-full object-cover"
                        onError={(e) => { (e.target as HTMLImageElement).src = '/placeholder.svg'; }}
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-muted">
                        <span className="text-4xl font-bold text-muted-foreground/30">
                          {hoveredCategoryData.name.charAt(0)}
                        </span>
                      </div>
                    )}
                  </div>
                  <Link
                    href={`/store/${storeSlug}/category/${hoveredCategoryData.slug}`}
                    className="text-sm font-medium text-accent hover:underline flex items-center gap-1"
                  >
                    Shop All <ChevronRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Search Bar */}
        <div className={cn(
          "overflow-hidden transition-all duration-200",
          searchOpen ? "h-16 opacity-100" : "h-0 opacity-0"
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
            <div className="p-4 border-b bg-foreground text-background flex items-center justify-between">
              <span className="font-bold" style={{ fontFamily: 'var(--font-display)' }}>{storeName}</span>
              <Button variant="ghost" size="icon" className="text-background hover:bg-background/10" onClick={() => setMobileMenuOpen(false)}>
                <X className="h-5 w-5" />
              </Button>
            </div>

            <nav className="flex-1 overflow-y-auto">
              {categories.map((category) => (
                <MobileBeautyMenuItem 
                  key={category.id} 
                  category={category} 
                  storeSlug={storeSlug}
                  onClose={() => setMobileMenuOpen(false)}
                />
              ))}
            </nav>

            <div className="p-4 border-t bg-secondary">
              <Link
                href={`/store/${storeSlug}/account`}
                className="flex items-center gap-3 py-2"
                onClick={() => setMobileMenuOpen(false)}
              >
                <User className="h-5 w-5" />
                Sign In / Create Account
              </Link>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </header>
  );
}

function MobileBeautyMenuItem({ category, storeSlug, onClose }: { category: CategoryWithChildren; storeSlug: string; onClose: () => void }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="border-b">
      <div className="flex items-center">
        <Link
          href={`/store/${storeSlug}/category/${category.slug}`}
          className="flex-1 px-4 py-3 font-medium"
          onClick={onClose}
        >
          {category.name}
        </Link>
        {category.children && category.children.length > 0 && (
          <button
            onClick={() => setExpanded(!expanded)}
            className="px-4 py-3"
          >
            <ChevronDown className={cn("h-4 w-4 transition-transform", expanded && "rotate-180")} />
          </button>
        )}
      </div>
      {expanded && category.children && (
        <div className="bg-muted py-2">
          {category.children.map((child) => (
            <Link
              key={child.id}
              href={`/store/${storeSlug}/category/${child.slug}`}
              className="block px-8 py-2 text-sm text-muted-foreground hover:text-foreground"
              onClick={onClose}
            >
              {child.name}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
