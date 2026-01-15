import { Link } from 'react-router-dom';
import { ArrowRight, ChevronRight } from 'lucide-react';
import { ThemeConfig } from '@/lib/themes';

interface Category {
  id: string;
  name: string;
  slug: string;
  image_url?: string | null;
}

interface CategorySectionProps {
  categories: Category[];
  storeSlug: string;
  onCategorySelect: (id: string) => void;
  theme: ThemeConfig;
}

export function CategorySection({ categories, storeSlug, onCategorySelect, theme }: CategorySectionProps) {
  if (categories.length === 0) return null;

  const getCategoryStyles = () => {
    switch (theme.id) {
      case 'cosmetics':
        return 'rounded-3xl bg-gradient-to-br from-muted to-card p-8 text-center hover:shadow-xl';
      case 'electronics':
        return 'rounded-xl bg-card/50 backdrop-blur border border-border/50 p-6 hover:border-primary/50';
      case 'fashion':
        return 'aspect-[3/4] relative overflow-hidden group';
      case 'food':
        return 'rounded-2xl bg-card shadow-sm p-4 hover:shadow-lg border border-border/50';
      case 'toys':
        return 'rounded-3xl bg-gradient-to-br from-secondary to-muted p-6 text-center hover:scale-105 transition-transform';
      default:
        return 'rounded-xl bg-card border border-border p-4 hover:border-primary/50';
    }
  };

  const renderCategory = (category: Category, index: number) => {
    if (theme.id === 'fashion') {
      const images = [
        'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&h=600&fit=crop',
        'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=400&h=600&fit=crop',
        'https://images.unsplash.com/photo-1539109136881-3be0616acf4b?w=400&h=600&fit=crop',
        'https://images.unsplash.com/photo-1552374196-1ab2a1c593e8?w=400&h=600&fit=crop',
      ];
      return (
        <button
          key={category.id}
          onClick={() => onCategorySelect(category.id)}
          className={getCategoryStyles()}
        >
          <img 
            src={category.image_url || images[index % images.length]} 
            alt={category.name}
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-foreground/90 via-foreground/20 to-transparent" />
          <div className="absolute bottom-0 left-0 right-0 p-6">
            <h3 
              className="text-xl font-semibold text-background mb-2"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {category.name}
            </h3>
            <span className="inline-flex items-center text-sm text-background/80 group-hover:text-background transition-colors">
              Shop Now <ArrowRight className="ml-2 h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </span>
          </div>
        </button>
      );
    }

    if (theme.id === 'cosmetics') {
      const emojis = ['💄', '✨', '🌸', '💅', '🧴', '💋'];
      return (
        <button
          key={category.id}
          onClick={() => onCategorySelect(category.id)}
          className={getCategoryStyles()}
        >
          <div className="text-4xl mb-4">{emojis[index % emojis.length]}</div>
          <h3 
            className="text-lg font-semibold text-foreground mb-2"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {category.name}
          </h3>
          <span className="text-sm text-primary flex items-center justify-center gap-1">
            Explore <ChevronRight className="h-4 w-4" />
          </span>
        </button>
      );
    }

    if (theme.id === 'electronics') {
      return (
        <button
          key={category.id}
          onClick={() => onCategorySelect(category.id)}
          className={getCategoryStyles()}
        >
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-foreground mb-1" style={{ fontFamily: 'var(--font-display)' }}>
                {category.name}
              </h3>
              <span className="text-sm text-primary">View products →</span>
            </div>
            <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center">
              <span className="text-2xl">📱</span>
            </div>
          </div>
        </button>
      );
    }

    if (theme.id === 'food') {
      const images = [
        'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=200&h=200&fit=crop',
        'https://images.unsplash.com/photo-1567306226416-28f0efdc88ce?w=200&h=200&fit=crop',
        'https://images.unsplash.com/photo-1565958011703-44f9829ba187?w=200&h=200&fit=crop',
        'https://images.unsplash.com/photo-1482049016gy8u?w=200&h=200&fit=crop',
      ];
      return (
        <button
          key={category.id}
          onClick={() => onCategorySelect(category.id)}
          className={getCategoryStyles()}
        >
          <div className="flex items-center gap-4">
            <img 
              src={category.image_url || images[index % images.length]} 
              alt={category.name}
              className="h-16 w-16 rounded-full object-cover"
            />
            <div className="text-left">
              <h3 className="font-semibold text-foreground" style={{ fontFamily: 'var(--font-display)' }}>
                {category.name}
              </h3>
              <span className="text-sm text-muted-foreground">View all</span>
            </div>
          </div>
        </button>
      );
    }

    if (theme.id === 'toys') {
      const colors = ['from-purple-400/30', 'from-yellow-400/30', 'from-blue-400/30', 'from-pink-400/30', 'from-green-400/30'];
      const emojis = ['🧸', '🎮', '🎨', '🚀', '🎪', '🎭'];
      return (
        <button
          key={category.id}
          onClick={() => onCategorySelect(category.id)}
          className={`rounded-3xl bg-gradient-to-br ${colors[index % colors.length]} to-muted p-6 text-center hover:scale-105 transition-transform`}
        >
          <div className="text-5xl mb-3">{emojis[index % emojis.length]}</div>
          <h3 
            className="font-bold text-foreground text-lg"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {category.name}
          </h3>
        </button>
      );
    }

    // Default
    return (
      <button
        key={category.id}
        onClick={() => onCategorySelect(category.id)}
        className={getCategoryStyles()}
      >
        <h3 className="font-semibold text-foreground" style={{ fontFamily: 'var(--font-display)' }}>
          {category.name}
        </h3>
        <span className="text-sm text-muted-foreground mt-1 flex items-center">
          Shop now <ChevronRight className="h-4 w-4 ml-1" />
        </span>
      </button>
    );
  };

  const getGridCols = () => {
    switch (theme.id) {
      case 'fashion':
        return 'grid-cols-2 md:grid-cols-4';
      case 'electronics':
        return 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3';
      case 'food':
        return 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4';
      default:
        return 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4';
    }
  };

  return (
    <section className="py-12 md:py-16">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 
              className="text-2xl md:text-3xl font-bold text-foreground"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Shop by Category
            </h2>
            <p className="text-muted-foreground mt-1">Find exactly what you're looking for</p>
          </div>
        </div>
        <div className={`grid ${getGridCols()} gap-4 md:gap-6`}>
          {categories.slice(0, 8).map((category, index) => renderCategory(category, index))}
        </div>
      </div>
    </section>
  );
}
