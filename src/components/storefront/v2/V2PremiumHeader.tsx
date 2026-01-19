// V2 Premium Header - Luxury fashion header with centered logo and clean navigation
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ShoppingBag, User, Menu, X, ChevronDown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface NavItem {
  id: string;
  label: string;
  href?: string;
  children?: {
    id: string;
    label: string;
    href: string;
  }[];
}

interface V2PremiumHeaderProps {
  logo?: string;
  storeName?: string;
  navigation?: NavItem[];
  cartCount?: number;
  isAuthenticated?: boolean;
  onCartClick?: () => void;
  onSearchSubmit?: (query: string) => void;
  className?: string;
}

export function V2PremiumHeader({
  logo,
  storeName = 'STORE',
  navigation = [],
  cartCount = 0,
  isAuthenticated = false,
  onCartClick,
  onSearchSubmit,
  className,
}: V2PremiumHeaderProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      onSearchSubmit?.(searchQuery);
      setSearchOpen(false);
      setSearchQuery('');
    }
  };

  // Split navigation for left/right sides
  const midPoint = Math.ceil(navigation.length / 2);
  const leftNav = navigation.slice(0, midPoint);
  const rightNav = navigation.slice(midPoint);

  return (
    <>
      <header
        className={cn(
          'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
          isScrolled
            ? 'bg-background border-b border-border shadow-sm'
            : 'bg-background',
          className
        )}
      >
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between h-16 lg:h-20">
            {/* Mobile Menu Trigger */}
            <div className="lg:hidden">
              <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon">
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
            </div>

            {/* Left Navigation (Desktop) */}
            <nav className="hidden lg:flex items-center gap-1 flex-1">
              {leftNav.map((item) => (
                <NavItemComponent
                  key={item.id}
                  item={item}
                  activeMenu={activeMenu}
                  setActiveMenu={setActiveMenu}
                />
              ))}
            </nav>

            {/* Center Logo */}
            <Link to="/" className="flex items-center justify-center px-8">
              {logo ? (
                <img src={logo} alt={storeName} className="h-8 lg:h-10 object-contain" />
              ) : (
                <span className="text-xl lg:text-2xl font-bold tracking-[0.2em] uppercase">
                  {storeName}
                </span>
              )}
            </Link>

            {/* Right Navigation (Desktop) */}
            <nav className="hidden lg:flex items-center gap-1 flex-1 justify-end">
              {rightNav.map((item) => (
                <NavItemComponent
                  key={item.id}
                  item={item}
                  activeMenu={activeMenu}
                  setActiveMenu={setActiveMenu}
                />
              ))}
            </nav>

            {/* Actions */}
            <div className="flex items-center gap-1">
              {/* Search */}
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setSearchOpen(true)}
              >
                <Search className="h-5 w-5" />
              </Button>

              {/* Account */}
              <Button
                variant="ghost"
                size="icon"
                className="hidden sm:inline-flex"
                onClick={() => navigate(isAuthenticated ? '/account' : '/auth')}
              >
                <User className="h-5 w-5" />
              </Button>

              {/* Cart */}
              <Button
                variant="ghost"
                size="icon"
                onClick={onCartClick}
                className="relative"
              >
                <ShoppingBag className="h-5 w-5" />
                {cartCount > 0 && (
                  <Badge className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center text-[10px] bg-foreground text-background rounded-full">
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
            className="fixed inset-0 z-[60] bg-background/95 backdrop-blur-sm"
            onClick={() => setSearchOpen(false)}
          >
            <motion.div
              initial={{ y: -30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -30, opacity: 0 }}
              className="container mx-auto px-4 pt-24"
              onClick={(e) => e.stopPropagation()}
            >
              <form onSubmit={handleSearch} className="relative max-w-xl mx-auto">
                <Input
                  autoFocus
                  placeholder="Search..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="h-14 text-lg border-0 border-b-2 border-foreground rounded-none bg-transparent focus-visible:ring-0 px-0"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="absolute right-0 top-1/2 -translate-y-1/2"
                  onClick={() => setSearchOpen(false)}
                >
                  <X className="h-5 w-5" />
                </Button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Spacer */}
      <div className="h-16 lg:h-20" />
    </>
  );
}

// Navigation Item Component
function NavItemComponent({
  item,
  activeMenu,
  setActiveMenu,
}: {
  item: NavItem;
  activeMenu: string | null;
  setActiveMenu: (id: string | null) => void;
}) {
  return (
    <div
      className="relative"
      onMouseEnter={() => setActiveMenu(item.id)}
      onMouseLeave={() => setActiveMenu(null)}
    >
      {item.children ? (
        <button className="flex items-center gap-1 px-4 py-2 text-sm font-medium tracking-wider uppercase text-foreground/80 hover:text-foreground transition-colors">
          {item.label}
          <ChevronDown className="h-3 w-3" />
        </button>
      ) : (
        <Link
          to={item.href || '#'}
          className="px-4 py-2 text-sm font-medium tracking-wider uppercase text-foreground/80 hover:text-foreground transition-colors"
        >
          {item.label}
        </Link>
      )}

      {/* Dropdown */}
      <AnimatePresence>
        {item.children && activeMenu === item.id && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            transition={{ duration: 0.15 }}
            className="absolute top-full left-0 mt-1 bg-background border border-border shadow-lg min-w-[200px]"
          >
            {item.children.map((child) => (
              <Link
                key={child.id}
                to={child.href}
                className="block px-5 py-3 text-sm hover:bg-muted transition-colors"
              >
                {child.label}
              </Link>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Mobile Menu
function MobileMenu({
  navigation,
  onClose,
}: {
  navigation: NavItem[];
  onClose: () => void;
}) {
  const [expanded, setExpanded] = useState<string | null>(null);

  return (
    <div className="h-full flex flex-col">
      <div className="p-4 border-b flex items-center justify-between">
        <span className="font-bold tracking-wider uppercase">Menu</span>
        <Button variant="ghost" size="icon" onClick={onClose}>
          <X className="h-5 w-5" />
        </Button>
      </div>
      <nav className="flex-1 overflow-auto py-4">
        {navigation.map((item) => (
          <div key={item.id} className="border-b border-border/30">
            {item.children ? (
              <>
                <button
                  onClick={() => setExpanded(expanded === item.id ? null : item.id)}
                  className="flex items-center justify-between w-full px-6 py-4 text-sm font-medium tracking-wider uppercase"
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
                      className="overflow-hidden bg-muted/30"
                    >
                      {item.children.map((child) => (
                        <Link
                          key={child.id}
                          to={child.href}
                          onClick={onClose}
                          className="block px-8 py-3 text-sm text-muted-foreground hover:text-foreground"
                        >
                          {child.label}
                        </Link>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </>
            ) : (
              <Link
                to={item.href || '#'}
                onClick={onClose}
                className="block px-6 py-4 text-sm font-medium tracking-wider uppercase"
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

export default V2PremiumHeader;
