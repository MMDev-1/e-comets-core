// Beauty Header - Sephora/Ulta Inspired
// Black header with accent highlights, beauty-focused mega menu
import { useState, useRef, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { HeaderProps, CategoryWithChildren } from './types';
import { useHeaderCategories } from './useHeaderCategories';
import { getDemoContent } from '@/lib/demoContent';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import { 
  Search, ShoppingBag, Heart, User, Menu, X, ChevronRight, ChevronDown, Gift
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
  const navigate = useNavigate();
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);
  const { categories } = useHeaderCategories(storeId, themeId);
  const demoContent = getDemoContent(themeId);
  
  // Timeout ref to prevent flickering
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

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/store/${storeSlug}/products?search=${encodeURIComponent(searchQuery)}`);
      setSearchOpen(false);
    }
  };

  return (
    <header className="sticky top-0 z-50">
      {/* Promo Banner - Accent color */}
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
            <Link to={`/store/${storeSlug}`} className="flex-shrink-0">
              {logoUrl ? (
                <img src={logoUrl} alt={storeName} className="h-7 object-contain brightness-0 invert" />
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
                    to={`/store/${storeSlug}/category/${category.slug}`}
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
              {/* Search */}
              <div className="hidden md:block relative">
                <form onSubmit={handleSearch} className="flex items-center">
                  <Input
                    placeholder="Search..."
                    className="w-48 lg:w-64 h-9 bg-background/10 border-background/20 text-background placeholder:text-background/60 focus:bg-background focus:text-foreground rounded-full text-sm"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                  <Button 
                    type="submit" 
                    variant="ghost" 
                    size="icon" 
                    className="absolute right-0 text-background/60 hover:text-background hover:bg-transparent"
                  >
                    <Search className="h-4 w-4" />
                  </Button>
                </form>
              </div>

              <Button 
                variant="ghost" 
                size="icon" 
                className="md:hidden text-background hover:bg-background/10"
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
                <Link to={`/store/${storeSlug}/account`}>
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
        {hoveredCategory && (
          <div 
            className="absolute left-0 right-0 bg-background text-foreground border-b shadow-lg z-[60]"
            onMouseEnter={handleDropdownEnter}
            onMouseLeave={handleDropdownLeave}
          >
            <div className="container mx-auto px-4 py-8">
              <div className="grid grid-cols-4 gap-8">
                {/* Subcategories */}
                <div className="col-span-3 grid grid-cols-3 gap-8">
                  {categories.find(c => c.id === hoveredCategory)?.children?.map((child) => (
                    <div key={child.id}>
                      <Link
                        to={`/store/${storeSlug}/category/${child.slug}`}
                        className="font-semibold text-sm hover:text-accent block mb-3"
                      >
                        {child.name}
                      </Link>
                      {child.children && (
                        <div className="space-y-2">
                          {child.children.slice(0, 6).map((grandchild) => (
                            <Link
                              key={grandchild.id}
                              to={`/store/${storeSlug}/category/${grandchild.slug}`}
                              className="block text-sm text-muted-foreground hover:text-accent"
                            >
                              {grandchild.name}
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>

                {/* Featured Section */}
                <div className="border-l pl-8">
                  <div className="aspect-square bg-secondary rounded-lg overflow-hidden mb-4">
                    <img 
                      src={categories.find(c => c.id === hoveredCategory)?.image || '/placeholder.svg'}
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <Link
                    to={`/store/${storeSlug}/category/${categories.find(c => c.id === hoveredCategory)?.slug}`}
                    className="text-sm font-medium text-accent hover:underline flex items-center gap-1"
                  >
                    Shop All <ChevronRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Mobile Search */}
        <div className={cn(
          "overflow-hidden transition-all duration-200 md:hidden",
          searchOpen ? "h-14 opacity-100" : "h-0 opacity-0"
        )}>
          <form onSubmit={handleSearch} className="container mx-auto px-4 h-full flex items-center gap-2">
            <Input
              placeholder="Search products..."
              className="flex-1 h-10 bg-background text-foreground"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              autoFocus={searchOpen}
            />
            <Button type="button" variant="ghost" size="icon" className="text-background" onClick={() => setSearchOpen(false)}>
              <X className="h-4 w-4" />
            </Button>
          </form>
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
                to={`/store/${storeSlug}/account`}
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
          to={`/store/${storeSlug}/category/${category.slug}`}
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
  );
}
