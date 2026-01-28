// Onboarding State Management Hook
// Tracks progress, badges, and completion status

import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from './useAuth';
import { ONBOARDING_STEPS, ONBOARDING_BADGES, OnboardingBadge } from '@/lib/onboardingConfig';

export interface OnboardingProgress {
  currentStep: number;
  completedSteps: string[];
  skippedSteps: string[];
  badges: string[];
  startedAt: string | null;
  completedAt: string | null;
  storeId: string | null;
}

const DEFAULT_PROGRESS: OnboardingProgress = {
  currentStep: 0,
  completedSteps: [],
  skippedSteps: [],
  badges: [],
  startedAt: null,
  completedAt: null,
  storeId: null,
};

export function useOnboarding(storeId?: string) {
  const { user } = useAuth();
  const [progress, setProgress] = useState<OnboardingProgress>(DEFAULT_PROGRESS);
  const [loading, setLoading] = useState(true);

  // Calculate completion percentage
  const completionPercentage = Math.round(
    ((progress.completedSteps.length + progress.skippedSteps.length) / ONBOARDING_STEPS.length) * 100
  );

  // Check if onboarding is complete
  const isComplete = progress.completedSteps.length + progress.skippedSteps.length >= ONBOARDING_STEPS.length;

  // Get current step info
  const currentStepInfo = ONBOARDING_STEPS[progress.currentStep] || ONBOARDING_STEPS[0];

  // Get earned badges
  const earnedBadges: OnboardingBadge[] = ONBOARDING_BADGES.filter(badge => 
    progress.badges.includes(badge.id)
  );

  // Load progress from localStorage (or could be Supabase)
  useEffect(() => {
    if (!user) return;

    const storageKey = `onboarding_progress_${user.id}`;
    const saved = localStorage.getItem(storageKey);
    
    if (saved) {
      try {
        setProgress(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to parse onboarding progress:', e);
      }
    } else {
      // Start new onboarding
      setProgress({
        ...DEFAULT_PROGRESS,
        startedAt: new Date().toISOString(),
      });
    }
    
    setLoading(false);
  }, [user]);

  // Save progress to localStorage
  const saveProgress = useCallback((newProgress: OnboardingProgress) => {
    if (!user) return;
    
    const storageKey = `onboarding_progress_${user.id}`;
    localStorage.setItem(storageKey, JSON.stringify(newProgress));
    setProgress(newProgress);
  }, [user]);

  // Mark a step as completed
  const completeStep = useCallback((stepId: string) => {
    if (progress.completedSteps.includes(stepId)) return;

    const newCompletedSteps = [...progress.completedSteps, stepId];
    const stepIndex = ONBOARDING_STEPS.findIndex(s => s.id === stepId);
    
    // Award badge for this step
    const badge = ONBOARDING_BADGES.find(b => b.requirement === stepId);
    const newBadges = badge && !progress.badges.includes(badge.id)
      ? [...progress.badges, badge.id]
      : progress.badges;

    // Check if all steps complete for "Launch Ready" badge
    const allComplete = newCompletedSteps.length >= ONBOARDING_STEPS.filter(s => s.required).length;
    if (allComplete && !newBadges.includes('launch-ready')) {
      newBadges.push('launch-ready');
    }

    const newProgress: OnboardingProgress = {
      ...progress,
      completedSteps: newCompletedSteps,
      badges: newBadges,
      currentStep: Math.min(stepIndex + 1, ONBOARDING_STEPS.length - 1),
      completedAt: newCompletedSteps.length >= ONBOARDING_STEPS.length 
        ? new Date().toISOString() 
        : null,
    };

    saveProgress(newProgress);
    
    return badge;
  }, [progress, saveProgress]);

  // Skip a step
  const skipStep = useCallback((stepId: string) => {
    if (progress.skippedSteps.includes(stepId) || progress.completedSteps.includes(stepId)) return;

    const stepIndex = ONBOARDING_STEPS.findIndex(s => s.id === stepId);
    
    const newProgress: OnboardingProgress = {
      ...progress,
      skippedSteps: [...progress.skippedSteps, stepId],
      currentStep: Math.min(stepIndex + 1, ONBOARDING_STEPS.length - 1),
    };

    saveProgress(newProgress);
  }, [progress, saveProgress]);

  // Go to a specific step
  const goToStep = useCallback((stepIndex: number) => {
    const newProgress: OnboardingProgress = {
      ...progress,
      currentStep: Math.max(0, Math.min(stepIndex, ONBOARDING_STEPS.length - 1)),
    };
    saveProgress(newProgress);
  }, [progress, saveProgress]);

  // Set store ID
  const setStoreId = useCallback((id: string) => {
    const newProgress: OnboardingProgress = {
      ...progress,
      storeId: id,
    };
    saveProgress(newProgress);
  }, [progress, saveProgress]);

  // Reset onboarding (for testing)
  const resetOnboarding = useCallback(() => {
    if (!user) return;
    const storageKey = `onboarding_progress_${user.id}`;
    localStorage.removeItem(storageKey);
    setProgress({
      ...DEFAULT_PROGRESS,
      startedAt: new Date().toISOString(),
    });
  }, [user]);

  // Check if a step is completed
  const isStepCompleted = useCallback((stepId: string) => {
    return progress.completedSteps.includes(stepId);
  }, [progress.completedSteps]);

  // Check if a step is skipped
  const isStepSkipped = useCallback((stepId: string) => {
    return progress.skippedSteps.includes(stepId);
  }, [progress.skippedSteps]);

  return {
    progress,
    loading,
    completionPercentage,
    isComplete,
    currentStepInfo,
    earnedBadges,
    steps: ONBOARDING_STEPS,
    allBadges: ONBOARDING_BADGES,
    completeStep,
    skipStep,
    goToStep,
    setStoreId,
    resetOnboarding,
    isStepCompleted,
    isStepSkipped,
  };
}
