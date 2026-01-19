// V2 Category Grid - Image cards with hover effects
import React from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface Category {
  id: string;
  name: string;
  slug: string;
  image?: string;
  productCount?: number;
  description?: string;
}

export interface V2CategoryGridProps {
  title?: string;
  subtitle?: string;
  categories: Category[];
  columns?: 2 | 3 | 4 | 6;
  layout?: 'square' | 'portrait' | 'landscape';
  showProductCount?: boolean;
  showDescription?: boolean;
  overlayStyle?: 'gradient' | 'solid' | 'none';
  className?: string;
}

export function V2CategoryGrid({
  title,
  subtitle,
  categories = [],
  columns = 4,
  layout = 'square',
  showProductCount = true,
  showDescription = false,
  overlayStyle = 'gradient',
  className,
}: V2CategoryGridProps) {
  // Safety check: ensure categories is always an array
  const safeCategories = Array.isArray(categories) ? categories : [];
  const columnClasses = {
    2: 'grid-cols-1 sm:grid-cols-2',
    3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4',
    6: 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-6',
  };

  const aspectClasses = {
    square: 'aspect-square',
    portrait: 'aspect-[3/4]',
    landscape: 'aspect-[4/3]',
  };

  const overlayClasses = {
    gradient: 'bg-gradient-to-t from-black/70 via-black/20 to-transparent',
    solid: 'bg-black/40',
    none: '',
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <section className={cn('py-8 md:py-12', className)}>
      {/* Header */}
      {(title || subtitle) && (
        <div className="text-center mb-8 md:mb-12">
          {title && (
            <motion.h2
              className="text-2xl md:text-3xl lg:text-4xl font-bold text-foreground"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
            >
              {title}
            </motion.h2>
          )}
          {subtitle && (
            <motion.p
              className="text-muted-foreground mt-2 max-w-2xl mx-auto"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.1 }}
            >
              {subtitle}
            </motion.p>
          )}
        </div>
      )}

      {/* Grid */}
      <motion.div
        className={cn('grid gap-4 md:gap-6', columnClasses[columns])}
        variants={containerVariants}
        initial="hidden"
        animate="visible"
      >
        {safeCategories.map((category) => (
          <motion.a
            key={category.id}
            href={`/collections/${category.slug}`}
            className={cn(
              'group relative overflow-hidden rounded-lg',
              aspectClasses[layout]
            )}
            variants={itemVariants}
          >
            {/* Background Image */}
            <div className="absolute inset-0">
              <motion.img
                src={category.image || '/placeholder.svg'}
                alt={category.name}
                className="w-full h-full object-cover"
                whileHover={{ scale: 1.08 }}
                transition={{ duration: 0.6 }}
              />
            </div>

            {/* Overlay */}
            <div
              className={cn(
                'absolute inset-0 transition-opacity',
                overlayClasses[overlayStyle],
                overlayStyle !== 'none' && 'group-hover:opacity-80'
              )}
            />

            {/* Content */}
            <div className="absolute inset-0 p-4 md:p-6 flex flex-col justify-end">
              <motion.div
                initial={{ y: 10, opacity: 0.8 }}
                whileHover={{ y: 0, opacity: 1 }}
                transition={{ duration: 0.3 }}
              >
                <h3 className="text-lg md:text-xl font-semibold text-white mb-1">
                  {category.name}
                </h3>
                {showProductCount && category.productCount !== undefined && (
                  <p className="text-sm text-white/80">
                    {category.productCount} Products
                  </p>
                )}
                {showDescription && category.description && (
                  <p className="text-sm text-white/80 line-clamp-2 mt-1">
                    {category.description}
                  </p>
                )}
                <div className="flex items-center text-white mt-2 opacity-0 group-hover:opacity-100 transition-opacity">
                  <span className="text-sm font-medium">Shop Now</span>
                  <ArrowRight className="h-4 w-4 ml-1 transform group-hover:translate-x-1 transition-transform" />
                </div>
              </motion.div>
            </div>
          </motion.a>
        ))}
      </motion.div>
    </section>
  );
}
