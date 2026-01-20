// Electronics Category Components - Amazon/Best Buy Inspired
// Spec comparison tables, tech specs, compatibility checkers, warranty info
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { 
  Cpu, HardDrive, Monitor, Battery, Wifi, Bluetooth,
  Shield, Award, Check, X, ChevronRight, Info, Zap,
  Smartphone, Laptop, Headphones, Camera, Package
} from 'lucide-react';

// ============ Tech Specifications Display ============
interface TechSpec {
  category: string;
  specs: { name: string; value: string; highlight?: boolean }[];
}

interface TechSpecsDisplayProps {
  specifications: TechSpec[];
}

export function ElectronicsTechSpecs({ specifications }: TechSpecsDisplayProps) {
  const [activeCategory, setActiveCategory] = useState(specifications[0]?.category || '');

  return (
    <div className="border rounded-xl overflow-hidden">
      <div className="bg-muted/50 p-4 flex items-center gap-2">
        <Cpu className="h-5 w-5" />
        <h3 className="font-semibold">Technical Specifications</h3>
      </div>

      <Tabs value={activeCategory} onValueChange={setActiveCategory}>
        <TabsList className="w-full justify-start rounded-none border-b bg-background overflow-x-auto">
          {specifications.map((cat) => (
            <TabsTrigger key={cat.category} value={cat.category} className="flex-shrink-0">
              {cat.category}
            </TabsTrigger>
          ))}
        </TabsList>

        {specifications.map((cat) => (
          <TabsContent key={cat.category} value={cat.category} className="m-0">
            <div className="divide-y">
              {cat.specs.map((spec, idx) => (
                <div 
                  key={idx}
                  className={cn(
                    "flex justify-between items-center px-4 py-3 text-sm",
                    spec.highlight && "bg-primary/5"
                  )}
                >
                  <span className="text-muted-foreground">{spec.name}</span>
                  <span className={cn("font-medium", spec.highlight && "text-primary")}>
                    {spec.value}
                    {spec.highlight && <Zap className="h-3 w-3 inline ml-1 text-primary" />}
                  </span>
                </div>
              ))}
            </div>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}

// ============ Product Comparison Table ============
interface CompareProduct {
  id: string;
  name: string;
  image: string;
  price: number;
  specs: Record<string, string | boolean>;
  isCurrent?: boolean;
}

interface ComparisonTableProps {
  products: CompareProduct[];
  specLabels: { key: string; label: string; type: 'text' | 'boolean' }[];
  storeSlug: string;
}

export function ElectronicsComparisonTable({ products, specLabels, storeSlug }: ComparisonTableProps) {
  return (
    <div className="border rounded-xl overflow-hidden">
      <div className="bg-muted/50 p-4 flex items-center gap-2">
        <Monitor className="h-5 w-5" />
        <h3 className="font-semibold">Compare Models</h3>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b">
              <th className="text-left p-4 w-40"></th>
              {products.map((product) => (
                <th key={product.id} className="p-4 text-center min-w-[180px]">
                  <div className={cn(
                    "rounded-lg p-3",
                    product.isCurrent && "bg-primary/10 ring-2 ring-primary"
                  )}>
                    <img 
                      src={product.image} 
                      alt={product.name}
                      className="w-24 h-24 object-contain mx-auto mb-2"
                    />
                    <Link 
                      to={`/store/${storeSlug}/product/${product.id}`}
                      className="text-sm font-medium hover:text-primary line-clamp-2"
                    >
                      {product.name}
                    </Link>
                    <p className="text-lg font-bold mt-1">${product.price.toFixed(2)}</p>
                    {product.isCurrent && (
                      <Badge className="mt-2">Current</Badge>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {specLabels.map((spec) => (
              <tr key={spec.key} className="border-b last:border-0">
                <td className="p-4 text-sm font-medium text-muted-foreground">
                  {spec.label}
                </td>
                {products.map((product) => (
                  <td key={product.id} className="p-4 text-center">
                    {spec.type === 'boolean' ? (
                      product.specs[spec.key] ? (
                        <Check className="h-5 w-5 text-green-600 mx-auto" />
                      ) : (
                        <X className="h-5 w-5 text-muted-foreground/30 mx-auto" />
                      )
                    ) : (
                      <span className="text-sm">{product.specs[spec.key] || '—'}</span>
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ============ Compatibility Checker ============
interface CompatibleDevice {
  id: string;
  name: string;
  icon: React.ReactNode;
  isCompatible: boolean;
  notes?: string;
}

interface CompatibilityCheckerProps {
  productName: string;
  devices: CompatibleDevice[];
}

export function ElectronicsCompatibilityChecker({ productName, devices }: CompatibilityCheckerProps) {
  const [selectedDevice, setSelectedDevice] = useState<CompatibleDevice | null>(null);
  const compatible = devices.filter(d => d.isCompatible).length;

  return (
    <div className="border rounded-xl overflow-hidden">
      <div className="bg-muted/50 p-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Wifi className="h-5 w-5" />
          <h3 className="font-semibold">Compatibility</h3>
        </div>
        <Badge variant="outline" className="gap-1">
          <Check className="h-3 w-3" />
          {compatible}/{devices.length} Compatible
        </Badge>
      </div>

      <div className="p-4">
        <div className="grid grid-cols-3 md:grid-cols-6 gap-3">
          {devices.map((device) => (
            <button
              key={device.id}
              onClick={() => setSelectedDevice(device)}
              className={cn(
                "flex flex-col items-center gap-2 p-3 rounded-lg border-2 transition-all",
                device.isCompatible 
                  ? "border-green-200 bg-green-50 hover:bg-green-100"
                  : "border-muted bg-muted/30 hover:bg-muted/50 opacity-60"
              )}
            >
              {device.icon}
              <span className="text-xs font-medium text-center line-clamp-1">{device.name}</span>
              {device.isCompatible ? (
                <Check className="h-4 w-4 text-green-600" />
              ) : (
                <X className="h-4 w-4 text-muted-foreground" />
              )}
            </button>
          ))}
        </div>

        {selectedDevice && (
          <div className={cn(
            "mt-4 p-3 rounded-lg flex items-start gap-3",
            selectedDevice.isCompatible ? "bg-green-50" : "bg-amber-50"
          )}>
            <Info className={cn(
              "h-5 w-5 mt-0.5",
              selectedDevice.isCompatible ? "text-green-600" : "text-amber-600"
            )} />
            <div>
              <p className={cn(
                "font-medium",
                selectedDevice.isCompatible ? "text-green-800" : "text-amber-800"
              )}>
                {selectedDevice.isCompatible ? 'Compatible' : 'Not Compatible'} with {selectedDevice.name}
              </p>
              {selectedDevice.notes && (
                <p className="text-sm text-muted-foreground mt-1">{selectedDevice.notes}</p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ============ Warranty Information ============
interface WarrantyInfoProps {
  warrantyLength: string;
  warrantyType: 'limited' | 'full' | 'extended';
  coverage: string[];
  exclusions?: string[];
  extendedOptions?: { length: string; price: number }[];
}

export function ElectronicsWarrantyInfo({ 
  warrantyLength, 
  warrantyType, 
  coverage, 
  exclusions,
  extendedOptions 
}: WarrantyInfoProps) {
  const typeConfig = {
    limited: { label: 'Limited Warranty', color: 'bg-blue-100 text-blue-800' },
    full: { label: 'Full Warranty', color: 'bg-green-100 text-green-800' },
    extended: { label: 'Extended Protection', color: 'bg-purple-100 text-purple-800' },
  };

  return (
    <div className="border rounded-xl overflow-hidden">
      <div className="bg-gradient-to-r from-blue-50 to-indigo-50 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Shield className="h-8 w-8 text-blue-600" />
            <div>
              <p className="font-bold text-lg">{warrantyLength} Warranty</p>
              <Badge className={typeConfig[warrantyType].color}>
                {typeConfig[warrantyType].label}
              </Badge>
            </div>
          </div>
          <Award className="h-12 w-12 text-blue-200" />
        </div>
      </div>

      <div className="p-4 space-y-4">
        {/* Coverage */}
        <div>
          <p className="text-sm font-medium mb-2">What's Covered</p>
          <ul className="space-y-1.5">
            {coverage.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2 text-sm">
                <Check className="h-4 w-4 text-green-600 mt-0.5 flex-shrink-0" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Exclusions */}
        {exclusions && exclusions.length > 0 && (
          <div>
            <p className="text-sm font-medium mb-2">What's Not Covered</p>
            <ul className="space-y-1.5">
              {exclusions.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2 text-sm text-muted-foreground">
                  <X className="h-4 w-4 mt-0.5 flex-shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Extended Options */}
        {extendedOptions && extendedOptions.length > 0 && (
          <div className="pt-4 border-t">
            <p className="text-sm font-medium mb-3">Extend Your Protection</p>
            <div className="flex flex-wrap gap-2">
              {extendedOptions.map((opt, idx) => (
                <Button key={idx} variant="outline" size="sm" className="gap-1.5">
                  <Shield className="h-3.5 w-3.5" />
                  +{opt.length} for ${opt.price}
                </Button>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// ============ In The Box ============
interface BoxItem {
  name: string;
  quantity: number;
  image?: string;
}

interface InTheBoxProps {
  items: BoxItem[];
}

export function ElectronicsInTheBox({ items }: InTheBoxProps) {
  return (
    <div className="border rounded-xl overflow-hidden">
      <div className="bg-muted/50 p-4 flex items-center gap-2">
        <Package className="h-5 w-5" />
        <h3 className="font-semibold">What's in the Box</h3>
      </div>

      <div className="p-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {items.map((item, idx) => (
            <div key={idx} className="text-center">
              <div className="aspect-square bg-muted rounded-lg flex items-center justify-center mb-2">
                {item.image ? (
                  <img src={item.image} alt={item.name} className="w-16 h-16 object-contain" />
                ) : (
                  <Package className="h-8 w-8 text-muted-foreground" />
                )}
              </div>
              <p className="text-sm font-medium">{item.name}</p>
              {item.quantity > 1 && (
                <p className="text-xs text-muted-foreground">x{item.quantity}</p>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ============ Key Features Highlights ============
interface KeyFeature {
  icon: React.ReactNode;
  title: string;
  description: string;
  value?: string;
}

interface KeyFeaturesProps {
  features: KeyFeature[];
}

export function ElectronicsKeyFeatures({ features }: KeyFeaturesProps) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {features.map((feature, idx) => (
        <div key={idx} className="text-center p-4 bg-muted/30 rounded-xl">
          <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-3">
            {feature.icon}
          </div>
          {feature.value && (
            <p className="text-xl font-bold text-primary">{feature.value}</p>
          )}
          <p className="font-medium text-sm">{feature.title}</p>
          <p className="text-xs text-muted-foreground mt-1">{feature.description}</p>
        </div>
      ))}
    </div>
  );
}

// ============ Energy Rating ============
interface EnergyRatingProps {
  rating: 'A+++' | 'A++' | 'A+' | 'A' | 'B' | 'C' | 'D';
  annualConsumption?: string;
}

export function ElectronicsEnergyRating({ rating, annualConsumption }: EnergyRatingProps) {
  const ratings = ['A+++', 'A++', 'A+', 'A', 'B', 'C', 'D'];
  const colors = ['bg-green-600', 'bg-green-500', 'bg-green-400', 'bg-lime-500', 'bg-yellow-500', 'bg-orange-500', 'bg-red-500'];
  const currentIndex = ratings.indexOf(rating);

  return (
    <div className="flex items-center gap-4 p-4 border rounded-lg">
      <div className="flex flex-col gap-0.5">
        {ratings.map((r, idx) => (
          <div 
            key={r}
            className={cn(
              "h-3 rounded-sm transition-all",
              colors[idx],
              idx === currentIndex ? "w-16" : "w-8 opacity-30"
            )}
          />
        ))}
      </div>
      <div>
        <p className="text-2xl font-bold">{rating}</p>
        <p className="text-sm text-muted-foreground">Energy Rating</p>
        {annualConsumption && (
          <p className="text-xs text-muted-foreground mt-1">{annualConsumption}/year</p>
        )}
      </div>
    </div>
  );
}
