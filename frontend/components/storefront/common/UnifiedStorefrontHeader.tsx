// Unified Fashion Header with Mega Menu - Used across all storefront pages
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ThemeId, Category } from '@/themes/types';
import { getDemoContent } from '@/lib/demoContent';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import { api } from '@/lib/api';
import { 
  Search, ShoppingBag, Heart, User, Menu, X, ChevronRight
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface CategoryWithChildren extends Category {
  children?: CategoryWithChildren[];
}

interface UnifiedStorefrontHeaderProps {
  storeName: string;
  logoUrl: string | null;
  storeSlug: string;
  themeId: ThemeId;
  cartCount: number;
  onCartClick: () => void;
  onWishlistClick: () => void;
  storeId?: string;
}

export function UnifiedStorefrontHeader({
  storeName,
  logoUrl,
  storeSlug,
  themeId,
  cartCount,
  onCartClick,
  onWishlistClick,
  storeId,
}: UnifiedStorefrontHeaderProps) {
  const router = useRouter();
  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);
  const [categories, setCategories] = useState<CategoryWithChildren[]>([]);
  const demoContent = getDemoContent(themeId);

  // Load categories with hierarchy
  useEffect(() => {
    if (storeId) {
      loadCategories();
    }
  }, [storeId]);

  async function loadCategories() {
    try {
      const data = await api.get<CategoryWithChildren[]>(`/storefront/${storeId}/categories/hierarchy`);
      setCategories(data || []);
    } catch (error) {
      // silently fail, use demo content
    }
  }

  const displayCategories = categories.length > 0 ? categories : demoContent.categories.slice(0, 6).map(c => ({
    ...c,
    children: [],
  }));

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/store/${storeSlug}/products?search=${encodeURIComponent(searchQuery)}`);
      setSearchOpen(false);
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-background border-b border-border">
      {/* Announcement Bar */}
      <div className="bg-foreground text-background text-center py-2 text-xs tracking-wider">
        {demoContent.announcement}
      </div>

      {/* Main Header */}
      <div className="container mx-auto px-4">
        <div className="flex items-center h-16 lg:h-20">
          {/* Left: Mobile Menu */}
          <div className="flex items-center gap-4 flex-1 lg:flex-none">
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setMobileMenuOpen(true)}
            >
              <Menu className="h-5 w-5" />
            </Button>
          </div>

          {/* Center: Logo - Always Centered */}
          <div className="flex-1 flex justify-center">
            <Link href={`/store/${storeSlug}`}>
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
          </div>

          {/* Right: Actions */}
          <div className="flex items-center gap-1 lg:gap-2 flex-1 lg:flex-none justify-end">
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSearchOpen(!searchOpen)}
            >
              <Search className="h-5 w-5" />
            </Button>

            <Button variant="ghost" size="icon" asChild className="hidden sm:flex">
              <Link href={`/store/${storeSlug}/account`}>
                <User className="h-5 w-5" />
              </Link>
            </Button>

            <Button variant="ghost" size="icon" onClick={onWishlistClick} className="hidden sm:flex">
              <Heart className="h-5 w-5" />
            </Button>

            <Button variant="ghost" size="icon" onClick={onCartClick} className="relative">
              <ShoppingBag className="h-5 w-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-primary text-primary-foreground text-xs w-5 h-5 rounded-full flex items-center justify-center">
                  {cartCount}
                </span>
              )}
            </Button>
          </div>
        </div>

        {/* Desktop Navigation - Below Logo */}
        <nav className="hidden lg:flex items-center justify-center gap-8 pb-4 border-t pt-4">
          {displayCategories.map((category) => (
            <div 
              key={category.id}
              className="relative"
              onMouseEnter={() => setHoveredCategory(category.id)}
              onMouseLeave={() => setHoveredCategory(null)}
            >
              <Link
                href={`/store/${storeSlug}/category/${category.slug}`}
                className="text-sm font-medium tracking-wide hover:opacity-70 transition-opacity uppercase py-2"
              >
                {category.name}
              </Link>

              {/* Mega Menu Dropdown - Shows children on hover */}
              {hoveredCategory === category.id && category.children && category.children.length > 0 && (
                <div className="absolute left-0 top-full pt-2 z-50">
                  <div className="bg-background border rounded-lg shadow-xl p-4 min-w-[200px] animate-in fade-in slide-in-from-top-2 duration-200">
                    <div className="space-y-1">
                      {category.children.map((child) => (
                        <Link
                          key={child.id}
                          href={`/store/${storeSlug}/category/${child.slug}`}
                          className="block px-3 py-2 text-sm rounded-md hover:bg-muted transition-colors"
                        >
                          {child.name}
                        </Link>
                      ))}
                    </div>
                    <div className="mt-3 pt-3 border-t">
                      <Link
                        href={`/store/${storeSlug}/category/${category.slug}`}
                        className="block px-3 py-2 text-sm font-medium text-primary hover:underline"
                      >
                        View All {category.name} →
                      </Link>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </nav>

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
            <Button type="submit" variant="default" size="sm">
              Search
            </Button>
            <Button type="button" variant="ghost" size="icon" onClick={() => setSearchOpen(false)}>
              <X className="h-5 w-5" />
            </Button>
          </form>
        </div>
      </div>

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
                  <div key={category.id}>
                    <Link
                      href={`/store/${storeSlug}/category/${category.slug}`}
                      className="flex items-center justify-between py-3 text-lg font-medium border-b border-border hover:text-primary transition-colors"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      {category.name}
                      {category.children && category.children.length > 0 && (
                        <ChevronRight className="h-5 w-5 text-muted-foreground" />
                      )}
                    </Link>
                    {category.children && category.children.length > 0 && (
                      <div className="ml-4 space-y-1">
                        {category.children.slice(0, 5).map((child) => (
                          <Link
                            key={child.id}
                            href={`/store/${storeSlug}/category/${child.slug}`}
                            className="block py-2 text-muted-foreground hover:text-foreground transition-colors"
                            onClick={() => setMobileMenuOpen(false)}
                          >
                            {child.name}
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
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
    </header>
  );
}
