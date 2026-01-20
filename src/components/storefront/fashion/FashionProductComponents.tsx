// Fashion Category Components - Zara/ASOS/Nike Inspired
// Size guides, fit finder, outfit pairing, style recommendations
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { 
  Ruler, Heart, Shirt, Sparkles, Star, Check,
  ChevronRight, Users, TrendingUp, Award, Palette
} from 'lucide-react';

// ============ Size Guide ============
interface SizeRow {
  size: string;
  chest?: string;
  waist?: string;
  hips?: string;
  length?: string;
  inseam?: string;
  uk?: string;
  eu?: string;
}

interface SizeGuideProps {
  productType: 'tops' | 'bottoms' | 'dresses' | 'shoes';
  sizes: SizeRow[];
  availableSizes: string[];
  selectedSize?: string;
  onSelectSize: (size: string) => void;
  measurementUnit?: 'in' | 'cm';
}

export function FashionSizeGuide({ 
  productType, 
  sizes, 
  availableSizes,
  selectedSize,
  onSelectSize,
  measurementUnit = 'in' 
}: SizeGuideProps) {
  const [unit, setUnit] = useState(measurementUnit);

  const columns = {
    tops: ['Size', 'Chest', 'Waist', 'Length'],
    bottoms: ['Size', 'Waist', 'Hips', 'Inseam'],
    dresses: ['Size', 'Chest', 'Waist', 'Hips', 'Length'],
    shoes: ['Size', 'UK', 'EU', 'Length'],
  };

  return (
    <div className="border rounded-xl overflow-hidden">
      <div className="bg-muted/50 p-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Ruler className="h-5 w-5" />
          <h3 className="font-semibold">Size Guide</h3>
        </div>
        <div className="flex gap-1">
          <Button 
            variant={unit === 'in' ? 'default' : 'outline'} 
            size="sm"
            onClick={() => setUnit('in')}
          >
            IN
          </Button>
          <Button 
            variant={unit === 'cm' ? 'default' : 'outline'} 
            size="sm"
            onClick={() => setUnit('cm')}
          >
            CM
          </Button>
        </div>
      </div>

      {/* Size Selection */}
      <div className="p-4 border-b">
        <p className="text-sm font-medium mb-3">Select Size</p>
        <div className="flex flex-wrap gap-2">
          {availableSizes.map((size) => (
            <Button
              key={size}
              variant={selectedSize === size ? 'default' : 'outline'}
              size="sm"
              onClick={() => onSelectSize(size)}
              className="min-w-[48px]"
            >
              {size}
            </Button>
          ))}
        </div>
      </div>

      {/* Size Chart */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="bg-muted/30">
              {columns[productType].map((col) => (
                <th key={col} className="text-left p-3 font-medium">{col}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sizes.map((row, idx) => (
              <tr 
                key={idx}
                className={cn(
                  "border-b last:border-0",
                  row.size === selectedSize && "bg-primary/10"
                )}
              >
                <td className="p-3 font-medium">{row.size}</td>
                {productType === 'tops' && (
                  <>
                    <td className="p-3">{row.chest}</td>
                    <td className="p-3">{row.waist}</td>
                    <td className="p-3">{row.length}</td>
                  </>
                )}
                {productType === 'bottoms' && (
                  <>
                    <td className="p-3">{row.waist}</td>
                    <td className="p-3">{row.hips}</td>
                    <td className="p-3">{row.inseam}</td>
                  </>
                )}
                {productType === 'dresses' && (
                  <>
                    <td className="p-3">{row.chest}</td>
                    <td className="p-3">{row.waist}</td>
                    <td className="p-3">{row.hips}</td>
                    <td className="p-3">{row.length}</td>
                  </>
                )}
                {productType === 'shoes' && (
                  <>
                    <td className="p-3">{row.uk}</td>
                    <td className="p-3">{row.eu}</td>
                    <td className="p-3">{row.length}</td>
                  </>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Dialog>
        <DialogTrigger asChild>
          <Button variant="link" className="w-full py-3 border-t">
            How to Measure
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>How to Take Your Measurements</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 text-sm">
            <div className="p-4 bg-muted rounded-lg">
              <h4 className="font-semibold mb-2">Chest</h4>
              <p className="text-muted-foreground">Measure around the fullest part of your chest, keeping the tape level.</p>
            </div>
            <div className="p-4 bg-muted rounded-lg">
              <h4 className="font-semibold mb-2">Waist</h4>
              <p className="text-muted-foreground">Measure around your natural waistline, keeping the tape comfortably loose.</p>
            </div>
            <div className="p-4 bg-muted rounded-lg">
              <h4 className="font-semibold mb-2">Hips</h4>
              <p className="text-muted-foreground">Measure around the fullest part of your hips.</p>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// ============ Fit Finder Quiz ============
interface FitQuestion {
  id: string;
  question: string;
  options: { value: string; label: string; description?: string }[];
}

interface FitFinderProps {
  questions: FitQuestion[];
  onComplete: (answers: Record<string, string>) => void;
  recommendedSize?: string;
}

export function FashionFitFinder({ questions, onComplete, recommendedSize }: FitFinderProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [showResult, setShowResult] = useState(false);

  const handleAnswer = (questionId: string, value: string) => {
    const newAnswers = { ...answers, [questionId]: value };
    setAnswers(newAnswers);
    
    if (currentStep < questions.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      setShowResult(true);
      onComplete(newAnswers);
    }
  };

  if (showResult && recommendedSize) {
    return (
      <div className="border-2 border-primary rounded-xl p-6 text-center bg-primary/5">
        <Sparkles className="h-12 w-12 mx-auto mb-4 text-primary" />
        <h3 className="text-xl font-bold mb-2">Your Perfect Size</h3>
        <div className="text-5xl font-black text-primary mb-4">{recommendedSize}</div>
        <p className="text-muted-foreground mb-4">
          Based on your answers, we recommend size {recommendedSize} for the best fit.
        </p>
        <Button onClick={() => { setShowResult(false); setCurrentStep(0); setAnswers({}); }}>
          Retake Quiz
        </Button>
      </div>
    );
  }

  const currentQuestion = questions[currentStep];

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Ruler className="h-5 w-5" />
          Find Your Perfect Fit
        </CardTitle>
        <Progress value={(currentStep / questions.length) * 100} className="h-2" />
        <p className="text-sm text-muted-foreground">
          Question {currentStep + 1} of {questions.length}
        </p>
      </CardHeader>
      <CardContent>
        <p className="font-medium mb-4">{currentQuestion.question}</p>
        <RadioGroup 
          value={answers[currentQuestion.id] || ''}
          onValueChange={(value) => handleAnswer(currentQuestion.id, value)}
          className="space-y-3"
        >
          {currentQuestion.options.map((option) => (
            <div 
              key={option.value}
              className="flex items-start space-x-3 p-3 border rounded-lg hover:bg-muted/50 cursor-pointer"
              onClick={() => handleAnswer(currentQuestion.id, option.value)}
            >
              <RadioGroupItem value={option.value} id={option.value} />
              <Label htmlFor={option.value} className="cursor-pointer flex-1">
                <span className="font-medium">{option.label}</span>
                {option.description && (
                  <span className="block text-sm text-muted-foreground">{option.description}</span>
                )}
              </Label>
            </div>
          ))}
        </RadioGroup>
      </CardContent>
    </Card>
  );
}

// ============ Outfit Pairing Suggestions ============
interface OutfitItem {
  id: string;
  name: string;
  image: string;
  price: number;
  category: string;
}

interface OutfitPairingProps {
  currentProduct: { id: string; name: string; image: string };
  pairingItems: OutfitItem[];
  storeSlug: string;
}

export function FashionOutfitPairing({ currentProduct, pairingItems, storeSlug }: OutfitPairingProps) {
  const [selectedItems, setSelectedItems] = useState<string[]>([]);

  const toggleItem = (id: string) => {
    setSelectedItems(prev => 
      prev.includes(id) ? prev.filter(i => i !== id) : [...prev, id]
    );
  };

  const totalPrice = pairingItems
    .filter(item => selectedItems.includes(item.id))
    .reduce((sum, item) => sum + item.price, 0);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Shirt className="h-5 w-5" />
          Complete the Look
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Pair with these items for a styled outfit
        </p>
      </CardHeader>
      <CardContent>
        <div className="flex gap-4 overflow-x-auto pb-4">
          {/* Current Product */}
          <div className="flex-shrink-0 w-32 text-center">
            <div className="aspect-[3/4] bg-muted rounded-lg overflow-hidden mb-2 ring-2 ring-primary">
              <img 
                src={currentProduct.image} 
                alt={currentProduct.name}
                className="w-full h-full object-cover"
              />
            </div>
            <Badge>Current Item</Badge>
          </div>

          {/* Plus Sign */}
          <div className="flex items-center text-2xl text-muted-foreground">+</div>

          {/* Pairing Items */}
          {pairingItems.map((item) => (
            <button
              key={item.id}
              onClick={() => toggleItem(item.id)}
              className={cn(
                "flex-shrink-0 w-32 text-left transition-all",
                selectedItems.includes(item.id) && "scale-105"
              )}
            >
              <div className={cn(
                "aspect-[3/4] bg-muted rounded-lg overflow-hidden mb-2 relative",
                selectedItems.includes(item.id) && "ring-2 ring-primary"
              )}>
                <img 
                  src={item.image} 
                  alt={item.name}
                  className="w-full h-full object-cover"
                />
                {selectedItems.includes(item.id) && (
                  <div className="absolute top-2 right-2 w-6 h-6 rounded-full bg-primary text-primary-foreground flex items-center justify-center">
                    <Check className="h-4 w-4" />
                  </div>
                )}
              </div>
              <p className="text-xs font-medium line-clamp-1">{item.name}</p>
              <p className="text-sm font-bold">${item.price.toFixed(2)}</p>
            </button>
          ))}
        </div>

        {selectedItems.length > 0 && (
          <div className="mt-4 pt-4 border-t flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">{selectedItems.length} items selected</p>
              <p className="font-bold">Add ${totalPrice.toFixed(2)} to bag</p>
            </div>
            <Button>Add All to Bag</Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// ============ Customer Fit Reviews ============
interface FitReview {
  rating: 'runs-small' | 'true-to-size' | 'runs-large';
  count: number;
}

interface CustomerFitProps {
  fitData: FitReview[];
  sizePurchased: { size: string; count: number }[];
  totalReviews: number;
}

export function FashionCustomerFit({ fitData, sizePurchased, totalReviews }: CustomerFitProps) {
  const fitLabels = {
    'runs-small': 'Runs Small',
    'true-to-size': 'True to Size',
    'runs-large': 'Runs Large',
  };

  const maxCount = Math.max(...fitData.map(f => f.count));
  const trueFit = fitData.find(f => f.rating === 'true-to-size');
  const trueFitPercent = trueFit ? Math.round((trueFit.count / totalReviews) * 100) : 0;

  return (
    <div className="border rounded-xl overflow-hidden">
      <div className="bg-muted/50 p-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Users className="h-5 w-5" />
          <h3 className="font-semibold">Customer Fit Feedback</h3>
        </div>
        <span className="text-sm text-muted-foreground">{totalReviews} reviews</span>
      </div>

      <div className="p-4">
        {/* Fit Chart */}
        <div className="space-y-3 mb-6">
          {fitData.map((fit) => (
            <div key={fit.rating} className="flex items-center gap-3">
              <span className="text-sm w-28 flex-shrink-0">{fitLabels[fit.rating]}</span>
              <div className="flex-1 h-3 bg-muted rounded-full overflow-hidden">
                <div 
                  className={cn(
                    "h-full rounded-full transition-all",
                    fit.rating === 'true-to-size' ? "bg-green-500" : "bg-muted-foreground/40"
                  )}
                  style={{ width: `${(fit.count / maxCount) * 100}%` }}
                />
              </div>
              <span className="text-sm text-muted-foreground w-12 text-right">
                {Math.round((fit.count / totalReviews) * 100)}%
              </span>
            </div>
          ))}
        </div>

        {/* Recommendation */}
        <div className="p-4 bg-green-50 rounded-lg border border-green-200">
          <div className="flex items-center gap-2 text-green-800">
            <Check className="h-5 w-5" />
            <span className="font-medium">{trueFitPercent}% say this fits true to size</span>
          </div>
        </div>

        {/* Popular Sizes */}
        <div className="mt-4">
          <p className="text-sm font-medium mb-2">Most Purchased Sizes</p>
          <div className="flex gap-2">
            {sizePurchased.slice(0, 3).map((sp) => (
              <Badge key={sp.size} variant="outline" className="gap-1">
                {sp.size} <span className="text-muted-foreground">({sp.count})</span>
              </Badge>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// ============ Style Tags ============
type StyleTag = 'casual' | 'formal' | 'streetwear' | 'athleisure' | 'bohemian' | 'minimalist' | 'vintage' | 'preppy';

interface StyleTagsProps {
  tags: StyleTag[];
  occasions?: string[];
}

const styleConfig: Record<StyleTag, { label: string; color: string }> = {
  'casual': { label: 'Casual', color: 'bg-blue-100 text-blue-800' },
  'formal': { label: 'Formal', color: 'bg-slate-100 text-slate-800' },
  'streetwear': { label: 'Streetwear', color: 'bg-orange-100 text-orange-800' },
  'athleisure': { label: 'Athleisure', color: 'bg-green-100 text-green-800' },
  'bohemian': { label: 'Bohemian', color: 'bg-amber-100 text-amber-800' },
  'minimalist': { label: 'Minimalist', color: 'bg-gray-100 text-gray-800' },
  'vintage': { label: 'Vintage', color: 'bg-rose-100 text-rose-800' },
  'preppy': { label: 'Preppy', color: 'bg-emerald-100 text-emerald-800' },
};

export function FashionStyleTags({ tags, occasions }: StyleTagsProps) {
  return (
    <div className="space-y-3">
      <div>
        <label className="text-sm font-medium flex items-center gap-2 mb-2">
          <Palette className="h-4 w-4" />
          Style
        </label>
        <div className="flex flex-wrap gap-2">
          {tags.map((tag) => (
            <Badge key={tag} variant="outline" className={styleConfig[tag].color}>
              {styleConfig[tag].label}
            </Badge>
          ))}
        </div>
      </div>

      {occasions && occasions.length > 0 && (
        <div>
          <label className="text-sm font-medium flex items-center gap-2 mb-2">
            <Star className="h-4 w-4" />
            Perfect For
          </label>
          <div className="flex flex-wrap gap-2">
            {occasions.map((occasion, idx) => (
              <Badge key={idx} variant="secondary">
                {occasion}
              </Badge>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ============ Trending Badge ============
interface TrendingBadgeProps {
  rank?: number;
  category: string;
  viewsThisWeek?: number;
}

export function FashionTrendingBadge({ rank, category, viewsThisWeek }: TrendingBadgeProps) {
  if (!rank || rank > 10) return null;

  return (
    <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-gradient-to-r from-pink-500 to-orange-500 text-white rounded-full text-sm font-medium">
      <TrendingUp className="h-4 w-4" />
      #{rank} Trending in {category}
      {viewsThisWeek && (
        <span className="text-xs opacity-80">• {viewsThisWeek.toLocaleString()} views</span>
      )}
    </div>
  );
}

// ============ Sustainability Info ============
interface SustainabilityProps {
  materials: { name: string; percentage: number; sustainable?: boolean }[];
  certifications?: string[];
}

export function FashionSustainability({ materials, certifications }: SustainabilityProps) {
  const sustainableMaterials = materials.filter(m => m.sustainable);
  const sustainablePercent = sustainableMaterials.reduce((sum, m) => sum + m.percentage, 0);

  return (
    <div className="border rounded-xl overflow-hidden">
      <div className="bg-green-50 p-4 flex items-center gap-2">
        <Award className="h-5 w-5 text-green-700" />
        <h3 className="font-semibold text-green-800">Sustainability</h3>
      </div>

      <div className="p-4 space-y-4">
        {/* Materials */}
        <div>
          <p className="text-sm font-medium mb-2">Materials</p>
          <div className="space-y-2">
            {materials.map((material, idx) => (
              <div key={idx} className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2">
                  {material.sustainable && <Check className="h-4 w-4 text-green-600" />}
                  {material.name}
                </span>
                <span className="text-muted-foreground">{material.percentage}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* Sustainable Score */}
        <div className="p-3 bg-green-50 rounded-lg">
          <div className="flex items-center justify-between mb-1">
            <span className="text-sm font-medium">Sustainable Materials</span>
            <span className="font-bold text-green-700">{sustainablePercent}%</span>
          </div>
          <Progress value={sustainablePercent} className="h-2 [&>div]:bg-green-500" />
        </div>

        {/* Certifications */}
        {certifications && certifications.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {certifications.map((cert, idx) => (
              <Badge key={idx} variant="outline" className="bg-green-50 text-green-800 border-green-200">
                {cert}
              </Badge>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
