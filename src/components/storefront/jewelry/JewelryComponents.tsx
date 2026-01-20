// Jewelry Category Components - Tiffany/Cartier Inspired
// 360° viewers, size guides, gift registry, certification display
import { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { 
  RotateCw, Ruler, Gift, Award, Shield, Heart, 
  Sparkles, ChevronLeft, ChevronRight, Check, X,
  Crown, Gem, Clock, Truck
} from 'lucide-react';

// ============ 360° Product Viewer ============
interface ProductViewer360Props {
  images: string[]; // Array of images from different angles
  productName: string;
}

export function Jewelry360Viewer({ images, productName }: ProductViewer360Props) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isAutoPlaying, setIsAutoPlaying] = useState(false);
  const startX = useRef(0);

  const handleMouseDown = (e: React.MouseEvent) => {
    setIsDragging(true);
    startX.current = e.clientX;
    setIsAutoPlaying(false);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    const diff = e.clientX - startX.current;
    if (Math.abs(diff) > 20) {
      const direction = diff > 0 ? 1 : -1;
      setCurrentIndex(prev => (prev + direction + images.length) % images.length);
      startX.current = e.clientX;
    }
  };

  const handleMouseUp = () => setIsDragging(false);

  const toggleAutoPlay = () => {
    setIsAutoPlaying(!isAutoPlaying);
  };

  // Auto-play rotation
  useState(() => {
    if (!isAutoPlaying) return;
    const interval = setInterval(() => {
      setCurrentIndex(prev => (prev + 1) % images.length);
    }, 100);
    return () => clearInterval(interval);
  });

  return (
    <div className="relative bg-gradient-to-b from-muted/50 to-background rounded-xl overflow-hidden">
      <div 
        className="aspect-square cursor-grab active:cursor-grabbing select-none"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        <img 
          src={images[currentIndex]} 
          alt={`${productName} - view ${currentIndex + 1}`}
          className="w-full h-full object-contain"
          draggable={false}
        />
      </div>

      {/* Controls */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-background/90 backdrop-blur-sm rounded-full px-4 py-2 shadow-lg">
        <Button 
          variant="ghost" 
          size="icon" 
          className="h-8 w-8"
          onClick={() => setCurrentIndex(prev => (prev - 1 + images.length) % images.length)}
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <Button 
          variant="ghost" 
          size="sm" 
          className="gap-1.5"
          onClick={toggleAutoPlay}
        >
          <RotateCw className={cn("h-4 w-4", isAutoPlaying && "animate-spin")} />
          360°
        </Button>
        <Button 
          variant="ghost" 
          size="icon" 
          className="h-8 w-8"
          onClick={() => setCurrentIndex(prev => (prev + 1) % images.length)}
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      {/* Progress indicator */}
      <div className="absolute bottom-16 left-1/2 -translate-x-1/2 flex gap-1">
        {images.map((_, idx) => (
          <div 
            key={idx}
            className={cn(
              "w-1.5 h-1.5 rounded-full transition-colors",
              idx === currentIndex ? "bg-primary" : "bg-muted-foreground/30"
            )}
          />
        ))}
      </div>

      {/* Instructions overlay */}
      <div className="absolute top-4 left-4 text-xs text-muted-foreground bg-background/80 backdrop-blur-sm rounded-full px-3 py-1.5">
        <RotateCw className="h-3 w-3 inline mr-1" />
        Drag to rotate
      </div>
    </div>
  );
}

// ============ Ring Size Guide ============
interface RingSizeGuideProps {
  availableSizes: string[];
  selectedSize?: string;
  onSelectSize: (size: string) => void;
}

export function JewelryRingSizeGuide({ availableSizes, selectedSize, onSelectSize }: RingSizeGuideProps) {
  const sizeChart = [
    { us: '4', uk: 'H', eu: '46.8', diameter: '14.9mm' },
    { us: '5', uk: 'J', eu: '49.3', diameter: '15.7mm' },
    { us: '6', uk: 'L', eu: '51.9', diameter: '16.5mm' },
    { us: '7', uk: 'N', eu: '54.4', diameter: '17.3mm' },
    { us: '8', uk: 'P', eu: '57.0', diameter: '18.1mm' },
    { us: '9', uk: 'R', eu: '59.5', diameter: '18.9mm' },
    { us: '10', uk: 'T', eu: '62.1', diameter: '19.8mm' },
  ];

  return (
    <div className="border rounded-xl p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-bold flex items-center gap-2">
          <Ruler className="h-5 w-5" />
          Ring Size Guide
        </h3>
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm">How to Measure</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>How to Find Your Ring Size</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 text-sm">
              <div className="p-4 bg-muted rounded-lg">
                <h4 className="font-semibold mb-2">Method 1: Use an Existing Ring</h4>
                <p className="text-muted-foreground">Measure the inside diameter of a ring that fits well and compare to our chart.</p>
              </div>
              <div className="p-4 bg-muted rounded-lg">
                <h4 className="font-semibold mb-2">Method 2: Paper Strip</h4>
                <ol className="text-muted-foreground space-y-1 list-decimal list-inside">
                  <li>Cut a thin strip of paper</li>
                  <li>Wrap it around your finger</li>
                  <li>Mark where the paper overlaps</li>
                  <li>Measure the length in mm</li>
                </ol>
              </div>
              <p className="text-xs text-muted-foreground">Tip: Measure at the end of the day when fingers are at their largest.</p>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Size Selection */}
      <div className="flex flex-wrap gap-2 mb-6">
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

      {/* Size Chart */}
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b">
              <th className="text-left py-2">US</th>
              <th className="text-left py-2">UK</th>
              <th className="text-left py-2">EU</th>
              <th className="text-left py-2">Diameter</th>
            </tr>
          </thead>
          <tbody>
            {sizeChart.map((row) => (
              <tr 
                key={row.us} 
                className={cn(
                  "border-b last:border-0",
                  availableSizes.includes(row.us) && "bg-muted/50",
                  selectedSize === row.us && "bg-primary/10"
                )}
              >
                <td className="py-2 font-medium">{row.us}</td>
                <td className="py-2">{row.uk}</td>
                <td className="py-2">{row.eu}</td>
                <td className="py-2">{row.diameter}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ============ Gift Registry ============
interface RegistryItem {
  id: string;
  productId: string;
  productName: string;
  productImage: string;
  price: number;
  isPurchased: boolean;
  purchasedBy?: string;
}

interface GiftRegistryProps {
  registryName: string;
  eventDate: string;
  eventType: 'wedding' | 'engagement' | 'anniversary' | 'birthday';
  items: RegistryItem[];
  storeSlug: string;
  isOwner?: boolean;
}

export function JewelryGiftRegistry({
  registryName,
  eventDate,
  eventType,
  items,
  storeSlug,
  isOwner = false,
}: GiftRegistryProps) {
  const eventIcons = {
    wedding: '💍',
    engagement: '💎',
    anniversary: '❤️',
    birthday: '🎁',
  };

  const purchased = items.filter(i => i.isPurchased).length;
  const progress = (purchased / items.length) * 100;

  return (
    <Card className="border-2">
      <CardHeader className="bg-gradient-to-r from-primary/5 to-accent/5">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-2xl mb-1">{eventIcons[eventType]}</p>
            <CardTitle className="text-xl">{registryName}</CardTitle>
            <p className="text-sm text-muted-foreground mt-1">
              {eventType.charAt(0).toUpperCase() + eventType.slice(1)} • {eventDate}
            </p>
          </div>
          {!isOwner && (
            <Button variant="outline" size="sm" className="gap-1.5">
              <Gift className="h-4 w-4" />
              Share
            </Button>
          )}
        </div>

        {/* Progress */}
        <div className="mt-4">
          <div className="flex justify-between text-sm mb-2">
            <span>{purchased} of {items.length} gifts purchased</span>
            <span className="font-medium">{Math.round(progress)}%</span>
          </div>
          <div className="h-2 bg-muted rounded-full overflow-hidden">
            <div 
              className="h-full bg-gradient-to-r from-primary to-accent transition-all duration-500"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-4">
        <div className="grid gap-3">
          {items.map((item) => (
            <div 
              key={item.id}
              className={cn(
                "flex items-center gap-4 p-3 rounded-lg border transition-colors",
                item.isPurchased ? "bg-muted/50 opacity-75" : "hover:bg-muted/30"
              )}
            >
              <img 
                src={item.productImage} 
                alt={item.productName}
                className="w-16 h-16 rounded-lg object-cover"
              />
              <div className="flex-1 min-w-0">
                <Link 
                  to={`/store/${storeSlug}/product/${item.productId}`}
                  className={cn(
                    "font-medium hover:text-primary line-clamp-1",
                    item.isPurchased && "line-through"
                  )}
                >
                  {item.productName}
                </Link>
                <p className="text-sm text-muted-foreground">${item.price.toFixed(2)}</p>
              </div>
              {item.isPurchased ? (
                <Badge variant="outline" className="gap-1.5 bg-green-50 text-green-700 border-green-200">
                  <Check className="h-3 w-3" />
                  Purchased
                </Badge>
              ) : (
                <Button size="sm">Buy This Gift</Button>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

// ============ Certification Display ============
interface Certification {
  type: 'GIA' | 'AGS' | 'IGI' | 'EGL' | 'HRD';
  number: string;
  grade?: string;
  details?: {
    carat?: string;
    color?: string;
    clarity?: string;
    cut?: string;
  };
}

interface CertificationDisplayProps {
  certification: Certification;
  downloadUrl?: string;
}

export function JewelryCertification({ certification, downloadUrl }: CertificationDisplayProps) {
  const certLogos: Record<string, string> = {
    GIA: 'Gemological Institute of America',
    AGS: 'American Gem Society',
    IGI: 'International Gemological Institute',
    EGL: 'European Gemological Laboratory',
    HRD: 'Hoge Raad voor Diamant',
  };

  return (
    <div className="border rounded-xl overflow-hidden">
      <div className="bg-gradient-to-r from-slate-900 to-slate-700 text-white p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Award className="h-8 w-8" />
            <div>
              <p className="font-bold text-lg">{certification.type} Certified</p>
              <p className="text-sm text-slate-300">{certLogos[certification.type]}</p>
            </div>
          </div>
          <Shield className="h-12 w-12 opacity-20" />
        </div>
      </div>

      <div className="p-4">
        <div className="flex justify-between items-center mb-4">
          <span className="text-sm text-muted-foreground">Certificate #</span>
          <span className="font-mono font-medium">{certification.number}</span>
        </div>

        {certification.details && (
          <div className="grid grid-cols-4 gap-2">
            {certification.details.carat && (
              <div className="text-center p-3 bg-muted rounded-lg">
                <p className="text-xs text-muted-foreground uppercase">Carat</p>
                <p className="font-bold text-lg">{certification.details.carat}</p>
              </div>
            )}
            {certification.details.color && (
              <div className="text-center p-3 bg-muted rounded-lg">
                <p className="text-xs text-muted-foreground uppercase">Color</p>
                <p className="font-bold text-lg">{certification.details.color}</p>
              </div>
            )}
            {certification.details.clarity && (
              <div className="text-center p-3 bg-muted rounded-lg">
                <p className="text-xs text-muted-foreground uppercase">Clarity</p>
                <p className="font-bold text-lg">{certification.details.clarity}</p>
              </div>
            )}
            {certification.details.cut && (
              <div className="text-center p-3 bg-muted rounded-lg">
                <p className="text-xs text-muted-foreground uppercase">Cut</p>
                <p className="font-bold text-lg">{certification.details.cut}</p>
              </div>
            )}
          </div>
        )}

        {downloadUrl && (
          <Button variant="outline" className="w-full mt-4" asChild>
            <a href={downloadUrl} target="_blank" rel="noopener noreferrer">
              View Full Certificate
            </a>
          </Button>
        )}
      </div>
    </div>
  );
}

// ============ Luxury Trust Badges ============
export function JewelryTrustBadges() {
  const badges = [
    { icon: <Gem className="h-5 w-5" />, label: 'Authentic Gems', desc: 'Certified stones' },
    { icon: <Shield className="h-5 w-5" />, label: 'Lifetime Warranty', desc: 'Free repairs' },
    { icon: <Truck className="h-5 w-5" />, label: 'Insured Shipping', desc: 'Fully protected' },
    { icon: <Crown className="h-5 w-5" />, label: 'Luxury Packaging', desc: 'Gift-ready' },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 py-6 border-y">
      {badges.map((badge, idx) => (
        <div key={idx} className="text-center">
          <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary/10 to-accent/10 flex items-center justify-center mx-auto mb-2">
            {badge.icon}
          </div>
          <p className="font-medium text-sm">{badge.label}</p>
          <p className="text-xs text-muted-foreground">{badge.desc}</p>
        </div>
      ))}
    </div>
  );
}

// ============ Material & Care Info ============
interface MaterialCareProps {
  material: string;
  purity?: string;
  weight?: string;
  gemstones?: { name: string; carat: string }[];
  careInstructions: string[];
}

export function JewelryMaterialCare({ material, purity, weight, gemstones, careInstructions }: MaterialCareProps) {
  return (
    <Tabs defaultValue="materials" className="border rounded-xl overflow-hidden">
      <TabsList className="w-full rounded-none bg-muted/50">
        <TabsTrigger value="materials" className="flex-1">Materials</TabsTrigger>
        <TabsTrigger value="care" className="flex-1">Care</TabsTrigger>
      </TabsList>

      <TabsContent value="materials" className="p-4 m-0">
        <div className="space-y-3">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Metal</span>
            <span className="font-medium">{material}</span>
          </div>
          {purity && (
            <div className="flex justify-between">
              <span className="text-muted-foreground">Purity</span>
              <span className="font-medium">{purity}</span>
            </div>
          )}
          {weight && (
            <div className="flex justify-between">
              <span className="text-muted-foreground">Weight</span>
              <span className="font-medium">{weight}</span>
            </div>
          )}
          {gemstones && gemstones.length > 0 && (
            <div className="pt-3 border-t">
              <p className="text-sm font-medium mb-2">Gemstones</p>
              {gemstones.map((gem, idx) => (
                <div key={idx} className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{gem.name}</span>
                  <span>{gem.carat}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </TabsContent>

      <TabsContent value="care" className="p-4 m-0">
        <ul className="space-y-2">
          {careInstructions.map((instruction, idx) => (
            <li key={idx} className="flex items-start gap-2 text-sm">
              <Sparkles className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
              <span>{instruction}</span>
            </li>
          ))}
        </ul>
      </TabsContent>
    </Tabs>
  );
}
