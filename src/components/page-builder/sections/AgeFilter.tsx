// Age Filter Section (Kids)
// Filter products by age group

import React, { useState } from 'react';
import { Baby, User, GraduationCap } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface AgeFilterProps {
  settings: {
    title?: string;
    subtitle?: string;
    ageGroups?: Array<{
      name: string;
      range: string;
      icon: string;
      image: string;
      description: string;
    }>;
  };
  isEditing?: boolean;
  onSelect?: () => void;
}

const iconMap: Record<string, React.ElementType> = {
  Baby,
  User,
  GraduationCap,
};

const demoAgeGroups = [
  {
    name: 'Baby',
    range: '0-2 years',
    icon: 'Baby',
    image: 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=400',
    description: 'Safe and stimulating toys for your little one',
  },
  {
    name: 'Toddler',
    range: '2-5 years',
    icon: 'User',
    image: 'https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=400',
    description: 'Educational and fun for curious minds',
  },
  {
    name: 'Kid',
    range: '5-12 years',
    icon: 'GraduationCap',
    image: 'https://images.unsplash.com/photo-1485546246426-74dc88dec4d9?w=400',
    description: 'Adventure and learning for growing kids',
  },
];

export function AgeFilter({ settings, isEditing, onSelect }: AgeFilterProps) {
  const [selectedAge, setSelectedAge] = useState<string | null>(null);

  const {
    title = 'Shop by Age',
    subtitle = 'Find the perfect gift for every stage',
    ageGroups = demoAgeGroups,
  } = settings;

  return (
    <section
      className={cn(
        'py-16 px-6 bg-gradient-to-b from-primary/5 to-secondary/5',
        isEditing && 'cursor-pointer hover:ring-2 hover:ring-primary/50 transition-all'
      )}
      onClick={onSelect}
    >
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-2">{title}</h2>
          <p className="text-muted-foreground">{subtitle}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {ageGroups.map((group, index) => {
            const Icon = iconMap[group.icon] || User;
            const isSelected = selectedAge === group.name;

            return (
              <div
                key={index}
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedAge(isSelected ? null : group.name);
                }}
                className={cn(
                  'group cursor-pointer rounded-2xl overflow-hidden transition-all',
                  isSelected 
                    ? 'ring-4 ring-primary shadow-xl scale-105' 
                    : 'hover:shadow-lg hover:scale-[1.02]'
                )}
              >
                {/* Image */}
                <div className="relative aspect-[4/3] overflow-hidden">
                  <img
                    src={group.image}
                    alt={group.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  
                  {/* Age Badge */}
                  <div className="absolute top-4 left-4 bg-white rounded-full px-3 py-1 flex items-center gap-2">
                    <Icon className="h-4 w-4 text-primary" />
                    <span className="text-sm font-medium">{group.range}</span>
                  </div>
                </div>

                {/* Content */}
                <div className="p-6 bg-card">
                  <h3 className="text-xl font-bold mb-2">{group.name}</h3>
                  <p className="text-sm text-muted-foreground mb-4">{group.description}</p>
                  <Button 
                    variant={isSelected ? 'default' : 'outline'} 
                    className="w-full"
                  >
                    {isSelected ? 'View Products' : 'Explore'}
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default AgeFilter;
