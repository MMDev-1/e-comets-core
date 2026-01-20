// Fashion Footer - Minimal Style
import { Link } from 'react-router-dom';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Instagram, Facebook, Twitter, Youtube } from 'lucide-react';

interface FashionFooterProps {
  storeName: string;
  storeSlug: string;
}

export function FashionFooter({ storeName, storeSlug }: FashionFooterProps) {
  return (
    <footer className="bg-foreground text-background">
      {/* Newsletter */}
      <div className="border-b border-background/20 py-12 px-4">
        <div className="container mx-auto text-center max-w-md">
          <h3 className="text-lg font-semibold mb-2">Join Our Newsletter</h3>
          <p className="text-sm text-background/70 mb-4">
            Subscribe to get special offers, free giveaways, and updates.
          </p>
          <div className="flex gap-2">
            <Input 
              placeholder="Enter your email" 
              className="bg-transparent border-background/30 text-background placeholder:text-background/50 rounded-none"
            />
            <Button className="bg-background text-foreground hover:bg-background/90 rounded-none px-6">
              Subscribe
            </Button>
          </div>
        </div>
      </div>

      {/* Main Footer */}
      <div className="py-12 px-4">
        <div className="container mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {/* Shop */}
            <div>
              <h4 className="font-semibold mb-4 text-sm uppercase tracking-wider">Shop</h4>
              <ul className="space-y-2 text-sm text-background/70">
                <li><Link to={`/store/${storeSlug}/products`} className="hover:text-background">All Products</Link></li>
                <li><Link to={`/store/${storeSlug}/products?tag=new`} className="hover:text-background">New Arrivals</Link></li>
                <li><Link to={`/store/${storeSlug}/products?sale=true`} className="hover:text-background">Sale</Link></li>
              </ul>
            </div>

            {/* Help */}
            <div>
              <h4 className="font-semibold mb-4 text-sm uppercase tracking-wider">Help</h4>
              <ul className="space-y-2 text-sm text-background/70">
                <li><Link to={`/store/${storeSlug}/page/shipping`} className="hover:text-background">Shipping</Link></li>
                <li><Link to={`/store/${storeSlug}/page/returns`} className="hover:text-background">Returns</Link></li>
                <li><Link to={`/store/${storeSlug}/page/faq`} className="hover:text-background">FAQ</Link></li>
                <li><Link to={`/store/${storeSlug}/page/contact`} className="hover:text-background">Contact</Link></li>
              </ul>
            </div>

            {/* About */}
            <div>
              <h4 className="font-semibold mb-4 text-sm uppercase tracking-wider">About</h4>
              <ul className="space-y-2 text-sm text-background/70">
                <li><Link to={`/store/${storeSlug}/page/about`} className="hover:text-background">Our Story</Link></li>
                <li><Link to={`/store/${storeSlug}/page/sustainability`} className="hover:text-background">Sustainability</Link></li>
              </ul>
            </div>

            {/* Social */}
            <div>
              <h4 className="font-semibold mb-4 text-sm uppercase tracking-wider">Follow Us</h4>
              <div className="flex gap-4">
                <a href="#" className="text-background/70 hover:text-background">
                  <Instagram className="h-5 w-5" />
                </a>
                <a href="#" className="text-background/70 hover:text-background">
                  <Facebook className="h-5 w-5" />
                </a>
                <a href="#" className="text-background/70 hover:text-background">
                  <Twitter className="h-5 w-5" />
                </a>
                <a href="#" className="text-background/70 hover:text-background">
                  <Youtube className="h-5 w-5" />
                </a>
              </div>
            </div>
          </div>

          {/* Bottom */}
          <div className="mt-12 pt-8 border-t border-background/20 flex flex-col md:flex-row justify-between items-center gap-4">
            <span className="text-xl font-bold">{storeName}</span>
            <p className="text-sm text-background/50">
              © {new Date().getFullYear()} {storeName}. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
