import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { ShoppingCart, Search, Menu, X, User, LogOut, Package, Heart, ChevronDown, Sparkles, ArrowRight, MapPin } from 'lucide-react';
import { ThemeConfig } from '@/lib/themes';

interface Category {
  id: string;
  name: string;
  slug: string;
  image_url?: string | null;
  parent_id?: string | null;
  children?: Category[];
}

interface Product {
  id: string;
  name: string;
  slug: string;
  price: number;
  images: string[];
}

interface NavigationBarProps {
  store: { name: string; slug: string; logo_url: string | null };
  categories: Category[];
  featuredProducts?: Product[];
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

export function NavigationBar({
  store, categories, featuredProducts = [], selectedCategory, onCategorySelect,
  searchQuery, onSearchChange, cartCount, user, onSignIn, onSignOut, onAccountClick, theme,
}: NavigationBarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);

  const getNavBg = () => {
    switch (theme.navStyle) {
      case 'floating': return 'mx-4 mt-4 rounded-2xl shadow-xl border border-border/50 bg-card/95 backdrop-blur-xl';
      case 'transparent': return 'bg-transparent absolute w-full z-50';
      case 'bold': return 'bg-primary';
      default: return 'bg-card/95 backdrop-blur-md border-b border-border';
    }
  };

  const isBold = theme.navStyle === 'bold';
  const textColor = isBold ? 'text-primary-foreground' : 'text-foreground';
  const mutedColor = isBold ? 'text-primary-foreground/70' : 'text-muted-foreground';

  return (
    <header className={`sticky top-0 z-50 ${getNavBg()}`}>
      <div className="container mx-auto px-4">
        <div className="h-16 md:h-18 flex items-center justify-between gap-4">
          {/* Logo */}
          <Link to={`/store/${store.slug}`} className="flex items-center gap-3 group flex-shrink-0">
            {store.logo_url ? (
              <img src={store.logo_url} alt={store.name} className="h-10 w-10 rounded-xl object-cover shadow-md" />
            ) : (
              <div className="h-10 w-10 rounded-xl bg-primary flex items-center justify-center text-primary-foreground font-bold text-lg shadow-md">{store.name[0]}</div>
            )}
            <span className={`font-semibold text-lg hidden sm:block group-hover:text-primary transition-colors ${textColor}`} style={{ fontFamily: 'var(--font-display)' }}>
              {store.name}
            </span>
          </Link>

          {/* Mega Menu Trigger - Desktop */}
          {categories.length > 0 && (
            <div className="hidden lg:block relative" onMouseEnter={() => setMegaMenuOpen(true)} onMouseLeave={() => setMegaMenuOpen(false)}>
              <Button variant={isBold ? 'secondary' : 'ghost'} className="gap-2">
                <Menu className="h-4 w-4" />
                Shop
                <ChevronDown className={`h-4 w-4 transition-transform ${megaMenuOpen ? 'rotate-180' : ''}`} />
              </Button>
              
              {/* Mega Menu Dropdown */}
              {megaMenuOpen && (
                <div className="absolute top-full left-0 mt-2 w-[700px] bg-card border border-border rounded-2xl shadow-2xl p-6 z-50" style={{ borderRadius: theme.borderRadius }}>
                  <div className="grid grid-cols-3 gap-6">
                    {/* Categories */}
                    <div className="col-span-2">
                      <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">Categories</h3>
                      <div className="grid grid-cols-2 gap-2">
                        <button onClick={() => { onCategorySelect(null); setMegaMenuOpen(false); }} className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted transition-colors text-left">
                          <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center"><Sparkles className="h-5 w-5 text-primary" /></div>
                          <div><p className="font-medium text-foreground">All Products</p><p className="text-xs text-muted-foreground">Browse everything</p></div>
                        </button>
                        {categories.slice(0, 5).map(cat => (
                          <button key={cat.id} onClick={() => { onCategorySelect(cat.id); setMegaMenuOpen(false); }} className="flex items-center gap-3 p-3 rounded-lg hover:bg-muted transition-colors text-left">
                            {cat.image_url ? (
                              <img src={cat.image_url} alt={cat.name} className="h-10 w-10 rounded-lg object-cover" />
                            ) : (
                              <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center text-muted-foreground font-medium">{cat.name[0]}</div>
                            )}
                            <p className="font-medium text-foreground">{cat.name}</p>
                          </button>
                        ))}
                      </div>
                      {categories.length > 5 && (
                        <Button variant="link" className="mt-4 p-0 h-auto text-primary">
                          View all categories <ArrowRight className="ml-1 h-4 w-4" />
                        </Button>
                      )}
                    </div>

                    {/* Featured */}
                    <div className="border-l border-border pl-6">
                      <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">Featured</h3>
                      <div className="space-y-3">
                        {featuredProducts.slice(0, 3).map(prod => (
                          <Link key={prod.id} to={`/store/${store.slug}/product/${prod.slug}`} onClick={() => setMegaMenuOpen(false)} className="flex items-center gap-3 p-2 rounded-lg hover:bg-muted transition-colors">
                            <div className="h-12 w-12 rounded-lg bg-muted overflow-hidden">
                              {prod.images[0] && <img src={prod.images[0]} alt={prod.name} className="h-full w-full object-cover" />}
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-foreground text-sm truncate">{prod.name}</p>
                              <p className="text-primary font-bold text-sm">${prod.price.toFixed(2)}</p>
                            </div>
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Quick Category Links - Desktop */}
          <nav className="hidden lg:flex items-center gap-1 flex-1 justify-center">
            {categories.slice(0, 4).map(cat => (
              <Button key={cat.id} variant={selectedCategory === cat.id ? 'secondary' : 'ghost'} size="sm" onClick={() => onCategorySelect(cat.id)} className={isBold ? 'text-primary-foreground hover:bg-primary-foreground/10' : ''}>
                {cat.name}
              </Button>
            ))}
          </nav>

          {/* Search - Desktop */}
          <div className="hidden md:flex max-w-xs">
            <div className="relative w-full">
              <Search className={`absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 ${mutedColor}`} />
              <Input placeholder="Search..." value={searchQuery} onChange={(e) => onSearchChange(e.target.value)} className={`pl-10 w-48 focus:w-64 transition-all ${isBold ? 'bg-primary-foreground/10 border-primary-foreground/20 text-primary-foreground placeholder:text-primary-foreground/50' : 'bg-muted/50 border-transparent focus:bg-card focus:border-border'}`} style={{ borderRadius: theme.borderRadius }} />
            </div>
          </div>

          {/* Actions */}
          <div className="flex items-center gap-1 sm:gap-2">
            <Button variant="ghost" size="icon" className="md:hidden" onClick={() => setSearchOpen(!searchOpen)}><Search className="h-5 w-5" /></Button>
            {(theme.id === 'fashion' || theme.id === 'cosmetics') && <Button variant="ghost" size="icon" className="hidden sm:flex"><Heart className="h-5 w-5" /></Button>}
            
            {user ? (
              <DropdownMenu>
              <DropdownMenuTrigger asChild><Button variant="ghost" size="icon"><User className="h-5 w-5" /></Button></DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem onClick={onAccountClick}><Package className="h-4 w-4 mr-2" />My Account</DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link to="/track-order"><MapPin className="h-4 w-4 mr-2" />Track Order</Link>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={onSignOut}><LogOut className="h-4 w-4 mr-2" />Sign Out</DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button variant={isBold ? 'secondary' : 'ghost'} size="sm" onClick={onSignIn} className="hidden sm:flex">Sign In</Button>
            )}

            <Button variant="ghost" size="icon" className="lg:hidden" onClick={() => setMobileMenuOpen(!mobileMenuOpen)}>
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>

            <Button variant="ghost" size="icon" className="relative" asChild>
              <Link to={`/store/${store.slug}/cart`}>
                <ShoppingCart className="h-5 w-5" />
                {cartCount > 0 && <Badge className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center text-xs">{cartCount > 99 ? '99+' : cartCount}</Badge>}
              </Link>
            </Button>
          </div>
        </div>

        {/* Mobile Search */}
        {searchOpen && (
          <div className="md:hidden py-3 border-t border-border">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input placeholder="Search products..." value={searchQuery} onChange={(e) => onSearchChange(e.target.value)} className="pl-10" autoFocus />
            </div>
          </div>
        )}

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden py-4 space-y-4 border-t border-border">
            <div className="flex flex-wrap gap-2">
              <Button variant={!selectedCategory ? 'secondary' : 'outline'} size="sm" onClick={() => { onCategorySelect(null); setMobileMenuOpen(false); }}>All</Button>
              {categories.map(cat => (
                <Button key={cat.id} variant={selectedCategory === cat.id ? 'secondary' : 'outline'} size="sm" onClick={() => { onCategorySelect(cat.id); setMobileMenuOpen(false); }}>{cat.name}</Button>
              ))}
            </div>
            {!user && <Button variant="outline" className="w-full" onClick={onSignIn}>Sign In</Button>}
          </div>
        )}
      </div>
    </header>
  );
}
