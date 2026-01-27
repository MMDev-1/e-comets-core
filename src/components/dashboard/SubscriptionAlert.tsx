import { useStore } from '@/hooks/useStore';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { AlertTriangle, X, Clock } from 'lucide-react';
import { differenceInDays } from 'date-fns';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export function SubscriptionAlert() {
  const { store } = useStore();
  const navigate = useNavigate();
  const [dismissed, setDismissed] = useState(false);

  if (!store || dismissed) return null;

  const trialEnds = store.trial_ends_at ? new Date(store.trial_ends_at) : null;
  const subscriptionStatus = store.subscription_status;

  // Don't show if subscription is active
  if (subscriptionStatus === 'active') return null;

  let showAlert = false;
  let alertType: 'warning' | 'destructive' = 'warning';
  let title = '';
  let description = '';

  if (subscriptionStatus === 'trial' && trialEnds) {
    const daysLeft = differenceInDays(trialEnds, new Date());
    if (daysLeft <= 3 && daysLeft > 0) {
      showAlert = true;
      alertType = 'warning';
      title = `Trial ending in ${daysLeft} day${daysLeft === 1 ? '' : 's'}`;
      description = 'Subscribe now to ensure uninterrupted access to your store.';
    } else if (daysLeft <= 0) {
      showAlert = true;
      alertType = 'destructive';
      title = 'Your trial has expired';
      description = 'Your store is currently inactive. Subscribe now to reactivate.';
    }
  }

  if (subscriptionStatus === 'past_due') {
    showAlert = true;
    alertType = 'destructive';
    title = 'Payment overdue';
    description = 'Your subscription payment is overdue. Please complete payment to keep your store active.';
  }

  if (subscriptionStatus === 'canceled') {
    showAlert = true;
    alertType = 'destructive';
    title = 'Subscription canceled';
    description = 'Your subscription has been canceled. Subscribe again to reactivate your store.';
  }

  if (!showAlert) return null;

  return (
    <Alert variant={alertType === 'destructive' ? 'destructive' : 'default'} className="mb-6 relative border-amber-500 bg-amber-50 dark:bg-amber-950/20">
      {alertType === 'destructive' ? (
        <AlertTriangle className="h-4 w-4" />
      ) : (
        <Clock className="h-4 w-4 text-amber-600" />
      )}
      <AlertTitle className={alertType === 'destructive' ? '' : 'text-amber-800 dark:text-amber-200'}>
        {title}
      </AlertTitle>
      <AlertDescription className={`flex items-center justify-between gap-4 ${alertType === 'destructive' ? '' : 'text-amber-700 dark:text-amber-300'}`}>
        <span>{description}</span>
        <div className="flex items-center gap-2">
          <Button 
            size="sm" 
            variant={alertType === 'destructive' ? 'destructive' : 'default'}
            onClick={() => navigate('/dashboard/subscription')}
          >
            Subscribe Now
          </Button>
          {alertType !== 'destructive' && (
            <Button 
              size="icon" 
              variant="ghost" 
              className="h-6 w-6"
              onClick={() => setDismissed(true)}
            >
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
      </AlertDescription>
    </Alert>
  );
}
