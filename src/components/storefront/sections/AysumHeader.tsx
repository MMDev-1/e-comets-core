import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { ShoppingBag, Search, User, LogOut, Package, Heart, Menu, X, ChevronDown, ChevronRight, MapPin, Phone, Mail, Truck, RotateCcw, Shield } from 'lucide-react';
import { ThemeConfig } from '@/lib/themes';
import { useWishlist } from '@/hooks/useWishlist';

interface Category {
  id: string;
  name: string;
  slug: string;
  image_url?: string | null;
  parent_id?: string | null;
  children?: Category[];
}

interface AysumHeaderProps {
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

export function AysumHeader({
  store, categories, selectedCategory, onCategorySelect,
  searchQuery, onSearchChange, cartCount, user, onSignIn, onSignOut, onAccountClick, theme,
}: AysumHeaderProps) {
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

  const handleCategoryClick = (categorySlug: string) => {
    navigate(`/store/${store.slug}/products/${categorySlug}`);
    setMobileMenuOpen(false);
    setHoveredCategory(null);
  };

  const handleAllProductsClick = () => {
    navigate(`/store/${store.slug}/products`);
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
    <header className="sticky top-0 z-50 bg-background/95 backdrop-blur-md border-b border-border">
      <div className="container mx-auto px-4">
        {/* Main Header Row */}
        <div className="h-16 md:h-20 flex items-center justify-between gap-4">
          {/* Left - Mobile menu & Search */}
          <div className="flex items-center gap-2 flex-1">
            {/* Mobile Menu */}
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[320px] p-0 overflow-y-auto">
                <div className="flex flex-col h-full">
                  <div className="p-6 border-b border-border">
                    <h2 
                      className="text-xl font-light tracking-wide"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      {store.name}
                    </h2>
                  </div>
                  
                  {/* Mobile Navigation */}
                  <nav className="flex-1 p-4">
                    <div className="space-y-1">
                      {/* Shop All */}
                      <button
                        onClick={() => handleCategoryClick(null)}
                        className="w-full flex items-center justify-between py-3 px-2 text-sm font-medium hover:bg-muted rounded-lg transition-colors"
                      >
                        <span>Shop All</span>
                        <ChevronRight className="h-4 w-4 text-muted-foreground" />
                      </button>
                      
                      {/* Categories with children */}
                      {categories.map((cat) => (
                        <div key={cat.id}>
                          {cat.children && cat.children.length > 0 ? (
                            <Collapsible 
                              open={expandedMobileCategories.includes(cat.id)}
                              onOpenChange={() => toggleMobileCategory(cat.id)}
                            >
                              <CollapsibleTrigger className="w-full flex items-center justify-between py-3 px-2 text-sm font-medium hover:bg-muted rounded-lg transition-colors">
                                <span>{cat.name}</span>
                                <ChevronDown className={`h-4 w-4 text-muted-foreground transition-transform ${expandedMobileCategories.includes(cat.id) ? 'rotate-180' : ''}`} />
                              </CollapsibleTrigger>
                              <CollapsibleContent>
                                <div className="pl-4 space-y-1 mt-1">
                                  <button
                                    onClick={() => handleCategoryClick(cat.slug)}
                                    className="w-full flex items-center py-2 px-2 text-sm text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg transition-colors"
                                  >
                                    All {cat.name}
                                  </button>
                                  {cat.children.map((child) => (
                                    <button
                                      key={child.id}
                                      onClick={() => handleCategoryClick(child.slug)}
                                      className="w-full flex items-center py-2 px-2 text-sm text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg transition-colors"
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
                              className="w-full flex items-center justify-between py-3 px-2 text-sm font-medium hover:bg-muted rounded-lg transition-colors"
                            >
                              <span>{cat.name}</span>
                              <ChevronRight className="h-4 w-4 text-muted-foreground" />
                            </button>
                          )}
                        </div>
                      ))}
                    </div>
                    
                    {/* Additional Links */}
                    <div className="mt-6 pt-6 border-t border-border space-y-1">
                      <Link
                        to={`/store/${store.slug}/products`}
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex items-center gap-3 py-3 px-2 text-sm hover:bg-muted rounded-lg transition-colors"
                      >
                        <ShoppingBag className="h-4 w-4 text-muted-foreground" />
                        All Products
                      </Link>
                      <Link
                        to={`/store/${store.slug}/wishlist`}
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex items-center gap-3 py-3 px-2 text-sm hover:bg-muted rounded-lg transition-colors"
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
                        className="flex items-center gap-3 py-3 px-2 text-sm hover:bg-muted rounded-lg transition-colors"
                      >
                        <MapPin className="h-4 w-4 text-muted-foreground" />
                        Track Order
                      </Link>
                    </div>
                  </nav>
                  
                  <div className="p-4 border-t border-border">
                    {user ? (
                      <div className="space-y-2">
                        <Button variant="outline" className="w-full" onClick={() => { onAccountClick(); setMobileMenuOpen(false); }}>
                          <User className="h-4 w-4 mr-2" />
                          My Account
                        </Button>
                        <Button variant="ghost" className="w-full text-muted-foreground" onClick={() => { onSignOut(); setMobileMenuOpen(false); }}>
                          <LogOut className="h-4 w-4 mr-2" />
                          Sign Out
                        </Button>
                      </div>
                    ) : (
                      <Button className="w-full" onClick={() => { onSignIn(); setMobileMenuOpen(false); }}>
                        Sign In
                      </Button>
                    )}
                  </div>
                </div>
              </SheetContent>
            </Sheet>

            {/* Desktop Search */}
            <div className="hidden md:block relative">
              {searchOpen ? (
                <div className="flex items-center gap-2">
                  <Input
                    placeholder="Search products..."
                    value={searchQuery}
                    onChange={(e) => onSearchChange(e.target.value)}
                    onKeyDown={handleSearchKeyDown}
                    className="w-64 h-9 text-sm"
                    autoFocus
                  />
                  <Button 
                    variant="ghost" 
                    size="icon"
                    className="h-9 w-9"
                    onClick={() => handleSearch(searchQuery)}
                  >
                    <Search className="h-4 w-4" />
                  </Button>
                  <Button 
                    variant="ghost" 
                    size="icon"
                    className="h-9 w-9"
                    onClick={() => { setSearchOpen(false); onSearchChange(''); }}
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </div>
              ) : (
                <Button 
                  variant="ghost" 
                  size="icon"
                  className="h-9 w-9"
                  onClick={() => setSearchOpen(true)}
                >
                  <Search className="h-4 w-4" />
                </Button>
              )}
            </div>
          </div>

          {/* Center Logo */}
          <Link 
            to={`/store/${store.slug}`} 
            className="flex-shrink-0 text-center"
          >
            {store.logo_url ? (
              <img src={store.logo_url} alt={store.name} className="h-8 md:h-10 mx-auto" />
            ) : (
              <h1 
                className="text-xl md:text-2xl lg:text-3xl font-light tracking-[0.2em] uppercase text-foreground"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                {store.name}
              </h1>
            )}
          </Link>

          {/* Right Actions */}
          <div className="flex items-center gap-1 md:gap-2 flex-1 justify-end">
            {/* Mobile Search */}
            <Button 
              variant="ghost" 
              size="icon" 
              className="md:hidden h-9 w-9"
              onClick={() => setSearchOpen(!searchOpen)}
            >
              <Search className="h-4 w-4" />
            </Button>
            
            {/* User */}
            {user ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-9 w-9">
                    <User className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem onClick={onAccountClick}>
                    <Package className="h-4 w-4 mr-2" />
                    My Account
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to="/track-order">
                      <MapPin className="h-4 w-4 mr-2" />
                      Track Order
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={onSignOut}>
                    <LogOut className="h-4 w-4 mr-2" />
                    Sign Out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button variant="ghost" size="icon" onClick={onSignIn} className="h-9 w-9">
                <User className="h-4 w-4" />
              </Button>
            )}

            {/* Wishlist */}
            <Button variant="ghost" size="icon" className="relative h-9 w-9" asChild>
              <Link to={`/store/${store.slug}/wishlist`}>
                <Heart className="h-4 w-4" />
                {wishlistItems.length > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 h-4 w-4 bg-foreground text-background rounded-full text-[10px] font-medium flex items-center justify-center">
                    {wishlistItems.length}
                  </span>
                )}
              </Link>
            </Button>

            {/* Cart */}
            <Button variant="ghost" size="icon" className="relative h-9 w-9" asChild>
              <Link to={`/store/${store.slug}/cart`}>
                <ShoppingBag className="h-4 w-4" />
                {cartCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 h-4 w-4 bg-foreground text-background rounded-full text-[10px] font-medium flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </Link>
            </Button>
          </div>
        </div>

        {/* Mobile Search Bar */}
        {searchOpen && (
          <div className="md:hidden pb-4 flex gap-2">
            <Input
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              onKeyDown={handleSearchKeyDown}
              className="w-full h-10"
              autoFocus
            />
            <Button variant="secondary" onClick={() => handleSearch(searchQuery)}>
              <Search className="h-4 w-4" />
            </Button>
          </div>
        )}

        {/* Desktop Navigation Row with Mega Menu */}
        <nav className="hidden md:flex items-center justify-center gap-6 py-3 relative">
          {/* Shop All */}
          <Link
            to={`/store/${store.slug}/products`}
            className={`text-xs font-medium tracking-[0.15em] uppercase transition-colors ${
              !selectedCategory 
                ? 'text-foreground' 
                : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            Shop All
          </Link>
          
          {/* Categories with Mega Menu */}
          {categories.slice(0, 6).map((cat) => (
            <div
              key={cat.id}
              className="relative"
              onMouseEnter={() => setHoveredCategory(cat.id)}
              onMouseLeave={() => setHoveredCategory(null)}
            >
              <button
                onClick={() => handleCategoryClick(cat.slug)}
                className={`text-xs font-medium tracking-[0.15em] uppercase transition-colors flex items-center gap-1 ${
                  selectedCategory === cat.id 
                    ? 'text-foreground' 
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                {cat.name}
                {cat.children && cat.children.length > 0 && (
                  <ChevronDown className={`h-3 w-3 transition-transform ${hoveredCategory === cat.id ? 'rotate-180' : ''}`} />
                )}
              </button>
              
              {/* Mega Menu Dropdown */}
              {cat.children && cat.children.length > 0 && hoveredCategory === cat.id && (
                <div className="absolute top-full left-1/2 -translate-x-1/2 pt-3 z-50">
                  <div className="bg-card border border-border rounded-lg shadow-xl p-6 min-w-[320px]">
                    <div className="grid gap-4">
                      {/* Parent Category Link */}
                      <Link
                        to={`/store/${store.slug}/products/${cat.slug}`}
                        onClick={() => setHoveredCategory(null)}
                        className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted transition-colors group"
                      >
                        {cat.image_url ? (
                          <img src={cat.image_url} alt={cat.name} className="h-12 w-12 rounded-lg object-cover" />
                        ) : (
                          <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
                            <ShoppingBag className="h-5 w-5 text-primary" />
                          </div>
                        )}
                        <div>
                          <p className="font-medium text-foreground group-hover:text-primary transition-colors">All {cat.name}</p>
                          <p className="text-xs text-muted-foreground">Browse entire collection</p>
                        </div>
                      </Link>
                      
                      {/* Separator */}
                      <div className="border-t border-border" />
                      
                      {/* Child Categories */}
                      <div className="grid grid-cols-2 gap-2">
                        {cat.children.map((child) => (
                          <Link
                            key={child.id}
                            to={`/store/${store.slug}/products/${child.slug}`}
                            onClick={() => setHoveredCategory(null)}
                            className="px-3 py-2 text-sm text-muted-foreground hover:text-foreground hover:bg-muted rounded-md transition-colors"
                          >
                            {child.name}
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
          
          {/* Static Links */}
          <Link
            to={`/store/${store.slug}/wishlist`}
            className="text-xs font-medium tracking-[0.15em] uppercase text-muted-foreground hover:text-foreground transition-colors"
          >
            Wishlist
          </Link>
          <Link
            to="/track-order"
            className="text-xs font-medium tracking-[0.15em] uppercase text-muted-foreground hover:text-foreground transition-colors"
          >
            Track Order
          </Link>
        </nav>
      </div>
    </header>
  );
}
