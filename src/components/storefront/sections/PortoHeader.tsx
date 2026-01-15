import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { ShoppingBag, Search, User, LogOut, Package, Heart, Menu, X, ChevronDown, HelpCircle } from 'lucide-react';
import { ThemeConfig } from '@/lib/themes';
import { useWishlist } from '@/hooks/useWishlist';
import { motion, AnimatePresence } from 'framer-motion';

interface Category {
  id: string;
  name: string;
  slug: string;
  image_url?: string | null;
  parent_id?: string | null;
  children?: Category[];
}

interface PortoHeaderProps {
  store: { name: string; slug: string; logo_url: string | null };
  categories: Category[];
  selectedCategory: string | null;
  onCategorySelect: (id: string | null) => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  cartCount: number;
  user: any;
  onSignIn: () => void;
  onSignOut: () => void;
  onAccountClick: () => void;
  theme: ThemeConfig;
}

export function PortoHeader({
  store, categories, selectedCategory, onCategorySelect,
  searchQuery, onSearchChange, cartCount, user, onSignIn, onSignOut, onAccountClick, theme,
}: PortoHeaderProps) {
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);
  const [expandedMobileCategories, setExpandedMobileCategories] = useState<string[]>([]);
  const { wishlistItems } = useWishlist();

  const toggleMobileCategory = (categoryId: string) => {
    setExpandedMobileCategories(prev => 
      prev.includes(categoryId) 
        ? prev.filter(id => id !== categoryId)
        : [...prev, categoryId]
    );
  };

  const handleCategoryClick = (categorySlug: string | null) => {
    if (categorySlug) {
      navigate(`/store/${store.slug}/products/${categorySlug}`);
    } else {
      navigate(`/store/${store.slug}/products`);
    }
    setMobileMenuOpen(false);
    setHoveredCategory(null);
  };

  const handleSearch = (query: string) => {
    if (query.trim()) {
      navigate(`/store/${store.slug}/products?q=${encodeURIComponent(query.trim())}`);
    }
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSearch(searchQuery);
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-background border-b border-border">
      <div className="container mx-auto px-4">
        <div className="h-16 md:h-20 flex items-center justify-between gap-4">
          {/* Left - Navigation */}
          <div className="flex items-center gap-1 flex-1">
            {/* Mobile Menu */}
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden h-10 w-10">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[320px] p-0 overflow-y-auto">
                <div className="flex flex-col h-full">
                  <div className="p-4 border-b border-border flex items-center justify-between">
                    <h2 className="text-lg font-semibold" style={{ fontFamily: 'var(--font-display)' }}>
                      {store.name}
                    </h2>
                    <Button variant="ghost" size="icon" onClick={() => setMobileMenuOpen(false)}>
                      <X className="h-5 w-5" />
                    </Button>
                  </div>
                  
                  {/* Mobile Search */}
                  <div className="p-4 border-b border-border">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        placeholder="Search..."
                        value={searchQuery}
                        onChange={(e) => onSearchChange(e.target.value)}
                        onKeyDown={handleSearchKeyDown}
                        className="pl-10 h-10"
                      />
                    </div>
                  </div>
                  
                  {/* Mobile Navigation */}
                  <nav className="flex-1 p-4 space-y-1">
                    {categories.map((cat) => (
                      <div key={cat.id}>
                        {cat.children && cat.children.length > 0 ? (
                          <Collapsible 
                            open={expandedMobileCategories.includes(cat.id)}
                            onOpenChange={() => toggleMobileCategory(cat.id)}
                          >
                            <CollapsibleTrigger className="w-full flex items-center justify-between py-3 px-2 text-sm font-medium hover:bg-muted rounded-lg transition-colors">
                              <span>{cat.name}</span>
                              <ChevronDown className={`h-4 w-4 transition-transform ${expandedMobileCategories.includes(cat.id) ? 'rotate-180' : ''}`} />
                            </CollapsibleTrigger>
                            <CollapsibleContent>
                              <div className="pl-4 space-y-1 mt-1">
                                <button
                                  onClick={() => handleCategoryClick(cat.slug)}
                                  className="w-full text-left py-2 px-2 text-sm text-muted-foreground hover:text-foreground rounded-lg transition-colors"
                                >
                                  All {cat.name}
                                </button>
                                {cat.children.map((child) => (
                                  <button
                                    key={child.id}
                                    onClick={() => handleCategoryClick(child.slug)}
                                    className="w-full text-left py-2 px-2 text-sm text-muted-foreground hover:text-foreground rounded-lg transition-colors"
                                  >
                                    {child.name}
                                  </button>
                                ))}
                              </div>
                            </CollapsibleContent>
                          </Collapsible>
                        ) : (
                          <button
                            onClick={() => handleCategoryClick(cat.slug)}
                            className="w-full text-left py-3 px-2 text-sm font-medium hover:bg-muted rounded-lg transition-colors"
                          >
                            {cat.name}
                          </button>
                        )}
                      </div>
                    ))}
                    
                    {/* On Sale Link */}
                    <button
                      onClick={() => handleCategoryClick(null)}
                      className="w-full text-left py-3 px-2 text-sm font-medium text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                    >
                      On Sale
                    </button>
                  </nav>
                  
                  <div className="p-4 border-t border-border">
                    {user ? (
                      <div className="space-y-2">
                        <Button variant="outline" className="w-full h-10" onClick={() => { onAccountClick(); setMobileMenuOpen(false); }}>
                          <User className="h-4 w-4 mr-2" />
                          My Account
                        </Button>
                        <Button variant="ghost" className="w-full h-10 text-muted-foreground" onClick={() => { onSignOut(); setMobileMenuOpen(false); }}>
                          <LogOut className="h-4 w-4 mr-2" />
                          Sign Out
                        </Button>
                      </div>
                    ) : (
                      <Button className="w-full h-10" onClick={() => { onSignIn(); setMobileMenuOpen(false); }}>
                        Sign In
                      </Button>
                    )}
                  </div>
                </div>
              </SheetContent>
            </Sheet>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center">
              {categories.slice(0, 4).map((cat) => (
                <div
                  key={cat.id}
                  className="relative"
                  onMouseEnter={() => setHoveredCategory(cat.id)}
                  onMouseLeave={() => setHoveredCategory(null)}
                >
                  <button
                    onClick={() => handleCategoryClick(cat.slug)}
                    className="px-4 py-2 text-sm font-medium text-foreground hover:text-primary transition-colors flex items-center gap-1"
                  >
                    {cat.name}
                    {cat.children && cat.children.length > 0 && (
                      <ChevronDown className={`h-3.5 w-3.5 transition-transform ${hoveredCategory === cat.id ? 'rotate-180' : ''}`} />
                    )}
                  </button>
                  
                  {/* Mega Menu Dropdown */}
                  <AnimatePresence>
                    {cat.children && cat.children.length > 0 && hoveredCategory === cat.id && (
                      <motion.div 
                        className="absolute top-full left-0 pt-2 z-50"
                        initial={{ opacity: 0, y: -5 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -5 }}
                        transition={{ duration: 0.15 }}
                      >
                        <div className="bg-background border border-border shadow-xl p-4 min-w-[220px] rounded-lg">
                          <Link
                            to={`/store/${store.slug}/products/${cat.slug}`}
                            className="block px-3 py-2 text-sm font-semibold text-foreground hover:text-primary transition-colors"
                          >
                            All {cat.name}
                          </Link>
                          <div className="h-px bg-border my-2" />
                          <div className="space-y-0.5">
                            {cat.children.map((child) => (
                              <Link
                                key={child.id}
                                to={`/store/${store.slug}/products/${child.slug}`}
                                className="block px-3 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-muted rounded transition-colors"
                              >
                                {child.name}
                              </Link>
                            ))}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
              
              {/* More Link */}
              <button className="px-4 py-2 text-sm font-medium text-foreground hover:text-primary transition-colors flex items-center gap-1">
                More
                <ChevronDown className="h-3.5 w-3.5" />
              </button>
              
              {/* On Sale Link - Red Accent */}
              <Link
                to={`/store/${store.slug}/products`}
                className="px-4 py-2 text-sm font-medium text-red-500 hover:text-red-600 transition-colors flex items-center gap-1"
              >
                On Sale
                <ChevronDown className="h-3.5 w-3.5" />
              </Link>
            </nav>
          </div>

          {/* Center Logo */}
          <Link 
            to={`/store/${store.slug}`} 
            className="flex-shrink-0 absolute left-1/2 -translate-x-1/2"
          >
            {store.logo_url ? (
              <img src={store.logo_url} alt={store.name} className="h-8 md:h-10" />
            ) : (
              <h1 
                className="text-xl md:text-2xl font-bold tracking-tight text-foreground uppercase"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {store.name}
              </h1>
            )}
          </Link>

          {/* Right Actions */}
          <div className="flex items-center gap-1 flex-1 justify-end">
            {/* Search */}
            <Button variant="ghost" size="icon" className="h-10 w-10">
              <Search className="h-5 w-5" />
            </Button>
            
            {/* Help */}
            <Button variant="ghost" size="icon" className="hidden md:flex h-10 w-10">
              <HelpCircle className="h-5 w-5" />
            </Button>
            
            {/* Wishlist */}
            <Link to={`/store/${store.slug}/wishlist`}>
              <Button variant="ghost" size="icon" className="h-10 w-10 relative">
                <Heart className="h-5 w-5" />
                {wishlistItems.length > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 h-4 w-4 rounded-full bg-primary text-primary-foreground text-[10px] flex items-center justify-center">
                    {wishlistItems.length}
                  </span>
                )}
              </Button>
            </Link>
            
            {/* Cart */}
            <Link to={`/store/${store.slug}/cart`}>
              <Button variant="ghost" size="icon" className="h-10 w-10 relative">
                <ShoppingBag className="h-5 w-5" />
                {cartCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 h-4 w-4 rounded-full bg-primary text-primary-foreground text-[10px] flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
}
