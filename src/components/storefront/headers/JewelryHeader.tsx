// Jewelry Header - Tiffany Inspired
// Minimal luxury header with centered serif logo, subtle mega menu
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { HeaderProps, CategoryWithChildren } from './types';
import { useHeaderCategories } from './useHeaderCategories';
import { getDemoContent } from '@/lib/demoContent';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import { 
  Search, ShoppingBag, Heart, User, Menu, X, ChevronDown, Phone
} from 'lucide-react';
import { cn } from '@/lib/utils';

export function JewelryHeader({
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

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/store/${storeSlug}/products?search=${encodeURIComponent(searchQuery)}`);
      setSearchOpen(false);
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-background">
      {/* Top Bar - Luxury minimal */}
      <div className="hidden lg:block border-b border-border">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-8 text-xs">
            <div className="flex items-center gap-4 text-muted-foreground">
              <Link to="#" className="hover:text-foreground transition-colors">Store Locator</Link>
              <Link to="#" className="hover:text-foreground transition-colors flex items-center gap-1">
                <Phone className="h-3 w-3" /> Contact
              </Link>
            </div>
            <div className="flex items-center gap-4 text-muted-foreground">
              <Link to={`/store/${storeSlug}/account`} className="hover:text-foreground transition-colors">Sign In</Link>
              <span>|</span>
              <Link to={`/store/${storeSlug}/account`} className="hover:text-foreground transition-colors">Create Account</Link>
            </div>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <div className="border-b border-border">
        <div className="container mx-auto px-4">
          <div className="flex items-center h-16 lg:h-20">
            {/* Left: Mobile Menu + Search */}
            <div className="flex items-center gap-2 flex-1">
              <Button
                variant="ghost"
                size="icon"
                className="lg:hidden"
                onClick={() => setMobileMenuOpen(true)}
              >
                <Menu className="h-5 w-5" />
              </Button>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSearchOpen(!searchOpen)}
              >
                <Search className="h-5 w-5" />
              </Button>
            </div>

            {/* Center: Logo - Serif, Elegant */}
            <div className="flex-shrink-0">
              <Link to={`/store/${storeSlug}`}>
                {logoUrl ? (
                  <img src={logoUrl} alt={storeName} className="h-8 lg:h-10 object-contain" />
                ) : (
                  <span 
                    className="text-2xl lg:text-3xl tracking-[0.2em] uppercase"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {storeName}
                  </span>
                )}
              </Link>
            </div>

            {/* Right: Actions */}
            <div className="flex items-center gap-2 flex-1 justify-end">
              <Button variant="ghost" size="icon" asChild className="hidden sm:flex">
                <Link to={`/store/${storeSlug}/account`}>
                  <User className="h-5 w-5" />
                </Link>
              </Button>
              <Button variant="ghost" size="icon" onClick={onWishlistClick} className="hidden sm:flex">
                <Heart className="h-5 w-5" />
              </Button>
              <Button variant="ghost" size="icon" onClick={onCartClick} className="relative">
                <ShoppingBag className="h-5 w-5" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-primary text-primary-foreground text-xs w-4 h-4 rounded-full flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </Button>
            </div>
          </div>
        </div>

        {/* Desktop Navigation - Centered, Minimal */}
        <div className="hidden lg:block border-t border-border">
          <div className="container mx-auto px-4">
            <nav className="flex items-center justify-center gap-12 h-12">
              {categories.map((category) => (
                <div
                  key={category.id}
                  className="relative h-full flex items-center"
                  onMouseEnter={() => setHoveredCategory(category.id)}
                  onMouseLeave={() => setHoveredCategory(null)}
                >
                  <Link
                    to={`/store/${storeSlug}/category/${category.slug}`}
                    className="text-sm tracking-wider uppercase hover:text-primary transition-colors"
                  >
                    {category.name}
                  </Link>

                  {/* Elegant Dropdown */}
                  {hoveredCategory === category.id && category.children && category.children.length > 0 && (
                    <div className="absolute left-1/2 -translate-x-1/2 top-full pt-2 z-50">
                      <div className="bg-background border shadow-lg p-6 min-w-[200px] animate-in fade-in slide-in-from-top-2 duration-200">
                        <div className="space-y-3">
                          {category.children.map((child) => (
                            <Link
                              key={child.id}
                              to={`/store/${storeSlug}/category/${child.slug}`}
                              className="block text-sm text-muted-foreground hover:text-foreground transition-colors tracking-wide"
                            >
                              {child.name}
                            </Link>
                          ))}
                        </div>
                        <div className="mt-4 pt-4 border-t">
                          <Link
                            to={`/store/${storeSlug}/category/${category.slug}`}
                            className="text-xs tracking-wider uppercase text-primary hover:underline"
                          >
                            Shop All
                          </Link>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </nav>
          </div>
        </div>

        {/* Search Overlay */}
        <div className={cn(
          "overflow-hidden transition-all duration-300 border-t",
          searchOpen ? "h-16 opacity-100" : "h-0 opacity-0 border-t-0"
        )}>
          <form onSubmit={handleSearch} className="container mx-auto px-4 h-full flex items-center justify-center gap-4">
            <Input
              placeholder="Search our collection..."
              className="max-w-md border-0 border-b rounded-none focus-visible:ring-0 text-center"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              autoFocus={searchOpen}
            />
            <Button type="button" variant="ghost" size="icon" onClick={() => setSearchOpen(false)}>
              <X className="h-4 w-4" />
            </Button>
          </form>
        </div>
      </div>

      {/* Mobile Menu */}
      <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
        <SheetContent side="left" className="w-full max-w-sm p-0">
          <div className="flex flex-col h-full">
            <div className="p-6 border-b flex items-center justify-between">
              <span 
                className="text-lg tracking-[0.15em] uppercase"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {storeName}
              </span>
              <Button variant="ghost" size="icon" onClick={() => setMobileMenuOpen(false)}>
                <X className="h-5 w-5" />
              </Button>
            </div>

            <nav className="flex-1 overflow-y-auto py-6">
              {categories.map((category) => (
                <MobileJewelryMenuItem 
                  key={category.id} 
                  category={category} 
                  storeSlug={storeSlug}
                  onClose={() => setMobileMenuOpen(false)}
                />
              ))}
            </nav>

            <div className="p-6 border-t space-y-4">
              <Link
                to={`/store/${storeSlug}/account`}
                className="flex items-center gap-3 text-sm tracking-wider uppercase"
                onClick={() => setMobileMenuOpen(false)}
              >
                <User className="h-4 w-4" />
                Account
              </Link>
              <Link
                to={`/store/${storeSlug}/wishlist`}
                className="flex items-center gap-3 text-sm tracking-wider uppercase"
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

function MobileJewelryMenuItem({ category, storeSlug, onClose }: { category: CategoryWithChildren; storeSlug: string; onClose: () => void }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div>
      <div className="flex items-center px-6">
        <Link
          to={`/store/${storeSlug}/category/${category.slug}`}
          className="flex-1 py-3 text-sm tracking-wider uppercase"
          onClick={onClose}
        >
          {category.name}
        </Link>
        {category.children && category.children.length > 0 && (
          <button onClick={() => setExpanded(!expanded)} className="py-3 pl-4">
            <ChevronDown className={cn("h-4 w-4 transition-transform", expanded && "rotate-180")} />
          </button>
        )}
      </div>
      {expanded && category.children && (
        <div className="pb-3">
          {category.children.map((child) => (
            <Link
              key={child.id}
              to={`/store/${storeSlug}/category/${child.slug}`}
              className="block px-10 py-2 text-sm text-muted-foreground"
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
