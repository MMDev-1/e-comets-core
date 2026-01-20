// Fashion Categories Grid
import { Link } from 'react-router-dom';
import { Category } from '@/themes/types';

interface FashionCategoriesProps {
  categories: Category[];
  storeSlug: string;
}

export function FashionCategories({ categories, storeSlug }: FashionCategoriesProps) {
  if (categories.length === 0) return null;

  return (
    <section className="py-16 px-4">
      <div className="container mx-auto">
        <h2 className="text-2xl md:text-3xl font-bold text-center mb-12 tracking-tight uppercase">
          Shop by Category
        </h2>

        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
          {categories.map((category) => (
            <Link
              key={category.id}
              to={`/store/${storeSlug}/category/${category.slug}`}
              className="group relative aspect-[3/4] overflow-hidden bg-muted"
            >
              {/* Category Image */}
              {category.image ? (
                <img
                  src={category.image}
                  alt={category.name}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-muted to-muted-foreground/20" />
              )}

              {/* Overlay */}
              <div className="absolute inset-0 bg-foreground/20 group-hover:bg-foreground/30 transition-colors" />

              {/* Category Name */}
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-background text-lg md:text-xl font-semibold tracking-wider uppercase text-center px-4">
                  {category.name}
                </span>
              </div>

              {/* Hover Line */}
              <div className="absolute bottom-0 left-0 right-0 h-1 bg-background transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300" />
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
