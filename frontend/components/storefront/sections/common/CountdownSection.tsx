import { ThemeId } from '@/themes/types';
import { Button } from '@/components/ui/button';
import { Timer } from 'lucide-react';

interface CountdownSectionProps {
  themeId: ThemeId;
  settings?: Record<string, unknown>;
}

export function CountdownSection({ 
  themeId,
  settings = {}
}: CountdownSectionProps) {
  const title = (settings.title as string) || 'Flash Sale Ends In';
  
  return (
    <section className="py-6 px-4 bg-destructive text-destructive-foreground">
      <div className="container mx-auto flex flex-col md:flex-row items-center justify-center gap-4 text-center">
        <div className="flex items-center gap-2">
          <Timer className="h-6 w-6" />
          <span className="font-bold text-lg">{title}</span>
        </div>
        <div className="flex gap-3">
          {['12', '34', '56', '78'].map((num, i) => (
            <div key={i} className="bg-background/20 rounded px-3 py-2">
              <span className="text-2xl font-bold font-mono">{num}</span>
              <span className="text-xs block">{['Days', 'Hours', 'Mins', 'Secs'][i]}</span>
            </div>
          ))}
        </div>
        <Button variant="secondary" size="sm" className="ml-4">
          Shop Deals
        </Button>
      </div>
    </section>
  );
}
