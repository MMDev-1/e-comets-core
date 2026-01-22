// Fashion Header - Zara/ASOS Inspired
// Split navigation, centered logo, minimal mega menu with children on hover
import { useState, useRef, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { HeaderProps, CategoryWithChildren } from './types';
import { useHeaderCategories } from './useHeaderCategories';
import { getDemoContent } from '@/lib/demoContent';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import { Search, ShoppingBag, Heart, User, Menu, X, ChevronRight, ChevronDown } from 'lucide-react';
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
  const navigate = useNavigate();
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);
  const [hoveredChild, setHoveredChild] = useState<string | null>(null);
  const { categories } = useHeaderCategories(storeId, themeId);
  const demoContent = getDemoContent(themeId);
  
  // Timeout ref to prevent flickering on hover
  const hoverTimeoutRef = useRef<number | null>(null);

  const handleCategoryEnter = useCallback((categoryId: string) => {
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
      hoverTimeoutRef.current = null;
    }
    setHoveredCategory(categoryId);
  }, []);

  const handleCategoryLeave = useCallback(() => {
    // Small delay before closing to allow mouse to reach dropdown
    hoverTimeoutRef.current = window.setTimeout(() => {
      setHoveredCategory(null);
      setHoveredChild(null);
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
    setHoveredChild(null);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/store/${storeSlug}/products?search=${encodeURIComponent(searchQuery)}`);
      setSearchOpen(false);
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-background">
      {/* Announcement Bar - Fashion style thin black bar */}
      <div className="bg-foreground text-background text-center py-2 text-xs tracking-[0.15em] uppercase">
        {demoContent.announcement || 'Free shipping on orders over $100'}
      </div>

      {/* Main Header - Split Navigation */}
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
              
              {/* Left Nav - First half of categories */}
              <nav className="hidden lg:flex items-center gap-6">
                {categories.slice(0, Math.ceil(categories.length / 2)).map((category) => (
                  <div
                    key={category.id}
                    className="relative"
                    onMouseEnter={() => handleCategoryEnter(category.id)}
                    onMouseLeave={handleCategoryLeave}
                  >
                    <Link
                      to={`/store/${storeSlug}/category/${category.slug}`}
                      className="text-xs font-medium tracking-[0.1em] uppercase hover:opacity-60 transition-opacity py-4 block"
                    >
                      {category.name}
                    </Link>
                  </div>
                ))}
              </nav>
            </div>

            {/* Center: Logo - Always Centered */}
            <div className="flex-shrink-0 px-8">
              <Link to={`/store/${storeSlug}`} className="block">
                {logoUrl ? (
                  <img src={logoUrl} alt={storeName} className="h-6 lg:h-8 object-contain" />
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
              {/* Right Nav - Second half of categories */}
              <nav className="hidden lg:flex items-center gap-6">
                {categories.slice(Math.ceil(categories.length / 2)).map((category) => (
                  <div
                    key={category.id}
                    className="relative"
                    onMouseEnter={() => handleCategoryEnter(category.id)}
                    onMouseLeave={handleCategoryLeave}
                  >
                    <Link
                      to={`/store/${storeSlug}/category/${category.slug}`}
                      className="text-xs font-medium tracking-[0.1em] uppercase hover:opacity-60 transition-opacity py-4 block"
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
                  <Link to={`/store/${storeSlug}/account`}>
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

        {/* Mega Menu Dropdown - Full Width */}
        {hoveredCategory && (
          <div 
            className="absolute left-0 right-0 bg-background border-b border-border shadow-lg z-[60]"
            onMouseEnter={handleDropdownEnter}
            onMouseLeave={handleDropdownLeave}
          >
            <div className="container mx-auto px-4 py-8">
              <div className="flex gap-12">
                {/* Parent category children list */}
                <div className="w-48">
                  {categories.find(c => c.id === hoveredCategory)?.children?.map((child) => (
                    <div
                      key={child.id}
                      className="relative"
                      onMouseEnter={() => setHoveredChild(child.id)}
                    >
                      <Link
                        to={`/store/${storeSlug}/category/${child.slug}`}
                        className={cn(
                          "flex items-center justify-between py-2 text-sm transition-colors",
                          hoveredChild === child.id ? "text-foreground font-medium" : "text-muted-foreground hover:text-foreground"
                        )}
                      >
                        {child.name}
                        {child.children && child.children.length > 0 && (
                          <ChevronRight className="h-4 w-4" />
                        )}
                      </Link>
                    </div>
                  ))}
                  <Link
                    to={`/store/${storeSlug}/category/${categories.find(c => c.id === hoveredCategory)?.slug}`}
                    className="block mt-4 pt-4 border-t text-xs font-medium tracking-wide uppercase hover:underline"
                  >
                    View All
                  </Link>
                </div>

                {/* Grandchildren (3rd level) */}
                {hoveredChild && (
                  <div className="flex-1 grid grid-cols-3 gap-4">
                    {categories
                      .find(c => c.id === hoveredCategory)
                      ?.children?.find(ch => ch.id === hoveredChild)
                      ?.children?.map((grandchild) => (
                        <Link
                          key={grandchild.id}
                          to={`/store/${storeSlug}/category/${grandchild.slug}`}
                          className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                        >
                          {grandchild.name}
                        </Link>
                      ))}
                  </div>
                )}

                {/* Featured Image */}
                <div className="w-64 hidden xl:block">
                  <div className="aspect-[3/4] bg-muted rounded overflow-hidden">
                    <img 
                      src={categories.find(c => c.id === hoveredCategory)?.image || '/placeholder.svg'}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Search Bar - Expandable */}
        <div className={cn(
          "overflow-hidden transition-all duration-200 border-t",
          searchOpen ? "h-14 opacity-100" : "h-0 opacity-0 border-t-0"
        )}>
          <form onSubmit={handleSearch} className="container mx-auto px-4 h-full flex items-center gap-4">
            <Search className="h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="What are you looking for?"
              className="flex-1 border-0 bg-transparent focus-visible:ring-0 text-sm"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              autoFocus={searchOpen}
            />
            <Button type="button" variant="ghost" size="sm" onClick={() => setSearchOpen(false)}>
              <X className="h-4 w-4" />
            </Button>
          </form>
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
                to={`/store/${storeSlug}/account`}
                className="flex items-center gap-3 py-2 text-sm"
                onClick={() => setMobileMenuOpen(false)}
              >
                <User className="h-4 w-4" />
                Account
              </Link>
              <Link
                to={`/store/${storeSlug}/wishlist`}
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
        to={`/store/${storeSlug}/category/${category.slug}`}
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
              to={`/store/${storeSlug}/category/${child.slug}`}
              className="block px-10 py-2 text-sm text-muted-foreground hover:text-foreground"
              onClick={onClose}
            >
              {child.name}
            </Link>
          ))}
          <Link
            to={`/store/${storeSlug}/category/${category.slug}`}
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
