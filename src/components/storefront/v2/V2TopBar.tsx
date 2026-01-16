import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronDown, Globe, Phone } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';

interface Announcement {
  id: string;
  text: string;
  link?: string;
  linkText?: string;
}

interface Currency {
  code: string;
  symbol: string;
  name: string;
}

interface Language {
  code: string;
  name: string;
  flag?: string;
}

interface V2TopBarProps {
  announcements?: Announcement[];
  autoRotate?: boolean;
  rotationInterval?: number;
  dismissible?: boolean;
  showLanguageSelector?: boolean;
  showCurrencySelector?: boolean;
  showPhone?: boolean;
  phoneNumber?: string;
  languages?: Language[];
  currencies?: Currency[];
  currentLanguage?: string;
  currentCurrency?: string;
  onLanguageChange?: (code: string) => void;
  onCurrencyChange?: (code: string) => void;
  backgroundColor?: string;
  textColor?: string;
  className?: string;
}

export function V2TopBar({
  announcements = [],
  autoRotate = true,
  rotationInterval = 5000,
  dismissible = true,
  showLanguageSelector = false,
  showCurrencySelector = false,
  showPhone = false,
  phoneNumber,
  languages = [],
  currencies = [],
  currentLanguage = 'en',
  currentCurrency = 'USD',
  onLanguageChange,
  onCurrencyChange,
  backgroundColor,
  textColor,
  className,
}: V2TopBarProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [dismissed, setDismissed] = useState(false);

  // Auto-rotate announcements
  useEffect(() => {
    if (!autoRotate || announcements.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % announcements.length);
    }, rotationInterval);

    return () => clearInterval(interval);
  }, [autoRotate, announcements.length, rotationInterval]);

  if (dismissed || announcements.length === 0) return null;

  const currentAnnouncement = announcements[currentIndex];
  const selectedLanguage = languages.find((l) => l.code === currentLanguage);
  const selectedCurrency = currencies.find((c) => c.code === currentCurrency);

  return (
    <div
      className={cn(
        'w-full py-2 px-4 text-sm',
        'bg-primary text-primary-foreground',
        className
      )}
      style={{
        backgroundColor: backgroundColor || undefined,
        color: textColor || undefined,
      }}
    >
      <div className="container mx-auto flex items-center justify-between gap-4">
        {/* Left: Phone */}
        {showPhone && phoneNumber && (
          <div className="hidden md:flex items-center gap-2 shrink-0">
            <Phone className="h-3.5 w-3.5" />
            <a href={`tel:${phoneNumber}`} className="hover:underline">
              {phoneNumber}
            </a>
          </div>
        )}

        {/* Center: Announcements */}
        <div className="flex-1 flex items-center justify-center min-w-0">
          <AnimatePresence mode="wait">
            <motion.div
              key={currentAnnouncement.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="text-center truncate"
            >
              {currentAnnouncement.text}
              {currentAnnouncement.link && (
                <a
                  href={currentAnnouncement.link}
                  className="ml-2 underline font-medium hover:no-underline"
                >
                  {currentAnnouncement.linkText || 'Learn more'}
                </a>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Dots indicator */}
          {announcements.length > 1 && (
            <div className="flex items-center gap-1 ml-4">
              {announcements.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setCurrentIndex(idx)}
                  className={cn(
                    'h-1.5 w-1.5 rounded-full transition-colors',
                    idx === currentIndex
                      ? 'bg-current'
                      : 'bg-current/40 hover:bg-current/60'
                  )}
                />
              ))}
            </div>
          )}
        </div>

        {/* Right: Language/Currency/Close */}
        <div className="hidden md:flex items-center gap-3 shrink-0">
          {/* Language Selector */}
          {showLanguageSelector && languages.length > 0 && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 px-2 text-inherit hover:text-inherit hover:bg-white/10"
                >
                  <Globe className="h-3.5 w-3.5 mr-1" />
                  {selectedLanguage?.name || currentLanguage}
                  <ChevronDown className="h-3 w-3 ml-1" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {languages.map((lang) => (
                  <DropdownMenuItem
                    key={lang.code}
                    onClick={() => onLanguageChange?.(lang.code)}
                    className={cn(
                      currentLanguage === lang.code && 'bg-muted'
                    )}
                  >
                    {lang.flag && <span className="mr-2">{lang.flag}</span>}
                    {lang.name}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          )}

          {/* Currency Selector */}
          {showCurrencySelector && currencies.length > 0 && (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 px-2 text-inherit hover:text-inherit hover:bg-white/10"
                >
                  {selectedCurrency?.symbol} {currentCurrency}
                  <ChevronDown className="h-3 w-3 ml-1" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                {currencies.map((currency) => (
                  <DropdownMenuItem
                    key={currency.code}
                    onClick={() => onCurrencyChange?.(currency.code)}
                    className={cn(
                      currentCurrency === currency.code && 'bg-muted'
                    )}
                  >
                    {currency.symbol} {currency.code} - {currency.name}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          )}

          {/* Dismiss Button */}
          {dismissible && (
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6 text-inherit hover:text-inherit hover:bg-white/10"
              onClick={() => setDismissed(true)}
            >
              <X className="h-3.5 w-3.5" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}

export default V2TopBar;
