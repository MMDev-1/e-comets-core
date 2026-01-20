// Beauty Category Components - Sephora/Ulta Inspired
// Ingredient highlights, shade finders, beauty-specific product features
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Slider } from '@/components/ui/slider';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import { 
  Droplets, Sparkles, Leaf, Heart, Check, Star, 
  ChevronRight, Info, Palette, Shield, Clock
} from 'lucide-react';

// ============ Ingredient Highlights ============
interface Ingredient {
  name: string;
  benefit: string;
  icon?: React.ReactNode;
  percentage?: number;
}

interface IngredientHighlightsProps {
  ingredients: Ingredient[];
  title?: string;
}

export function BeautyIngredientHighlights({ 
  ingredients,
  title = "Key Ingredients" 
}: IngredientHighlightsProps) {
  return (
    <div className="py-8 bg-secondary/30 rounded-2xl px-6">
      <h3 className="text-xl font-bold mb-6 text-center" style={{ fontFamily: 'var(--font-display)' }}>
        {title}
      </h3>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {ingredients.map((ingredient, idx) => (
          <Card key={idx} className="text-center p-4 bg-background border-0 shadow-sm hover:shadow-md transition-shadow">
            <CardContent className="pt-4 pb-2">
              <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center mx-auto mb-3">
                {ingredient.icon || <Droplets className="h-6 w-6 text-accent" />}
              </div>
              <h4 className="font-semibold text-sm mb-1">{ingredient.name}</h4>
              <p className="text-xs text-muted-foreground">{ingredient.benefit}</p>
              {ingredient.percentage && (
                <Badge variant="outline" className="mt-2 text-xs">
                  {ingredient.percentage}%
                </Badge>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

// ============ Shade Finder ============
interface Shade {
  id: string;
  name: string;
  hexColor: string;
  undertone?: 'warm' | 'cool' | 'neutral';
  skinType?: string;
  intensity?: 'light' | 'medium' | 'deep';
}

interface ShadeFinderProps {
  shades: Shade[];
  productName: string;
  onSelectShade: (shade: Shade) => void;
  selectedShade?: Shade;
}

export function BeautyShadeFinder({ 
  shades, 
  productName,
  onSelectShade,
  selectedShade 
}: ShadeFinderProps) {
  const [filterUndertone, setFilterUndertone] = useState<string>('all');
  const [filterIntensity, setFilterIntensity] = useState<string>('all');

  const filteredShades = shades.filter(shade => {
    if (filterUndertone !== 'all' && shade.undertone !== filterUndertone) return false;
    if (filterIntensity !== 'all' && shade.intensity !== filterIntensity) return false;
    return true;
  });

  const intensityGroups = {
    light: filteredShades.filter(s => s.intensity === 'light'),
    medium: filteredShades.filter(s => s.intensity === 'medium'),
    deep: filteredShades.filter(s => s.intensity === 'deep'),
  };

  return (
    <div className="border rounded-xl p-6 bg-background">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h3 className="text-lg font-bold flex items-center gap-2">
            <Palette className="h-5 w-5 text-accent" />
            Find Your Shade
          </h3>
          <p className="text-sm text-muted-foreground mt-1">
            {shades.length} shades available for {productName}
          </p>
        </div>
        <Button variant="outline" size="sm">
          Take Shade Quiz
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-2 mb-6">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium">Undertone:</span>
          {['all', 'warm', 'cool', 'neutral'].map((tone) => (
            <Button
              key={tone}
              variant={filterUndertone === tone ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilterUndertone(tone)}
              className="capitalize"
            >
              {tone === 'all' ? 'All' : tone}
            </Button>
          ))}
        </div>
      </div>

      {/* Shade Grid by Intensity */}
      <div className="space-y-6">
        {(['light', 'medium', 'deep'] as const).map((intensity) => {
          const group = intensityGroups[intensity];
          if (group.length === 0) return null;
          
          return (
            <div key={intensity}>
              <p className="text-sm font-medium mb-3 capitalize text-muted-foreground">
                {intensity} Shades ({group.length})
              </p>
              <div className="flex flex-wrap gap-2">
                {group.map((shade) => (
                  <button
                    key={shade.id}
                    onClick={() => onSelectShade(shade)}
                    className={cn(
                      "relative group",
                      selectedShade?.id === shade.id && "ring-2 ring-primary ring-offset-2"
                    )}
                    title={shade.name}
                  >
                    <div 
                      className="w-10 h-10 rounded-full shadow-md transition-transform group-hover:scale-110"
                      style={{ backgroundColor: shade.hexColor }}
                    />
                    {selectedShade?.id === shade.id && (
                      <Check className="absolute inset-0 m-auto h-4 w-4 text-white drop-shadow-md" />
                    )}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      {/* Selected Shade Info */}
      {selectedShade && (
        <div className="mt-6 p-4 bg-muted rounded-lg flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div 
              className="w-12 h-12 rounded-full shadow-lg"
              style={{ backgroundColor: selectedShade.hexColor }}
            />
            <div>
              <p className="font-semibold">{selectedShade.name}</p>
              <p className="text-sm text-muted-foreground capitalize">
                {selectedShade.undertone} undertone • {selectedShade.intensity}
              </p>
            </div>
          </div>
          <Button>Add to Bag</Button>
        </div>
      )}
    </div>
  );
}

// ============ Beauty Benefits Grid ============
interface Benefit {
  icon: React.ReactNode;
  title: string;
  description: string;
}

interface BeautyBenefitsProps {
  benefits: Benefit[];
}

export function BeautyBenefitsGrid({ benefits }: BeautyBenefitsProps) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 py-6">
      {benefits.map((benefit, idx) => (
        <div key={idx} className="text-center p-4">
          <div className="w-14 h-14 rounded-full bg-accent/10 flex items-center justify-center mx-auto mb-3">
            {benefit.icon}
          </div>
          <h4 className="font-medium text-sm mb-1">{benefit.title}</h4>
          <p className="text-xs text-muted-foreground">{benefit.description}</p>
        </div>
      ))}
    </div>
  );
}

// ============ Product Review Breakdown ============
interface ReviewBreakdown {
  rating: number;
  count: number;
  percentage: number;
}

interface BeautyReviewBreakdownProps {
  averageRating: number;
  totalReviews: number;
  breakdown: ReviewBreakdown[];
  wouldRecommend: number;
}

export function BeautyReviewBreakdown({ 
  averageRating, 
  totalReviews, 
  breakdown,
  wouldRecommend 
}: BeautyReviewBreakdownProps) {
  return (
    <div className="border rounded-xl p-6">
      <div className="flex items-start gap-8">
        {/* Overall Rating */}
        <div className="text-center">
          <div className="text-5xl font-bold">{averageRating.toFixed(1)}</div>
          <div className="flex items-center justify-center mt-2">
            {Array(5).fill(0).map((_, i) => (
              <Star 
                key={i} 
                className={cn(
                  "h-4 w-4",
                  i < Math.floor(averageRating) ? "fill-primary text-primary" : "text-muted-foreground"
                )} 
              />
            ))}
          </div>
          <p className="text-sm text-muted-foreground mt-1">{totalReviews} reviews</p>
        </div>

        {/* Breakdown */}
        <div className="flex-1 space-y-2">
          {breakdown.map((item) => (
            <div key={item.rating} className="flex items-center gap-3">
              <span className="text-sm w-8">{item.rating}★</span>
              <Progress value={item.percentage} className="flex-1 h-2" />
              <span className="text-sm text-muted-foreground w-12">{item.count}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Would Recommend */}
      <div className="mt-6 pt-6 border-t flex items-center justify-center gap-2 text-sm">
        <Heart className="h-4 w-4 text-accent" />
        <span><strong>{wouldRecommend}%</strong> would recommend this product</span>
      </div>
    </div>
  );
}

// ============ Skincare Routine Builder ============
interface RoutineStep {
  step: number;
  name: string;
  product?: {
    id: string;
    name: string;
    image: string;
    price: number;
  };
  description: string;
  time: string;
}

interface SkincareRoutineProps {
  title: string;
  routineType: 'morning' | 'evening';
  steps: RoutineStep[];
  storeSlug: string;
}

export function BeautySkincareRoutine({ 
  title, 
  routineType, 
  steps, 
  storeSlug 
}: SkincareRoutineProps) {
  return (
    <div className="border rounded-xl overflow-hidden">
      <div className={cn(
        "p-4 text-center",
        routineType === 'morning' ? "bg-gradient-to-r from-amber-50 to-orange-50" : "bg-gradient-to-r from-indigo-50 to-purple-50"
      )}>
        <h3 className="text-lg font-bold flex items-center justify-center gap-2">
          {routineType === 'morning' ? '☀️' : '🌙'} {title}
        </h3>
      </div>
      
      <div className="p-6 space-y-4">
        {steps.map((step, idx) => (
          <div key={idx} className="flex gap-4">
            <div className="flex-shrink-0">
              <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-sm">
                {step.step}
              </div>
            </div>
            <div className="flex-1">
              <div className="flex items-center justify-between">
                <h4 className="font-medium">{step.name}</h4>
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {step.time}
                </span>
              </div>
              <p className="text-sm text-muted-foreground mt-1">{step.description}</p>
              
              {step.product && (
                <Link 
                  to={`/store/${storeSlug}/product/${step.product.id}`}
                  className="mt-3 flex items-center gap-3 p-2 bg-muted rounded-lg hover:bg-muted/80 transition-colors"
                >
                  <img 
                    src={step.product.image} 
                    alt={step.product.name}
                    className="w-12 h-12 rounded object-cover"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{step.product.name}</p>
                    <p className="text-sm text-primary">${step.product.price.toFixed(2)}</p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-muted-foreground" />
                </Link>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ============ Clean Beauty Badges ============
interface CleanBeautyBadgesProps {
  badges: Array<'cruelty-free' | 'vegan' | 'paraben-free' | 'sulfate-free' | 'organic' | 'recyclable'>;
}

const badgeConfig = {
  'cruelty-free': { label: 'Cruelty-Free', icon: Heart },
  'vegan': { label: '100% Vegan', icon: Leaf },
  'paraben-free': { label: 'Paraben-Free', icon: Shield },
  'sulfate-free': { label: 'Sulfate-Free', icon: Droplets },
  'organic': { label: 'Organic', icon: Sparkles },
  'recyclable': { label: 'Recyclable', icon: Check },
};

export function BeautyCleanBadges({ badges }: CleanBeautyBadgesProps) {
  return (
    <div className="flex flex-wrap gap-2">
      {badges.map((badge) => {
        const config = badgeConfig[badge];
        const Icon = config.icon;
        return (
          <Badge 
            key={badge} 
            variant="outline" 
            className="py-1.5 px-3 gap-1.5 bg-green-50 border-green-200 text-green-800"
          >
            <Icon className="h-3.5 w-3.5" />
            {config.label}
          </Badge>
        );
      })}
    </div>
  );
}
