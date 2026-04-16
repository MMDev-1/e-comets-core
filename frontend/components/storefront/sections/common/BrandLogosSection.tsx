import { ThemeId } from '@/themes/types';

interface BrandLogosSectionProps {
  themeId: ThemeId;
  settings?: Record<string, unknown>;
}

export function BrandLogosSection({ 
  themeId,
  settings = {}
}: BrandLogosSectionProps) {
  const title = (settings.title as string) || 'Featured Brands';
  const brands = ['Apple', 'Samsung', 'Sony', 'LG', 'Microsoft', 'Dell'];
  
  return (
    <section className="py-12 px-4 bg-muted/30">
      <div className="container mx-auto">
        <h3 className="text-sm uppercase tracking-wider text-center text-muted-foreground mb-8">
          {title}
        </h3>
        <div className="flex flex-wrap justify-center gap-8 md:gap-16">
          {brands.map((brand, i) => (
            <div 
              key={i} 
              className="text-muted-foreground/50 font-bold text-xl tracking-wide hover:text-foreground transition-colors cursor-pointer"
            >
              {brand}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
