import { useState, useEffect } from 'react';
import { Facebook, Twitter, Youtube, Instagram, ChevronLeft, ChevronRight } from 'lucide-react';
import { ThemeConfig } from '@/lib/themes';
import { motion, AnimatePresence } from 'framer-motion';

interface PortoTopBarProps {
  theme: ThemeConfig;
  announcements?: string[];
  socialLinks?: {
    facebook?: string;
    twitter?: string;
    youtube?: string;
    instagram?: string;
  };
}

export function PortoTopBar({ 
  theme, 
  announcements = [
    'Sale up to 50% OFF on selected items *',
    'Free shipping on orders over $99',
    'New arrivals every week'
  ],
  socialLinks = {}
}: PortoTopBarProps) {
  const [currentAnnouncement, setCurrentAnnouncement] = useState(0);

  useEffect(() => {
    if (announcements.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentAnnouncement((prev) => (prev + 1) % announcements.length);
    }, 4000);
    return () => clearInterval(interval);
  }, [announcements.length]);

  const nextAnnouncement = () => {
    setCurrentAnnouncement((prev) => (prev + 1) % announcements.length);
  };

  const prevAnnouncement = () => {
    setCurrentAnnouncement((prev) => (prev - 1 + announcements.length) % announcements.length);
  };

  return (
    <div className="bg-foreground text-background text-xs">
      <div className="container mx-auto px-4">
        <div className="h-10 flex items-center justify-between">
          {/* Left - Social Icons */}
          <div className="hidden md:flex items-center gap-3">
            {socialLinks.facebook && (
              <a href={socialLinks.facebook} target="_blank" rel="noopener noreferrer" className="opacity-70 hover:opacity-100 transition-opacity">
                <Facebook className="h-3.5 w-3.5" />
              </a>
            )}
            <a href="#" className="opacity-70 hover:opacity-100 transition-opacity">
              <Facebook className="h-3.5 w-3.5" />
            </a>
            <a href="#" className="opacity-70 hover:opacity-100 transition-opacity">
              <Twitter className="h-3.5 w-3.5" />
            </a>
            <a href="#" className="opacity-70 hover:opacity-100 transition-opacity">
              <Youtube className="h-3.5 w-3.5" />
            </a>
            <a href="#" className="opacity-70 hover:opacity-100 transition-opacity">
              <Instagram className="h-3.5 w-3.5" />
            </a>
          </div>

          {/* Center - Announcement Carousel */}
          <div className="flex-1 flex items-center justify-center gap-2">
            {announcements.length > 1 && (
              <button onClick={prevAnnouncement} className="opacity-60 hover:opacity-100 transition-opacity p-1">
                <ChevronLeft className="h-3.5 w-3.5" />
              </button>
            )}
            <div className="relative h-5 overflow-hidden min-w-[200px] max-w-md text-center">
              <AnimatePresence mode="wait">
                <motion.span
                  key={currentAnnouncement}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.3 }}
                  className="absolute inset-0 flex items-center justify-center whitespace-nowrap"
                >
                  {announcements[currentAnnouncement]}
                </motion.span>
              </AnimatePresence>
            </div>
            {announcements.length > 1 && (
              <button onClick={nextAnnouncement} className="opacity-60 hover:opacity-100 transition-opacity p-1">
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Right - Currency & Language */}
          <div className="hidden md:flex items-center gap-4">
            <select className="bg-transparent border-0 text-xs opacity-80 hover:opacity-100 cursor-pointer focus:outline-none">
              <option value="USD">USD $</option>
              <option value="EUR">EUR €</option>
              <option value="GBP">GBP £</option>
            </select>
            <select className="bg-transparent border-0 text-xs opacity-80 hover:opacity-100 cursor-pointer focus:outline-none">
              <option value="en">English</option>
              <option value="es">Español</option>
              <option value="fr">Français</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );
}
