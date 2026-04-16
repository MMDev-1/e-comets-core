import { Sparkles } from 'lucide-react';

interface MarqueeBannerSectionProps {
  settings?: Record<string, unknown>;
  demoContent: any;
}

export function MarqueeBannerSection({ 
  settings = {},
  demoContent
}: MarqueeBannerSectionProps) {
  const text = (settings.text as string) || demoContent.announcement || 'Free Shipping on Orders $50+ ★ Easy Returns ★ Best Prices';
  
  return (
    <section className="bg-primary text-primary-foreground py-3 overflow-hidden">
      <div className="animate-marquee whitespace-nowrap flex gap-8">
        {[...Array(4)].map((_, i) => (
          <span key={i} className="font-medium flex items-center gap-2">
            <Sparkles className="h-4 w-4" />
            {text}
          </span>
        ))}
      </div>
    </section>
  );
}
