// Home Header - Wayfair Inspired
// Full mega menu with room categories, image-rich dropdowns
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { HeaderProps, CategoryWithChildren } from './types';
import { useHeaderCategories } from './useHeaderCategories';
import { getDemoContent } from '@/lib/demoContent';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import { 
  Search, ShoppingCart, Heart, User, Menu, X, ChevronRight, ChevronDown
} from 'lucide-react';
import { cn } from '@/lib/utils';

export function HomeHeader({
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
      {/* Promo Banner */}
      <div className="bg-accent text-accent-foreground text-center py-2 text-sm font-medium">
        {demoContent.announcement || '🏠 Up to 70% off Warehouse Sale - Limited Time!'}
      </div>

      {/* Main Header */}
      <div className="border-b border-border">
        <div className="container mx-auto px-4">
          <div className="flex items-center h-16 gap-4">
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
            <Link to={`/store/${storeSlug}`} className="flex-shrink-0">
              {logoUrl ? (
                <img src={logoUrl} alt={storeName} className="h-8 object-contain" />
              ) : (
                <span 
                  className="text-2xl font-bold"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {storeName}
                </span>
              )}
            </Link>

            {/* Search Bar - Wide */}
            <form onSubmit={handleSearch} className="flex-1 hidden md:block max-w-2xl">
              <div className="relative">
                <Input
                  placeholder="Find anything home..."
                  className="h-11 pl-4 pr-12 rounded-lg"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <Button 
                  type="submit" 
                  size="icon"
                  className="absolute right-1 top-1 h-9 w-9 rounded-md"
                >
                  <Search className="h-4 w-4" />
                </Button>
              </div>
            </form>

            {/* Actions */}
            <div className="flex items-center gap-1 ml-auto">
              <Button variant="ghost" size="icon" className="md:hidden">
                <Search className="h-5 w-5" />
              </Button>

              <Button variant="ghost" size="icon" asChild className="hidden sm:flex">
                <Link to={`/store/${storeSlug}/account`}>
                  <User className="h-5 w-5" />
                </Link>
              </Button>

              <Button variant="ghost" size="icon" onClick={onWishlistClick} className="hidden sm:flex relative">
                <Heart className="h-5 w-5" />
              </Button>

              <Button variant="ghost" size="icon" onClick={onCartClick} className="relative">
                <ShoppingCart className="h-5 w-5" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-accent text-accent-foreground text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Bar with Mega Menu */}
      <div className="border-b border-border hidden lg:block bg-muted/30">
        <div className="container mx-auto px-4">
          <nav className="flex items-center h-11 gap-8">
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
                    "text-sm font-medium transition-colors flex items-center gap-1",
                    hoveredCategory === category.id ? "text-primary" : "hover:text-primary"
                  )}
                >
                  {category.name}
                  {category.children && category.children.length > 0 && (
                    <ChevronDown className="h-3.5 w-3.5" />
                  )}
                </Link>
              </div>
            ))}
          </nav>
        </div>

        {/* Full-Width Mega Menu */}
        {hoveredCategory && categories.find(c => c.id === hoveredCategory)?.children?.length && (
          <div 
            className="absolute left-0 right-0 bg-background border-b shadow-lg z-40"
            onMouseEnter={() => {/* keep open */}}
            onMouseLeave={() => setHoveredCategory(null)}
          >
            <div className="container mx-auto px-4 py-8">
              <div className="grid grid-cols-5 gap-8">
                {/* Subcategories with Images */}
                {categories.find(c => c.id === hoveredCategory)?.children?.slice(0, 4).map((child) => (
                  <div key={child.id}>
                    {child.image && (
                      <Link to={`/store/${storeSlug}/category/${child.slug}`} className="block mb-3">
                        <div className="aspect-[4/3] rounded-lg overflow-hidden bg-muted">
                          <img 
                            src={child.image} 
                            alt={child.name}
                            className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
                          />
                        </div>
                      </Link>
                    )}
                    <Link
                      to={`/store/${storeSlug}/category/${child.slug}`}
                      className="font-semibold text-sm hover:text-primary block mb-2"
                    >
                      {child.name}
                    </Link>
                    {child.children && (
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

                {/* Shop All Card */}
                <div className="bg-accent/10 rounded-lg p-6 flex flex-col justify-center items-center text-center">
                  <h3 className="font-bold text-lg mb-2">
                    Shop All {categories.find(c => c.id === hoveredCategory)?.name}
                  </h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Explore our full collection
                  </p>
                  <Button asChild>
                    <Link to={`/store/${storeSlug}/category/${categories.find(c => c.id === hoveredCategory)?.slug}`}>
                      Browse Now
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Mobile Menu */}
      <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
        <SheetContent side="left" className="w-full max-w-sm p-0">
          <div className="flex flex-col h-full">
            <div className="p-4 border-b flex items-center justify-between">
              <span className="font-bold text-lg">{storeName}</span>
              <Button variant="ghost" size="icon" onClick={() => setMobileMenuOpen(false)}>
                <X className="h-5 w-5" />
              </Button>
            </div>

            {/* Mobile Search */}
            <form onSubmit={(e) => { handleSearch(e); setMobileMenuOpen(false); }} className="p-4 border-b">
              <div className="relative">
                <Input
                  placeholder="Search..."
                  className="pr-10"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
                <Button type="submit" variant="ghost" size="icon" className="absolute right-0 top-0">
                  <Search className="h-4 w-4" />
                </Button>
              </div>
            </form>

            <nav className="flex-1 overflow-y-auto">
              {categories.map((category) => (
                <MobileHomeMenuItem 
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
                Account
              </Link>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </header>
  );
}

function MobileHomeMenuItem({ category, storeSlug, onClose }: { category: CategoryWithChildren; storeSlug: string; onClose: () => void }) {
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
        <div className="bg-muted/30 py-2">
          {category.children.map((child) => (
            <Link
              key={child.id}
              to={`/store/${storeSlug}/category/${child.slug}`}
              className="flex items-center gap-3 px-6 py-2"
              onClick={onClose}
            >
              {child.image && (
                <img src={child.image} alt="" className="w-10 h-10 rounded object-cover" />
              )}
              <span className="text-sm">{child.name}</span>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
