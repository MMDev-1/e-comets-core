// V2 Age Filter - Toys & Baby product filter by age range
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Baby, Users, Sparkles, GraduationCap, Heart, Star } from 'lucide-react';

interface AgeRange {
  id: string;
  label: string;
  shortLabel: string;
  minAge: number;
  maxAge?: number;
  icon: React.ReactNode;
  description: string;
  productCount?: number;
  color: string;
  image?: string;
}

export interface V2AgeFilterProps {
  title?: string;
  subtitle?: string;
  ageRanges?: AgeRange[];
  layout?: 'horizontal' | 'vertical' | 'cards';
  showCounts?: boolean;
  showDescriptions?: boolean;
  onSelectAge?: (ageRange: AgeRange) => void;
  selectedAgeId?: string;
  className?: string;
}

const defaultAgeRanges: AgeRange[] = [
  {
    id: 'newborn',
    label: '0-6 months',
    shortLabel: 'Newborn',
    minAge: 0,
    maxAge: 0.5,
    icon: <Baby className="h-6 w-6" />,
    description: 'Safe toys for the littlest ones',
    productCount: 45,
    color: 'bg-pink-100 text-pink-700 border-pink-200',
    image: 'https://images.unsplash.com/photo-1555252333-9f8e92e65df9?w=300',
  },
  {
    id: 'infant',
    label: '6-12 months',
    shortLabel: 'Infant',
    minAge: 0.5,
    maxAge: 1,
    icon: <Heart className="h-6 w-6" />,
    description: 'Sensory and developmental toys',
    productCount: 62,
    color: 'bg-purple-100 text-purple-700 border-purple-200',
    image: 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=300',
  },
  {
    id: 'toddler',
    label: '1-3 years',
    shortLabel: 'Toddler',
    minAge: 1,
    maxAge: 3,
    icon: <Sparkles className="h-6 w-6" />,
    description: 'Active play and learning toys',
    productCount: 128,
    color: 'bg-blue-100 text-blue-700 border-blue-200',
    image: 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?w=300',
  },
  {
    id: 'preschool',
    label: '3-5 years',
    shortLabel: 'Preschool',
    minAge: 3,
    maxAge: 5,
    icon: <Star className="h-6 w-6" />,
    description: 'Creative and imaginative play',
    productCount: 156,
    color: 'bg-yellow-100 text-yellow-700 border-yellow-200',
    image: 'https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?w=300',
  },
  {
    id: 'kids',
    label: '5-8 years',
    shortLabel: 'Kids',
    minAge: 5,
    maxAge: 8,
    icon: <Users className="h-6 w-6" />,
    description: 'Games and building sets',
    productCount: 189,
    color: 'bg-green-100 text-green-700 border-green-200',
    image: 'https://images.unsplash.com/photo-1558060370-d644479cb6f7?w=300',
  },
  {
    id: 'tweens',
    label: '8+ years',
    shortLabel: 'Tweens',
    minAge: 8,
    icon: <GraduationCap className="h-6 w-6" />,
    description: 'Advanced toys and STEM kits',
    productCount: 134,
    color: 'bg-orange-100 text-orange-700 border-orange-200',
    image: 'https://images.unsplash.com/photo-1587654780291-39c9404d746b?w=300',
  },
];

export function V2AgeFilter({
  title = 'Shop by Age',
  subtitle = 'Find the perfect toy for every stage',
  ageRanges = defaultAgeRanges,
  layout = 'cards',
  showCounts = true,
  showDescriptions = true,
  onSelectAge,
  selectedAgeId,
  className,
}: V2AgeFilterProps) {
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const handleSelect = (ageRange: AgeRange) => {
    onSelectAge?.(ageRange);
  };

  const renderHorizontal = () => (
    <div className="flex flex-wrap justify-center gap-3">
      {ageRanges.map((age, index) => (
        <motion.button
          key={age.id}
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: index * 0.05 }}
          onClick={() => handleSelect(age)}
          className={cn(
            'flex items-center gap-2 px-4 py-3 rounded-full border-2 transition-all',
            age.color,
            selectedAgeId === age.id
              ? 'ring-2 ring-offset-2 ring-primary scale-105'
              : 'hover:scale-105'
          )}
        >
          {age.icon}
          <span className="font-medium">{age.shortLabel}</span>
          {showCounts && age.productCount && (
            <Badge variant="secondary" className="ml-1">
              {age.productCount}
            </Badge>
          )}
        </motion.button>
      ))}
    </div>
  );

  const renderVertical = () => (
    <div className="max-w-md mx-auto space-y-3">
      {ageRanges.map((age, index) => (
        <motion.button
          key={age.id}
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ delay: index * 0.05 }}
          onClick={() => handleSelect(age)}
          className={cn(
            'w-full flex items-center gap-4 p-4 rounded-xl border-2 transition-all text-left',
            age.color,
            selectedAgeId === age.id
              ? 'ring-2 ring-offset-2 ring-primary'
              : 'hover:shadow-md'
          )}
        >
          <div className="p-3 rounded-full bg-background/50">{age.icon}</div>
          <div className="flex-1">
            <p className="font-bold">{age.label}</p>
            {showDescriptions && (
              <p className="text-sm opacity-80">{age.description}</p>
            )}
          </div>
          {showCounts && age.productCount && (
            <Badge variant="secondary">{age.productCount} items</Badge>
          )}
        </motion.button>
      ))}
    </div>
  );

  const renderCards = () => (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
      {ageRanges.map((age, index) => (
        <motion.button
          key={age.id}
          initial={{ opacity: 0, scale: 0.9 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ delay: index * 0.05 }}
          onClick={() => handleSelect(age)}
          onMouseEnter={() => setHoveredId(age.id)}
          onMouseLeave={() => setHoveredId(null)}
          className={cn(
            'group relative overflow-hidden rounded-2xl border-2 transition-all aspect-[3/4]',
            age.color,
            selectedAgeId === age.id
              ? 'ring-2 ring-offset-2 ring-primary scale-105'
              : 'hover:scale-105 hover:shadow-lg'
          )}
        >
          {/* Background Image */}
          {age.image && (
            <div className="absolute inset-0 opacity-20">
              <img
                src={age.image}
                alt=""
                className="w-full h-full object-cover"
              />
            </div>
          )}

          {/* Content */}
          <div className="relative h-full flex flex-col items-center justify-center p-4 text-center">
            <motion.div
              animate={{
                scale: hoveredId === age.id ? 1.2 : 1,
                y: hoveredId === age.id ? -5 : 0,
              }}
              className="mb-3"
            >
              {age.icon}
            </motion.div>

            <p className="font-bold text-lg mb-1">{age.shortLabel}</p>
            <p className="text-sm opacity-80">{age.label}</p>

            {showDescriptions && (
              <motion.p
                initial={{ opacity: 0, height: 0 }}
                animate={{
                  opacity: hoveredId === age.id ? 1 : 0,
                  height: hoveredId === age.id ? 'auto' : 0,
                }}
                className="text-xs mt-2 overflow-hidden"
              >
                {age.description}
              </motion.p>
            )}

            {showCounts && age.productCount && (
              <Badge
                variant="secondary"
                className="mt-3 bg-background/80"
              >
                {age.productCount} items
              </Badge>
            )}
          </div>
        </motion.button>
      ))}
    </div>
  );

  return (
    <section className={cn('py-16', className)}>
      <div className="container mx-auto px-4">
        {/* Header */}
        {(title || subtitle) && (
          <motion.div
            className="text-center mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            {subtitle && (
              <p className="text-sm font-medium text-primary mb-2 uppercase tracking-wider">
                {subtitle}
              </p>
            )}
            {title && (
              <h2 className="text-3xl md:text-4xl font-bold">{title}</h2>
            )}
          </motion.div>
        )}

        {/* Content */}
        {layout === 'horizontal' && renderHorizontal()}
        {layout === 'vertical' && renderVertical()}
        {layout === 'cards' && renderCards()}

        {/* Shop All Button */}
        <motion.div
          className="text-center mt-10"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <Button variant="outline" size="lg" onClick={() => onSelectAge?.({ id: 'all' } as AgeRange)}>
            Shop All Ages
          </Button>
        </motion.div>
      </div>
    </section>
  );
}

export default V2AgeFilter;
