// Theme Gallery - Shopify-quality theme selection with live previews
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Check, Eye, ExternalLink, Sparkles, Star } from 'lucide-react';

export type ThemeCategory = 
  | 'fashion'
  | 'electronics'
  | 'food'
  | 'health-beauty'
  | 'toys-baby'
  | 'jewelry'
  | 'home-garden';

export interface ThemePreview {
  id: ThemeCategory;
  name: string;
  description: string;
  author: string;
  rating: number;
  previewImages: {
    desktop: string;
    mobile: string;
    detail: string;
  };
  colors: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
  };
  fonts: {
    heading: string;
    body: string;
  };
  features: string[];
  tags: string[];
  isPremium?: boolean;
  isNew?: boolean;
}

// Complete theme data with unique visuals and content
export const themeGallery: ThemePreview[] = [
  {
    id: 'fashion',
    name: 'Atelier',
    description: 'Minimal, editorial design for modern fashion brands. Clean lines, bold typography, and stunning product showcases.',
    author: 'Ecomets',
    rating: 4.9,
    previewImages: {
      desktop: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1200&h=900&fit=crop',
      mobile: 'https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=400&h=800&fit=crop',
      detail: 'https://images.unsplash.com/photo-1469334031218-e382a71b716b?w=800&h=600&fit=crop',
    },
    colors: {
      primary: '#0a0a0a',
      secondary: '#f5f5f4',
      accent: '#a8a29e',
      background: '#fafaf9',
    },
    fonts: {
      heading: 'Playfair Display',
      body: 'Inter',
    },
    features: ['Lookbook Gallery', 'Size Guide', 'Quick View', 'Outfit Builder', 'Style Quiz'],
    tags: ['minimal', 'editorial', 'luxury', 'fashion'],
    isNew: true,
  },
  {
    id: 'electronics',
    name: 'Circuit',
    description: 'Tech-forward design with spec comparisons, feature highlights, and a clean product-focused layout.',
    author: 'Ecomets',
    rating: 4.8,
    previewImages: {
      desktop: 'https://images.unsplash.com/photo-1518770660439-4636190af475?w=1200&h=900&fit=crop',
      mobile: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=400&h=800&fit=crop',
      detail: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=800&h=600&fit=crop',
    },
    colors: {
      primary: '#2563eb',
      secondary: '#1e293b',
      accent: '#3b82f6',
      background: '#0f172a',
    },
    fonts: {
      heading: 'Inter',
      body: 'Inter',
    },
    features: ['Spec Comparison', 'Feature Matrix', '360° View', 'Bundle Builder', 'Tech Specs'],
    tags: ['tech', 'modern', 'dark', 'products'],
  },
  {
    id: 'food',
    name: 'Savor',
    description: 'Appetizing design with recipe integration, nutritional info, and a warm, inviting feel for food brands.',
    author: 'Ecomets',
    rating: 4.7,
    previewImages: {
      desktop: 'https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=1200&h=900&fit=crop',
      mobile: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400&h=800&fit=crop',
      detail: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800&h=600&fit=crop',
    },
    colors: {
      primary: '#dc2626',
      secondary: '#fef2f2',
      accent: '#f97316',
      background: '#fffbeb',
    },
    fonts: {
      heading: 'Playfair Display',
      body: 'Lora',
    },
    features: ['Recipe Cards', 'Nutrition Info', 'Meal Planner', 'Ingredient Lists', 'Cook Timer'],
    tags: ['food', 'warm', 'organic', 'recipes'],
    isNew: true,
  },
  {
    id: 'health-beauty',
    name: 'Glow',
    description: 'Elegant, clean design for cosmetics and wellness brands. Before/after galleries and ingredient spotlights.',
    author: 'Ecomets',
    rating: 4.9,
    previewImages: {
      desktop: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=1200&h=900&fit=crop',
      mobile: 'https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?w=400&h=800&fit=crop',
      detail: 'https://images.unsplash.com/photo-1570194065650-d99fb4b38b8f?w=800&h=600&fit=crop',
    },
    colors: {
      primary: '#be185d',
      secondary: '#fdf2f8',
      accent: '#ec4899',
      background: '#fff1f2',
    },
    fonts: {
      heading: 'Cormorant Garamond',
      body: 'Lato',
    },
    features: ['Before/After', 'Ingredient Spotlight', 'Beauty Quiz', 'Routine Builder', 'Shade Finder'],
    tags: ['beauty', 'elegant', 'clean', 'wellness'],
    isPremium: true,
  },
  {
    id: 'toys-baby',
    name: 'Playful',
    description: 'Cheerful, family-friendly design with age filtering, safety badges, and gift finder for toys and baby products.',
    author: 'Ecomets',
    rating: 4.6,
    previewImages: {
      desktop: 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=1200&h=900&fit=crop',
      mobile: 'https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?w=400&h=800&fit=crop',
      detail: 'https://images.unsplash.com/photo-1558060370-d644479cb6f7?w=800&h=600&fit=crop',
    },
    colors: {
      primary: '#8b5cf6',
      secondary: '#fef3c7',
      accent: '#f59e0b',
      background: '#fefce8',
    },
    fonts: {
      heading: 'Nunito',
      body: 'Nunito',
    },
    features: ['Age Filter', 'Safety Badges', 'Gift Finder', 'Educational Tags', 'Wishlist'],
    tags: ['playful', 'colorful', 'family', 'kids'],
  },
  {
    id: 'jewelry',
    name: 'Luxe',
    description: 'Premium, sophisticated design for jewelry and watches. 360° product views, ring sizer, and gemstone guides.',
    author: 'Ecomets',
    rating: 4.9,
    previewImages: {
      desktop: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=1200&h=900&fit=crop',
      mobile: 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=400&h=800&fit=crop',
      detail: 'https://images.unsplash.com/photo-1617038260897-41a1f14a8ca0?w=800&h=600&fit=crop',
    },
    colors: {
      primary: '#b8860b',
      secondary: '#1a1a1a',
      accent: '#d4af37',
      background: '#0a0a0a',
    },
    fonts: {
      heading: 'Didot',
      body: 'Montserrat',
    },
    features: ['360° View', 'Ring Sizer', 'Gemstone Guide', 'Certification Display', 'Engraving Preview'],
    tags: ['luxury', 'premium', 'dark', 'elegant'],
    isPremium: true,
  },
  {
    id: 'home-garden',
    name: 'Haven',
    description: 'Warm, inviting design for home and garden. Room visualizer, dimension guides, and material showcases.',
    author: 'Ecomets',
    rating: 4.7,
    previewImages: {
      desktop: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=1200&h=900&fit=crop',
      mobile: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=400&h=800&fit=crop',
      detail: 'https://images.unsplash.com/photo-1600210492493-0946911123ea?w=800&h=600&fit=crop',
    },
    colors: {
      primary: '#166534',
      secondary: '#f0fdf4',
      accent: '#22c55e',
      background: '#fefce8',
    },
    fonts: {
      heading: 'Libre Baskerville',
      body: 'Source Sans Pro',
    },
    features: ['Room Visualizer', 'Dimension Guide', 'Material Showcase', 'Assembly Info', 'AR Preview'],
    tags: ['natural', 'warm', 'earthy', 'home'],
  },
];

interface ThemeCardProps {
  theme: ThemePreview;
  isSelected: boolean;
  onSelect: () => void;
  onPreview: () => void;
}

function ThemeCard({ theme, isSelected, onSelect, onPreview }: ThemeCardProps) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={cn(
        'relative group rounded-xl overflow-hidden border-2 transition-all duration-300 cursor-pointer',
        isSelected
          ? 'border-primary ring-4 ring-primary/20 shadow-xl'
          : 'border-border hover:border-primary/50 hover:shadow-lg'
      )}
    >
      {/* Preview Image */}
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        <img
          src={theme.previewImages.desktop}
          alt={theme.name}
          className={cn(
            'w-full h-full object-cover transition-transform duration-700',
            isHovered && 'scale-110'
          )}
        />
        
        {/* Overlay on hover */}
        <AnimatePresence>
          {isHovered && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/60 flex items-center justify-center gap-3"
            >
              <Button
                size="sm"
                variant="secondary"
                onClick={(e) => {
                  e.stopPropagation();
                  onPreview();
                }}
                className="gap-2"
              >
                <Eye className="h-4 w-4" />
                Preview
              </Button>
              <Button
                size="sm"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelect();
                }}
                className="gap-2"
              >
                {isSelected ? (
                  <>
                    <Check className="h-4 w-4" />
                    Selected
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    Use Theme
                  </>
                )}
              </Button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Badges */}
        <div className="absolute top-3 left-3 flex gap-2">
          {theme.isNew && (
            <Badge className="bg-green-500 hover:bg-green-600">New</Badge>
          )}
          {theme.isPremium && (
            <Badge className="bg-amber-500 hover:bg-amber-600">Premium</Badge>
          )}
        </div>

        {/* Selected indicator */}
        {isSelected && (
          <div className="absolute top-3 right-3">
            <div className="p-1.5 rounded-full bg-primary text-primary-foreground">
              <Check className="h-4 w-4" />
            </div>
          </div>
        )}

        {/* Color swatches */}
        <div className="absolute bottom-3 right-3 flex gap-1">
          {Object.values(theme.colors).slice(0, 4).map((color, i) => (
            <div
              key={i}
              className="w-5 h-5 rounded-full border-2 border-white shadow-md"
              style={{ backgroundColor: color }}
            />
          ))}
        </div>
      </div>

      {/* Info */}
      <div className="p-4 bg-card" onClick={onSelect}>
        <div className="flex items-start justify-between mb-2">
          <div>
            <h3 className="font-semibold text-lg">{theme.name}</h3>
            <p className="text-sm text-muted-foreground">by {theme.author}</p>
          </div>
          <div className="flex items-center gap-1">
            <Star className="h-4 w-4 fill-amber-400 text-amber-400" />
            <span className="text-sm font-medium">{theme.rating}</span>
          </div>
        </div>

        <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
          {theme.description}
        </p>

        {/* Feature tags */}
        <div className="flex flex-wrap gap-1.5">
          {theme.features.slice(0, 3).map((feature) => (
            <Badge key={feature} variant="secondary" className="text-xs">
              {feature}
            </Badge>
          ))}
          {theme.features.length > 3 && (
            <Badge variant="outline" className="text-xs">
              +{theme.features.length - 3} more
            </Badge>
          )}
        </div>
      </div>
    </motion.div>
  );
}

interface ThemeGalleryProps {
  selectedTheme: ThemeCategory;
  onSelectTheme: (theme: ThemeCategory) => void;
  onPreviewTheme: (theme: ThemeCategory) => void;
}

export function ThemeGallery({ selectedTheme, onSelectTheme, onPreviewTheme }: ThemeGalleryProps) {
  const [filter, setFilter] = useState<'all' | 'new' | 'premium'>('all');

  const filteredThemes = themeGallery.filter(theme => {
    if (filter === 'new') return theme.isNew;
    if (filter === 'premium') return theme.isPremium;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Theme Gallery</h2>
          <p className="text-muted-foreground">
            Choose a professionally designed theme for your store
          </p>
        </div>
        
        {/* Filters */}
        <div className="flex items-center gap-2 bg-muted rounded-lg p-1">
          {[
            { id: 'all', label: 'All Themes' },
            { id: 'new', label: 'New' },
            { id: 'premium', label: 'Premium' },
          ].map((f) => (
            <button
              key={f.id}
              onClick={() => setFilter(f.id as typeof filter)}
              className={cn(
                'px-3 py-1.5 text-sm font-medium rounded-md transition-colors',
                filter === f.id
                  ? 'bg-background text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      <motion.div 
        layout
        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
      >
        <AnimatePresence mode="popLayout">
          {filteredThemes.map((theme) => (
            <ThemeCard
              key={theme.id}
              theme={theme}
              isSelected={selectedTheme === theme.id}
              onSelect={() => onSelectTheme(theme.id)}
              onPreview={() => onPreviewTheme(theme.id)}
            />
          ))}
        </AnimatePresence>
      </motion.div>
    </div>
  );
}
