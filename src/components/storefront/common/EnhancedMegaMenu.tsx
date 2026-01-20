// Enhanced Mega Menu with Parent/Child Hover Navigation
import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Category, ThemeId } from '@/themes/types';
import { cn } from '@/lib/utils';
import { ChevronRight, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface EnhancedMegaMenuProps {
  open: boolean;
  onClose: () => void;
  categories: Category[];
  storeSlug: string;
  themeId?: ThemeId;
}

export function EnhancedMegaMenu({ 
  open, 
  onClose, 
  categories, 
  storeSlug,
  themeId = 'fashion'
}: EnhancedMegaMenuProps) {
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<number | null>(null);

  // Build parent/child hierarchy
  const parentCategories = categories.filter(c => !c.parentId);
  const getChildren = (parentId: string) => categories.filter(c => c.parentId === parentId);

  // Handle hover with delay to prevent flickering
  const handleMouseEnter = (categoryId: string) => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setActiveCategory(categoryId);
  };

  const handleMouseLeave = () => {
    timeoutRef.current = window.setTimeout(() => {
      setActiveCategory(null);
    }, 150);
  };

  // Close on escape
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    if (open) {
      document.addEventListener('keydown', handleEscape);
      return () => document.removeEventListener('keydown', handleEscape);
    }
  }, [open, onClose]);

  // Close on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        onClose();
      }
    };
    if (open) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [open, onClose]);

  if (!open) return null;

  const activeChildren = activeCategory ? getChildren(activeCategory) : [];
  const activeCategoryData = categories.find(c => c.id === activeCategory);

  return (
    <div className="fixed inset-0 z-50">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-black/30" onClick={onClose} />
      
      {/* Menu Container */}
      <div 
        ref={menuRef}
        className="absolute left-0 right-0 top-0 bg-background shadow-2xl animate-in slide-in-from-top-2 duration-300"
      >
        <div className="container mx-auto px-4">
          {/* Header */}
          <div className="flex items-center justify-between py-4 border-b">
            <h2 className="text-lg font-semibold uppercase tracking-wider">Shop by Category</h2>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="h-5 w-5" />
            </Button>
          </div>

          {/* Menu Content */}
          <div className="flex min-h-[400px]">
            {/* Parent Categories - Left Column */}
            <div className="w-64 border-r py-4 flex-shrink-0">
              <nav className="space-y-1">
                {parentCategories.map((category) => {
                  const children = getChildren(category.id);
                  const isActive = activeCategory === category.id;
                  
                  return (
                    <div
                      key={category.id}
                      onMouseEnter={() => handleMouseEnter(category.id)}
                      onMouseLeave={handleMouseLeave}
                    >
                      <Link
                        to={`/store/${storeSlug}/category/${category.slug}`}
                        onClick={onClose}
                        className={cn(
                          "flex items-center justify-between px-4 py-3 text-sm font-medium transition-colors",
                          isActive 
                            ? "bg-muted text-foreground" 
                            : "hover:bg-muted/50 text-foreground/80"
                        )}
                      >
                        <span>{category.name}</span>
                        {children.length > 0 && (
                          <ChevronRight className={cn(
                            "h-4 w-4 transition-transform",
                            isActive && "translate-x-1"
                          )} />
                        )}
                      </Link>
                    </div>
                  );
                })}
              </nav>
              
              {/* View All Link */}
              <div className="mt-4 pt-4 border-t px-4">
                <Link
                  to={`/store/${storeSlug}/products`}
                  onClick={onClose}
                  className="text-sm font-medium text-primary hover:underline"
                >
                  View All Products →
                </Link>
              </div>
            </div>

            {/* Child Categories / Featured - Right Content */}
            <div 
              className="flex-1 py-6 px-8"
              onMouseEnter={() => {
                if (timeoutRef.current) clearTimeout(timeoutRef.current);
              }}
              onMouseLeave={handleMouseLeave}
            >
              {activeChildren.length > 0 ? (
                <div>
                  <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-4">
                    {activeCategoryData?.name}
                  </h3>
                  <div className="grid grid-cols-3 lg:grid-cols-4 gap-6">
                    {activeChildren.map((child) => (
                      <Link
                        key={child.id}
                        to={`/store/${storeSlug}/category/${child.slug}`}
                        onClick={onClose}
                        className="group"
                      >
                        <div className="aspect-square bg-muted rounded-lg overflow-hidden mb-3">
                          {child.image ? (
                            <img
                              src={child.image}
                              alt={child.name}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-muted to-muted-foreground/10">
                              <span className="text-3xl font-bold text-muted-foreground/30">
                                {child.name.charAt(0)}
                              </span>
                            </div>
                          )}
                        </div>
                        <p className="text-sm font-medium group-hover:text-primary transition-colors">
                          {child.name}
                        </p>
                        {child.productCount !== undefined && (
                          <p className="text-xs text-muted-foreground">
                            {child.productCount} products
                          </p>
                        )}
                      </Link>
                    ))}
                  </div>
                </div>
              ) : activeCategory ? (
                <div className="flex items-center justify-center h-full">
                  <div className="text-center">
                    {activeCategoryData?.image && (
                      <img
                        src={activeCategoryData.image}
                        alt={activeCategoryData.name}
                        className="w-64 h-64 object-cover rounded-lg mx-auto mb-4"
                      />
                    )}
                    <Link
                      to={`/store/${storeSlug}/category/${activeCategoryData?.slug}`}
                      onClick={onClose}
                      className="inline-block"
                    >
                      <Button>Shop {activeCategoryData?.name}</Button>
                    </Link>
                  </div>
                </div>
              ) : (
                // Default state - show featured categories grid
                <div>
                  <h3 className="text-sm font-semibold uppercase tracking-wider text-muted-foreground mb-4">
                    Featured Categories
                  </h3>
                  <div className="grid grid-cols-4 gap-6">
                    {parentCategories.slice(0, 8).map((category) => (
                      <Link
                        key={category.id}
                        to={`/store/${storeSlug}/category/${category.slug}`}
                        onClick={onClose}
                        className="group"
                      >
                        <div className="aspect-square bg-muted rounded-lg overflow-hidden mb-3">
                          {category.image ? (
                            <img
                              src={category.image}
                              alt={category.name}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-muted to-muted-foreground/10">
                              <span className="text-3xl font-bold text-muted-foreground/30">
                                {category.name.charAt(0)}
                              </span>
                            </div>
                          )}
                        </div>
                        <p className="text-sm font-medium group-hover:text-primary transition-colors text-center">
                          {category.name}
                        </p>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
