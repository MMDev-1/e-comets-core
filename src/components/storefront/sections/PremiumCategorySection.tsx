import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ChevronRight, ArrowRight } from 'lucide-react';
import { MerchantThemeConfig } from '@/lib/themeConfig';
import { cn } from '@/lib/utils';

interface Category {
  id: string;
  name: string;
  slug: string;
  image_url?: string | null;
  description?: string | null;
}

interface PremiumCategorySectionProps {
  categories: Category[];
  storeSlug: string;
  onCategorySelect?: (categoryId: string) => void;
  themeConfig?: MerchantThemeConfig;
  title?: string;
  subtitle?: string;
  layout?: 'grid' | 'carousel' | 'featured';
}

export function PremiumCategorySection({
  categories,
  storeSlug,
  onCategorySelect,
  themeConfig,
  title = 'Shop by Category',
  subtitle,
  layout = 'grid',
}: PremiumCategorySectionProps) {
  if (categories.length === 0) return null;

  const displayCategories = categories.slice(0, 6);
  const borderRadius = themeConfig?.layout.borderRadius || 'medium';
  
  const radiusClasses = {
    none: 'rounded-none',
    small: 'rounded-sm',
    medium: 'rounded-lg',
    large: 'rounded-2xl',
    full: 'rounded-3xl',
  };

  // Featured layout - 1 large + 4 small
  if (layout === 'featured' && displayCategories.length >= 5) {
    return (
      <section className="py-12 md:py-16 lg:py-20">
        <div className="container mx-auto px-4">
          {/* Section Header */}
          <motion.div 
            className="text-center mb-10 md:mb-14"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            {subtitle && (
              <span className="text-xs uppercase tracking-[0.3em] text-muted-foreground mb-2 block">
                {subtitle}
              </span>
            )}
            <h2 className="text-2xl md:text-3xl lg:text-4xl font-display font-medium">
              {title}
            </h2>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {/* Large Featured Category */}
            <motion.div
              className="col-span-2 row-span-2"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <Link
                to={`/store/${storeSlug}/category/${displayCategories[0].slug}`}
                className={cn(
                  'group relative block h-full min-h-[400px] overflow-hidden',
                  radiusClasses[borderRadius as keyof typeof radiusClasses]
                )}
              >
                <div 
                  className="absolute inset-0 bg-muted bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
                  style={{ 
                    backgroundImage: displayCategories[0].image_url 
                      ? `url(${displayCategories[0].image_url})` 
                      : undefined 
                  }}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
                <div className="absolute inset-0 flex flex-col justify-end p-6 md:p-8">
                  <h3 className="text-2xl md:text-3xl font-display font-medium text-white mb-2">
                    {displayCategories[0].name}
                  </h3>
                  <div className="flex items-center text-white/80 text-sm uppercase tracking-widest group-hover:text-white transition-colors">
                    Shop Now
                    <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-2 transition-transform" />
                  </div>
                </div>
              </Link>
            </motion.div>

            {/* Smaller Categories */}
            {displayCategories.slice(1, 5).map((category, index) => (
              <motion.div
                key={category.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: (index + 1) * 0.1 }}
              >
                <Link
                  to={`/store/${storeSlug}/category/${category.slug}`}
                  className={cn(
                    'group relative block aspect-square overflow-hidden',
                    radiusClasses[borderRadius as keyof typeof radiusClasses]
                  )}
                >
                  <div 
                    className="absolute inset-0 bg-muted bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
                    style={{ 
                      backgroundImage: category.image_url 
                        ? `url(${category.image_url})` 
                        : undefined 
                    }}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
                  <div className="absolute inset-0 flex flex-col justify-end p-4">
                    <h3 className="text-lg font-display font-medium text-white">
                      {category.name}
                    </h3>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // Default grid layout
  return (
    <section className="py-12 md:py-16 lg:py-20 bg-muted/30">
      <div className="container mx-auto px-4">
        {/* Section Header */}
        <motion.div 
          className="text-center mb-10 md:mb-14"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          {subtitle && (
            <span className="text-xs uppercase tracking-[0.3em] text-muted-foreground mb-2 block">
              {subtitle}
            </span>
          )}
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-display font-medium">
            {title}
          </h2>
        </motion.div>

        {/* Category Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 md:gap-6">
          {displayCategories.map((category, index) => (
            <motion.div
              key={category.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
            >
              <Link
                to={`/store/${storeSlug}/category/${category.slug}`}
                onClick={() => onCategorySelect?.(category.id)}
                className="group block text-center"
              >
                {/* Category Image */}
                <div className={cn(
                  'relative aspect-square mb-4 overflow-hidden bg-muted',
                  radiusClasses[borderRadius as keyof typeof radiusClasses]
                )}>
                  {category.image_url ? (
                    <img 
                      src={category.image_url} 
                      alt={category.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-4xl">
                      🛍️
                    </div>
                  )}
                  
                  {/* Hover Overlay */}
                  <div className="absolute inset-0 bg-primary/0 group-hover:bg-primary/10 transition-colors duration-300" />
                </div>

                {/* Category Name */}
                <h3 className="text-sm md:text-base font-medium text-foreground group-hover:text-primary transition-colors">
                  {category.name}
                </h3>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
