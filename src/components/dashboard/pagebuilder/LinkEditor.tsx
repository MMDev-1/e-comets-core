// Link Editor Component for PageBuilder
import { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { 
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue 
} from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Link2, ExternalLink, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/utils';

interface LinkConfig {
  url: string;
  text?: string;
  type: 'internal' | 'external' | 'category' | 'product' | 'page';
  openInNewTab?: boolean;
}

interface LinkEditorProps {
  value: LinkConfig;
  onChange: (value: LinkConfig) => void;
  showText?: boolean;
  label?: string;
  placeholder?: string;
}

const INTERNAL_PAGES = [
  { value: '/', label: 'Homepage' },
  { value: '/products', label: 'All Products' },
  { value: '/categories', label: 'Categories' },
  { value: '/cart', label: 'Cart' },
  { value: '/account', label: 'My Account' },
  { value: '/wishlist', label: 'Wishlist' },
  { value: '/contact', label: 'Contact' },
  { value: '/about', label: 'About Us' },
];

export function LinkEditor({
  value,
  onChange,
  showText = true,
  label = 'Link',
  placeholder = '/products',
}: LinkEditorProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const updateLink = (updates: Partial<LinkConfig>) => {
    onChange({ ...value, ...updates });
  };

  return (
    <div className="space-y-3">
      <div 
        className="flex items-center justify-between cursor-pointer group"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <Label className="text-sm font-medium cursor-pointer">{label}</Label>
        <ChevronDown className={cn(
          "h-4 w-4 text-muted-foreground transition-transform",
          isExpanded && "rotate-180"
        )} />
      </div>

      {isExpanded && (
        <div className="space-y-3 pl-3 border-l-2 border-muted">
          {showText && (
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">Button Text</Label>
              <Input
                value={value.text || ''}
                onChange={(e) => updateLink({ text: e.target.value })}
                placeholder="Shop Now"
                className="h-9"
              />
            </div>
          )}

          <div className="space-y-1.5">
            <Label className="text-xs text-muted-foreground">Link Type</Label>
            <Select
              value={value.type}
              onValueChange={(type: LinkConfig['type']) => updateLink({ type })}
            >
              <SelectTrigger className="h-9">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="internal">Internal Page</SelectItem>
                <SelectItem value="external">External URL</SelectItem>
                <SelectItem value="category">Category</SelectItem>
                <SelectItem value="product">Product</SelectItem>
                <SelectItem value="page">CMS Page</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {value.type === 'internal' ? (
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">Select Page</Label>
              <Select
                value={value.url}
                onValueChange={(url) => updateLink({ url })}
              >
                <SelectTrigger className="h-9">
                  <SelectValue placeholder="Choose a page" />
                </SelectTrigger>
                <SelectContent>
                  {INTERNAL_PAGES.map((page) => (
                    <SelectItem key={page.value} value={page.value}>
                      {page.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ) : value.type === 'external' ? (
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">URL</Label>
              <Input
                value={value.url}
                onChange={(e) => updateLink({ url: e.target.value })}
                placeholder="https://example.com"
                className="h-9"
              />
            </div>
          ) : (
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">Path or Slug</Label>
              <Input
                value={value.url}
                onChange={(e) => updateLink({ url: e.target.value })}
                placeholder={placeholder}
                className="h-9"
              />
              <p className="text-xs text-muted-foreground">
                {value.type === 'category' && 'Enter category slug, e.g., /products?category=dresses'}
                {value.type === 'product' && 'Enter product slug, e.g., /product/summer-dress'}
                {value.type === 'page' && 'Enter CMS page slug, e.g., /page/about-us'}
              </p>
            </div>
          )}

          {value.type === 'external' && (
            <div className="flex items-center justify-between">
              <Label className="text-xs text-muted-foreground">Open in new tab</Label>
              <Switch
                checked={value.openInNewTab ?? true}
                onCheckedChange={(checked) => updateLink({ openInNewTab: checked })}
              />
            </div>
          )}
        </div>
      )}

      {!isExpanded && value.url && (
        <div className="flex items-center gap-2 text-xs text-muted-foreground bg-muted/50 rounded px-2 py-1.5">
          <Link2 className="h-3.5 w-3.5" />
          <span className="truncate">{value.url}</span>
          {value.openInNewTab && <ExternalLink className="h-3 w-3" />}
        </div>
      )}
    </div>
  );
}

// Simple URL-only link field
export function SimpleLinkField({
  value,
  onChange,
  label = 'Link URL',
  placeholder = '/products',
}: {
  value: string;
  onChange: (value: string) => void;
  label?: string;
  placeholder?: string;
}) {
  return (
    <div className="space-y-1.5">
      <Label className="text-sm">{label}</Label>
      <div className="relative">
        <Link2 className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="pl-9 h-9"
        />
      </div>
    </div>
  );
}
