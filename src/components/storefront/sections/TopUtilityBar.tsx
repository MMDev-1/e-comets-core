import { Truck, Phone, MapPin } from 'lucide-react';
import { ThemeConfig } from '@/lib/themes';

interface TopUtilityBarProps {
  theme: ThemeConfig;
}

export function TopUtilityBar({ theme }: TopUtilityBarProps) {
  // Theme-specific shipping text
  const getShippingText = () => {
    switch (theme.id) {
      case 'cosmetics': return 'Complimentary shipping on orders over $75';
      case 'electronics': return 'Free express shipping on orders over $150';
      case 'fashion': return 'Free shipping worldwide on orders over $95';
      case 'food': return 'Free delivery on orders over $50';
      case 'home': return 'Free shipping on orders over $99';
      case 'health': return 'Free shipping on wellness orders over $60';
      case 'toys': return 'Free shipping on orders over $75';
      default: return 'Free shipping on orders over $95';
    }
  };

  return (
    <div className="bg-foreground text-background">
      <div className="container mx-auto px-4">
        <div className="h-10 flex items-center justify-between text-xs tracking-wide">
          {/* Left - Contact */}
          <div className="hidden md:flex items-center gap-6">
            <a href="tel:+1234567890" className="flex items-center gap-1.5 opacity-80 hover:opacity-100 transition-opacity">
              <Phone className="h-3 w-3" />
              <span>+1 (234) 567-890</span>
            </a>
            <a href="#" className="flex items-center gap-1.5 opacity-80 hover:opacity-100 transition-opacity">
              <MapPin className="h-3 w-3" />
              <span>Store Locator</span>
            </a>
          </div>
          
          {/* Center - Shipping message */}
          <div className="flex-1 md:flex-none flex items-center justify-center gap-2">
            <Truck className="h-3.5 w-3.5" />
            <span className="uppercase tracking-wider">{getShippingText()}</span>
          </div>
          
          {/* Right - Links */}
          <nav className="hidden md:flex items-center gap-6">
            <a href="#" className="opacity-80 hover:opacity-100 transition-opacity uppercase tracking-wider">
              Track Order
            </a>
            <a href="#" className="opacity-80 hover:opacity-100 transition-opacity uppercase tracking-wider">
              Help
            </a>
          </nav>
        </div>
      </div>
    </div>
  );
}
