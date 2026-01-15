import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Button } from '@/components/ui/button';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { ChevronDown, ChevronRight, X, Grid3X3 } from 'lucide-react';
import { ThemeConfig } from '@/lib/themes';
import { motion, AnimatePresence } from 'framer-motion';

interface Category {
  id: string;
  name: string;
  slug: string;
  image_url?: string | null;
  parent_id?: string | null;
  icon?: string | null;
  show_in_mega_menu?: boolean;
  children?: Category[];
}

interface MegaMenuDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  categories: Category[];
  storeSlug: string;
  theme: ThemeConfig;
}

export function MegaMenuDrawer({
  open,
  onOpenChange,
  categories,
  storeSlug,
  theme,
}: MegaMenuDrawerProps) {
  const [expandedCategories, setExpandedCategories] = useState<string[]>([]);

  const toggleCategory = (categoryId: string) => {
    setExpandedCategories(prev =>
      prev.includes(categoryId)
        ? prev.filter(id => id !== categoryId)
        : [...prev, categoryId]
    );
  };

  const handleCategoryClick = () => {
    onOpenChange(false);
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="left"
        className="w-full sm:max-w-sm p-0 flex flex-col"
        style={{ fontFamily: 'var(--font-body)' }}
      >
        <SheetHeader className="px-6 py-5 border-b border-border/30">
          <div className="flex items-center justify-between">
            <SheetTitle className="text-sm font-medium uppercase tracking-[0.15em] flex items-center gap-2">
              <Grid3X3 className="h-4 w-4" />
              Categories
            </SheetTitle>
          </div>
        </SheetHeader>

        <ScrollArea className="flex-1">
          <div className="py-4 px-4">
            {/* Shop All */}
            <Link
              to={`/store/${storeSlug}/products`}
              onClick={handleCategoryClick}
              className="flex items-center justify-between py-4 px-4 text-sm font-medium hover:bg-muted rounded-lg transition-colors mb-2"
            >
              <span>Shop All Products</span>
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            </Link>

            <div className="h-px bg-border mb-4" />

            {/* Categories - only show those with show_in_mega_menu enabled */}
            <div className="space-y-1">
              {categories
                .filter(cat => cat.show_in_mega_menu !== false)
                .map((cat) => {
                  const visibleChildren = cat.children?.filter(child => child.show_in_mega_menu !== false) || [];
                  
                  return (
                    <div key={cat.id}>
                      {visibleChildren.length > 0 ? (
                        <Collapsible
                          open={expandedCategories.includes(cat.id)}
                          onOpenChange={() => toggleCategory(cat.id)}
                        >
                          <div className="flex items-center">
                            <Link
                              to={`/store/${storeSlug}/category/${cat.slug}`}
                              onClick={handleCategoryClick}
                              className="flex-1 py-3 px-4 text-sm font-medium hover:text-primary transition-colors flex items-center gap-2"
                            >
                              {cat.icon && <span className="text-base">{cat.icon}</span>}
                              {cat.name}
                            </Link>
                            <CollapsibleTrigger asChild>
                              <Button variant="ghost" size="icon" className="h-9 w-9">
                                <ChevronDown
                                  className={`h-4 w-4 transition-transform ${expandedCategories.includes(cat.id) ? 'rotate-180' : ''
                                    }`}
                                />
                              </Button>
                            </CollapsibleTrigger>
                          </div>
                          <CollapsibleContent>
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              className="pl-6 pb-2 space-y-1"
                            >
                              {visibleChildren.map((child) => (
                                <Link
                                  key={child.id}
                                  to={`/store/${storeSlug}/category/${child.slug}`}
                                  onClick={handleCategoryClick}
                                  className="flex items-center gap-2 py-2.5 px-4 text-sm text-muted-foreground hover:text-foreground hover:bg-muted/50 rounded-lg transition-colors"
                                >
                                  {child.icon && <span className="text-sm">{child.icon}</span>}
                                  {child.name}
                                </Link>
                              ))}
                            </motion.div>
                          </CollapsibleContent>
                        </Collapsible>
                      ) : (
                        <Link
                          to={`/store/${storeSlug}/category/${cat.slug}`}
                          onClick={handleCategoryClick}
                          className="flex items-center justify-between py-3 px-4 text-sm font-medium hover:bg-muted rounded-lg transition-colors"
                        >
                          <span className="flex items-center gap-2">
                            {cat.icon && <span className="text-base">{cat.icon}</span>}
                            {cat.name}
                          </span>
                          <ChevronRight className="h-4 w-4 text-muted-foreground" />
                        </Link>
                      )}
                    </div>
                  );
                })}
            </div>

            {/* Category Images Grid - if categories have images */}
            {categories.some(c => c.image_url) && (
              <>
                <div className="h-px bg-border my-6" />
                <div className="grid grid-cols-2 gap-3">
                  {categories.filter(c => c.image_url && c.show_in_mega_menu !== false).slice(0, 4).map((cat) => (
                    <Link
                      key={cat.id}
                      to={`/store/${storeSlug}/category/${cat.slug}`}
                      onClick={handleCategoryClick}
                      className="group relative aspect-square overflow-hidden rounded-lg"
                    >
                      <img
                        src={cat.image_url!}
                        alt={cat.name}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                      <span className="absolute bottom-2 left-2 right-2 text-xs font-medium text-white">
                        {cat.name}
                      </span>
                    </Link>
                  ))}
                </div>
              </>
            )}
          </div>
        </ScrollArea>

        {/* Quick Links */}
        <div className="border-t border-border/30 p-4">
          <div className="grid grid-cols-2 gap-2 text-xs">
            <Link
              to={`/store/${storeSlug}/products?sale=true`}
              onClick={handleCategoryClick}
              className="py-2.5 px-3 text-center bg-destructive/10 text-destructive font-medium rounded-lg hover:bg-destructive/20 transition-colors"
            >
              Sale Items
            </Link>
            <Link
              to={`/store/${storeSlug}/products?new=true`}
              onClick={handleCategoryClick}
              className="py-2.5 px-3 text-center bg-primary/10 text-primary font-medium rounded-lg hover:bg-primary/20 transition-colors"
            >
              New Arrivals
            </Link>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}

// Desktop Mega Menu - Hover overlay
interface DesktopMegaMenuProps {
  isOpen: boolean;
  category: Category | null;
  storeSlug: string;
  theme: ThemeConfig;
  onClose: () => void;
}

export function DesktopMegaMenu({
  isOpen,
  category,
  storeSlug,
  theme,
  onClose,
}: DesktopMegaMenuProps) {
  if (!category || !isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        className="absolute top-full left-0 right-0 z-50"
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.15 }}
        onMouseLeave={onClose}
      >
        <div className="container mx-auto px-4">
          <div className="bg-background border border-border rounded-b-xl shadow-2xl p-6 mt-0">
            <div className="grid grid-cols-4 gap-8">
              {/* Subcategories */}
              <div className="col-span-2">
                <h3
                  className="text-lg font-semibold mb-4 flex items-center gap-2"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  {category.icon && <span className="text-xl">{category.icon}</span>}
                  {category.name}
                </h3>
                <div className="grid grid-cols-2 gap-x-8 gap-y-2">
                  <Link
                    to={`/store/${storeSlug}/category/${category.slug}`}
                    className="text-sm font-medium text-primary hover:underline py-1"
                    onClick={onClose}
                  >
                    View All {category.name}
                  </Link>
                  {category.children?.filter(c => c.show_in_mega_menu !== false).map((child) => (
                    <Link
                      key={child.id}
                      to={`/store/${storeSlug}/category/${child.slug}`}
                      className="text-sm text-muted-foreground hover:text-foreground py-1 transition-colors flex items-center gap-1.5"
                      onClick={onClose}
                    >
                      {child.icon && <span>{child.icon}</span>}
                      {child.name}
                    </Link>
                  ))}
                </div>
              </div>

              {/* Featured Image */}
              <div className="col-span-2">
                {category.image_url ? (
                  <Link
                    to={`/store/${storeSlug}/category/${category.slug}`}
                    onClick={onClose}
                    className="block relative aspect-[2/1] overflow-hidden rounded-lg group"
                  >
                    <img
                      src={category.image_url}
                      alt={category.name}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-black/40 to-transparent" />
                    <div className="absolute bottom-4 left-4 text-white">
                      <p className="text-sm font-medium mb-1">Shop Now</p>
                      <p className="text-xl font-bold flex items-center gap-2" style={{ fontFamily: 'var(--font-display)' }}>
                        {category.icon && <span>{category.icon}</span>}
                        {category.name}
                      </p>
                    </div>
                  </Link>
                ) : (
                  <div className="aspect-[2/1] bg-muted rounded-lg flex items-center justify-center">
                    <Grid3X3 className="h-12 w-12 text-muted-foreground/30" />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
