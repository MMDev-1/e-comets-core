import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Search, 
  ShoppingBag, 
  Heart, 
  User, 
  Menu, 
  X,
  ChevronDown,
  Globe,
  Phone
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';

interface NavItem {
  id: string;
  label: string;
  href?: string;
  children?: {
    id: string;
    label: string;
    href: string;
    description?: string;
    image?: string;
  }[];
  featured?: {
    title: string;
    image: string;
    href: string;
  };
}

interface V2HeaderProps {
  logo?: string;
  storeName?: string;
  navigation?: NavItem[];
  cartCount?: number;
  wishlistCount?: number;
  isAuthenticated?: boolean;
  isSticky?: boolean;
  isTransparent?: boolean;
  onCartClick?: () => void;
  onWishlistClick?: () => void;
  onSearchSubmit?: (query: string) => void;
  showSearch?: boolean;
  showWishlist?: boolean;
  className?: string;
}

export function V2Header({
  logo,
  storeName = 'Store',
  navigation = [],
  cartCount = 0,
  wishlistCount = 0,
  isAuthenticated = false,
  isSticky = true,
  isTransparent = false,
  onCartClick,
  onWishlistClick,
  onSearchSubmit,
  showSearch = true,
  showWishlist = true,
  className,
}: V2HeaderProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!isSticky) return;
    
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [isSticky]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      onSearchSubmit?.(searchQuery);
      setSearchOpen(false);
      setSearchQuery('');
    }
  };

  const headerBg = isTransparent && !isScrolled 
    ? 'bg-transparent' 
    : 'bg-background/95 backdrop-blur-md border-b border-border/50';

  return (
    <>
      <header 
        className={cn(
          'w-full z-50 transition-all duration-300',
          isSticky ? 'fixed top-0 left-0 right-0' : 'relative',
          headerBg,
          isScrolled && 'shadow-sm',
          className
        )}
      >
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16 md:h-20">
            {/* Mobile Menu Trigger */}
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild className="md:hidden">
                <Button variant="ghost" size="icon" className="shrink-0">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-80 p-0">
                <MobileMenu 
                  navigation={navigation}
                  onClose={() => setMobileMenuOpen(false)}
                />
              </SheetContent>
            </Sheet>

            {/* Logo */}
            <Link to="/" className="flex items-center gap-2 shrink-0">
              {logo ? (
                <img src={logo} alt={storeName} className="h-8 md:h-10 object-contain" />
              ) : (
                <span className="text-xl md:text-2xl font-bold tracking-tight">
                  {storeName}
                </span>
              )}
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-1">
              {navigation.map((item) => (
                <div
                  key={item.id}
                  className="relative"
                  onMouseEnter={() => setActiveMenu(item.id)}
                  onMouseLeave={() => setActiveMenu(null)}
                >
                  {item.children ? (
                    <button className="flex items-center gap-1 px-4 py-2 text-sm font-medium text-foreground/80 hover:text-foreground transition-colors">
                      {item.label}
                      <ChevronDown className="h-4 w-4" />
                    </button>
                  ) : (
                    <Link
                      to={item.href || '#'}
                      className="px-4 py-2 text-sm font-medium text-foreground/80 hover:text-foreground transition-colors"
                    >
                      {item.label}
                    </Link>
                  )}

                  {/* Mega Menu Dropdown */}
                  <AnimatePresence>
                    {item.children && activeMenu === item.id && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 10 }}
                        transition={{ duration: 0.2 }}
                        className="absolute top-full left-0 mt-1 bg-background border border-border rounded-lg shadow-lg p-4 min-w-[240px]"
                      >
                        <div className="grid gap-2">
                          {item.children.map((child) => (
                            <Link
                              key={child.id}
                              to={child.href}
                              className="block px-3 py-2 rounded-md hover:bg-muted transition-colors"
                            >
                              <div className="font-medium text-sm">{child.label}</div>
                              {child.description && (
                                <p className="text-xs text-muted-foreground mt-0.5">
                                  {child.description}
                                </p>
                              )}
                            </Link>
                          ))}
                        </div>
                        {item.featured && (
                          <Link
                            to={item.featured.href}
                            className="mt-4 block overflow-hidden rounded-lg"
                          >
                            <img 
                              src={item.featured.image} 
                              alt={item.featured.title}
                              className="w-full h-32 object-cover hover:scale-105 transition-transform"
                            />
                            <p className="mt-2 font-medium text-sm">{item.featured.title}</p>
                          </Link>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </nav>

            {/* Actions */}
            <div className="flex items-center gap-1 md:gap-2">
              {/* Search */}
              {showSearch && (
                <>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => setSearchOpen(true)}
                    className="shrink-0"
                  >
                    <Search className="h-5 w-5" />
                  </Button>
                </>
              )}

              {/* Wishlist */}
              {showWishlist && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={onWishlistClick}
                  className="relative shrink-0 hidden sm:inline-flex"
                >
                  <Heart className="h-5 w-5" />
                  {wishlistCount > 0 && (
                    <Badge 
                      variant="destructive" 
                      className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center text-xs"
                    >
                      {wishlistCount}
                    </Badge>
                  )}
                </Button>
              )}

              {/* Account */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="shrink-0 hidden sm:inline-flex">
                    <User className="h-5 w-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  {isAuthenticated ? (
                    <>
                      <DropdownMenuItem onClick={() => navigate('/account')}>
                        My Account
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => navigate('/account/orders')}>
                        Orders
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => navigate('/wishlist')}>
                        Wishlist
                      </DropdownMenuItem>
                    </>
                  ) : (
                    <>
                      <DropdownMenuItem onClick={() => navigate('/auth')}>
                        Sign In
                      </DropdownMenuItem>
                      <DropdownMenuItem onClick={() => navigate('/auth?mode=register')}>
                        Create Account
                      </DropdownMenuItem>
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>

              {/* Cart */}
              <Button
                variant="ghost"
                size="icon"
                onClick={onCartClick}
                className="relative shrink-0"
              >
                <ShoppingBag className="h-5 w-5" />
                {cartCount > 0 && (
                  <Badge 
                    className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center text-xs bg-primary text-primary-foreground"
                  >
                    {cartCount}
                  </Badge>
                )}
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Search Modal */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-background/80 backdrop-blur-sm"
            onClick={() => setSearchOpen(false)}
          >
            <motion.div
              initial={{ y: -50, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -50, opacity: 0 }}
              className="container mx-auto px-4 pt-20"
              onClick={(e) => e.stopPropagation()}
            >
              <form onSubmit={handleSearch} className="relative max-w-2xl mx-auto">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                <Input
                  autoFocus
                  placeholder="Search products..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-12 pr-12 h-14 text-lg rounded-full border-2"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute right-2 top-1/2 -translate-y-1/2"
                  onClick={() => setSearchOpen(false)}
                >
                  <X className="h-5 w-5" />
                </Button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Spacer for sticky header */}
      {isSticky && <div className="h-16 md:h-20" />}
    </>
  );
}

// Mobile Menu Component
function MobileMenu({ 
  navigation, 
  onClose 
}: { 
  navigation: NavItem[];
  onClose: () => void;
}) {
  const [expanded, setExpanded] = useState<string | null>(null);

  return (
    <div className="h-full flex flex-col">
      <div className="p-4 border-b">
        <Button variant="ghost" size="icon" onClick={onClose}>
          <X className="h-5 w-5" />
        </Button>
      </div>
      <nav className="flex-1 overflow-auto p-4">
        {navigation.map((item) => (
          <div key={item.id} className="border-b border-border/50 last:border-0">
            {item.children ? (
              <>
                <button
                  onClick={() => setExpanded(expanded === item.id ? null : item.id)}
                  className="flex items-center justify-between w-full py-3 text-left font-medium"
                >
                  {item.label}
                  <ChevronDown 
                    className={cn(
                      'h-4 w-4 transition-transform',
                      expanded === item.id && 'rotate-180'
                    )} 
                  />
                </button>
                <AnimatePresence>
                  {expanded === item.id && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="pb-3 pl-4 space-y-2">
                        {item.children.map((child) => (
                          <Link
                            key={child.id}
                            to={child.href}
                            onClick={onClose}
                            className="block py-2 text-muted-foreground hover:text-foreground"
                          >
                            {child.label}
                          </Link>
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </>
            ) : (
              <Link
                to={item.href || '#'}
                onClick={onClose}
                className="block py-3 font-medium"
              >
                {item.label}
              </Link>
            )}
          </div>
        ))}
      </nav>
    </div>
  );
}

export default V2Header;
