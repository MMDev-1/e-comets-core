// Food Category Components - Thrive Market/Grocery Inspired
// Recipe cards, nutrition info, dietary filters, meal planning
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';
import { 
  Clock, Users, ChefHat, Flame, Leaf, Heart, 
  Plus, Minus, ShoppingCart, Check, Star, Info,
  Wheat, Milk, Egg, Fish, Nut
} from 'lucide-react';

// ============ Nutrition Facts Panel ============
interface NutritionFact {
  name: string;
  value: string;
  unit: string;
  dailyValue?: number;
}

interface NutritionFactsProps {
  servingSize: string;
  servingsPerContainer: number;
  calories: number;
  facts: NutritionFact[];
}

export function FoodNutritionFacts({ 
  servingSize, 
  servingsPerContainer, 
  calories, 
  facts 
}: NutritionFactsProps) {
  return (
    <div className="border-2 border-foreground rounded-lg p-4 max-w-xs font-mono text-sm">
      <div className="text-2xl font-black border-b-8 border-foreground pb-1 mb-1">
        Nutrition Facts
      </div>
      <div className="border-b border-foreground py-1 text-xs">
        {servingsPerContainer} servings per container
      </div>
      <div className="flex justify-between border-b-4 border-foreground py-1">
        <span className="font-bold">Serving size</span>
        <span className="font-bold">{servingSize}</span>
      </div>
      
      <div className="py-2 border-b border-foreground">
        <div className="text-xs font-bold">Amount per serving</div>
        <div className="flex justify-between items-end">
          <span className="text-3xl font-black">Calories</span>
          <span className="text-3xl font-black">{calories}</span>
        </div>
      </div>

      <div className="text-right text-xs py-1 border-b border-foreground font-bold">
        % Daily Value*
      </div>

      {facts.map((fact, idx) => (
        <div key={idx} className="flex justify-between py-0.5 border-b border-foreground/30 text-xs">
          <span>
            <strong>{fact.name}</strong> {fact.value}{fact.unit}
          </span>
          {fact.dailyValue !== undefined && (
            <span className="font-bold">{fact.dailyValue}%</span>
          )}
        </div>
      ))}

      <div className="text-[10px] text-muted-foreground mt-2">
        *Percent Daily Values are based on a 2,000 calorie diet.
      </div>
    </div>
  );
}

// ============ Dietary Badges ============
type DietaryBadge = 'organic' | 'vegan' | 'vegetarian' | 'gluten-free' | 'dairy-free' | 
                    'nut-free' | 'keto' | 'paleo' | 'non-gmo' | 'kosher' | 'halal';

interface DietaryBadgesProps {
  badges: DietaryBadge[];
  size?: 'sm' | 'md';
}

const dietaryConfig: Record<DietaryBadge, { label: string; color: string; icon?: React.ReactNode }> = {
  'organic': { label: 'Organic', color: 'bg-green-100 text-green-800 border-green-200' },
  'vegan': { label: 'Vegan', color: 'bg-emerald-100 text-emerald-800 border-emerald-200', icon: <Leaf className="h-3 w-3" /> },
  'vegetarian': { label: 'Vegetarian', color: 'bg-lime-100 text-lime-800 border-lime-200' },
  'gluten-free': { label: 'Gluten-Free', color: 'bg-amber-100 text-amber-800 border-amber-200', icon: <Wheat className="h-3 w-3" /> },
  'dairy-free': { label: 'Dairy-Free', color: 'bg-blue-100 text-blue-800 border-blue-200', icon: <Milk className="h-3 w-3" /> },
  'nut-free': { label: 'Nut-Free', color: 'bg-orange-100 text-orange-800 border-orange-200', icon: <Nut className="h-3 w-3" /> },
  'keto': { label: 'Keto', color: 'bg-purple-100 text-purple-800 border-purple-200' },
  'paleo': { label: 'Paleo', color: 'bg-stone-100 text-stone-800 border-stone-200' },
  'non-gmo': { label: 'Non-GMO', color: 'bg-teal-100 text-teal-800 border-teal-200' },
  'kosher': { label: 'Kosher', color: 'bg-indigo-100 text-indigo-800 border-indigo-200' },
  'halal': { label: 'Halal', color: 'bg-cyan-100 text-cyan-800 border-cyan-200' },
};

export function FoodDietaryBadges({ badges, size = 'md' }: DietaryBadgesProps) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {badges.map((badge) => {
        const config = dietaryConfig[badge];
        return (
          <Badge 
            key={badge} 
            variant="outline" 
            className={cn(
              config.color,
              size === 'sm' ? 'text-[10px] py-0 px-1.5' : 'text-xs py-0.5 px-2',
              "gap-1"
            )}
          >
            {config.icon}
            {config.label}
          </Badge>
        );
      })}
    </div>
  );
}

// ============ Recipe Card ============
interface RecipeIngredient {
  productId?: string;
  name: string;
  quantity: string;
  inStock?: boolean;
}

interface RecipeCardProps {
  id: string;
  title: string;
  image: string;
  prepTime: number;
  cookTime: number;
  servings: number;
  difficulty: 'easy' | 'medium' | 'hard';
  calories: number;
  ingredients: RecipeIngredient[];
  dietaryBadges?: DietaryBadge[];
  storeSlug: string;
  onAddAllToCart?: (ingredients: RecipeIngredient[]) => void;
}

export function FoodRecipeCard({
  id,
  title,
  image,
  prepTime,
  cookTime,
  servings,
  difficulty,
  calories,
  ingredients,
  dietaryBadges,
  storeSlug,
  onAddAllToCart,
}: RecipeCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [selectedIngredients, setSelectedIngredients] = useState<string[]>(
    ingredients.filter(i => i.productId).map(i => i.name)
  );

  const toggleIngredient = (name: string) => {
    setSelectedIngredients(prev => 
      prev.includes(name) ? prev.filter(n => n !== name) : [...prev, name]
    );
  };

  const difficultyColors = {
    easy: 'text-green-600 bg-green-50',
    medium: 'text-amber-600 bg-amber-50',
    hard: 'text-red-600 bg-red-50',
  };

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-shadow">
      <div className="relative aspect-video">
        <img src={image} alt={title} className="w-full h-full object-cover" />
        <div className="absolute top-3 left-3 flex gap-2">
          <Badge className={difficultyColors[difficulty]}>
            {difficulty}
          </Badge>
        </div>
        <div className="absolute bottom-3 right-3">
          <Badge variant="secondary" className="bg-background/90 backdrop-blur-sm">
            <Flame className="h-3 w-3 mr-1" />
            {calories} cal
          </Badge>
        </div>
      </div>

      <CardContent className="p-4">
        <h3 className="font-bold text-lg mb-2 line-clamp-2">{title}</h3>
        
        {dietaryBadges && <FoodDietaryBadges badges={dietaryBadges} size="sm" />}

        <div className="flex items-center gap-4 mt-3 text-sm text-muted-foreground">
          <span className="flex items-center gap-1">
            <Clock className="h-4 w-4" />
            {prepTime + cookTime} min
          </span>
          <span className="flex items-center gap-1">
            <Users className="h-4 w-4" />
            {servings} servings
          </span>
          <span className="flex items-center gap-1">
            <ChefHat className="h-4 w-4" />
            {ingredients.length} items
          </span>
        </div>

        {/* Expandable Ingredients */}
        <div className="mt-4">
          <button 
            onClick={() => setExpanded(!expanded)}
            className="text-sm font-medium text-primary hover:underline"
          >
            {expanded ? 'Hide' : 'Show'} Ingredients
          </button>

          {expanded && (
            <div className="mt-3 space-y-2">
              {ingredients.map((ingredient, idx) => (
                <div 
                  key={idx}
                  className="flex items-center justify-between py-2 border-b last:border-0"
                >
                  <div className="flex items-center gap-2">
                    {ingredient.productId && (
                      <button
                        onClick={() => toggleIngredient(ingredient.name)}
                        className={cn(
                          "w-5 h-5 rounded border flex items-center justify-center transition-colors",
                          selectedIngredients.includes(ingredient.name) 
                            ? "bg-primary border-primary text-primary-foreground"
                            : "border-muted-foreground"
                        )}
                      >
                        {selectedIngredients.includes(ingredient.name) && (
                          <Check className="h-3 w-3" />
                        )}
                      </button>
                    )}
                    <span className="text-sm">{ingredient.name}</span>
                  </div>
                  <span className="text-sm text-muted-foreground">{ingredient.quantity}</span>
                </div>
              ))}

              <Button 
                className="w-full mt-3"
                onClick={() => onAddAllToCart?.(
                  ingredients.filter(i => i.productId && selectedIngredients.includes(i.name))
                )}
                disabled={selectedIngredients.length === 0}
              >
                <ShoppingCart className="h-4 w-4 mr-2" />
                Add {selectedIngredients.length} Items to Cart
              </Button>
            </div>
          )}
        </div>

        <Link 
          to={`/store/${storeSlug}/recipe/${id}`}
          className="mt-4 block"
        >
          <Button variant="outline" className="w-full">
            View Full Recipe
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
}

// ============ Meal Planner Widget ============
interface MealPlan {
  day: string;
  meals: {
    type: 'breakfast' | 'lunch' | 'dinner' | 'snack';
    recipe?: { id: string; name: string; image: string };
  }[];
}

interface MealPlannerProps {
  weekPlan: MealPlan[];
  storeSlug: string;
}

export function FoodMealPlanner({ weekPlan, storeSlug }: MealPlannerProps) {
  const [activeDay, setActiveDay] = useState(0);
  const mealTypeIcons = {
    breakfast: '🌅',
    lunch: '☀️',
    dinner: '🌙',
    snack: '🍎',
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ChefHat className="h-5 w-5" />
          Weekly Meal Plan
        </CardTitle>
      </CardHeader>
      <CardContent>
        {/* Day Tabs */}
        <Tabs value={activeDay.toString()} onValueChange={(v) => setActiveDay(parseInt(v))}>
          <TabsList className="w-full justify-start overflow-x-auto">
            {weekPlan.map((day, idx) => (
              <TabsTrigger key={idx} value={idx.toString()} className="min-w-[80px]">
                {day.day}
              </TabsTrigger>
            ))}
          </TabsList>

          {weekPlan.map((day, idx) => (
            <TabsContent key={idx} value={idx.toString()} className="mt-4 space-y-3">
              {day.meals.map((meal, mealIdx) => (
                <div 
                  key={mealIdx}
                  className="flex items-center gap-4 p-3 rounded-lg bg-muted/50"
                >
                  <span className="text-2xl">{mealTypeIcons[meal.type]}</span>
                  <div className="flex-1">
                    <p className="text-sm font-medium capitalize">{meal.type}</p>
                    {meal.recipe ? (
                      <Link 
                        to={`/store/${storeSlug}/recipe/${meal.recipe.id}`}
                        className="text-sm text-primary hover:underline"
                      >
                        {meal.recipe.name}
                      </Link>
                    ) : (
                      <Button variant="link" size="sm" className="h-auto p-0 text-muted-foreground">
                        + Add Recipe
                      </Button>
                    )}
                  </div>
                  {meal.recipe && (
                    <img 
                      src={meal.recipe.image} 
                      alt="" 
                      className="w-12 h-12 rounded-lg object-cover"
                    />
                  )}
                </div>
              ))}
            </TabsContent>
          ))}
        </Tabs>
      </CardContent>
    </Card>
  );
}

// ============ Product Freshness Indicator ============
interface FreshnessIndicatorProps {
  harvestDate?: string;
  bestBefore: string;
  origin?: string;
}

export function FoodFreshnessIndicator({ harvestDate, bestBefore, origin }: FreshnessIndicatorProps) {
  const daysUntilExpiry = Math.ceil(
    (new Date(bestBefore).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
  );
  const freshnessPercent = Math.max(0, Math.min(100, (daysUntilExpiry / 14) * 100));

  return (
    <div className="border rounded-lg p-4 bg-green-50/50">
      <div className="flex items-center gap-2 mb-3">
        <Leaf className="h-5 w-5 text-green-600" />
        <span className="font-semibold text-green-800">Freshness Guarantee</span>
      </div>

      <div className="space-y-2 text-sm">
        {harvestDate && (
          <div className="flex justify-between">
            <span className="text-muted-foreground">Harvested</span>
            <span className="font-medium">{harvestDate}</span>
          </div>
        )}
        <div className="flex justify-between">
          <span className="text-muted-foreground">Best Before</span>
          <span className="font-medium">{bestBefore}</span>
        </div>
        {origin && (
          <div className="flex justify-between">
            <span className="text-muted-foreground">Origin</span>
            <span className="font-medium">{origin}</span>
          </div>
        )}
      </div>

      <div className="mt-3">
        <div className="flex justify-between text-xs mb-1">
          <span>Freshness</span>
          <span className={cn(
            daysUntilExpiry > 7 ? "text-green-600" : daysUntilExpiry > 3 ? "text-amber-600" : "text-red-600"
          )}>
            {daysUntilExpiry} days left
          </span>
        </div>
        <Progress 
          value={freshnessPercent} 
          className={cn(
            "h-2",
            daysUntilExpiry > 7 ? "[&>div]:bg-green-500" : daysUntilExpiry > 3 ? "[&>div]:bg-amber-500" : "[&>div]:bg-red-500"
          )}
        />
      </div>
    </div>
  );
}

// ============ Bundle Builder ============
interface BundleProduct {
  id: string;
  name: string;
  image: string;
  price: number;
  quantity: number;
}

interface BundleBuilderProps {
  title: string;
  description: string;
  products: BundleProduct[];
  bundleDiscount: number;
  storeSlug: string;
  onAddBundle: (products: BundleProduct[]) => void;
}

export function FoodBundleBuilder({
  title,
  description,
  products,
  bundleDiscount,
  storeSlug,
  onAddBundle,
}: BundleBuilderProps) {
  const [quantities, setQuantities] = useState<Record<string, number>>(
    Object.fromEntries(products.map(p => [p.id, p.quantity]))
  );

  const updateQuantity = (id: string, delta: number) => {
    setQuantities(prev => ({
      ...prev,
      [id]: Math.max(0, (prev[id] || 0) + delta)
    }));
  };

  const totalBeforeDiscount = products.reduce(
    (sum, p) => sum + (p.price * (quantities[p.id] || 0)), 
    0
  );
  const discountAmount = totalBeforeDiscount * (bundleDiscount / 100);
  const finalTotal = totalBeforeDiscount - discountAmount;

  return (
    <Card className="border-2 border-primary/20">
      <CardHeader className="bg-primary/5">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg">{title}</CardTitle>
            <p className="text-sm text-muted-foreground mt-1">{description}</p>
          </div>
          <Badge className="bg-primary text-primary-foreground text-lg px-3">
            Save {bundleDiscount}%
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="p-4 space-y-4">
        {products.map((product) => (
          <div key={product.id} className="flex items-center gap-4">
            <img 
              src={product.image} 
              alt={product.name}
              className="w-16 h-16 rounded-lg object-cover"
            />
            <div className="flex-1 min-w-0">
              <Link 
                to={`/store/${storeSlug}/product/${product.id}`}
                className="font-medium hover:text-primary line-clamp-1"
              >
                {product.name}
              </Link>
              <p className="text-sm text-muted-foreground">${product.price.toFixed(2)} each</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => updateQuantity(product.id, -1)}
                className="w-8 h-8 rounded-full border flex items-center justify-center hover:bg-muted"
                disabled={quantities[product.id] <= 0}
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-8 text-center font-medium">{quantities[product.id]}</span>
              <button
                onClick={() => updateQuantity(product.id, 1)}
                className="w-8 h-8 rounded-full border flex items-center justify-center hover:bg-muted"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}

        <div className="border-t pt-4 space-y-2">
          <div className="flex justify-between text-sm">
            <span>Subtotal</span>
            <span>${totalBeforeDiscount.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-sm text-green-600">
            <span>Bundle Discount ({bundleDiscount}%)</span>
            <span>-${discountAmount.toFixed(2)}</span>
          </div>
          <div className="flex justify-between text-lg font-bold">
            <span>Total</span>
            <span>${finalTotal.toFixed(2)}</span>
          </div>
        </div>

        <Button 
          className="w-full"
          onClick={() => onAddBundle(products.map(p => ({ ...p, quantity: quantities[p.id] })))}
        >
          <ShoppingCart className="h-4 w-4 mr-2" />
          Add Bundle to Cart
        </Button>
      </CardContent>
    </Card>
  );
}
