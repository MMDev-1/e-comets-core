// Kids Header - Primary.com Inspired
// Colorful, playful, rounded elements, fun mega menu
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { HeaderProps, CategoryWithChildren } from './types';
import { useHeaderCategories } from './useHeaderCategories';
import { getDemoContent } from '@/lib/demoContent';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import { 
  Search, ShoppingBag, Heart, User, Menu, X, ChevronDown, Sparkles
} from 'lucide-react';
import { cn } from '@/lib/utils';

export function KidsHeader({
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
      {/* Fun Announcement Bar */}
      <div className="bg-primary text-primary-foreground text-center py-2 text-sm font-medium flex items-center justify-center gap-2">
        <Sparkles className="h-4 w-4" />
        {demoContent.announcement || 'Free shipping on orders $50+ 🎉'}
        <Sparkles className="h-4 w-4" />
      </div>

      {/* Main Header */}
      <div className="border-b border-border">
        <div className="container mx-auto px-4">
          <div className="flex items-center h-16 gap-4">
            {/* Mobile Menu */}
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden rounded-full"
              onClick={() => setMobileMenuOpen(true)}
            >
              <Menu className="h-5 w-5" />
            </Button>

            {/* Logo - Playful */}
            <Link to={`/store/${storeSlug}`} className="flex-shrink-0">
              {logoUrl ? (
                <img src={logoUrl} alt={storeName} className="h-10 object-contain" />
              ) : (
                <span 
                  className="text-2xl font-bold text-primary"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {storeName}
                </span>
              )}
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-2 ml-8">
              {categories.map((category) => (
                <div
                  key={category.id}
                  className="relative"
                  onMouseEnter={() => setHoveredCategory(category.id)}
                  onMouseLeave={() => setHoveredCategory(null)}
                >
                  <Link
                    to={`/store/${storeSlug}/category/${category.slug}`}
                    className={cn(
                      "px-4 py-2 text-sm font-bold rounded-full transition-all",
                      hoveredCategory === category.id 
                        ? "bg-primary text-primary-foreground" 
                        : "hover:bg-secondary"
                    )}
                  >
                    {category.name}
                  </Link>

                  {/* Playful Dropdown */}
                  {hoveredCategory === category.id && category.children && category.children.length > 0 && (
                    <div className="absolute left-0 top-full pt-3 z-50">
                      <div className="bg-background border-2 border-primary/20 rounded-2xl shadow-xl p-4 min-w-[240px] animate-in fade-in zoom-in-95 duration-200">
                        <div className="space-y-1">
                          {category.children.map((child, index) => {
                            const colors = ['bg-secondary', 'bg-accent/10', 'bg-primary/10'];
                            return (
                              <Link
                                key={child.id}
                                to={`/store/${storeSlug}/category/${child.slug}`}
                                className={cn(
                                  "flex items-center gap-3 px-4 py-3 rounded-xl transition-all hover:scale-[1.02]",
                                  colors[index % colors.length]
                                )}
                              >
                                {child.image && (
                                  <img src={child.image} alt="" className="w-10 h-10 rounded-lg object-cover" />
                                )}
                                <span className="font-medium">{child.name}</span>
                              </Link>
                            );
                          })}
                        </div>
                        <div className="mt-3 pt-3 border-t border-dashed border-primary/20">
                          <Link
                            to={`/store/${storeSlug}/category/${category.slug}`}
                            className="flex items-center justify-center gap-2 py-2 text-sm font-bold text-primary hover:underline"
                          >
                            See Everything! 🎈
                          </Link>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </nav>

            {/* Search and Actions */}
            <div className="flex items-center gap-2 ml-auto">
              {/* Search Button */}
              <Button
                variant="ghost"
                size="icon"
                className="rounded-full"
                onClick={() => setSearchOpen(!searchOpen)}
              >
                <Search className="h-5 w-5" />
              </Button>

              <Button 
                variant="ghost" 
                size="icon" 
                className="rounded-full hidden sm:flex"
                asChild
              >
                <Link to={`/store/${storeSlug}/account`}>
                  <User className="h-5 w-5" />
                </Link>
              </Button>

              <Button 
                variant="ghost" 
                size="icon" 
                className="rounded-full hidden sm:flex"
                onClick={onWishlistClick}
              >
                <Heart className="h-5 w-5" />
              </Button>

              {/* Cart - Fun Style */}
              <Button 
                variant="default"
                size="icon"
                className="rounded-full relative"
                onClick={onCartClick}
              >
                <ShoppingBag className="h-5 w-5" />
                {cartCount > 0 && (
                  <span className="absolute -top-2 -right-2 bg-accent text-accent-foreground text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center border-2 border-background">
                    {cartCount}
                  </span>
                )}
              </Button>
            </div>
          </div>
        </div>

        {/* Search Bar - Expandable */}
        <div className={cn(
          "overflow-hidden transition-all duration-200",
          searchOpen ? "h-16 opacity-100" : "h-0 opacity-0"
        )}>
          <form onSubmit={handleSearch} className="container mx-auto px-4 h-full flex items-center gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
              <Input
                placeholder="What are you looking for? 🔍"
                className="pl-12 h-12 rounded-full bg-secondary border-0 text-base"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                autoFocus={searchOpen}
              />
            </div>
            <Button type="button" variant="ghost" size="icon" className="rounded-full" onClick={() => setSearchOpen(false)}>
              <X className="h-5 w-5" />
            </Button>
          </form>
        </div>
      </div>

      {/* Mobile Menu */}
      <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
        <SheetContent side="left" className="w-full max-w-sm p-0">
          <div className="flex flex-col h-full">
            <div className="p-4 border-b bg-primary text-primary-foreground flex items-center justify-between">
              <span className="font-bold text-lg" style={{ fontFamily: 'var(--font-display)' }}>
                {storeName}
              </span>
              <Button variant="ghost" size="icon" className="rounded-full text-primary-foreground hover:bg-primary-foreground/10" onClick={() => setMobileMenuOpen(false)}>
                <X className="h-5 w-5" />
              </Button>
            </div>

            {/* Mobile Search */}
            <form onSubmit={(e) => { handleSearch(e); setMobileMenuOpen(false); }} className="p-4 border-b">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search..."
                  className="pl-10 rounded-full"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </form>

            <nav className="flex-1 overflow-y-auto py-4">
              {categories.map((category, index) => {
                const colors = ['bg-secondary', 'bg-accent/10', 'bg-primary/10', 'bg-muted'];
                return (
                  <MobileKidsMenuItem 
                    key={category.id} 
                    category={category} 
                    storeSlug={storeSlug}
                    onClose={() => setMobileMenuOpen(false)}
                    bgColor={colors[index % colors.length]}
                  />
                );
              })}
            </nav>

            <div className="p-4 border-t bg-secondary space-y-2">
              <Link
                to={`/store/${storeSlug}/account`}
                className="flex items-center gap-3 py-2 font-medium"
                onClick={() => setMobileMenuOpen(false)}
              >
                <User className="h-5 w-5" />
                My Account
              </Link>
              <Link
                to={`/store/${storeSlug}/wishlist`}
                className="flex items-center gap-3 py-2 font-medium"
                onClick={() => setMobileMenuOpen(false)}
              >
                <Heart className="h-5 w-5" />
                Wishlist ❤️
              </Link>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </header>
  );
}

function MobileKidsMenuItem({ category, storeSlug, onClose, bgColor }: { 
  category: CategoryWithChildren; 
  storeSlug: string; 
  onClose: () => void;
  bgColor: string;
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="px-4 mb-2">
      <div className={cn("rounded-xl", bgColor)}>
        <div className="flex items-center">
          <Link
            to={`/store/${storeSlug}/category/${category.slug}`}
            className="flex-1 px-4 py-3 font-bold"
            onClick={onClose}
          >
            {category.name}
          </Link>
          {category.children && category.children.length > 0 && (
            <button onClick={() => setExpanded(!expanded)} className="px-4 py-3">
              <ChevronDown className={cn("h-5 w-5 transition-transform", expanded && "rotate-180")} />
            </button>
          )}
        </div>
        {expanded && category.children && (
          <div className="px-4 pb-3 space-y-1">
            {category.children.map((child) => (
              <Link
                key={child.id}
                to={`/store/${storeSlug}/category/${child.slug}`}
                className="block px-3 py-2 rounded-lg bg-background/50 text-sm font-medium"
                onClick={onClose}
              >
                {child.name}
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
