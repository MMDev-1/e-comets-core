// Onboarding Checklist - Persistent sidebar component for dashboard
// Shows progress, remaining steps, and earned badges

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useOnboarding } from '@/hooks/useOnboarding';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { cn } from '@/lib/utils';
import {
  Check, ChevronRight, Trophy, Sparkles, X,
  Store, Palette, Package, CreditCard, Truck,
  MessageCircle, Play
} from 'lucide-react';

const stepIcons: Record<string, React.ReactNode> = {
  'store-basics': <Store className="h-4 w-4" />,
  'theme-branding': <Palette className="h-4 w-4" />,
  'first-product': <Package className="h-4 w-4" />,
  'payments': <CreditCard className="h-4 w-4" />,
  'shipping': <Truck className="h-4 w-4" />,
};

interface OnboardingChecklistProps {
  onNavigateToStep?: (stepId: string) => void;
}

export function OnboardingChecklist({ onNavigateToStep }: OnboardingChecklistProps) {
  const {
    progress,
    completionPercentage,
    isComplete,
    steps,
    earnedBadges,
    allBadges,
    isStepCompleted,
    isStepSkipped,
  } = useOnboarding();

  const [isOpen, setIsOpen] = useState(false);
  const [showBadges, setShowBadges] = useState(false);

  // Don't show if onboarding is complete
  if (isComplete && completionPercentage >= 100) {
    return null;
  }

  const remainingSteps = steps.filter(
    step => !isStepCompleted(step.id) && !isStepSkipped(step.id)
  );

  const estimatedTimeRemaining = remainingSteps.reduce(
    (acc, step) => acc + step.estimatedMinutes,
    0
  );

  return (
    <>
      {/* Floating Trigger Button */}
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
            <span className="hidden sm:inline">Setup Progress</span>
            <span className="font-bold text-primary">{completionPercentage}%</span>
          </Button>
        </SheetTrigger>

        <SheetContent className="w-full sm:max-w-md overflow-y-auto">
          <SheetHeader className="pb-4">
            <SheetTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-primary" />
              Store Setup Progress
            </SheetTitle>
          </SheetHeader>

          {/* Progress Bar */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">
                {completionPercentage}% Complete
              </span>
              <span className="text-xs text-muted-foreground">
                ~{estimatedTimeRemaining} min remaining
              </span>
            </div>
            <Progress value={completionPercentage} className="h-3" />
          </div>

          {/* Steps List */}
          <div className="space-y-2 mb-6">
            {steps.map((step) => {
              const completed = isStepCompleted(step.id);
              const skipped = isStepSkipped(step.id);

              return (
                <button
                  key={step.id}
                  onClick={() => {
                    if (!completed && !skipped && onNavigateToStep) {
                      onNavigateToStep(step.id);
                      setIsOpen(false);
                    }
                  }}
                  disabled={completed || skipped}
                  className={cn(
                    'w-full flex items-center gap-3 p-3 rounded-lg text-left transition-all',
                    completed && 'bg-emerald-500/10',
                    skipped && 'opacity-50',
                    !completed && !skipped && 'hover:bg-muted cursor-pointer'
                  )}
                >
                  <div
                    className={cn(
                      'h-8 w-8 rounded-full flex items-center justify-center',
                      completed
                        ? 'bg-emerald-500 text-white'
                        : skipped
                        ? 'bg-muted text-muted-foreground'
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
                        completed && 'text-emerald-600 dark:text-emerald-400',
                        skipped && 'line-through'
                      )}
                    >
                      {step.title}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {step.description}
                    </p>
                  </div>
                  {!step.required && !completed && !skipped && (
                    <Badge variant="outline" className="text-xs shrink-0">
                      Optional
                    </Badge>
                  )}
                  {!completed && !skipped && (
                    <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Badges Section */}
          <Card>
            <CardHeader className="py-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Trophy className="h-4 w-4 text-amber-500" />
                Badges ({earnedBadges.length}/{allBadges.length})
              </CardTitle>
            </CardHeader>
            <CardContent className="py-3">
              <div className="flex flex-wrap gap-2">
                {allBadges.map((badge) => {
                  const earned = earnedBadges.some((b) => b.id === badge.id);
                  return (
                    <div
                      key={badge.id}
                      className={cn(
                        'h-10 w-10 rounded-full flex items-center justify-center text-xl transition-all',
                        earned
                          ? 'bg-amber-500/20'
                          : 'bg-muted grayscale opacity-40'
                      )}
                      title={earned ? badge.name : `${badge.name} (Locked)`}
                    >
                      {badge.icon}
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Help Section */}
          <div className="mt-6 p-4 bg-muted/50 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <MessageCircle className="h-4 w-4 text-emerald-500" />
              <span className="text-sm font-medium">Need help?</span>
            </div>
            <p className="text-xs text-muted-foreground mb-3">
              Chat with our team on WhatsApp for quick support
            </p>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" className="flex-1" asChild>
                <a
                  href="https://wa.me/96170000000"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MessageCircle className="mr-2 h-4 w-4" />
                  WhatsApp
                </a>
              </Button>
              <Button variant="outline" size="sm" className="flex-1">
                <Play className="mr-2 h-4 w-4" />
                Watch Tutorial
              </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}

// Mini version for dashboard sidebar
export function OnboardingMiniProgress() {
  const { completionPercentage, isComplete, earnedBadges } = useOnboarding();

  if (isComplete) return null;

  return (
    <div className="p-3 rounded-lg bg-primary/5 border border-primary/10">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-medium">Setup Progress</span>
        <span className="text-xs font-bold text-primary">{completionPercentage}%</span>
      </div>
      <Progress value={completionPercentage} className="h-1.5 mb-2" />
      {earnedBadges.length > 0 && (
        <div className="flex gap-1">
          {earnedBadges.slice(0, 4).map((badge) => (
            <span key={badge.id} className="text-sm" title={badge.name}>
              {badge.icon}
            </span>
          ))}
          {earnedBadges.length > 4 && (
            <span className="text-xs text-muted-foreground">
              +{earnedBadges.length - 4}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
