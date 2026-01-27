import { ThemeId } from '@/themes/types';
import { Shield, Truck, RefreshCw, CreditCard } from 'lucide-react';

interface TrustBadgesSectionProps {
  themeId: ThemeId;
  badges: string[];
  settings?: Record<string, unknown>;
}

export function TrustBadgesSection({ 
  themeId,
  badges,
  settings = {}
}: TrustBadgesSectionProps) {
  const icons = [Truck, RefreshCw, Shield, CreditCard];
  
  const customBadges = settings.badges as Array<Record<string, unknown>> | undefined;
  const displayBadges = customBadges && customBadges.length > 0
    ? customBadges.map(b => ({
        title: (b.title as string) || '',
        description: b.description as string | undefined,
      }))
    : badges.map(b => ({ title: b, description: undefined }));
  
  const sectionTitle = settings.title as string | undefined;
  
  return (
    <section className="py-12 px-4 border-y border-border">
      <div className="container mx-auto">
        {sectionTitle && (
          <h2 className="text-xl md:text-2xl font-bold text-center mb-8" style={{ fontFamily: 'var(--font-display)' }}>
            {sectionTitle}
          </h2>
        )}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {displayBadges.slice(0, 4).map((badge, i) => {
            const Icon = icons[i] || Shield;
            return (
              <div key={i} className="flex flex-col items-center text-center">
                <div className="p-3 rounded-full bg-primary/10 mb-3">
                  <Icon className="h-6 w-6 text-primary" />
                </div>
                <span className="text-sm font-medium">{badge.title}</span>
                {badge.description && (
                  <span className="text-xs text-muted-foreground mt-1">{badge.description}</span>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
