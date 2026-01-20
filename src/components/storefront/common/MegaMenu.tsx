// Mega Menu - Full-width Category Navigation
import { Link } from 'react-router-dom';
import { Sheet, SheetContent } from '@/components/ui/sheet';
import { Category } from '@/themes/types';
import { X } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface MegaMenuProps {
  open: boolean;
  onClose: () => void;
  categories: Category[];
  storeSlug: string;
}

export function MegaMenu({ open, onClose, categories, storeSlug }: MegaMenuProps) {
  return (
    <Sheet open={open} onOpenChange={onClose}>
      <SheetContent side="top" className="h-auto max-h-[80vh] p-0">
        <div className="container mx-auto px-4 py-8">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-2xl font-bold">Categories</h2>
            <Button variant="ghost" size="icon" onClick={onClose}>
              <X className="h-6 w-6" />
            </Button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {categories.map((category) => (
              <Link
                key={category.id}
                to={`/store/${storeSlug}/category/${category.slug}`}
                onClick={onClose}
                className="group"
              >
                <div className="aspect-square bg-muted overflow-hidden mb-3">
                  {category.image ? (
                    <img
                      src={category.image}
                      alt={category.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-muted to-muted-foreground/20 flex items-center justify-center">
                      <span className="text-4xl font-bold text-muted-foreground/30">
                        {category.name.charAt(0)}
                      </span>
                    </div>
                  )}
                </div>
                <h3 className="font-medium text-center group-hover:underline">
                  {category.name}
                </h3>
                {category.productCount !== undefined && (
                  <p className="text-sm text-muted-foreground text-center">
                    {category.productCount} products
                  </p>
                )}
              </Link>
            ))}
          </div>

          <div className="mt-8 text-center">
            <Link
              to={`/store/${storeSlug}/products`}
              onClick={onClose}
              className="text-sm font-medium underline underline-offset-4 hover:opacity-70"
            >
              View All Products
            </Link>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
