import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';

interface PromoCard {
  image: string;
  link?: string;
  title?: string;
  subtitle?: string;
}

interface PromoCardsSectionProps {
  settings?: Record<string, unknown>;
  storeSlug: string;
}

export function PromoCardsSection({ 
  settings = {},
  storeSlug
}: PromoCardsSectionProps) {
  const title = (settings.title as string) || '';
  const columns = (settings.columns as number) || 2;
  const cards = (settings.cards as PromoCard[]) || [];
  
  const gridColsClass = {
    2: 'grid-cols-1 md:grid-cols-2',
    3: 'grid-cols-1 md:grid-cols-3',
    4: 'grid-cols-2 md:grid-cols-4',
  };

  if (cards.length === 0) return null;
  
  return (
    <section className="py-8 px-4">
      <div className="container mx-auto">
        {title && (
          <h2 
            className="text-xl md:text-2xl font-bold text-center mb-6"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            {title}
          </h2>
        )}
        <div className={cn(
          "grid gap-4",
          gridColsClass[columns as keyof typeof gridColsClass] || gridColsClass[2]
        )}>
          {cards.map((card, idx) => {
            const content = (
              <div className="relative aspect-[4/3] overflow-hidden group rounded-lg">
                <img 
                  src={card.image} 
                  alt={card.title || `Promo ${idx + 1}`}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  onError={(e) => { (e.target as HTMLImageElement).src = '/placeholder.svg'; }}
                />
                {(card.title || card.subtitle) && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/30 group-hover:bg-black/40 transition-colors p-4 text-center">
                    {card.title && (
                      <h3 className="text-white font-bold text-lg md:text-xl uppercase tracking-wide mb-2">
                        {card.title}
                      </h3>
                    )}
                    {card.subtitle && (
                      <p className="text-white/90 text-sm">
                        {card.subtitle}
                      </p>
                    )}
                  </div>
                )}
              </div>
            );
            
            if (card.link) {
              return (
                <Link 
                  key={idx} 
                  to={`/store/${storeSlug}${card.link.startsWith('/') ? card.link : `/${card.link}`}`}
                  className="block"
                >
                  {content}
                </Link>
              );
            }
            
            return <div key={idx}>{content}</div>;
          })}
        </div>
      </div>
    </section>
  );
}
