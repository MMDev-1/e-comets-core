// Fashion Product Grid with Minimal Cards
import { Link } from 'react-router-dom';
import { Product } from '@/themes/types';
import { FashionProductCard } from './FashionProductCard';

interface FashionProductGridProps {
  products: Product[];
  storeSlug: string;
  title?: string;
  columns?: 2 | 3 | 4;
}

export function FashionProductGrid({ 
  products, 
  storeSlug, 
  title = 'Products',
  columns = 4 
}: FashionProductGridProps) {
  if (products.length === 0) {
    return (
      <section className="py-16 px-4">
        <div className="container mx-auto text-center">
          <h2 className="text-2xl font-bold mb-4">{title}</h2>
          <p className="text-muted-foreground">No products available yet.</p>
        </div>
      </section>
    );
  }

  const gridCols = {
    2: 'grid-cols-2',
    3: 'grid-cols-2 md:grid-cols-3',
    4: 'grid-cols-2 md:grid-cols-3 lg:grid-cols-4',
  };

  return (
    <section className="py-16 px-4">
      <div className="container mx-auto">
        <div className="flex items-center justify-between mb-10">
          <h2 className="text-2xl md:text-3xl font-bold tracking-tight uppercase">
            {title}
          </h2>
          <Link 
            to={`/store/${storeSlug}/products`}
            className="text-sm font-medium underline underline-offset-4 hover:opacity-70"
          >
            View All
          </Link>
        </div>

        <div className={`grid ${gridCols[columns]} gap-4 md:gap-6`}>
          {products.map((product) => (
            <FashionProductCard
              key={product.id}
              product={product}
              storeSlug={storeSlug}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
