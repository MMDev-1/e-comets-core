// Kids Category Components - Toys R Us/Target Kids Inspired
// Age filters, safety certifications, parent reviews, gift finder
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { 
  Baby, Shield, Star, Heart, Gift, Check, Clock, 
  Sparkles, AlertTriangle, ThumbsUp, ThumbsDown, 
  Award, Users, Volume2, Lightbulb, Puzzle
} from 'lucide-react';

// ============ Age Recommendation Filter ============
type AgeRange = '0-2' | '3-5' | '6-8' | '9-12' | '13+';

interface AgeFilterProps {
  selectedAge?: AgeRange;
  onSelectAge: (age: AgeRange) => void;
  productAgeRange?: { min: number; max: number };
}

export function KidsAgeFilter({ selectedAge, onSelectAge, productAgeRange }: AgeFilterProps) {
  const ageRanges: { value: AgeRange; label: string; icon: string }[] = [
    { value: '0-2', label: 'Infant/Toddler', icon: '👶' },
    { value: '3-5', label: 'Preschool', icon: '🧒' },
    { value: '6-8', label: 'Early Elementary', icon: '🎒' },
    { value: '9-12', label: 'Tween', icon: '🎮' },
    { value: '13+', label: 'Teen', icon: '🎧' },
  ];

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <label className="text-sm font-medium flex items-center gap-2">
          <Baby className="h-4 w-4" />
          Recommended Age
        </label>
        {productAgeRange && (
          <Badge variant="outline" className="gap-1">
            Ages {productAgeRange.min}-{productAgeRange.max}
          </Badge>
        )}
      </div>
      
      <div className="flex flex-wrap gap-2">
        {ageRanges.map((range) => (
          <Button
            key={range.value}
            variant={selectedAge === range.value ? 'default' : 'outline'}
            size="sm"
            onClick={() => onSelectAge(range.value)}
            className="gap-1.5"
          >
            <span>{range.icon}</span>
            {range.label}
          </Button>
        ))}
      </div>
    </div>
  );
}

// ============ Safety Certifications ============
type SafetyCert = 'ASTM' | 'CPSC' | 'CE' | 'EN71' | 'non-toxic' | 'bpa-free' | 'lead-free' | 'phthalate-free';

interface SafetyCertificationsProps {
  certifications: SafetyCert[];
  warnings?: string[];
}

const safetyConfig: Record<SafetyCert, { label: string; color: string; description: string }> = {
  'ASTM': { label: 'ASTM Certified', color: 'bg-blue-100 text-blue-800', description: 'Meets ASTM F963 toy safety standards' },
  'CPSC': { label: 'CPSC Compliant', color: 'bg-green-100 text-green-800', description: 'Meets US Consumer Product Safety standards' },
  'CE': { label: 'CE Marked', color: 'bg-purple-100 text-purple-800', description: 'Meets European safety standards' },
  'EN71': { label: 'EN71 Certified', color: 'bg-indigo-100 text-indigo-800', description: 'European toy safety standard' },
  'non-toxic': { label: 'Non-Toxic', color: 'bg-emerald-100 text-emerald-800', description: 'Free from harmful chemicals' },
  'bpa-free': { label: 'BPA-Free', color: 'bg-teal-100 text-teal-800', description: 'Contains no Bisphenol A' },
  'lead-free': { label: 'Lead-Free', color: 'bg-cyan-100 text-cyan-800', description: 'Contains no lead paint or materials' },
  'phthalate-free': { label: 'Phthalate-Free', color: 'bg-sky-100 text-sky-800', description: 'Free from phthalate plasticizers' },
};

export function KidsSafetyCertifications({ certifications, warnings }: SafetyCertificationsProps) {
  return (
    <div className="border rounded-xl overflow-hidden">
      <div className="bg-green-50 p-4 flex items-center gap-2">
        <Shield className="h-5 w-5 text-green-600" />
        <h3 className="font-semibold text-green-800">Safety & Certifications</h3>
      </div>

      <div className="p-4 space-y-4">
        {/* Certification Badges */}
        <div className="flex flex-wrap gap-2">
          {certifications.map((cert) => {
            const config = safetyConfig[cert];
            return (
              <Badge 
                key={cert}
                variant="outline"
                className={cn("gap-1.5", config.color)}
                title={config.description}
              >
                <Shield className="h-3 w-3" />
                {config.label}
              </Badge>
            );
          })}
        </div>

        {/* Warnings */}
        {warnings && warnings.length > 0 && (
          <div className="p-3 bg-amber-50 rounded-lg border border-amber-200">
            <div className="flex items-center gap-2 text-amber-800 font-medium mb-2">
              <AlertTriangle className="h-4 w-4" />
              Safety Warnings
            </div>
            <ul className="space-y-1">
              {warnings.map((warning, idx) => (
                <li key={idx} className="text-sm text-amber-700 flex items-start gap-2">
                  <span className="text-amber-500">•</span>
                  {warning}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

// ============ Parent Review with Durability Focus ============
interface ParentReview {
  id: string;
  author: string;
  childAge: string;
  rating: number;
  title: string;
  content: string;
  date: string;
  durabilityRating: number;
  engagementLevel: 'low' | 'medium' | 'high';
  wouldRecommend: boolean;
  verifiedPurchase: boolean;
  helpfulCount: number;
}

interface ParentReviewsProps {
  reviews: ParentReview[];
  averageDurability: number;
  averageEngagement: number;
  recommendPercent: number;
}

export function KidsParentReviews({ reviews, averageDurability, averageEngagement, recommendPercent }: ParentReviewsProps) {
  const engagementConfig = {
    low: { label: 'Low', color: 'text-red-600', icon: '😐' },
    medium: { label: 'Medium', color: 'text-amber-600', icon: '🙂' },
    high: { label: 'High', color: 'text-green-600', icon: '😄' },
  };

  return (
    <div className="space-y-6">
      {/* Summary Stats */}
      <Card className="bg-gradient-to-br from-primary/5 to-accent/5">
        <CardContent className="p-6">
          <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
            <Users className="h-5 w-5" />
            Parent Insights
          </h3>
          
          <div className="grid grid-cols-3 gap-4">
            {/* Durability */}
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-2 rounded-full bg-background flex items-center justify-center">
                <span className="text-2xl font-bold">{averageDurability.toFixed(1)}</span>
              </div>
              <p className="text-sm font-medium">Durability</p>
              <div className="flex justify-center mt-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star 
                    key={star}
                    className={cn(
                      "h-3 w-3",
                      star <= averageDurability ? "fill-primary text-primary" : "text-muted-foreground"
                    )}
                  />
                ))}
              </div>
            </div>

            {/* Engagement */}
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-2 rounded-full bg-background flex items-center justify-center">
                <span className="text-2xl font-bold">{averageEngagement.toFixed(1)}</span>
              </div>
              <p className="text-sm font-medium">Engagement</p>
              <div className="flex justify-center mt-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star 
                    key={star}
                    className={cn(
                      "h-3 w-3",
                      star <= averageEngagement ? "fill-accent text-accent" : "text-muted-foreground"
                    )}
                  />
                ))}
              </div>
            </div>

            {/* Recommend */}
            <div className="text-center">
              <div className="w-16 h-16 mx-auto mb-2 rounded-full bg-background flex items-center justify-center">
                <span className="text-2xl font-bold">{recommendPercent}%</span>
              </div>
              <p className="text-sm font-medium">Recommend</p>
              <ThumbsUp className="h-4 w-4 mx-auto mt-1 text-green-600" />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Reviews List */}
      <div className="space-y-4">
        {reviews.map((review) => (
          <Card key={review.id}>
            <CardContent className="p-4">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <Avatar>
                    <AvatarFallback>{review.author[0]}</AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium">{review.author}</p>
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                      <Baby className="h-3 w-3" />
                      Child age: {review.childAge}
                      {review.verifiedPurchase && (
                        <Badge variant="outline" className="text-xs gap-1 ml-2">
                          <Check className="h-2.5 w-2.5" />
                          Verified
                        </Badge>
                      )}
                    </div>
                  </div>
                </div>
                <span className="text-sm text-muted-foreground">{review.date}</span>
              </div>

              {/* Rating */}
              <div className="flex items-center gap-2 mb-2">
                <div className="flex">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star 
                      key={star}
                      className={cn(
                        "h-4 w-4",
                        star <= review.rating ? "fill-primary text-primary" : "text-muted-foreground"
                      )}
                    />
                  ))}
                </div>
                <span className="font-semibold">{review.title}</span>
              </div>

              <p className="text-muted-foreground mb-4">{review.content}</p>

              {/* Quick Stats */}
              <div className="flex flex-wrap gap-3 text-sm">
                <div className="flex items-center gap-1.5 px-2 py-1 bg-muted rounded-full">
                  <Shield className="h-3.5 w-3.5" />
                  Durability: {review.durabilityRating}/5
                </div>
                <div className={cn(
                  "flex items-center gap-1.5 px-2 py-1 rounded-full",
                  review.engagementLevel === 'high' ? "bg-green-50 text-green-700" :
                  review.engagementLevel === 'medium' ? "bg-amber-50 text-amber-700" :
                  "bg-red-50 text-red-700"
                )}>
                  <span>{engagementConfig[review.engagementLevel].icon}</span>
                  {engagementConfig[review.engagementLevel].label} engagement
                </div>
                {review.wouldRecommend ? (
                  <div className="flex items-center gap-1.5 px-2 py-1 bg-green-50 text-green-700 rounded-full">
                    <ThumbsUp className="h-3.5 w-3.5" />
                    Recommends
                  </div>
                ) : (
                  <div className="flex items-center gap-1.5 px-2 py-1 bg-red-50 text-red-700 rounded-full">
                    <ThumbsDown className="h-3.5 w-3.5" />
                    Doesn&apos;t recommend
                  </div>
                )}
              </div>

              {/* Helpful */}
              <div className="mt-4 pt-3 border-t flex items-center justify-between">
                <span className="text-sm text-muted-foreground">
                  {review.helpfulCount} parents found this helpful
                </span>
                <Button variant="outline" size="sm">Helpful</Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

// ============ Gift Finder by Age ============
interface GiftSuggestion {
  id: string;
  name: string;
  image: string;
  price: number;
  ageRange: string;
  category: string;
  rating: number;
  isPopular?: boolean;
}

interface GiftFinderProps {
  suggestions: GiftSuggestion[];
  storeSlug: string;
}

export function KidsGiftFinder({ suggestions, storeSlug }: GiftFinderProps) {
  const [selectedAge, setSelectedAge] = useState<string>('3-5');
  const [budget, setBudget] = useState<string>('all');

  const budgetOptions = [
    { value: 'all', label: 'All' },
    { value: 'under25', label: 'Under $25' },
    { value: '25-50', label: '$25-$50' },
    { value: '50-100', label: '$50-$100' },
    { value: 'over100', label: '$100+' },
  ];

  const filtered = suggestions.filter(s => {
    if (s.ageRange !== selectedAge) return false;
    if (budget === 'under25' && s.price >= 25) return false;
    if (budget === '25-50' && (s.price < 25 || s.price > 50)) return false;
    if (budget === '50-100' && (s.price < 50 || s.price > 100)) return false;
    if (budget === 'over100' && s.price < 100) return false;
    return true;
  });

  return (
    <Card className="border-2 border-accent/30">
      <CardHeader className="bg-gradient-to-r from-accent/10 to-primary/10">
        <CardTitle className="flex items-center gap-2">
          <Gift className="h-5 w-5 text-accent" />
          Gift Finder
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Find the perfect gift based on age and budget
        </p>
      </CardHeader>

      <CardContent className="p-4 space-y-4">
        {/* Age Selection */}
        <div>
          <label className="text-sm font-medium mb-2 block">Age Group</label>
          <div className="flex flex-wrap gap-2">
            {['0-2', '3-5', '6-8', '9-12', '13+'].map((age) => (
              <Button
                key={age}
                variant={selectedAge === age ? 'default' : 'outline'}
                size="sm"
                onClick={() => setSelectedAge(age)}
              >
                {age} years
              </Button>
            ))}
          </div>
        </div>

        {/* Budget Selection */}
        <div>
          <label className="text-sm font-medium mb-2 block">Budget</label>
          <div className="flex flex-wrap gap-2">
            {budgetOptions.map((opt) => (
              <Button
                key={opt.value}
                variant={budget === opt.value ? 'default' : 'outline'}
                size="sm"
                onClick={() => setBudget(opt.value)}
              >
                {opt.label}
              </Button>
            ))}
          </div>
        </div>

        {/* Results */}
        <div className="grid grid-cols-2 gap-4 mt-4">
          {filtered.slice(0, 4).map((item) => (
            <Link 
              key={item.id}
              to={`/store/${storeSlug}/product/${item.id}`}
              className="group"
            >
              <div className="relative aspect-square bg-muted rounded-lg overflow-hidden mb-2">
                <img 
                  src={item.image}
                  alt={item.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                />
                {item.isPopular && (
                  <Badge className="absolute top-2 left-2 bg-accent text-accent-foreground">
                    <Sparkles className="h-3 w-3 mr-1" />
                    Popular
                  </Badge>
                )}
              </div>
              <p className="text-sm font-medium line-clamp-1 group-hover:text-primary">{item.name}</p>
              <div className="flex items-center justify-between">
                <span className="text-sm font-bold">${item.price.toFixed(2)}</span>
                <div className="flex items-center">
                  <Star className="h-3 w-3 fill-primary text-primary" />
                  <span className="text-xs ml-0.5">{item.rating}</span>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-8 text-muted-foreground">
            <Gift className="h-12 w-12 mx-auto mb-3 opacity-30" />
            <p>No gifts found matching your criteria</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// ============ Learning & Development Tags ============
type LearningSkill = 'motor-skills' | 'creativity' | 'problem-solving' | 'social' | 'stem' | 'language' | 'sensory' | 'imagination';

interface LearningTagsProps {
  skills: LearningSkill[];
}

const skillConfig: Record<LearningSkill, { label: string; icon: React.ReactNode; color: string }> = {
  'motor-skills': { label: 'Motor Skills', icon: <Puzzle className="h-3 w-3" />, color: 'bg-blue-100 text-blue-800' },
  'creativity': { label: 'Creativity', icon: <Sparkles className="h-3 w-3" />, color: 'bg-purple-100 text-purple-800' },
  'problem-solving': { label: 'Problem Solving', icon: <Lightbulb className="h-3 w-3" />, color: 'bg-amber-100 text-amber-800' },
  'social': { label: 'Social Skills', icon: <Users className="h-3 w-3" />, color: 'bg-pink-100 text-pink-800' },
  'stem': { label: 'STEM', icon: <Award className="h-3 w-3" />, color: 'bg-green-100 text-green-800' },
  'language': { label: 'Language', icon: <Volume2 className="h-3 w-3" />, color: 'bg-indigo-100 text-indigo-800' },
  'sensory': { label: 'Sensory', icon: <Heart className="h-3 w-3" />, color: 'bg-red-100 text-red-800' },
  'imagination': { label: 'Imagination', icon: <Sparkles className="h-3 w-3" />, color: 'bg-cyan-100 text-cyan-800' },
};

export function KidsLearningTags({ skills }: LearningTagsProps) {
  return (
    <div className="space-y-2">
      <label className="text-sm font-medium flex items-center gap-2">
        <Award className="h-4 w-4" />
        Develops
      </label>
      <div className="flex flex-wrap gap-2">
        {skills.map((skill) => {
          const config = skillConfig[skill];
          return (
            <Badge 
              key={skill}
              variant="outline"
              className={cn("gap-1.5", config.color)}
            >
              {config.icon}
              {config.label}
            </Badge>
          );
        })}
      </div>
    </div>
  );
}

// ============ Product Warnings Badge ============
interface ProductWarningProps {
  ageWarning?: string;
  chokeHazard: boolean;
  supervisionRequired: boolean;
  smallParts: boolean;
}

export function KidsProductWarning({ ageWarning, chokeHazard, supervisionRequired, smallParts }: ProductWarningProps) {
  if (!chokeHazard && !supervisionRequired && !smallParts && !ageWarning) return null;

  return (
    <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg">
      <div className="flex items-center gap-2 text-amber-800 font-medium mb-2">
        <AlertTriangle className="h-4 w-4" />
        Important Safety Information
      </div>
      <ul className="space-y-1 text-sm text-amber-700">
        {ageWarning && <li>• {ageWarning}</li>}
        {chokeHazard && <li>• CHOKING HAZARD - Small parts. Not for children under 3 years.</li>}
        {smallParts && <li>• Contains small parts</li>}
        {supervisionRequired && <li>• Adult supervision required</li>}
      </ul>
    </div>
  );
}
