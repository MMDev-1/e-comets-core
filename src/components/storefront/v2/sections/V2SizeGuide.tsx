// V2 Size Guide - Fashion size chart with measurements
import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Slider } from '@/components/ui/slider';
import {
  Ruler,
  Info,
  Calculator,
  Check,
  AlertCircle,
} from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface SizeData {
  size: string;
  bust?: number;
  waist?: number;
  hips?: number;
  chest?: number;
  length?: number;
  shoulder?: number;
  sleeve?: number;
  inseam?: number;
  [key: string]: string | number | undefined;
}

export interface V2SizeGuideProps {
  title?: string;
  subtitle?: string;
  productType?: 'tops' | 'bottoms' | 'dresses' | 'shoes' | 'general';
  sizeData: SizeData[];
  unit?: 'cm' | 'inches';
  showCalculator?: boolean;
  showFitTips?: boolean;
  brandSizingNote?: string;
  onSelectSize?: (size: string) => void;
  selectedSize?: string;
  className?: string;
}

const defaultSizeData: SizeData[] = [
  { size: 'XS', bust: 81, waist: 63, hips: 89, shoulder: 37, length: 65 },
  { size: 'S', bust: 86, waist: 68, hips: 94, shoulder: 38, length: 66 },
  { size: 'M', bust: 91, waist: 73, hips: 99, shoulder: 39, length: 67 },
  { size: 'L', bust: 96, waist: 78, hips: 104, shoulder: 40, length: 68 },
  { size: 'XL', bust: 101, waist: 83, hips: 109, shoulder: 41, length: 69 },
  { size: 'XXL', bust: 106, waist: 88, hips: 114, shoulder: 42, length: 70 },
];

const fitTips = [
  { title: 'Slim Fit', description: 'Fitted silhouette, order one size up for relaxed fit' },
  { title: 'Regular Fit', description: 'True to size, comfortable all-day wear' },
  { title: 'Oversized', description: 'Relaxed fit, consider sizing down for less volume' },
];

const measurementGuide: Record<string, string> = {
  bust: 'Measure around the fullest part of your bust',
  waist: 'Measure around your natural waistline',
  hips: 'Measure around the fullest part of your hips',
  chest: 'Measure around the fullest part of your chest',
  shoulder: 'Measure from shoulder edge to shoulder edge',
  length: 'Measure from highest point of shoulder to hem',
  sleeve: 'Measure from shoulder seam to cuff',
  inseam: 'Measure from crotch to bottom of leg',
};

export function V2SizeGuide({
  title = 'Size Guide',
  subtitle = 'Find your perfect fit',
  productType = 'tops',
  sizeData = defaultSizeData,
  unit = 'cm',
  showCalculator = true,
  showFitTips = true,
  brandSizingNote,
  onSelectSize,
  selectedSize,
  className,
}: V2SizeGuideProps) {
  const [displayUnit, setDisplayUnit] = useState(unit);
  const [measurements, setMeasurements] = useState({
    bust: 86,
    waist: 68,
    hips: 94,
  });
  const [recommendedSize, setRecommendedSize] = useState<string | null>(null);

  const convertValue = (value: number): number => {
    if (displayUnit === 'inches') {
      return Math.round(value / 2.54 * 10) / 10;
    }
    return value;
  };

  const calculateRecommendedSize = () => {
    // Simple size recommendation logic
    for (const data of sizeData) {
      const bustMatch = !data.bust || measurements.bust <= data.bust;
      const waistMatch = !data.waist || measurements.waist <= data.waist;
      const hipsMatch = !data.hips || measurements.hips <= data.hips;

      if (bustMatch && waistMatch && hipsMatch) {
        setRecommendedSize(data.size);
        return;
      }
    }
    setRecommendedSize(sizeData[sizeData.length - 1].size);
  };

  // Get relevant measurements based on product type
  const getMeasurementKeys = (): string[] => {
    switch (productType) {
      case 'tops':
        return ['bust', 'waist', 'shoulder', 'length', 'sleeve'];
      case 'bottoms':
        return ['waist', 'hips', 'inseam', 'length'];
      case 'dresses':
        return ['bust', 'waist', 'hips', 'length'];
      case 'shoes':
        return ['length'];
      default:
        return Object.keys(sizeData[0]).filter((k) => k !== 'size');
    }
  };

  const measurementKeys = getMeasurementKeys();

  return (
    <section className={cn('py-12', className)}>
      <div className="container mx-auto px-4">
        {/* Header */}
        {(title || subtitle) && (
          <motion.div
            className="text-center mb-8"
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
              <h2 className="text-2xl md:text-3xl font-bold">{title}</h2>
            )}
          </motion.div>
        )}

        {/* Brand Note */}
        {brandSizingNote && (
          <div className="flex items-start gap-3 p-4 bg-primary/5 border border-primary/20 rounded-lg mb-8 max-w-2xl mx-auto">
            <Info className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
            <p className="text-sm">{brandSizingNote}</p>
          </div>
        )}

        <Tabs defaultValue="chart" className="max-w-4xl mx-auto">
          <TabsList className="grid grid-cols-2 mb-6">
            <TabsTrigger value="chart">
              <Ruler className="h-4 w-4 mr-2" />
              Size Chart
            </TabsTrigger>
            {showCalculator && (
              <TabsTrigger value="calculator">
                <Calculator className="h-4 w-4 mr-2" />
                Size Calculator
              </TabsTrigger>
            )}
          </TabsList>

          {/* Size Chart */}
          <TabsContent value="chart">
            <Card>
              <CardContent className="p-6">
                {/* Unit Toggle */}
                <div className="flex justify-end mb-4">
                  <div className="flex items-center gap-2 bg-muted rounded-full p-1">
                    <button
                      onClick={() => setDisplayUnit('cm')}
                      className={cn(
                        'px-3 py-1 rounded-full text-sm transition-colors',
                        displayUnit === 'cm'
                          ? 'bg-background text-foreground shadow-sm'
                          : 'text-muted-foreground'
                      )}
                    >
                      CM
                    </button>
                    <button
                      onClick={() => setDisplayUnit('inches')}
                      className={cn(
                        'px-3 py-1 rounded-full text-sm transition-colors',
                        displayUnit === 'inches'
                          ? 'bg-background text-foreground shadow-sm'
                          : 'text-muted-foreground'
                      )}
                    >
                      Inches
                    </button>
                  </div>
                </div>

                {/* Size Table */}
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b">
                        <th className="text-left py-3 px-4 font-semibold">Size</th>
                        {measurementKeys.map((key) => (
                          <th key={key} className="text-center py-3 px-4">
                            <TooltipProvider>
                              <Tooltip>
                                <TooltipTrigger className="flex items-center gap-1 justify-center">
                                  <span className="font-semibold capitalize">{key}</span>
                                  <Info className="h-3 w-3 text-muted-foreground" />
                                </TooltipTrigger>
                                <TooltipContent className="max-w-xs">
                                  {measurementGuide[key] || `Measure your ${key}`}
                                </TooltipContent>
                              </Tooltip>
                            </TooltipProvider>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {sizeData.map((row, index) => (
                        <motion.tr
                          key={row.size}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.05 }}
                          className={cn(
                            'border-b transition-colors cursor-pointer',
                            selectedSize === row.size
                              ? 'bg-primary/10'
                              : 'hover:bg-muted/50',
                            recommendedSize === row.size && 'ring-2 ring-primary ring-inset'
                          )}
                          onClick={() => onSelectSize?.(row.size)}
                        >
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-2">
                              <span className="font-bold">{row.size}</span>
                              {recommendedSize === row.size && (
                                <Badge variant="secondary" className="text-xs">
                                  Recommended
                                </Badge>
                              )}
                              {selectedSize === row.size && (
                                <Check className="h-4 w-4 text-primary" />
                              )}
                            </div>
                          </td>
                          {measurementKeys.map((key) => (
                            <td key={key} className="text-center py-3 px-4">
                              {row[key] !== undefined
                                ? `${convertValue(row[key] as number)} ${displayUnit}`
                                : '-'}
                            </td>
                          ))}
                        </motion.tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Fit Tips */}
                {showFitTips && (
                  <div className="mt-6 pt-6 border-t">
                    <h4 className="font-semibold mb-4">Fit Guide</h4>
                    <div className="grid md:grid-cols-3 gap-4">
                      {fitTips.map((tip) => (
                        <div
                          key={tip.title}
                          className="p-4 bg-muted/50 rounded-lg"
                        >
                          <p className="font-medium mb-1">{tip.title}</p>
                          <p className="text-sm text-muted-foreground">
                            {tip.description}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Size Calculator */}
          {showCalculator && (
            <TabsContent value="calculator">
              <Card>
                <CardContent className="p-6">
                  <div className="space-y-6">
                    <div className="text-center mb-6">
                      <p className="text-muted-foreground">
                        Enter your measurements to find your perfect size
                      </p>
                    </div>

                    {/* Measurement Inputs */}
                    <div className="space-y-6">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <label className="font-medium">Bust</label>
                          <span className="text-sm text-muted-foreground">
                            {measurements.bust} cm
                          </span>
                        </div>
                        <Slider
                          value={[measurements.bust]}
                          onValueChange={([value]) =>
                            setMeasurements((prev) => ({ ...prev, bust: value }))
                          }
                          min={70}
                          max={130}
                          step={1}
                        />
                        <p className="text-xs text-muted-foreground">
                          {measurementGuide.bust}
                        </p>
                      </div>

                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <label className="font-medium">Waist</label>
                          <span className="text-sm text-muted-foreground">
                            {measurements.waist} cm
                          </span>
                        </div>
                        <Slider
                          value={[measurements.waist]}
                          onValueChange={([value]) =>
                            setMeasurements((prev) => ({ ...prev, waist: value }))
                          }
                          min={55}
                          max={110}
                          step={1}
                        />
                        <p className="text-xs text-muted-foreground">
                          {measurementGuide.waist}
                        </p>
                      </div>

                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <label className="font-medium">Hips</label>
                          <span className="text-sm text-muted-foreground">
                            {measurements.hips} cm
                          </span>
                        </div>
                        <Slider
                          value={[measurements.hips]}
                          onValueChange={([value]) =>
                            setMeasurements((prev) => ({ ...prev, hips: value }))
                          }
                          min={80}
                          max={140}
                          step={1}
                        />
                        <p className="text-xs text-muted-foreground">
                          {measurementGuide.hips}
                        </p>
                      </div>
                    </div>

                    <Button
                      className="w-full"
                      size="lg"
                      onClick={calculateRecommendedSize}
                    >
                      <Calculator className="h-4 w-4 mr-2" />
                      Find My Size
                    </Button>

                    {/* Recommendation Result */}
                    {recommendedSize && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="p-6 bg-primary/10 border border-primary/20 rounded-xl text-center"
                      >
                        <Check className="h-8 w-8 text-primary mx-auto mb-2" />
                        <p className="text-lg font-medium mb-2">
                          Your recommended size is
                        </p>
                        <p className="text-4xl font-bold text-primary mb-4">
                          {recommendedSize}
                        </p>
                        <Button onClick={() => onSelectSize?.(recommendedSize)}>
                          Select Size {recommendedSize}
                        </Button>
                      </motion.div>
                    )}

                    <div className="flex items-start gap-2 text-sm text-muted-foreground">
                      <AlertCircle className="h-4 w-4 mt-0.5 flex-shrink-0" />
                      <p>
                        This is a general recommendation. Fit may vary based on
                        personal preference and garment style.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          )}
        </Tabs>
      </div>
    </section>
  );
}

export default V2SizeGuide;
