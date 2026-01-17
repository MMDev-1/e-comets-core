// Materials Story Section (Jewelry)
// Showcase craftsmanship and materials

import React from 'react';
import { Sparkles, Award, Shield, Heart } from 'lucide-react';
import { cn } from '@/lib/utils';

interface MaterialsStoryProps {
  settings: {
    title?: string;
    subtitle?: string;
    materials?: Array<{
      name: string;
      description: string;
      image: string;
      icon?: string;
    }>;
    style?: 'grid' | 'timeline' | 'cards';
  };
  isEditing?: boolean;
  onSelect?: () => void;
}

const iconMap: Record<string, React.ElementType> = {
  Sparkles,
  Award,
  Shield,
  Heart,
};

const demoMaterials = [
  {
    name: '18K Gold',
    description: 'Responsibly sourced and hand-finished to perfection',
    image: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=400',
    icon: 'Sparkles',
  },
  {
    name: 'Conflict-Free Diamonds',
    description: 'Ethically sourced diamonds with certified origin',
    image: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400',
    icon: 'Award',
  },
  {
    name: 'Sterling Silver',
    description: 'Premium 925 sterling silver, polished by master craftsmen',
    image: 'https://images.unsplash.com/photo-1602751584552-8ba73aad10e1?w=400',
    icon: 'Shield',
  },
];

export function MaterialsStory({ settings, isEditing, onSelect }: MaterialsStoryProps) {
  const {
    title = 'Our Materials',
    subtitle = 'Only the finest materials, ethically sourced and expertly crafted',
    materials = demoMaterials,
    style = 'cards',
  } = settings;

  return (
    <section
      className={cn(
        'py-16 px-6 bg-muted/30',
        isEditing && 'cursor-pointer hover:ring-2 hover:ring-primary/50 transition-all'
      )}
      onClick={onSelect}
    >
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-2">{title}</h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">{subtitle}</p>
        </div>

        <div className={cn(
          'grid gap-8',
          style === 'grid' && 'grid-cols-1 md:grid-cols-3',
          style === 'cards' && 'grid-cols-1 md:grid-cols-3',
          style === 'timeline' && 'grid-cols-1 max-w-2xl mx-auto'
        )}>
          {materials.map((material, index) => {
            const Icon = iconMap[material.icon || 'Sparkles'] || Sparkles;
            
            return (
              <div
                key={index}
                className={cn(
                  'group',
                  style === 'cards' && 'bg-card border rounded-2xl overflow-hidden',
                  style === 'timeline' && 'flex gap-6 items-start'
                )}
              >
                {style === 'cards' && (
                  <>
                    <div className="aspect-[4/3] overflow-hidden">
                      <img
                        src={material.image}
                        alt={material.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                    <div className="p-6">
                      <div className="flex items-center gap-2 mb-2">
                        <Icon className="h-5 w-5 text-primary" />
                        <h3 className="font-semibold">{material.name}</h3>
                      </div>
                      <p className="text-sm text-muted-foreground">{material.description}</p>
                    </div>
                  </>
                )}

                {style === 'grid' && (
                  <div className="text-center">
                    <div className="w-20 h-20 rounded-full mx-auto mb-4 overflow-hidden">
                      <img
                        src={material.image}
                        alt={material.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <Icon className="h-6 w-6 text-primary mx-auto mb-2" />
                    <h3 className="font-semibold mb-1">{material.name}</h3>
                    <p className="text-sm text-muted-foreground">{material.description}</p>
                  </div>
                )}

                {style === 'timeline' && (
                  <>
                    <div className="flex flex-col items-center">
                      <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                        <Icon className="h-6 w-6 text-primary" />
                      </div>
                      {index < materials.length - 1 && (
                        <div className="w-px h-full bg-border mt-2" />
                      )}
                    </div>
                    <div className="flex-1 pb-8">
                      <img
                        src={material.image}
                        alt={material.name}
                        className="w-full aspect-video rounded-lg object-cover mb-4"
                      />
                      <h3 className="font-semibold mb-1">{material.name}</h3>
                      <p className="text-muted-foreground">{material.description}</p>
                    </div>
                  </>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default MaterialsStory;
