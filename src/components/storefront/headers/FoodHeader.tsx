// Food Header - Thrive Market Inspired
// Organic/green aesthetic, prominent cart, dietary filters
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { HeaderProps, CategoryWithChildren } from './types';
import { useHeaderCategories } from './useHeaderCategories';
import { getDemoContent } from '@/lib/demoContent';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import { Badge } from '@/components/ui/badge';
import { 
  Search, ShoppingCart, Heart, User, Menu, X, ChevronRight, 
  ChevronDown, Leaf, Truck
} from 'lucide-react';
import { cn } from '@/lib/utils';

export function FoodHeader({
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
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);
  const { categories } = useHeaderCategories(storeId, themeId);
  const demoContent = getDemoContent(themeId);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/store/${storeSlug}/products?search=${encodeURIComponent(searchQuery)}`);
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-background">
      {/* Free Shipping Banner */}
      <div className="bg-primary text-primary-foreground text-center py-2 text-sm flex items-center justify-center gap-2">
        <Truck className="h-4 w-4" />
        {demoContent.announcement || 'Free delivery on orders over $49'}
      </div>

      {/* Main Header */}
      <div className="border-b border-border">
        <div className="container mx-auto px-4">
          <div className="flex items-center h-16 gap-6">
            {/* Mobile Menu */}
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setMobileMenuOpen(true)}
            >
              <Menu className="h-5 w-5" />
            </Button>

            {/* Logo */}
            <Link to={`/store/${storeSlug}`} className="flex items-center gap-2">
              {logoUrl ? (
                <img src={logoUrl} alt={storeName} className="h-10 object-contain" />
              ) : (
                <>
                  <Leaf className="h-8 w-8 text-primary" />
                  <span 
                    className="text-xl font-bold text-primary"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {storeName}
                  </span>
                </>
              )}
            </Link>

            {/* Search Bar */}
            <form onSubmit={handleSearch} className="flex-1 max-w-xl hidden md:block">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search for organic products..."
                  className="pl-10 h-11 rounded-full bg-muted border-0"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </form>

            {/* Actions */}
            <div className="flex items-center gap-2 ml-auto">
              <Button variant="ghost" size="icon" className="md:hidden" onClick={() => navigate(`/store/${storeSlug}/products?search=`)}>
                <Search className="h-5 w-5" />
              </Button>

              <Button variant="ghost" size="icon" asChild className="hidden sm:flex">
                <Link to={`/store/${storeSlug}/account`}>
                  <User className="h-5 w-5" />
                </Link>
              </Button>

              <Button variant="ghost" size="icon" onClick={onWishlistClick} className="hidden sm:flex">
                <Heart className="h-5 w-5" />
              </Button>

              {/* Cart Button - Prominent */}
              <Button 
                variant="default"
                className="gap-2 rounded-full"
                onClick={onCartClick}
              >
                <ShoppingCart className="h-4 w-4" />
                <span className="hidden sm:inline">Cart</span>
                {cartCount > 0 && (
                  <Badge variant="secondary" className="ml-1 h-5 w-5 p-0 flex items-center justify-center rounded-full">
                    {cartCount}
                  </Badge>
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Bar */}
      <div className="border-b border-border bg-muted/30 hidden lg:block">
        <div className="container mx-auto px-4">
          <nav className="flex items-center h-12 gap-8">
            {categories.map((category) => (
              <div
                key={category.id}
                className="relative h-full flex items-center"
                onMouseEnter={() => setHoveredCategory(category.id)}
                onMouseLeave={() => setHoveredCategory(null)}
              >
                <Link
                  to={`/store/${storeSlug}/category/${category.slug}`}
                  className={cn(
                    "text-sm font-medium transition-colors",
                    hoveredCategory === category.id ? "text-primary" : "hover:text-primary"
                  )}
                >
                  {category.name}
                </Link>

                {/* Dropdown */}
                {hoveredCategory === category.id && category.children && category.children.length > 0 && (
                  <div className="absolute left-0 top-full pt-2 z-50">
                    <div className="bg-background border rounded-lg shadow-xl p-4 min-w-[280px] animate-in fade-in slide-in-from-top-2 duration-150">
                      <div className="grid gap-1">
                        {category.children.map((child) => (
                          <Link
                            key={child.id}
                            to={`/store/${storeSlug}/category/${child.slug}`}
                            className="flex items-center gap-3 px-3 py-2 rounded-md hover:bg-muted transition-colors group"
                          >
                            {child.image && (
                              <img src={child.image} alt="" className="w-8 h-8 rounded object-cover" />
                            )}
                            <span className="text-sm group-hover:text-primary">{child.name}</span>
                          </Link>
                        ))}
                      </div>
                      <div className="mt-3 pt-3 border-t">
                        <Link
                          to={`/store/${storeSlug}/category/${category.slug}`}
                          className="text-sm font-medium text-primary hover:underline flex items-center gap-1"
                        >
                          Browse All {category.name}
                          <ChevronRight className="h-4 w-4" />
                        </Link>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}

            {/* Dietary Tags */}
            <div className="flex items-center gap-2 ml-auto">
              <Badge variant="outline" className="cursor-pointer hover:bg-primary hover:text-primary-foreground">Organic</Badge>
              <Badge variant="outline" className="cursor-pointer hover:bg-primary hover:text-primary-foreground">Vegan</Badge>
              <Badge variant="outline" className="cursor-pointer hover:bg-primary hover:text-primary-foreground">Gluten-Free</Badge>
            </div>
          </nav>
        </div>
      </div>

      {/* Mobile Menu */}
      <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
        <SheetContent side="left" className="w-full max-w-sm p-0">
          <div className="flex flex-col h-full">
            <div className="p-4 border-b flex items-center justify-between bg-primary text-primary-foreground">
              <div className="flex items-center gap-2">
                <Leaf className="h-6 w-6" />
                <span className="font-bold">{storeName}</span>
              </div>
              <Button variant="ghost" size="icon" className="text-primary-foreground hover:bg-primary-foreground/10" onClick={() => setMobileMenuOpen(false)}>
                <X className="h-5 w-5" />
              </Button>
            </div>

            {/* Mobile Search */}
            <form onSubmit={(e) => { handleSearch(e); setMobileMenuOpen(false); }} className="p-4 border-b">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search products..."
                  className="pl-10"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </form>

            <nav className="flex-1 overflow-y-auto">
              {categories.map((category) => (
                <MobileFoodMenuItem 
                  key={category.id} 
                  category={category} 
                  storeSlug={storeSlug}
                  onClose={() => setMobileMenuOpen(false)}
                />
              ))}
            </nav>

            <div className="p-4 border-t">
              <Link
                to={`/store/${storeSlug}/account`}
                className="flex items-center gap-3 py-2"
                onClick={() => setMobileMenuOpen(false)}
              >
                <User className="h-5 w-5" />
                My Account
              </Link>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </header>
  );
}

function MobileFoodMenuItem({ category, storeSlug, onClose }: { category: CategoryWithChildren; storeSlug: string; onClose: () => void }) {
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
          <button onClick={() => setExpanded(!expanded)} className="px-4 py-3">
            <ChevronDown className={cn("h-4 w-4 transition-transform", expanded && "rotate-180")} />
          </button>
        )}
      </div>
      {expanded && category.children && (
        <div className="bg-muted/50 py-2">
          {category.children.map((child) => (
            <Link
              key={child.id}
              to={`/store/${storeSlug}/category/${child.slug}`}
              className="block px-8 py-2 text-sm"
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
