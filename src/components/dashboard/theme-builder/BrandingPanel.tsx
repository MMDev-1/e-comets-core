import { useState } from 'react';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { ChevronDown } from 'lucide-react';
import { BrandingConfig, ThemeColors, ThemeTypography, ThemeLayout } from '@/lib/themeBuilder';
import { cn } from '@/lib/utils';

interface BrandingPanelProps {
  branding: BrandingConfig;
  onChange: (branding: BrandingConfig) => void;
}

// Color input with preview
function ColorInput({ 
  label, 
  value, 
  onChange, 
  description 
}: { 
  label: string; 
  value: string; 
  onChange: (value: string) => void;
  description?: string;
}) {
  const hslToHex = (hsl: string): string => {
    const match = hsl.match(/(\d+)\s+(\d+)%?\s+(\d+)%?/);
    if (!match) return '#000000';
    const h = parseInt(match[1]) / 360;
    const s = parseInt(match[2]) / 100;
    const l = parseInt(match[3]) / 100;
    const hue2rgb = (p: number, q: number, t: number) => {
      if (t < 0) t += 1;
      if (t > 1) t -= 1;
      if (t < 1/6) return p + (q - p) * 6 * t;
      if (t < 1/2) return q;
      if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
      return p;
    };
    let r, g, b;
    if (s === 0) { r = g = b = l; } 
    else {
      const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
      const p = 2 * l - q;
      r = hue2rgb(p, q, h + 1/3);
      g = hue2rgb(p, q, h);
      b = hue2rgb(p, q, h - 1/3);
    }
    const toHex = (c: number) => Math.round(c * 255).toString(16).padStart(2, '0');
    return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
  };

  const hexToHsl = (hex: string): string => {
    const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
    if (!result) return '0 0% 0%';
    let r = parseInt(result[1], 16) / 255;
    let g = parseInt(result[2], 16) / 255;
    let b = parseInt(result[3], 16) / 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h = 0, s = 0;
    const l = (max + min) / 2;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
        case g: h = ((b - r) / d + 2) / 6; break;
        case b: h = ((r - g) / d + 4) / 6; break;
      }
    }
    return `${Math.round(h * 360)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`;
  };

  return (
    <div className="space-y-1.5">
      <Label className="text-xs font-medium">{label}</Label>
      <div className="flex gap-2">
        <input
          type="color"
          value={hslToHex(value)}
          onChange={(e) => onChange(hexToHsl(e.target.value))}
          className="h-8 w-10 rounded border border-input cursor-pointer"
        />
        <Input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="0 0% 0%"
          className="h-8 font-mono text-xs flex-1"
        />
      </div>
      {description && <p className="text-[10px] text-muted-foreground">{description}</p>}
    </div>
  );
}

function CollapsibleSection({ 
  title, 
  children, 
  defaultOpen = true 
}: { 
  title: string; 
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  
  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <CollapsibleTrigger className="flex items-center justify-between w-full py-2 text-sm font-medium hover:text-primary transition-colors">
        {title}
        <ChevronDown className={cn('h-4 w-4 transition-transform', open && 'rotate-180')} />
      </CollapsibleTrigger>
      <CollapsibleContent className="space-y-3 pt-2">
        {children}
      </CollapsibleContent>
    </Collapsible>
  );
}

export function BrandingPanel({ branding, onChange }: BrandingPanelProps) {
  const updateColors = (key: keyof ThemeColors, value: string) => {
    onChange({
      ...branding,
      colors: { ...branding.colors, [key]: value },
    });
  };

  const updateTypography = (key: keyof ThemeTypography, value: string) => {
    onChange({
      ...branding,
      typography: { ...branding.typography, [key]: value },
    });
  };

  const updateLayout = (key: keyof ThemeLayout, value: string | number) => {
    onChange({
      ...branding,
      layout: { ...branding.layout, [key]: value },
    });
  };

  const fontOptions = [
    'Inter', 'Playfair Display', 'Poppins', 'Roboto', 'Lato', 'Open Sans', 
    'Montserrat', 'Raleway', 'Nunito', 'Work Sans', 'DM Serif Display',
    'Cormorant Garamond', 'Cinzel', 'Source Sans Pro'
  ];

  return (
    <ScrollArea className="h-[calc(100vh-280px)]">
      <div className="space-y-4 pr-4">
        {/* Colors Section */}
        <CollapsibleSection title="🎨 Colors">
          <div className="grid gap-3">
            <ColorInput 
              label="Primary" 
              value={branding.colors.primary} 
              onChange={(v) => updateColors('primary', v)}
              description="Main brand color"
            />
            <ColorInput 
              label="Accent" 
              value={branding.colors.accent} 
              onChange={(v) => updateColors('accent', v)}
              description="Secondary highlight color"
            />
            <ColorInput 
              label="Background" 
              value={branding.colors.background} 
              onChange={(v) => updateColors('background', v)}
            />
            <ColorInput 
              label="Foreground" 
              value={branding.colors.foreground} 
              onChange={(v) => updateColors('foreground', v)}
              description="Main text color"
            />
            <ColorInput 
              label="Card" 
              value={branding.colors.card} 
              onChange={(v) => updateColors('card', v)}
            />
            <ColorInput 
              label="Muted" 
              value={branding.colors.muted} 
              onChange={(v) => updateColors('muted', v)}
            />
            <ColorInput 
              label="Border" 
              value={branding.colors.border} 
              onChange={(v) => updateColors('border', v)}
            />
          </div>
        </CollapsibleSection>

        <Separator />

        {/* Typography Section */}
        <CollapsibleSection title="🔤 Typography">
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Display Font</Label>
              <Select value={branding.typography.displayFont} onValueChange={(v) => updateTypography('displayFont', v)}>
                <SelectTrigger className="h-8 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {fontOptions.map(font => (
                    <SelectItem key={font} value={font} className="text-xs">{font}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Body Font</Label>
              <Select value={branding.typography.bodyFont} onValueChange={(v) => updateTypography('bodyFont', v)}>
                <SelectTrigger className="h-8 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {fontOptions.map(font => (
                    <SelectItem key={font} value={font} className="text-xs">{font}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Heading Weight</Label>
              <Select value={branding.typography.headingWeight} onValueChange={(v) => updateTypography('headingWeight', v)}>
                <SelectTrigger className="h-8 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="300" className="text-xs">Light (300)</SelectItem>
                  <SelectItem value="400" className="text-xs">Regular (400)</SelectItem>
                  <SelectItem value="500" className="text-xs">Medium (500)</SelectItem>
                  <SelectItem value="600" className="text-xs">Semibold (600)</SelectItem>
                  <SelectItem value="700" className="text-xs">Bold (700)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Heading Scale</Label>
              <Select value={branding.typography.headingScale} onValueChange={(v) => updateTypography('headingScale', v)}>
                <SelectTrigger className="h-8 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="compact" className="text-xs">Compact</SelectItem>
                  <SelectItem value="normal" className="text-xs">Normal</SelectItem>
                  <SelectItem value="large" className="text-xs">Large</SelectItem>
                  <SelectItem value="display" className="text-xs">Display</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Letter Spacing</Label>
              <Select value={branding.typography.letterSpacing} onValueChange={(v) => updateTypography('letterSpacing', v)}>
                <SelectTrigger className="h-8 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="tight" className="text-xs">Tight</SelectItem>
                  <SelectItem value="normal" className="text-xs">Normal</SelectItem>
                  <SelectItem value="wide" className="text-xs">Wide</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CollapsibleSection>

        <Separator />

        {/* Layout Section */}
        <CollapsibleSection title="📐 Layout">
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label className="text-xs">Header Style</Label>
              <Select value={branding.layout.headerStyle} onValueChange={(v) => updateLayout('headerStyle', v)}>
                <SelectTrigger className="h-8 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="minimal" className="text-xs">Minimal</SelectItem>
                  <SelectItem value="classic" className="text-xs">Classic</SelectItem>
                  <SelectItem value="centered" className="text-xs">Centered Logo</SelectItem>
                  <SelectItem value="mega-menu" className="text-xs">Mega Menu</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Footer Style</Label>
              <Select value={branding.layout.footerStyle} onValueChange={(v) => updateLayout('footerStyle', v)}>
                <SelectTrigger className="h-8 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="minimal" className="text-xs">Minimal</SelectItem>
                  <SelectItem value="standard" className="text-xs">Standard</SelectItem>
                  <SelectItem value="mega" className="text-xs">Mega Footer</SelectItem>
                  <SelectItem value="centered" className="text-xs">Centered</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Container Width</Label>
              <Select value={branding.layout.containerWidth} onValueChange={(v) => updateLayout('containerWidth', v)}>
                <SelectTrigger className="h-8 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="narrow" className="text-xs">Narrow (1024px)</SelectItem>
                  <SelectItem value="standard" className="text-xs">Standard (1280px)</SelectItem>
                  <SelectItem value="wide" className="text-xs">Wide (1440px)</SelectItem>
                  <SelectItem value="full" className="text-xs">Full Width</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Section Spacing</Label>
              <Select value={branding.layout.sectionSpacing} onValueChange={(v) => updateLayout('sectionSpacing', v)}>
                <SelectTrigger className="h-8 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="compact" className="text-xs">Compact</SelectItem>
                  <SelectItem value="normal" className="text-xs">Normal</SelectItem>
                  <SelectItem value="spacious" className="text-xs">Spacious</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Border Radius</Label>
              <Select value={branding.layout.borderRadius} onValueChange={(v) => updateLayout('borderRadius', v)}>
                <SelectTrigger className="h-8 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none" className="text-xs">None (Sharp)</SelectItem>
                  <SelectItem value="small" className="text-xs">Small</SelectItem>
                  <SelectItem value="medium" className="text-xs">Medium</SelectItem>
                  <SelectItem value="large" className="text-xs">Large</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Product Card Style</Label>
              <Select value={branding.layout.productCardStyle} onValueChange={(v) => updateLayout('productCardStyle', v)}>
                <SelectTrigger className="h-8 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="minimal" className="text-xs">Minimal</SelectItem>
                  <SelectItem value="detailed" className="text-xs">Detailed</SelectItem>
                  <SelectItem value="editorial" className="text-xs">Editorial</SelectItem>
                  <SelectItem value="overlay" className="text-xs">Overlay</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs">Default Grid Columns</Label>
              <Select value={String(branding.layout.gridColumns)} onValueChange={(v) => updateLayout('gridColumns', parseInt(v))}>
                <SelectTrigger className="h-8 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="3" className="text-xs">3 Columns</SelectItem>
                  <SelectItem value="4" className="text-xs">4 Columns</SelectItem>
                  <SelectItem value="5" className="text-xs">5 Columns</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CollapsibleSection>
      </div>
    </ScrollArea>
  );
}
