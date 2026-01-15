import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { ShoppingBag, Search, User, LogOut, Package, Heart, Menu, X, ChevronDown, ChevronRight } from 'lucide-react';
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

interface ModernHeaderProps {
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
  onCartClick?: () => void;
  onWishlistClick?: () => void;
  onSearchClick?: () => void;
  onMegaMenuOpen?: () => void;
}

export function ModernHeader({
  store, categories, selectedCategory, onCategorySelect,
  searchQuery, onSearchChange, cartCount, user, onSignIn, onSignOut, onAccountClick, theme,
  onCartClick, onWishlistClick, onSearchClick, onMegaMenuOpen,
}: ModernHeaderProps) {
  const navigate = useNavigate();
  const [searchOpen, setSearchOpen] = useState(false);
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
      setSearchOpen(false);
      setMobileMenuOpen(false);
    }
  };

  const handleSearchKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSearch(searchQuery);
    }
  };

  return (
    <>
      <header className="sticky top-0 z-50 bg-background/95 backdrop-blur-xl border-b border-border/50">
        <div className="container mx-auto px-4">
          {/* Main Header Row */}
          <div className="h-16 md:h-20 flex items-center justify-between gap-4">
            {/* Left - Mobile menu & Logo on mobile */}
            <div className="flex items-center gap-3 flex-1">
              {/* Mobile Menu */}
              <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" className="md:hidden h-10 w-10">
                    <Menu className="h-5 w-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-[320px] p-0 overflow-y-auto">
                  <div className="flex flex-col h-full">
                    <div className="p-6 border-b border-border flex items-center justify-between">
                      <h2 
                        className="text-xl font-semibold tracking-tight"
                        style={{ fontFamily: 'var(--font-display)' }}
                      >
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
                          placeholder="Search products..."
                          value={searchQuery}
                          onChange={(e) => onSearchChange(e.target.value)}
                          onKeyDown={handleSearchKeyDown}
                          className="pl-10 h-11 rounded-full bg-muted/50 border-0"
                        />
                      </div>
                    </div>
                    
                    {/* Mobile Navigation */}
                    <nav className="flex-1 p-4">
                      <div className="space-y-1">
                        <button
                          onClick={() => handleCategoryClick(null)}
                          className="w-full flex items-center justify-between py-3 px-3 text-sm font-medium hover:bg-muted rounded-xl transition-colors"
                        >
                          <span>Shop All</span>
                          <ChevronRight className="h-4 w-4 text-muted-foreground" />
                        </button>
                        
                        {categories.map((cat) => (
                          <div key={cat.id}>
                            {cat.children && cat.children.length > 0 ? (
                              <Collapsible 
                                open={expandedMobileCategories.includes(cat.id)}
                                onOpenChange={() => toggleMobileCategory(cat.id)}
                              >
                                <CollapsibleTrigger className="w-full flex items-center justify-between py-3 px-3 text-sm font-medium hover:bg-muted rounded-xl transition-colors">
                                  <span>{cat.name}</span>
                                  <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform ${expandedMobileCategories.includes(cat.id) ? 'rotate-180' : ''}`} />
                                </CollapsibleTrigger>
                                <CollapsibleContent>
                                  <div className="pl-4 space-y-1 mt-1">
                                    <button
                                      onClick={() => handleCategoryClick(cat.slug)}
                                      className="w-full flex items-center py-2 px-3 text-sm text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg transition-colors"
                                    >
                                      All {cat.name}
                                    </button>
                                    {cat.children.map((child) => (
                                      <button
                                        key={child.id}
                                        onClick={() => handleCategoryClick(child.slug)}
                                        className="w-full flex items-center py-2 px-3 text-sm text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg transition-colors"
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
                                className="w-full flex items-center justify-between py-3 px-3 text-sm font-medium hover:bg-muted rounded-xl transition-colors"
                              >
                                <span>{cat.name}</span>
                                <ChevronRight className="h-4 w-4 text-muted-foreground" />
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                      
                      <div className="mt-6 pt-6 border-t border-border space-y-1">
                        <Link
                          to={`/store/${store.slug}/wishlist`}
                          onClick={() => setMobileMenuOpen(false)}
                          className="flex items-center gap-3 py-3 px-3 text-sm hover:bg-muted rounded-xl transition-colors"
                        >
                          <Heart className="h-4 w-4 text-muted-foreground" />
                          Wishlist
                          {wishlistItems.length > 0 && (
                            <span className="ml-auto bg-primary text-primary-foreground text-xs px-2 py-0.5 rounded-full">
                              {wishlistItems.length}
                            </span>
                          )}
                        </Link>
                        <Link
                          to="/track-order"
                          onClick={() => setMobileMenuOpen(false)}
                          className="flex items-center gap-3 py-3 px-3 text-sm hover:bg-muted rounded-xl transition-colors"
                        >
                          <Package className="h-4 w-4 text-muted-foreground" />
                          Track Order
                        </Link>
                      </div>
                    </nav>
                    
                    <div className="p-4 border-t border-border">
                      {user ? (
                        <div className="space-y-2">
                          <Button variant="outline" className="w-full h-11 rounded-xl" onClick={() => { onAccountClick(); setMobileMenuOpen(false); }}>
                            <User className="h-4 w-4 mr-2" />
                            My Account
                          </Button>
                          <Button variant="ghost" className="w-full h-11 text-muted-foreground" onClick={() => { onSignOut(); setMobileMenuOpen(false); }}>
                            <LogOut className="h-4 w-4 mr-2" />
                            Sign Out
                          </Button>
                        </div>
                      ) : (
                        <Button className="w-full h-11 rounded-xl" onClick={() => { onSignIn(); setMobileMenuOpen(false); }}>
                          Sign In
                        </Button>
                      )}
                    </div>
                  </div>
                </SheetContent>
              </Sheet>

              {/* Desktop Navigation */}
              <nav className="hidden md:flex items-center gap-1">
                <Link
                  to={`/store/${store.slug}/products`}
                  className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors rounded-lg hover:bg-muted/50"
                >
                  Shop All
                </Link>
                
                {categories.slice(0, 5).map((cat) => (
                  <div
                    key={cat.id}
                    className="relative"
                    onMouseEnter={() => setHoveredCategory(cat.id)}
                    onMouseLeave={() => setHoveredCategory(null)}
                  >
                    <button
                      onClick={() => handleCategoryClick(cat.slug)}
                      className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors flex items-center gap-1 rounded-lg hover:bg-muted/50"
                    >
                      {cat.name}
                      {cat.children && cat.children.length > 0 && (
                        <ChevronDown className={`h-3 w-3 transition-transform ${hoveredCategory === cat.id ? 'rotate-180' : ''}`} />
                      )}
                    </button>
                    
                    {/* Dropdown Menu */}
                    <AnimatePresence>
                      {cat.children && cat.children.length > 0 && hoveredCategory === cat.id && (
                        <motion.div 
                          className="absolute top-full left-0 pt-2 z-50"
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          transition={{ duration: 0.15 }}
                        >
                          <div className="bg-background border border-border rounded-xl shadow-xl p-2 min-w-[200px]">
                            <Link
                              to={`/store/${store.slug}/products/${cat.slug}`}
                              className="block px-4 py-2.5 text-sm font-medium text-foreground hover:bg-muted rounded-lg transition-colors"
                            >
                              All {cat.name}
                            </Link>
                            <div className="h-px bg-border my-1" />
                            {cat.children.map((child) => (
                              <Link
                                key={child.id}
                                to={`/store/${store.slug}/products/${child.slug}`}
                                className="block px-4 py-2.5 text-sm text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg transition-colors"
                              >
                                {child.name}
                              </Link>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                ))}
              </nav>
            </div>

            {/* Center Logo */}
            <Link 
              to={`/store/${store.slug}`} 
              className="flex-shrink-0 text-center absolute left-1/2 -translate-x-1/2 md:static md:translate-x-0"
            >
              {store.logo_url ? (
                <img src={store.logo_url} alt={store.name} className="h-8 md:h-10 mx-auto" />
              ) : (
                <h1 
                  className="text-lg md:text-xl lg:text-2xl font-semibold tracking-tight text-foreground"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {store.name}
                </h1>
              )}
            </Link>

            {/* Right Actions */}
            <div className="flex items-center gap-1 md:gap-2 flex-1 justify-end">
              {/* Desktop Search */}
              <div className="hidden md:block relative">
                <AnimatePresence>
                  {searchOpen ? (
                    <motion.div 
                      className="flex items-center gap-2"
                      initial={{ opacity: 0, width: 0 }}
                      animate={{ opacity: 1, width: 'auto' }}
                      exit={{ opacity: 0, width: 0 }}
                    >
                      <Input
                        placeholder="Search products..."
                        value={searchQuery}
                        onChange={(e) => onSearchChange(e.target.value)}
                        onKeyDown={handleSearchKeyDown}
                        className="w-64 h-10 rounded-full bg-muted/50 border-0"
                        autoFocus
                      />
                      <Button 
                        variant="ghost" 
                        size="icon"
                        className="h-10 w-10 rounded-full"
                        onClick={() => { setSearchOpen(false); onSearchChange(''); }}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </motion.div>
                  ) : (
                    <Button 
                      variant="ghost" 
                      size="icon"
                      className="h-10 w-10 rounded-full hover:bg-muted"
                      onClick={() => setSearchOpen(true)}
                    >
                      <Search className="h-4 w-4" />
                    </Button>
                  )}
                </AnimatePresence>
              </div>

              {/* Mobile Search */}
              <Button 
                variant="ghost" 
                size="icon" 
                className="md:hidden h-10 w-10 rounded-full"
                onClick={() => setSearchOpen(!searchOpen)}
              >
                <Search className="h-4 w-4" />
              </Button>
              
              {/* User */}
              {user ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="h-10 w-10 rounded-full hover:bg-muted">
                      <User className="h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48 rounded-xl">
                    <DropdownMenuItem onClick={onAccountClick} className="rounded-lg">
                      <Package className="h-4 w-4 mr-2" />
                      My Account
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem onClick={onSignOut} className="rounded-lg">
                      <LogOut className="h-4 w-4 mr-2" />
                      Sign Out
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <Button variant="ghost" size="icon" onClick={onSignIn} className="h-10 w-10 rounded-full hover:bg-muted">
                  <User className="h-4 w-4" />
                </Button>
              )}

              {/* Wishlist */}
              <Button 
                variant="ghost" 
                size="icon" 
                className="relative h-10 w-10 rounded-full hover:bg-muted"
                onClick={onWishlistClick || undefined}
                asChild={!onWishlistClick}
              >
                {onWishlistClick ? (
                  <>
                    <Heart className="h-4 w-4" />
                    {wishlistItems.length > 0 && (
                      <span className="absolute -top-0.5 -right-0.5 h-5 w-5 bg-primary text-primary-foreground rounded-full text-[10px] font-semibold flex items-center justify-center">
                        {wishlistItems.length}
                      </span>
                    )}
                  </>
                ) : (
                  <Link to={`/store/${store.slug}/wishlist`}>
                    <Heart className="h-4 w-4" />
                    {wishlistItems.length > 0 && (
                      <span className="absolute -top-0.5 -right-0.5 h-5 w-5 bg-primary text-primary-foreground rounded-full text-[10px] font-semibold flex items-center justify-center">
                        {wishlistItems.length}
                      </span>
                    )}
                  </Link>
                )}
              </Button>

              {/* Cart */}
              <Button 
                variant="ghost" 
                size="icon" 
                className="relative h-10 w-10 rounded-full hover:bg-muted"
                onClick={onCartClick || undefined}
                asChild={!onCartClick}
              >
                {onCartClick ? (
                  <>
                    <ShoppingBag className="h-4 w-4" />
                    {cartCount > 0 && (
                      <span className="absolute -top-0.5 -right-0.5 h-5 w-5 bg-primary text-primary-foreground rounded-full text-[10px] font-semibold flex items-center justify-center">
                        {cartCount}
                      </span>
                    )}
                  </>
                ) : (
                  <Link to={`/store/${store.slug}/cart`}>
                    <ShoppingBag className="h-4 w-4" />
                    {cartCount > 0 && (
                      <span className="absolute -top-0.5 -right-0.5 h-5 w-5 bg-primary text-primary-foreground rounded-full text-[10px] font-semibold flex items-center justify-center">
                        {cartCount}
                      </span>
                    )}
                  </Link>
                )}
              </Button>
            </div>
          </div>

          {/* Mobile Search Bar */}
          <AnimatePresence>
            {searchOpen && (
              <motion.div 
                className="md:hidden pb-4"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
              >
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search products..."
                    value={searchQuery}
                    onChange={(e) => onSearchChange(e.target.value)}
                    onKeyDown={handleSearchKeyDown}
                    className="w-full h-11 pl-11 pr-4 rounded-full bg-muted/50 border-0"
                    autoFocus
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </header>
    </>
  );
}
