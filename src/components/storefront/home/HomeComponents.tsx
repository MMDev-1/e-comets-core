// Home & Furniture Category Components - IKEA/West Elm Inspired
// Room visualizers, dimension guides, assembly info, style matcher
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Slider } from '@/components/ui/slider';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { 
  Maximize2, Ruler, Layers, Palette, Sofa, Lightbulb,
  Package, Wrench, Clock, Check, ChevronRight, 
  Armchair, Lamp, ImageIcon, ArrowUpDown, Info
} from 'lucide-react';

// ============ Room Visualizer ============
interface RoomVisualizerProps {
  productImage: string;
  roomBackgrounds: { id: string; name: string; image: string }[];
  productName: string;
}

export function HomeRoomVisualizer({ productImage, roomBackgrounds, productName }: RoomVisualizerProps) {
  const [selectedRoom, setSelectedRoom] = useState(roomBackgrounds[0]);
  const [productScale, setProductScale] = useState(100);
  const [productPosition, setProductPosition] = useState({ x: 50, y: 70 });

  return (
    <div className="border rounded-xl overflow-hidden">
      <div className="bg-muted/50 p-3 flex items-center justify-between">
        <h3 className="font-semibold flex items-center gap-2">
          <ImageIcon className="h-4 w-4" />
          Room Visualizer
        </h3>
        <Badge variant="outline">Beta</Badge>
      </div>

      {/* Room Preview */}
      <div className="relative aspect-video bg-muted overflow-hidden">
        <img 
          src={selectedRoom.image} 
          alt={selectedRoom.name}
          className="w-full h-full object-cover"
        />
        {/* Product overlay */}
        <div 
          className="absolute cursor-move transition-transform"
          style={{
            left: `${productPosition.x}%`,
            top: `${productPosition.y}%`,
            transform: `translate(-50%, -50%) scale(${productScale / 100})`,
          }}
          draggable={false}
        >
          <img 
            src={productImage}
            alt={productName}
            className="max-w-48 max-h-48 object-contain drop-shadow-2xl"
            draggable={false}
          />
        </div>
      </div>

      {/* Controls */}
      <div className="p-4 space-y-4">
        {/* Room Selection */}
        <div>
          <label className="text-sm font-medium mb-2 block">Select Room</label>
          <div className="flex gap-2 overflow-x-auto pb-2">
            {roomBackgrounds.map((room) => (
              <button
                key={room.id}
                onClick={() => setSelectedRoom(room)}
                className={cn(
                  "flex-shrink-0 rounded-lg overflow-hidden border-2 transition-colors",
                  selectedRoom.id === room.id ? "border-primary" : "border-transparent"
                )}
              >
                <img 
                  src={room.image} 
                  alt={room.name}
                  className="w-20 h-14 object-cover"
                />
              </button>
            ))}
          </div>
        </div>

        {/* Scale Slider */}
        <div>
          <div className="flex justify-between items-center mb-2">
            <label className="text-sm font-medium">Size</label>
            <span className="text-sm text-muted-foreground">{productScale}%</span>
          </div>
          <Slider
            value={[productScale]}
            onValueChange={([val]) => setProductScale(val)}
            min={50}
            max={150}
            step={5}
          />
        </div>

        <p className="text-xs text-muted-foreground">
          Drag product to reposition in room. Visualization is approximate.
        </p>
      </div>
    </div>
  );
}

// ============ Product Dimensions ============
interface Dimension {
  label: string;
  value: string;
  unit: string;
}

interface DimensionsGuideProps {
  dimensions: Dimension[];
  weight?: string;
  images?: { label: string; url: string }[];
}

export function HomeDimensionsGuide({ dimensions, weight, images }: DimensionsGuideProps) {
  return (
    <div className="border rounded-xl overflow-hidden">
      <div className="bg-muted/50 p-4 flex items-center gap-2">
        <Ruler className="h-5 w-5" />
        <h3 className="font-semibold">Dimensions</h3>
      </div>

      <div className="p-4">
        {/* Dimension Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-4">
          {dimensions.map((dim, idx) => (
            <div key={idx} className="text-center p-4 bg-muted/30 rounded-lg">
              <p className="text-xs text-muted-foreground uppercase mb-1">{dim.label}</p>
              <p className="font-bold text-xl">{dim.value}</p>
              <p className="text-sm text-muted-foreground">{dim.unit}</p>
            </div>
          ))}
          {weight && (
            <div className="text-center p-4 bg-muted/30 rounded-lg">
              <p className="text-xs text-muted-foreground uppercase mb-1">Weight</p>
              <p className="font-bold text-xl">{weight.split(' ')[0]}</p>
              <p className="text-sm text-muted-foreground">{weight.split(' ')[1] || 'lbs'}</p>
            </div>
          )}
        </div>

        {/* Dimension Images */}
        {images && images.length > 0 && (
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline" className="w-full">
                <Maximize2 className="h-4 w-4 mr-2" />
                View Dimension Diagram
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Product Dimensions</DialogTitle>
              </DialogHeader>
              <Tabs defaultValue={images[0].label}>
                <TabsList>
                  {images.map((img) => (
                    <TabsTrigger key={img.label} value={img.label}>{img.label}</TabsTrigger>
                  ))}
                </TabsList>
                {images.map((img) => (
                  <TabsContent key={img.label} value={img.label}>
                    <img 
                      src={img.url} 
                      alt={img.label}
                      className="w-full object-contain max-h-96"
                    />
                  </TabsContent>
                ))}
              </Tabs>
            </DialogContent>
          </Dialog>
        )}
      </div>
    </div>
  );
}

// ============ Assembly Information ============
interface AssemblyInfoProps {
  assemblyRequired: boolean;
  estimatedTime?: string;
  difficulty?: 'easy' | 'moderate' | 'complex';
  toolsNeeded?: string[];
  includesHardware: boolean;
  instructionsUrl?: string;
}

export function HomeAssemblyInfo({
  assemblyRequired,
  estimatedTime,
  difficulty,
  toolsNeeded,
  includesHardware,
  instructionsUrl,
}: AssemblyInfoProps) {
  if (!assemblyRequired) {
    return (
      <div className="flex items-center gap-3 p-4 bg-green-50 rounded-lg border border-green-200">
        <Check className="h-5 w-5 text-green-600" />
        <div>
          <p className="font-medium text-green-800">No Assembly Required</p>
          <p className="text-sm text-green-600">This item ships fully assembled</p>
        </div>
      </div>
    );
  }

  const difficultyConfig = {
    easy: { label: 'Easy', color: 'text-green-600 bg-green-50', bars: 1 },
    moderate: { label: 'Moderate', color: 'text-amber-600 bg-amber-50', bars: 2 },
    complex: { label: 'Complex', color: 'text-red-600 bg-red-50', bars: 3 },
  };

  const config = difficulty ? difficultyConfig[difficulty] : difficultyConfig.moderate;

  return (
    <div className="border rounded-xl overflow-hidden">
      <div className="bg-muted/50 p-4 flex items-center gap-2">
        <Wrench className="h-5 w-5" />
        <h3 className="font-semibold">Assembly Required</h3>
      </div>

      <div className="p-4 space-y-4">
        {/* Time & Difficulty */}
        <div className="grid grid-cols-2 gap-4">
          {estimatedTime && (
            <div className="flex items-center gap-3">
              <Clock className="h-8 w-8 text-muted-foreground" />
              <div>
                <p className="text-sm text-muted-foreground">Est. Time</p>
                <p className="font-semibold">{estimatedTime}</p>
              </div>
            </div>
          )}
          {difficulty && (
            <div className="flex items-center gap-3">
              <Layers className="h-8 w-8 text-muted-foreground" />
              <div>
                <p className="text-sm text-muted-foreground">Difficulty</p>
                <div className="flex items-center gap-2">
                  <span className={cn("font-semibold", config.color.split(' ')[0])}>{config.label}</span>
                  <div className="flex gap-0.5">
                    {[1, 2, 3].map((bar) => (
                      <div 
                        key={bar}
                        className={cn(
                          "w-2 h-4 rounded-sm",
                          bar <= config.bars ? config.color.split(' ')[1] : "bg-muted"
                        )}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Tools */}
        {toolsNeeded && toolsNeeded.length > 0 && (
          <div>
            <p className="text-sm font-medium mb-2">Tools Needed</p>
            <div className="flex flex-wrap gap-2">
              {toolsNeeded.map((tool, idx) => (
                <Badge key={idx} variant="outline">{tool}</Badge>
              ))}
            </div>
          </div>
        )}

        {/* Hardware */}
        <div className="flex items-center gap-2 text-sm">
          {includesHardware ? (
            <>
              <Check className="h-4 w-4 text-green-600" />
              <span>All hardware included</span>
            </>
          ) : (
            <>
              <Info className="h-4 w-4 text-amber-600" />
              <span>Some hardware may need to be purchased separately</span>
            </>
          )}
        </div>

        {/* Instructions Link */}
        {instructionsUrl && (
          <Button variant="outline" className="w-full" asChild>
            <a href={instructionsUrl} target="_blank" rel="noopener noreferrer">
              Download Assembly Instructions
            </a>
          </Button>
        )}
      </div>
    </div>
  );
}

// ============ Style Matcher ============
interface StyleSuggestion {
  id: string;
  name: string;
  image: string;
  price: number;
  category: string;
}

interface StyleMatcherProps {
  currentProduct: { id: string; style: string };
  suggestions: StyleSuggestion[];
  storeSlug: string;
}

export function HomeStyleMatcher({ currentProduct, suggestions, storeSlug }: StyleMatcherProps) {
  const [filter, setFilter] = useState<string>('all');
  const categories = ['all', ...new Set(suggestions.map(s => s.category))];

  const filtered = filter === 'all' 
    ? suggestions 
    : suggestions.filter(s => s.category === filter);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Palette className="h-5 w-5" />
          Complete the Look
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Items that complement your {currentProduct.style} style selection
        </p>
      </CardHeader>
      <CardContent>
        {/* Category Filter */}
        <div className="flex gap-2 overflow-x-auto pb-3 mb-4">
          {categories.map((cat) => (
            <Button
              key={cat}
              variant={filter === cat ? 'default' : 'outline'}
              size="sm"
              onClick={() => setFilter(cat)}
              className="capitalize flex-shrink-0"
            >
              {cat}
            </Button>
          ))}
        </div>

        {/* Suggestions Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {filtered.slice(0, 4).map((item) => (
            <Link 
              key={item.id}
              to={`/store/${storeSlug}/product/${item.id}`}
              className="group"
            >
              <div className="aspect-square bg-muted rounded-lg overflow-hidden mb-2">
                <img 
                  src={item.image}
                  alt={item.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                />
              </div>
              <p className="text-sm font-medium line-clamp-1 group-hover:text-primary">{item.name}</p>
              <p className="text-sm text-muted-foreground">${item.price.toFixed(2)}</p>
            </Link>
          ))}
        </div>

        <Button variant="link" className="w-full mt-4">
          View All Matching Items
          <ChevronRight className="h-4 w-4 ml-1" />
        </Button>
      </CardContent>
    </Card>
  );
}

// ============ Delivery & Setup Options ============
interface DeliveryOption {
  id: string;
  name: string;
  description: string;
  price: number;
  estimatedDays: string;
  icon: React.ReactNode;
}

interface DeliveryOptionsProps {
  options: DeliveryOption[];
  selectedOption?: string;
  onSelectOption: (optionId: string) => void;
}

export function HomeDeliveryOptions({ options, selectedOption, onSelectOption }: DeliveryOptionsProps) {
  return (
    <div className="border rounded-xl overflow-hidden">
      <div className="bg-muted/50 p-4 flex items-center gap-2">
        <Package className="h-5 w-5" />
        <h3 className="font-semibold">Delivery Options</h3>
      </div>

      <div className="p-4 space-y-3">
        {options.map((option) => (
          <button
            key={option.id}
            onClick={() => onSelectOption(option.id)}
            className={cn(
              "w-full flex items-start gap-4 p-4 rounded-lg border-2 transition-colors text-left",
              selectedOption === option.id 
                ? "border-primary bg-primary/5" 
                : "border-muted hover:border-muted-foreground/30"
            )}
          >
            <div className="flex-shrink-0 mt-0.5">
              {option.icon}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <p className="font-medium">{option.name}</p>
                <p className="font-semibold">
                  {option.price === 0 ? 'FREE' : `$${option.price.toFixed(2)}`}
                </p>
              </div>
              <p className="text-sm text-muted-foreground mt-0.5">{option.description}</p>
              <p className="text-xs text-muted-foreground mt-1">{option.estimatedDays}</p>
            </div>
            {selectedOption === option.id && (
              <Check className="h-5 w-5 text-primary flex-shrink-0" />
            )}
          </button>
        ))}
      </div>
    </div>
  );
}

// ============ Material Swatches ============
interface MaterialSwatch {
  id: string;
  name: string;
  image: string;
  type: string;
  price?: number; // Additional price for this material
}

interface MaterialSwatchesProps {
  swatches: MaterialSwatch[];
  selectedSwatch?: string;
  onSelectSwatch: (id: string) => void;
}

export function HomeMaterialSwatches({ swatches, selectedSwatch, onSelectSwatch }: MaterialSwatchesProps) {
  const selected = swatches.find(s => s.id === selectedSwatch);

  return (
    <div className="space-y-3">
      <label className="text-sm font-medium">Material / Finish</label>
      
      <div className="flex flex-wrap gap-2">
        {swatches.map((swatch) => (
          <button
            key={swatch.id}
            onClick={() => onSelectSwatch(swatch.id)}
            className={cn(
              "relative group",
              selectedSwatch === swatch.id && "ring-2 ring-primary ring-offset-2"
            )}
            title={swatch.name}
          >
            <div className="w-12 h-12 rounded-lg overflow-hidden border">
              <img 
                src={swatch.image} 
                alt={swatch.name}
                className="w-full h-full object-cover"
              />
            </div>
            {swatch.price && swatch.price > 0 && (
              <span className="absolute -top-1 -right-1 text-[10px] bg-primary text-primary-foreground rounded-full px-1">
                +${swatch.price}
              </span>
            )}
          </button>
        ))}
      </div>

      {selected && (
        <div className="flex items-center justify-between text-sm">
          <span className="text-muted-foreground">{selected.type}</span>
          <span className="font-medium">{selected.name}</span>
        </div>
      )}
    </div>
  );
}
