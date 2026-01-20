// Fashion Size Guide Component
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Ruler, Info } from 'lucide-react';

interface SizeData {
  size: string;
  chest: string;
  waist: string;
  hips: string;
  length?: string;
}

interface FashionSizeGuideProps {
  category?: 'tops' | 'bottoms' | 'dresses' | 'outerwear';
  variant?: 'button' | 'link' | 'inline';
}

const SIZE_CHARTS: Record<string, SizeData[]> = {
  tops: [
    { size: 'XS', chest: '32-34"', waist: '24-26"', hips: '34-36"' },
    { size: 'S', chest: '34-36"', waist: '26-28"', hips: '36-38"' },
    { size: 'M', chest: '36-38"', waist: '28-30"', hips: '38-40"' },
    { size: 'L', chest: '38-40"', waist: '30-32"', hips: '40-42"' },
    { size: 'XL', chest: '40-42"', waist: '32-34"', hips: '42-44"' },
    { size: 'XXL', chest: '42-44"', waist: '34-36"', hips: '44-46"' },
  ],
  bottoms: [
    { size: '24', chest: '-', waist: '24"', hips: '34"', length: '30"' },
    { size: '26', chest: '-', waist: '26"', hips: '36"', length: '30"' },
    { size: '28', chest: '-', waist: '28"', hips: '38"', length: '31"' },
    { size: '30', chest: '-', waist: '30"', hips: '40"', length: '31"' },
    { size: '32', chest: '-', waist: '32"', hips: '42"', length: '32"' },
    { size: '34', chest: '-', waist: '34"', hips: '44"', length: '32"' },
  ],
  dresses: [
    { size: 'XS (0-2)', chest: '32-33"', waist: '24-25"', hips: '34-35"', length: '35"' },
    { size: 'S (4-6)', chest: '34-35"', waist: '26-27"', hips: '36-37"', length: '36"' },
    { size: 'M (8-10)', chest: '36-37"', waist: '28-29"', hips: '38-39"', length: '37"' },
    { size: 'L (12-14)', chest: '38-40"', waist: '30-32"', hips: '40-42"', length: '38"' },
    { size: 'XL (16)', chest: '41-43"', waist: '33-35"', hips: '43-45"', length: '39"' },
  ],
  outerwear: [
    { size: 'XS', chest: '34-36"', waist: '26-28"', hips: '36-38"', length: '26"' },
    { size: 'S', chest: '36-38"', waist: '28-30"', hips: '38-40"', length: '27"' },
    { size: 'M', chest: '38-40"', waist: '30-32"', hips: '40-42"', length: '28"' },
    { size: 'L', chest: '40-42"', waist: '32-34"', hips: '42-44"', length: '29"' },
    { size: 'XL', chest: '42-44"', waist: '34-36"', hips: '44-46"', length: '30"' },
  ],
};

const MEASUREMENT_TIPS = [
  { title: 'Chest', description: 'Measure around the fullest part of your chest, keeping the tape horizontal.' },
  { title: 'Waist', description: 'Measure around your natural waistline, keeping the tape comfortably loose.' },
  { title: 'Hips', description: 'Stand with feet together and measure around the fullest part of your hips.' },
  { title: 'Length', description: 'Measure from the high point of your shoulder to the desired length.' },
];

export function FashionSizeGuide({ category = 'tops', variant = 'button' }: FashionSizeGuideProps) {
  const [selectedCategory, setSelectedCategory] = useState(category);
  const sizeData = SIZE_CHARTS[selectedCategory];

  const content = (
    <div className="space-y-6">
      <Tabs value={selectedCategory} onValueChange={(v) => setSelectedCategory(v as any)}>
        <TabsList className="grid grid-cols-4 w-full">
          <TabsTrigger value="tops">Tops</TabsTrigger>
          <TabsTrigger value="bottoms">Bottoms</TabsTrigger>
          <TabsTrigger value="dresses">Dresses</TabsTrigger>
          <TabsTrigger value="outerwear">Outerwear</TabsTrigger>
        </TabsList>

        <TabsContent value={selectedCategory} className="mt-4">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-20">Size</TableHead>
                <TableHead>Chest</TableHead>
                <TableHead>Waist</TableHead>
                <TableHead>Hips</TableHead>
                {selectedCategory !== 'tops' && <TableHead>Length</TableHead>}
              </TableRow>
            </TableHeader>
            <TableBody>
              {sizeData.map((row) => (
                <TableRow key={row.size}>
                  <TableCell className="font-medium">
                    <Badge variant="outline">{row.size}</Badge>
                  </TableCell>
                  <TableCell>{row.chest}</TableCell>
                  <TableCell>{row.waist}</TableCell>
                  <TableCell>{row.hips}</TableCell>
                  {row.length && <TableCell>{row.length}</TableCell>}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TabsContent>
      </Tabs>

      {/* How to Measure */}
      <div className="border rounded-lg p-4 bg-muted/50">
        <h4 className="font-medium flex items-center gap-2 mb-3">
          <Info className="h-4 w-4" />
          How to Measure
        </h4>
        <div className="grid sm:grid-cols-2 gap-3 text-sm">
          {MEASUREMENT_TIPS.map((tip) => (
            <div key={tip.title}>
              <p className="font-medium">{tip.title}</p>
              <p className="text-muted-foreground">{tip.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Fit Tips */}
      <div className="text-sm text-muted-foreground">
        <p className="mb-2"><strong>Pro Tips:</strong></p>
        <ul className="list-disc list-inside space-y-1">
          <li>If you're between sizes, we recommend sizing up for a relaxed fit or sizing down for a more fitted look.</li>
          <li>Our models typically wear size S and are 5'9" (175cm) tall.</li>
          <li>Measurements may vary slightly between styles. Check specific product pages for detailed sizing info.</li>
        </ul>
      </div>
    </div>
  );

  if (variant === 'inline') {
    return content;
  }

  return (
    <Dialog>
      <DialogTrigger asChild>
        {variant === 'button' ? (
          <Button variant="outline" size="sm">
            <Ruler className="h-4 w-4 mr-2" />
            Size Guide
          </Button>
        ) : (
          <button className="text-sm text-muted-foreground hover:text-foreground underline flex items-center gap-1">
            <Ruler className="h-3 w-3" />
            Size Guide
          </button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Ruler className="h-5 w-5" />
            Size Guide
          </DialogTitle>
        </DialogHeader>
        {content}
      </DialogContent>
    </Dialog>
  );
}
