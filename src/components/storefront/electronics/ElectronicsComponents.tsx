// Electronics Spec Comparison Table & Tech Specs
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Check, X, Cpu, HardDrive, Battery, Monitor, Wifi, Zap } from 'lucide-react';
import { Product } from '@/themes/types';

interface SpecRow {
  label: string;
  icon?: React.ReactNode;
  values: (string | boolean)[];
}

interface ElectronicsSpecComparisonProps {
  products: Product[];
  specs?: SpecRow[];
}

const DEMO_SPECS: SpecRow[] = [
  { label: 'Display', icon: <Monitor className="h-4 w-4" />, values: ['6.7" OLED', '6.1" OLED', '6.5" LCD'] },
  { label: 'Processor', icon: <Cpu className="h-4 w-4" />, values: ['A17 Pro', 'A16 Bionic', 'Snapdragon 8'] },
  { label: 'Storage', icon: <HardDrive className="h-4 w-4" />, values: ['256GB', '128GB', '256GB'] },
  { label: 'Battery', icon: <Battery className="h-4 w-4" />, values: ['4422mAh', '3274mAh', '5000mAh'] },
  { label: '5G Support', icon: <Wifi className="h-4 w-4" />, values: [true, true, true] },
  { label: 'Fast Charging', icon: <Zap className="h-4 w-4" />, values: [true, true, false] },
  { label: 'Wireless Charging', values: [true, true, false] },
  { label: 'Water Resistant', values: ['IP68', 'IP68', 'IP67'] },
];

export function ElectronicsSpecComparison({ products, specs = DEMO_SPECS }: ElectronicsSpecComparisonProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Cpu className="h-5 w-5" />
          Compare Specifications
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="min-w-[150px]">Feature</TableHead>
                {products.slice(0, 3).map(p => (
                  <TableHead key={p.id} className="text-center min-w-[120px]">
                    <div className="space-y-1">
                      <p className="font-medium">{p.name}</p>
                      <p className="text-primary font-semibold">${p.price}</p>
                    </div>
                  </TableHead>
                ))}
              </TableRow>
            </TableHeader>
            <TableBody>
              {specs.map((spec, i) => (
                <TableRow key={i}>
                  <TableCell className="font-medium">
                    <div className="flex items-center gap-2">
                      {spec.icon}
                      {spec.label}
                    </div>
                  </TableCell>
                  {spec.values.map((value, j) => (
                    <TableCell key={j} className="text-center">
                      {typeof value === 'boolean' ? (
                        value ? (
                          <Check className="h-5 w-5 text-green-600 mx-auto" />
                        ) : (
                          <X className="h-5 w-5 text-muted-foreground mx-auto" />
                        )
                      ) : (
                        <span>{value}</span>
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}

// Tech Specs Accordion for Product Detail
interface TechSpec {
  category: string;
  specs: { label: string; value: string }[];
}

interface ElectronicsTechSpecsProps {
  specs?: TechSpec[];
}

const DEMO_TECH_SPECS: TechSpec[] = [
  {
    category: 'Display',
    specs: [
      { label: 'Screen Size', value: '6.7 inches' },
      { label: 'Resolution', value: '2796 x 1290 pixels' },
      { label: 'Technology', value: 'Super Retina XDR OLED' },
      { label: 'Refresh Rate', value: '120Hz ProMotion' },
    ],
  },
  {
    category: 'Performance',
    specs: [
      { label: 'Chipset', value: 'A17 Pro (3nm)' },
      { label: 'CPU', value: '6-core (2 performance + 4 efficiency)' },
      { label: 'GPU', value: '6-core GPU' },
      { label: 'RAM', value: '8GB' },
    ],
  },
  {
    category: 'Camera',
    specs: [
      { label: 'Main', value: '48MP, f/1.78, OIS' },
      { label: 'Ultra Wide', value: '12MP, f/2.2, 120°' },
      { label: 'Telephoto', value: '12MP, f/2.8, 5x optical' },
      { label: 'Front', value: '12MP, f/1.9, TrueDepth' },
    ],
  },
  {
    category: 'Battery & Power',
    specs: [
      { label: 'Capacity', value: '4422mAh' },
      { label: 'Fast Charging', value: '27W wired' },
      { label: 'Wireless', value: '15W MagSafe' },
      { label: 'Video Playback', value: 'Up to 29 hours' },
    ],
  },
];

export function ElectronicsTechSpecs({ specs = DEMO_TECH_SPECS }: ElectronicsTechSpecsProps) {
  return (
    <Tabs defaultValue={specs[0]?.category.toLowerCase()} className="w-full">
      <TabsList className="flex flex-wrap h-auto gap-1 bg-transparent p-0 mb-4">
        {specs.map(section => (
          <TabsTrigger 
            key={section.category} 
            value={section.category.toLowerCase()}
            className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground"
          >
            {section.category}
          </TabsTrigger>
        ))}
      </TabsList>
      {specs.map(section => (
        <TabsContent key={section.category} value={section.category.toLowerCase()}>
          <div className="grid sm:grid-cols-2 gap-4">
            {section.specs.map((spec, i) => (
              <div key={i} className="flex justify-between py-2 border-b">
                <span className="text-muted-foreground">{spec.label}</span>
                <span className="font-medium">{spec.value}</span>
              </div>
            ))}
          </div>
        </TabsContent>
      ))}
    </Tabs>
  );
}

// Deal Countdown Timer
interface ElectronicsDealCountdownProps {
  endsAt: Date;
  title?: string;
  originalPrice: number;
  salePrice: number;
}

export function ElectronicsDealCountdown({ endsAt, title = "Flash Deal", originalPrice, salePrice }: ElectronicsDealCountdownProps) {
  const now = new Date();
  const diff = endsAt.getTime() - now.getTime();
  const hours = Math.max(0, Math.floor(diff / (1000 * 60 * 60)));
  const minutes = Math.max(0, Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)));
  const seconds = Math.max(0, Math.floor((diff % (1000 * 60)) / 1000));
  const discount = Math.round((1 - salePrice / originalPrice) * 100);

  return (
    <div className="bg-gradient-to-r from-red-600 to-orange-500 text-white rounded-lg p-4">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <Badge className="bg-white/20 text-white mb-2">{title}</Badge>
          <div className="flex items-center gap-3">
            <span className="text-3xl font-bold">${salePrice}</span>
            <span className="text-lg line-through opacity-75">${originalPrice}</span>
            <Badge className="bg-white text-red-600">-{discount}%</Badge>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm opacity-75">Ends in:</span>
          <div className="flex gap-1">
            {[
              { value: hours, label: 'H' },
              { value: minutes, label: 'M' },
              { value: seconds, label: 'S' },
            ].map((unit, i) => (
              <div key={i} className="bg-white/20 rounded px-2 py-1 min-w-[40px] text-center">
                <span className="text-xl font-bold">{String(unit.value).padStart(2, '0')}</span>
                <span className="text-xs ml-0.5">{unit.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// Warranty Info Badge
export function ElectronicsWarrantyBadge({ years = 2 }: { years?: number }) {
  return (
    <div className="flex items-center gap-3 p-4 border rounded-lg bg-muted/50">
      <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
        <Check className="h-6 w-6 text-primary" />
      </div>
      <div>
        <p className="font-semibold">{years}-Year Warranty</p>
        <p className="text-sm text-muted-foreground">Full manufacturer coverage included</p>
      </div>
    </div>
  );
}
