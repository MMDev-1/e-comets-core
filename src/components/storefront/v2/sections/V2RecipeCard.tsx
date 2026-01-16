// V2 Recipe Card Grid - Food & Beverages recipe showcase with ingredients
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import {
  Clock,
  Users,
  ChefHat,
  Flame,
  ShoppingCart,
  Heart,
  Share2,
  Printer,
  ChevronRight,
  Leaf,
  AlertTriangle,
} from 'lucide-react';

interface RecipeIngredient {
  id: string;
  name: string;
  amount: string;
  productId?: string;
  productSlug?: string;
  price?: number;
  inStock?: boolean;
}

interface Recipe {
  id: string;
  title: string;
  image: string;
  description?: string;
  prepTime: number; // minutes
  cookTime: number; // minutes
  servings: number;
  difficulty: 'easy' | 'medium' | 'hard';
  calories?: number;
  tags?: string[];
  dietary?: ('vegetarian' | 'vegan' | 'gluten-free' | 'dairy-free' | 'keto')[];
  ingredients: RecipeIngredient[];
  featured?: boolean;
}

export interface V2RecipeCardProps {
  title?: string;
  subtitle?: string;
  recipes: Recipe[];
  layout?: 'grid' | 'carousel' | 'featured';
  columns?: 2 | 3 | 4;
  showIngredients?: boolean;
  showNutrition?: boolean;
  showAddAllToCart?: boolean;
  onAddToCart?: (productIds: string[]) => void;
  onFavorite?: (recipeId: string) => void;
  className?: string;
}

const defaultRecipes: Recipe[] = [
  {
    id: '1',
    title: 'Mediterranean Quinoa Bowl',
    image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=600',
    description: 'Fresh and healthy grain bowl with roasted vegetables',
    prepTime: 15,
    cookTime: 25,
    servings: 4,
    difficulty: 'easy',
    calories: 380,
    tags: ['Healthy', 'Quick', 'Meal Prep'],
    dietary: ['vegetarian', 'gluten-free'],
    ingredients: [
      { id: '1', name: 'Organic Quinoa', amount: '1 cup', productId: 'p1', productSlug: 'organic-quinoa', price: 8.99, inStock: true },
      { id: '2', name: 'Cherry Tomatoes', amount: '1 pint', productId: 'p2', productSlug: 'cherry-tomatoes', price: 4.99, inStock: true },
      { id: '3', name: 'Feta Cheese', amount: '4 oz', productId: 'p3', productSlug: 'feta-cheese', price: 6.99, inStock: false },
      { id: '4', name: 'Kalamata Olives', amount: '1/2 cup', productId: 'p4', productSlug: 'kalamata-olives', price: 5.99, inStock: true },
    ],
    featured: true,
  },
  {
    id: '2',
    title: 'Spicy Thai Basil Chicken',
    image: 'https://images.unsplash.com/photo-1455619452474-d2be8b1e70cd?w=600',
    description: 'Authentic Thai stir-fry with fresh basil and chilies',
    prepTime: 10,
    cookTime: 15,
    servings: 2,
    difficulty: 'medium',
    calories: 450,
    tags: ['Asian', 'Spicy', 'Quick'],
    dietary: ['gluten-free', 'dairy-free'],
    ingredients: [
      { id: '5', name: 'Chicken Breast', amount: '1 lb', productId: 'p5', productSlug: 'chicken-breast', price: 9.99, inStock: true },
      { id: '6', name: 'Thai Basil', amount: '1 bunch', productId: 'p6', productSlug: 'thai-basil', price: 3.99, inStock: true },
      { id: '7', name: 'Thai Chilies', amount: '4-6', productId: 'p7', productSlug: 'thai-chilies', price: 2.99, inStock: true },
    ],
  },
  {
    id: '3',
    title: 'Classic Tiramisu',
    image: 'https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=600',
    description: 'Italian coffee-flavored layered dessert',
    prepTime: 30,
    cookTime: 0,
    servings: 8,
    difficulty: 'hard',
    calories: 320,
    tags: ['Dessert', 'Italian', 'No-Bake'],
    dietary: ['vegetarian'],
    ingredients: [
      { id: '8', name: 'Mascarpone', amount: '16 oz', productId: 'p8', productSlug: 'mascarpone', price: 8.99, inStock: true },
      { id: '9', name: 'Ladyfingers', amount: '24', productId: 'p9', productSlug: 'ladyfingers', price: 5.99, inStock: true },
      { id: '10', name: 'Espresso', amount: '2 cups', productId: 'p10', productSlug: 'espresso-blend', price: 12.99, inStock: true },
    ],
  },
];

const difficultyColors = {
  easy: 'bg-green-100 text-green-800',
  medium: 'bg-yellow-100 text-yellow-800',
  hard: 'bg-red-100 text-red-800',
};

const dietaryIcons: Record<string, { icon: React.ReactNode; label: string }> = {
  vegetarian: { icon: <Leaf className="h-3 w-3" />, label: 'Vegetarian' },
  vegan: { icon: <Leaf className="h-3 w-3" />, label: 'Vegan' },
  'gluten-free': { icon: <AlertTriangle className="h-3 w-3" />, label: 'Gluten-Free' },
  'dairy-free': { icon: <AlertTriangle className="h-3 w-3" />, label: 'Dairy-Free' },
  keto: { icon: <Flame className="h-3 w-3" />, label: 'Keto' },
};

export function V2RecipeCard({
  title = 'Featured Recipes',
  subtitle = 'Cook something delicious with our ingredients',
  recipes = defaultRecipes,
  layout = 'grid',
  columns = 3,
  showIngredients = true,
  showNutrition = true,
  showAddAllToCart = true,
  onAddToCart,
  onFavorite,
  className,
}: V2RecipeCardProps) {
  const [expandedRecipe, setExpandedRecipe] = useState<string | null>(null);
  const [favorites, setFavorites] = useState<string[]>([]);

  const columnClasses = {
    2: 'grid-cols-1 md:grid-cols-2',
    3: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-4',
  };

  const handleFavorite = (recipeId: string) => {
    setFavorites((prev) =>
      prev.includes(recipeId)
        ? prev.filter((id) => id !== recipeId)
        : [...prev, recipeId]
    );
    onFavorite?.(recipeId);
  };

  const handleAddAllIngredients = (recipe: Recipe) => {
    const productIds = recipe.ingredients
      .filter((i) => i.productId && i.inStock)
      .map((i) => i.productId as string);
    onAddToCart?.(productIds);
  };

  const calculateTotalPrice = (ingredients: RecipeIngredient[]) => {
    return ingredients
      .filter((i) => i.price && i.inStock)
      .reduce((sum, i) => sum + (i.price || 0), 0);
  };

  const renderRecipeCard = (recipe: Recipe, index: number) => {
    const isExpanded = expandedRecipe === recipe.id;
    const isFavorite = favorites.includes(recipe.id);
    const totalTime = recipe.prepTime + recipe.cookTime;

    return (
      <motion.div
        key={recipe.id}
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ delay: index * 0.1 }}
        className={cn(recipe.featured && layout === 'featured' && 'md:col-span-2')}
      >
        <Card className="group overflow-hidden h-full hover:shadow-lg transition-shadow">
          {/* Image */}
          <div className="relative aspect-[4/3] overflow-hidden">
            <img
              src={recipe.image}
              alt={recipe.title}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            
            {/* Overlay badges */}
            <div className="absolute top-3 left-3 flex flex-wrap gap-2">
              <Badge className={difficultyColors[recipe.difficulty]}>
                <ChefHat className="h-3 w-3 mr-1" />
                {recipe.difficulty}
              </Badge>
              {recipe.dietary?.slice(0, 2).map((d) => (
                <Badge key={d} variant="secondary" className="bg-background/80 backdrop-blur-sm">
                  {dietaryIcons[d]?.icon}
                  <span className="ml-1">{dietaryIcons[d]?.label}</span>
                </Badge>
              ))}
            </div>

            {/* Actions */}
            <div className="absolute top-3 right-3 flex gap-2">
              <button
                onClick={() => handleFavorite(recipe.id)}
                className={cn(
                  'p-2 rounded-full bg-background/80 backdrop-blur-sm transition-colors',
                  isFavorite ? 'text-red-500' : 'text-muted-foreground hover:text-red-500'
                )}
              >
                <Heart className={cn('h-4 w-4', isFavorite && 'fill-current')} />
              </button>
              <button className="p-2 rounded-full bg-background/80 backdrop-blur-sm text-muted-foreground hover:text-foreground transition-colors">
                <Share2 className="h-4 w-4" />
              </button>
            </div>

            {/* Time badge */}
            <div className="absolute bottom-3 left-3 flex items-center gap-1 px-2 py-1 rounded-full bg-background/80 backdrop-blur-sm text-sm font-medium">
              <Clock className="h-3.5 w-3.5" />
              {totalTime} min
            </div>
          </div>

          <CardContent className="p-4">
            {/* Tags */}
            {recipe.tags && (
              <div className="flex flex-wrap gap-1 mb-2">
                {recipe.tags.map((tag) => (
                  <span key={tag} className="text-xs text-primary">
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            {/* Title & Description */}
            <h3 className="font-bold text-lg mb-1 group-hover:text-primary transition-colors">
              {recipe.title}
            </h3>
            {recipe.description && (
              <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                {recipe.description}
              </p>
            )}

            {/* Meta info */}
            <div className="flex items-center gap-4 text-sm text-muted-foreground mb-4">
              <div className="flex items-center gap-1">
                <Clock className="h-4 w-4" />
                <span>Prep: {recipe.prepTime}m</span>
              </div>
              {recipe.cookTime > 0 && (
                <div className="flex items-center gap-1">
                  <Flame className="h-4 w-4" />
                  <span>Cook: {recipe.cookTime}m</span>
                </div>
              )}
              <div className="flex items-center gap-1">
                <Users className="h-4 w-4" />
                <span>{recipe.servings}</span>
              </div>
            </div>

            {/* Nutrition */}
            {showNutrition && recipe.calories && (
              <div className="flex items-center gap-2 mb-4 text-sm">
                <span className="font-medium">{recipe.calories}</span>
                <span className="text-muted-foreground">calories per serving</span>
              </div>
            )}

            {/* Ingredients Toggle */}
            {showIngredients && (
              <>
                <button
                  onClick={() => setExpandedRecipe(isExpanded ? null : recipe.id)}
                  className="flex items-center justify-between w-full py-2 text-sm font-medium hover:text-primary transition-colors"
                >
                  <span>
                    {recipe.ingredients.length} ingredients
                    {showAddAllToCart && (
                      <span className="ml-2 text-muted-foreground">
                        (${calculateTotalPrice(recipe.ingredients).toFixed(2)})
                      </span>
                    )}
                  </span>
                  <ChevronRight
                    className={cn(
                      'h-4 w-4 transition-transform',
                      isExpanded && 'rotate-90'
                    )}
                  />
                </button>

                <AnimatePresence>
                  {isExpanded && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <ul className="space-y-2 py-2 border-t">
                        {recipe.ingredients.map((ingredient) => (
                          <li
                            key={ingredient.id}
                            className="flex items-center justify-between text-sm"
                          >
                            <div className="flex items-center gap-2">
                              <span className="text-muted-foreground">
                                {ingredient.amount}
                              </span>
                              {ingredient.productSlug ? (
                                <Link
                                  to={`/products/${ingredient.productSlug}`}
                                  className="hover:text-primary transition-colors"
                                >
                                  {ingredient.name}
                                </Link>
                              ) : (
                                <span>{ingredient.name}</span>
                              )}
                            </div>
                            {ingredient.price && (
                              <div className="flex items-center gap-2">
                                <span className="text-muted-foreground">
                                  ${ingredient.price.toFixed(2)}
                                </span>
                                {!ingredient.inStock && (
                                  <Badge variant="outline" className="text-xs">
                                    Out of stock
                                  </Badge>
                                )}
                              </div>
                            )}
                          </li>
                        ))}
                      </ul>

                      {showAddAllToCart && (
                        <Button
                          className="w-full mt-2"
                          onClick={() => handleAddAllIngredients(recipe)}
                        >
                          <ShoppingCart className="h-4 w-4 mr-2" />
                          Add All to Cart (${calculateTotalPrice(recipe.ingredients).toFixed(2)})
                        </Button>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </>
            )}

            {/* View Recipe Link */}
            <Button variant="outline" className="w-full mt-3" asChild>
              <Link to={`/recipes/${recipe.id}`}>
                View Full Recipe
                <ChevronRight className="h-4 w-4 ml-2" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </motion.div>
    );
  };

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

        {/* Recipe Grid */}
        <div className={cn('grid gap-6', columnClasses[columns])}>
          {recipes.map((recipe, index) => renderRecipeCard(recipe, index))}
        </div>
      </div>
    </section>
  );
}

export default V2RecipeCard;
