// Onboarding Checklist - Simple progress component for dashboard

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { cn } from '@/lib/utils';
import { ONBOARDING_STEPS } from '@/lib/onboardingConfig';
import {
  Check, ChevronRight, Sparkles,
  Store, Palette, Package, CreditCard, Truck,
  MessageCircle
} from 'lucide-react';

const stepIcons: Record<string, React.ReactNode> = {
  'store-basics': <Store className="h-4 w-4" />,
  'theme-branding': <Palette className="h-4 w-4" />,
  'first-product': <Package className="h-4 w-4" />,
  'payments': <CreditCard className="h-4 w-4" />,
  'shipping': <Truck className="h-4 w-4" />,
};

interface OnboardingChecklistProps {
  completedSteps?: string[];
  onNavigateToStep?: (stepId: string) => void;
}

export function OnboardingChecklist({ 
  completedSteps = [], 
  onNavigateToStep 
}: OnboardingChecklistProps) {
  const [isOpen, setIsOpen] = useState(false);

  const completionPercentage = Math.round((completedSteps.length / ONBOARDING_STEPS.length) * 100);
  const isComplete = completedSteps.length >= ONBOARDING_STEPS.length;

  // Don't show if onboarding is complete
  if (isComplete) {
    return null;
  }

  const remainingSteps = ONBOARDING_STEPS.filter(
    step => !completedSteps.includes(step.id)
  );

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          className="fixed bottom-6 right-6 z-40 shadow-lg gap-2 bg-background/95 backdrop-blur-sm border-primary/20"
        >
          <div className="relative">
            <Sparkles className="h-4 w-4 text-primary" />
            {remainingSteps.length > 0 && (
              <span className="absolute -top-1 -right-1 h-3 w-3 bg-primary rounded-full text-[10px] text-primary-foreground flex items-center justify-center">
                {remainingSteps.length}
              </span>
            )}
          </div>
          <span className="hidden sm:inline">Setup</span>
          <span className="font-bold text-primary">{completionPercentage}%</span>
        </Button>
      </SheetTrigger>

      <SheetContent className="w-full sm:max-w-md overflow-y-auto">
        <SheetHeader className="pb-4">
          <SheetTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            Store Setup
          </SheetTitle>
        </SheetHeader>

        {/* Progress Bar */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">
              {completionPercentage}% Complete
            </span>
            <span className="text-xs text-muted-foreground">
              {remainingSteps.length} steps left
            </span>
          </div>
          <Progress value={completionPercentage} className="h-3" />
        </div>

        {/* Steps List */}
        <div className="space-y-2 mb-6">
          {ONBOARDING_STEPS.map((step) => {
            const completed = completedSteps.includes(step.id);

            return (
              <button
                key={step.id}
                onClick={() => {
                  if (!completed && onNavigateToStep) {
                    onNavigateToStep(step.id);
                    setIsOpen(false);
                  }
                }}
                disabled={completed}
                className={cn(
                  'w-full flex items-center gap-3 p-3 rounded-lg text-left transition-all',
                  completed && 'bg-emerald-500/10',
                  !completed && 'hover:bg-muted cursor-pointer'
                )}
              >
                <div
                  className={cn(
                    'h-8 w-8 rounded-full flex items-center justify-center',
                    completed
                      ? 'bg-emerald-500 text-white'
                      : 'bg-primary/10 text-primary'
                  )}
                >
                  {completed ? (
                    <Check className="h-4 w-4" />
                  ) : (
                    stepIcons[step.id]
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p
                    className={cn(
                      'font-medium text-sm',
                      completed && 'text-emerald-600 dark:text-emerald-400'
                    )}
                  >
                    {step.title}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {step.description}
                  </p>
                </div>
                {!step.required && !completed && (
                  <Badge variant="outline" className="text-xs shrink-0">
                    Optional
                  </Badge>
                )}
                {!completed && (
                  <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        {/* Help Section */}
        <div className="p-4 bg-muted/50 rounded-lg">
          <div className="flex items-center gap-2 mb-2">
            <MessageCircle className="h-4 w-4 text-emerald-500" />
            <span className="text-sm font-medium">Need help?</span>
          </div>
          <p className="text-xs text-muted-foreground mb-3">
            Chat with us on WhatsApp
          </p>
          <Button variant="outline" size="sm" className="w-full" asChild>
            <a
              href="https://wa.me/96170000000"
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle className="mr-2 h-4 w-4" />
              WhatsApp Support
            </a>
          </Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}

// Mini version for dashboard sidebar
export function OnboardingMiniProgress({ completedSteps = [] }: { completedSteps?: string[] }) {
  const completionPercentage = Math.round((completedSteps.length / ONBOARDING_STEPS.length) * 100);
  const isComplete = completedSteps.length >= ONBOARDING_STEPS.length;

  if (isComplete) return null;

  return (
    <div className="p-3 rounded-lg bg-primary/5 border border-primary/10">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-medium">Setup Progress</span>
        <span className="text-xs font-bold text-primary">{completionPercentage}%</span>
      </div>
      <Progress value={completionPercentage} className="h-1.5" />
    </div>
  );
}
