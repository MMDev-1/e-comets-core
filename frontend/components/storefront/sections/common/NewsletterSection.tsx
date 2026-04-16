import { ThemeId } from '@/themes/types';
import { getThemeIdentity } from '@/themes/themeIdentity';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

interface NewsletterSectionProps {
  themeId: ThemeId;
  settings?: Record<string, unknown>;
}

export function NewsletterSection({ 
  themeId,
  settings = {}
}: NewsletterSectionProps) {
  const identity = getThemeIdentity(themeId);
  const headline = (settings.headline as string) || 'Stay in the Loop';
  const description = (settings.description as string) || 'Subscribe for exclusive offers, new arrivals, and insider-only discounts.';
  const buttonText = (settings.buttonText as string) || 'Subscribe';
  
  return (
    <section className={cn(
      "px-4 bg-primary text-primary-foreground",
      identity.density === 'spacious' ? 'py-20' : 'py-16'
    )}>
      <div className="container mx-auto max-w-2xl text-center">
        <h2 
          className={cn(
            "mb-4",
            identity.typography.titleTransform === 'uppercase' && 'uppercase',
            identity.typography.titleTracking === 'widest' && 'tracking-widest',
            identity.typography.titleWeight === 'light' ? 'font-light text-2xl' : 'font-bold text-2xl md:text-3xl'
          )}
          style={{ fontFamily: 'var(--font-display)' }}
        >
          {headline}
        </h2>
        <p className="text-primary-foreground/80 mb-6">
          {description}
        </p>
        <form className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto" onSubmit={(e) => e.preventDefault()}>
          <Input 
            type="email" 
            placeholder="Enter your email" 
            className="flex-1 bg-primary-foreground text-foreground border-0 placeholder:text-muted-foreground"
          />
          <Button 
            variant="secondary" 
            type="submit"
            className={cn(
              identity.components.buttons.borderRadius === 'none' && 'rounded-none',
              identity.components.buttons.borderRadius === 'full' && 'rounded-full',
              identity.components.buttons.textStyle === 'uppercase' && 'uppercase tracking-wider'
            )}
          >
            {buttonText}
          </Button>
        </form>
      </div>
    </section>
  );
}
