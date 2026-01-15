import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Search, ShoppingBag, Heart, User, Menu, X, ChevronDown,
  Phone, MapPin, Truck
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { ThemeConfig } from '@/lib/themes';
import { MerchantThemeConfig } from '@/lib/themeConfig';
import { cn } from '@/lib/utils';

interface Category {
  id: string;
  name: string;
  slug: string;
  image_url?: string | null;
  icon?: string | null;
  show_in_mega_menu?: boolean;
  children?: Category[];
}

interface PremiumHeaderProps {
  store: {
    name: string;
    slug: string;
    logo_url?: string | null;
    settings?: {
      contactInfo?: {
        phone?: string;
        email?: string;
      };
    } | null;
  };
  categories: Category[];
  cartCount: number;
  wishlistCount?: number;
  themeConfig?: MerchantThemeConfig;
  legacyTheme?: ThemeConfig;
  onCartClick: () => void;
  onWishlistClick: () => void;
  onSearchClick: () => void;
  onMenuClick: () => void;
  onAccountClick: () => void;
}

export function PremiumHeader({
  store,
  categories,
  cartCount,
  wishlistCount = 0,
  themeConfig,
  legacyTheme,
  onCartClick,
  onWishlistClick,
  onSearchClick,
  onMenuClick,
  onAccountClick,
}: PremiumHeaderProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const headerConfig = themeConfig?.header;
  const headerStyle = headerConfig?.style || 'centered-logo';
  const isSticky = headerConfig?.sticky !== false;
  const isTransparent = headerConfig?.transparent || false;
  const showAnnouncement = headerConfig?.announcementBar !== false;
  const announcementText = headerConfig?.announcementText || 'FREE SHIPPING ON ORDERS OVER $100';

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const shouldShowTransparent = isTransparent && !isScrolled && !mobileMenuOpen;

  return (
    <>
      {/* Announcement Bar */}
      <AnimatePresence>
        {showAnnouncement && !isScrolled && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="bg-foreground text-background overflow-hidden"
          >
            <div className="container mx-auto px-4">
              <div className="flex items-center justify-center gap-6 py-2 text-xs tracking-widest uppercase">
                <span className="hidden md:flex items-center gap-2">
                  <Truck className="h-3.5 w-3.5" />
                  Free Shipping
                </span>
                <span className="font-medium">{announcementText}</span>
                <span className="hidden md:flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5" />
                  {store.settings?.contactInfo?.phone || '24/7 Support'}
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Header */}
      <header
        className={cn(
          'w-full z-50 transition-all duration-300',
          isSticky && 'sticky top-0',
          shouldShowTransparent 
            ? 'bg-transparent' 
            : 'bg-background/95 backdrop-blur-md border-b border-border',
          isScrolled && 'shadow-sm'
        )}
      >
        <div className="container mx-auto px-4">
          <div className={cn(
            'flex items-center justify-between transition-all duration-300',
            isScrolled ? 'h-16' : 'h-20'
          )}>
            
            {/* Left Section */}
            <div className="flex items-center gap-6">
              {/* Mobile Menu Button */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="lg:hidden p-2 -ml-2 hover:bg-muted rounded-lg transition-colors"
              >
                {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>

              {/* Logo - Left Position */}
              {headerStyle !== 'centered-logo' && (
                <Link to={`/store/${store.slug}`} className="flex items-center gap-3">
                  {store.logo_url ? (
                    <img 
                      src={store.logo_url} 
                      alt={store.name} 
                      className={cn(
                        'object-contain transition-all duration-300',
                        isScrolled ? 'h-8' : 'h-10'
                      )}
                    />
                  ) : (
                    <span className={cn(
                      'font-display font-semibold tracking-tight transition-all duration-300',
                      isScrolled ? 'text-xl' : 'text-2xl',
                      shouldShowTransparent && 'text-white'
                    )}>
                      {store.name}
                    </span>
                  )}
                </Link>
              )}

              {/* Desktop Navigation - Left Style */}
              {headerStyle !== 'centered-logo' && (
                <nav className="hidden lg:flex items-center gap-8">
                  {categories
                    .filter(cat => cat.show_in_mega_menu !== false)
                    .slice(0, 6)
                    .map((category) => {
                      const visibleChildren = category.children?.filter(c => c.show_in_mega_menu !== false) || [];
                      
                      return (
                        <div
                          key={category.id}
                          className="relative"
                          onMouseEnter={() => setHoveredCategory(category.id)}
                          onMouseLeave={() => setHoveredCategory(null)}
                        >
                          <Link
                            to={`/store/${store.slug}/category/${category.slug}`}
                            className={cn(
                              'flex items-center gap-1.5 py-2 text-sm font-medium tracking-wide uppercase transition-colors',
                              'hover:text-primary',
                              shouldShowTransparent ? 'text-white/90 hover:text-white' : 'text-foreground'
                            )}
                          >
                            {category.icon && <span className="text-base">{category.icon}</span>}
                            {category.name}
                            {visibleChildren.length > 0 && (
                              <ChevronDown className="h-3.5 w-3.5" />
                            )}
                          </Link>

                          {/* Dropdown */}
                          <AnimatePresence>
                            {hoveredCategory === category.id && visibleChildren.length > 0 && (
                              <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: 10 }}
                                className="absolute top-full left-0 mt-2 bg-background border border-border rounded-lg shadow-xl py-3 min-w-[200px]"
                              >
                                {visibleChildren.map((child) => (
                                  <Link
                                    key={child.id}
                                    to={`/store/${store.slug}/category/${child.slug}`}
                                    className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-muted transition-colors"
                                  >
                                    {child.icon && <span>{child.icon}</span>}
                                    {child.name}
                                  </Link>
                                ))}
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      );
                    })}
                </nav>
              )}
            </div>

            {/* Center Section - Logo for centered style */}
            {headerStyle === 'centered-logo' && (
              <div className="absolute left-1/2 -translate-x-1/2">
                <Link to={`/store/${store.slug}`} className="flex items-center gap-3">
                  {store.logo_url ? (
                    <img 
                      src={store.logo_url} 
                      alt={store.name} 
                      className={cn(
                        'object-contain transition-all duration-300',
                        isScrolled ? 'h-8' : 'h-12'
                      )}
                    />
                  ) : (
                    <span className={cn(
                      'font-display font-semibold tracking-tight transition-all duration-300',
                      isScrolled ? 'text-xl' : 'text-2xl',
                      shouldShowTransparent && 'text-white'
                    )}>
                      {store.name}
                    </span>
                  )}
                </Link>
              </div>
            )}

            {/* Right Section */}
            <div className="flex items-center gap-1 sm:gap-2">
              {/* Search */}
              <button
                onClick={onSearchClick}
                className={cn(
                  'p-2.5 rounded-full transition-colors',
                  'hover:bg-muted',
                  shouldShowTransparent && 'text-white hover:bg-white/10'
                )}
              >
                <Search className="h-5 w-5" />
              </button>

              {/* Account */}
              <button
                onClick={onAccountClick}
                className={cn(
                  'hidden sm:flex p-2.5 rounded-full transition-colors',
                  'hover:bg-muted',
                  shouldShowTransparent && 'text-white hover:bg-white/10'
                )}
              >
                <User className="h-5 w-5" />
              </button>

              {/* Wishlist */}
              {themeConfig?.features?.wishlist !== false && (
                <button
                  onClick={onWishlistClick}
                  className={cn(
                    'relative p-2.5 rounded-full transition-colors',
                    'hover:bg-muted',
                    shouldShowTransparent && 'text-white hover:bg-white/10'
                  )}
                >
                  <Heart className="h-5 w-5" />
                  {wishlistCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 h-4 w-4 bg-primary text-primary-foreground text-[10px] font-bold rounded-full flex items-center justify-center">
                      {wishlistCount}
                    </span>
                  )}
                </button>
              )}

              {/* Cart */}
              <button
                onClick={onCartClick}
                className={cn(
                  'relative p-2.5 rounded-full transition-colors',
                  'hover:bg-muted',
                  shouldShowTransparent && 'text-white hover:bg-white/10'
                )}
              >
                <ShoppingBag className="h-5 w-5" />
                {cartCount > 0 && (
                  <motion.span
                    key={cartCount}
                    initial={{ scale: 0.5 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-0.5 -right-0.5 h-4 w-4 bg-primary text-primary-foreground text-[10px] font-bold rounded-full flex items-center justify-center"
                  >
                    {cartCount > 99 ? '99+' : cartCount}
                  </motion.span>
                )}
              </button>
            </div>
          </div>

          {/* Centered Navigation for centered-logo style */}
          {headerStyle === 'centered-logo' && (
            <nav className="hidden lg:flex items-center justify-center gap-10 py-3 border-t border-border/50">
              {categories
                .filter(cat => cat.show_in_mega_menu !== false)
                .slice(0, 7)
                .map((category) => {
                  const visibleChildren = category.children?.filter(c => c.show_in_mega_menu !== false) || [];
                  
                  return (
                    <div
                      key={category.id}
                      className="relative"
                      onMouseEnter={() => setHoveredCategory(category.id)}
                      onMouseLeave={() => setHoveredCategory(null)}
                    >
                      <Link
                        to={`/store/${store.slug}/category/${category.slug}`}
                        className="flex items-center gap-1.5 py-2 text-xs font-medium tracking-[0.2em] uppercase transition-colors hover:text-primary"
                      >
                        {category.icon && <span className="text-sm">{category.icon}</span>}
                        {category.name}
                        {visibleChildren.length > 0 && (
                          <ChevronDown className="h-3 w-3" />
                        )}
                      </Link>

                      {/* Mega Menu Dropdown */}
                      <AnimatePresence>
                        {hoveredCategory === category.id && visibleChildren.length > 0 && (
                          <motion.div
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 10 }}
                            className="absolute top-full left-1/2 -translate-x-1/2 mt-2 bg-background border border-border rounded-lg shadow-xl py-4 min-w-[220px]"
                          >
                            {visibleChildren.map((child) => (
                              <Link
                                key={child.id}
                                to={`/store/${store.slug}/category/${child.slug}`}
                                className="flex items-center gap-2 px-5 py-2.5 text-sm hover:bg-muted transition-colors"
                              >
                                {child.icon && <span>{child.icon}</span>}
                                {child.name}
                              </Link>
                            ))}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
            </nav>
          )}
        </div>
      </header>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden bg-background border-b border-border overflow-hidden fixed top-16 left-0 right-0 z-40 max-h-[calc(100vh-4rem)] overflow-y-auto"
          >
            <nav className="container mx-auto px-4 py-4 space-y-1">
              {categories
                .filter(cat => cat.show_in_mega_menu !== false)
                .map((category) => {
                  const visibleChildren = category.children?.filter(c => c.show_in_mega_menu !== false) || [];
                  
                  return (
                    <div key={category.id}>
                      <Link
                        to={`/store/${store.slug}/category/${category.slug}`}
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex items-center justify-between py-3 text-sm font-medium uppercase tracking-wide border-b border-border/50"
                      >
                        <span className="flex items-center gap-2">
                          {category.icon && <span className="text-base">{category.icon}</span>}
                          {category.name}
                        </span>
                        {visibleChildren.length > 0 && (
                          <ChevronDown className="h-4 w-4" />
                        )}
                      </Link>
                      {visibleChildren.length > 0 && (
                        <div className="pl-4 py-2 space-y-1">
                          {visibleChildren.map((child) => (
                            <Link
                              key={child.id}
                              to={`/store/${store.slug}/category/${child.slug}`}
                              onClick={() => setMobileMenuOpen(false)}
                              className="flex items-center gap-2 py-2 text-sm text-muted-foreground"
                            >
                              {child.icon && <span>{child.icon}</span>}
                              {child.name}
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              
              <div className="pt-4 border-t border-border space-y-3">
                <button
                  onClick={() => { onAccountClick(); setMobileMenuOpen(false); }}
                  className="flex items-center gap-3 w-full py-2 text-sm"
                >
                  <User className="h-4 w-4" />
                  Account
                </button>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
