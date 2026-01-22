// Electronics Header - Amazon/Newegg Inspired
// Dense layout with prominent search, departments mega menu, deals bar
import { useState, useRef, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { HeaderProps, CategoryWithChildren } from './types';
import { useHeaderCategories } from './useHeaderCategories';
import { getDemoContent } from '@/lib/demoContent';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import { 
  Search, ShoppingCart, Heart, User, Menu, X, ChevronRight, 
  MapPin, Truck, Tag, ChevronDown
} from 'lucide-react';
import { cn } from '@/lib/utils';

export function ElectronicsHeader({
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
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);
  const { categories } = useHeaderCategories(storeId, themeId);
  const demoContent = getDemoContent(themeId);

  // Timeout ref for hover delay
  const hoverTimeoutRef = useRef<number | null>(null);

  const handleMenuEnter = useCallback(() => {
    if (hoverTimeoutRef.current) {
      clearTimeout(hoverTimeoutRef.current);
      hoverTimeoutRef.current = null;
    }
    setMegaMenuOpen(true);
  }, []);

  const handleMenuLeave = useCallback(() => {
    hoverTimeoutRef.current = window.setTimeout(() => {
      setMegaMenuOpen(false);
      setHoveredCategory(null);
    }, 150);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/store/${storeSlug}/products?search=${encodeURIComponent(searchQuery)}`);
    }
  };

  return (
    <header className="sticky top-0 z-50">
      {/* Top Bar - Dense info bar */}
      <div className="bg-primary text-primary-foreground">
        <div className="container mx-auto px-4">
          <div className="flex items-center h-10 text-xs gap-6">
            <Link to={`/store/${storeSlug}`} className="flex items-center gap-2 hover:underline">
              <MapPin className="h-3.5 w-3.5" />
              <span>Deliver to your location</span>
            </Link>
            <div className="hidden md:flex items-center gap-4 ml-auto">
              <Link to={`/store/${storeSlug}/deals`} className="flex items-center gap-1.5 hover:underline">
                <Tag className="h-3.5 w-3.5" />
                Today's Deals
              </Link>
              <Link to={`/store/${storeSlug}/account`} className="hover:underline">
                Customer Service
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Main Header */}
      <div className="bg-background border-b border-border">
        <div className="container mx-auto px-4">
          <div className="flex items-center h-14 gap-4">
            {/* Mobile Menu */}
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden -ml-2"
              onClick={() => setMobileMenuOpen(true)}
            >
              <Menu className="h-5 w-5" />
            </Button>

            {/* Logo */}
            <Link to={`/store/${storeSlug}`} className="flex-shrink-0">
              {logoUrl ? (
                <img src={logoUrl} alt={storeName} className="h-8 object-contain" />
              ) : (
                <span className="text-xl font-bold text-primary">
                  {storeName}
                </span>
              )}
            </Link>

            {/* Search Bar - Prominent */}
            <form onSubmit={handleSearch} className="flex-1 hidden md:flex max-w-2xl">
              <div className="flex w-full">
                <Input
                  placeholder="Search products, brands, and more..."
                  className="rounded-r-none border-r-0 h-10 bg-muted/50"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <Button type="submit" className="rounded-l-none h-10 px-4 bg-accent hover:bg-accent/90">
                  <Search className="h-5 w-5" />
                </Button>
              </div>
            </form>

            {/* Right Actions */}
            <div className="flex items-center gap-1 ml-auto">
              {/* Account Dropdown */}
              <Link 
                to={`/store/${storeSlug}/account`}
                className="hidden lg:flex flex-col items-start px-3 py-1 hover:bg-muted rounded transition-colors"
              >
                <span className="text-xs text-muted-foreground">Hello, Sign in</span>
                <span className="text-sm font-medium flex items-center gap-1">
                  Account <ChevronDown className="h-3 w-3" />
                </span>
              </Link>

              {/* Orders */}
              <Link 
                to={`/store/${storeSlug}/account/orders`}
                className="hidden lg:flex flex-col items-start px-3 py-1 hover:bg-muted rounded transition-colors"
              >
                <span className="text-xs text-muted-foreground">Returns</span>
                <span className="text-sm font-medium">& Orders</span>
              </Link>

              {/* Wishlist */}
              <Button variant="ghost" size="icon" onClick={onWishlistClick} className="hidden sm:flex">
                <Heart className="h-5 w-5" />
              </Button>

              {/* Cart */}
              <Button 
                variant="ghost" 
                className="relative flex items-center gap-1 px-3"
                onClick={onCartClick}
              >
                <div className="relative">
                  <ShoppingCart className="h-6 w-6" />
                  {cartCount > 0 && (
                    <span className="absolute -top-2 -right-2 bg-accent text-accent-foreground text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
                      {cartCount}
                    </span>
                  )}
                </div>
                <span className="hidden sm:block text-sm font-medium">Cart</span>
              </Button>
            </div>
          </div>

          {/* Mobile Search */}
          <form onSubmit={handleSearch} className="md:hidden pb-3">
            <div className="flex">
              <Input
                placeholder="Search..."
                className="rounded-r-none border-r-0 h-10"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <Button type="submit" className="rounded-l-none h-10 px-3 bg-accent">
                <Search className="h-5 w-5" />
              </Button>
            </div>
          </form>
        </div>
      </div>

      {/* Navigation Bar - Departments */}
      <div className="bg-muted/50 border-b border-border hidden lg:block">
        <div className="container mx-auto px-4">
          <div className="flex items-center h-10 gap-6 text-sm">
            {/* All Departments Button */}
            <button
              className="flex items-center gap-2 font-medium hover:text-primary transition-colors"
              onMouseEnter={handleMenuEnter}
            >
              <Menu className="h-4 w-4" />
              All Departments
            </button>

            {/* Quick Links */}
            {categories.slice(0, 6).map((category) => (
              <div
                key={category.id}
                className="relative"
                onMouseEnter={() => {
                  handleMenuEnter();
                  setHoveredCategory(category.id);
                }}
              >
                <Link
                  to={`/store/${storeSlug}/category/${category.slug}`}
                  className="hover:text-primary transition-colors"
                >
                  {category.name}
                </Link>
              </div>
            ))}

            <Link to={`/store/${storeSlug}/deals`} className="text-error font-medium ml-auto">
              Today's Deals
            </Link>
          </div>
        </div>
      </div>

      {/* Mega Menu - Departments Sidebar */}
      {megaMenuOpen && (
        <div 
          className="fixed inset-0 z-[60] hidden lg:block"
          onMouseLeave={handleMenuLeave}
        >
          <div className="absolute top-[104px] left-0 right-0 bottom-0 bg-black/20" onClick={() => setMegaMenuOpen(false)} />
          <div 
            className="absolute top-[104px] left-0 flex bg-background shadow-xl max-h-[calc(100vh-104px)]"
            onMouseEnter={handleMenuEnter}
          >
            {/* Categories List */}
            <div className="w-64 border-r bg-background overflow-y-auto">
              <div className="py-2">
                {categories.map((category) => (
                  <div
                    key={category.id}
                    className={cn(
                      "flex items-center justify-between px-4 py-2.5 cursor-pointer transition-colors",
                      hoveredCategory === category.id ? "bg-muted" : "hover:bg-muted/50"
                    )}
                    onMouseEnter={() => setHoveredCategory(category.id)}
                  >
                    <span className="text-sm">{category.name}</span>
                    {category.children && category.children.length > 0 && (
                      <ChevronRight className="h-4 w-4 text-muted-foreground" />
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Subcategories Panel */}
            {hoveredCategory && (
              <div className="w-[600px] bg-background p-6 overflow-y-auto">
                <div className="grid grid-cols-3 gap-6">
                  {categories.find(c => c.id === hoveredCategory)?.children?.map((child) => (
                    <div key={child.id}>
                      <Link
                        to={`/store/${storeSlug}/category/${child.slug}`}
                        className="font-medium text-sm hover:text-primary block mb-2"
                      >
                        {child.name}
                      </Link>
                      {child.children && child.children.length > 0 && (
                        <div className="space-y-1">
                          {child.children.slice(0, 5).map((grandchild) => (
                            <Link
                              key={grandchild.id}
                              to={`/store/${storeSlug}/category/${grandchild.slug}`}
                              className="block text-sm text-muted-foreground hover:text-primary"
                            >
                              {grandchild.name}
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
                <div className="mt-6 pt-4 border-t">
                  <Link
                    to={`/store/${storeSlug}/category/${categories.find(c => c.id === hoveredCategory)?.slug}`}
                    className="text-primary font-medium text-sm hover:underline"
                  >
                    Shop all {categories.find(c => c.id === hoveredCategory)?.name} →
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Mobile Menu */}
      <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
        <SheetContent side="left" className="w-full max-w-sm p-0 bg-primary text-primary-foreground">
          <div className="flex flex-col h-full">
            <div className="p-4 border-b border-primary-foreground/20 flex items-center gap-3">
              <User className="h-6 w-6" />
              <div>
                <p className="font-bold">Hello, Guest</p>
                <Link 
                  to={`/store/${storeSlug}/account`}
                  className="text-sm underline"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  Sign In
                </Link>
              </div>
            </div>

            <nav className="flex-1 overflow-y-auto bg-background text-foreground">
              <div className="py-4">
                <p className="px-4 py-2 text-sm font-bold uppercase tracking-wider text-muted-foreground">
                  Shop by Department
                </p>
                {categories.map((category) => (
                  <Link
                    key={category.id}
                    to={`/store/${storeSlug}/category/${category.slug}`}
                    className="flex items-center justify-between px-4 py-3 border-b hover:bg-muted"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    <span>{category.name}</span>
                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  </Link>
                ))}
              </div>
            </nav>
          </div>
        </SheetContent>
      </Sheet>
    </header>
  );
}
