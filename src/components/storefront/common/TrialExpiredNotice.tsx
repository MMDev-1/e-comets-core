// Trial Expired / Store Unavailable Notice Component
import { AlertTriangle, Clock, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface TrialExpiredNoticeProps {
  storeName: string;
  reason: 'trial_expired' | 'suspended' | 'inactive';
  contactEmail?: string;
}

export function TrialExpiredNotice({ storeName, reason, contactEmail }: TrialExpiredNoticeProps) {
  const content = {
    trial_expired: {
      title: 'Store Temporarily Unavailable',
      subtitle: 'Trial Period Ended',
      message: `${storeName}'s free trial has ended. The store owner needs to upgrade to continue serving customers.`,
      icon: Clock,
    },
    suspended: {
      title: 'Store Suspended',
      subtitle: 'Account Issue',
      message: `${storeName} has been temporarily suspended. Please contact the store owner for more information.`,
      icon: AlertTriangle,
    },
    inactive: {
      title: 'Store Offline',
      subtitle: 'Currently Unavailable',
      message: `${storeName} is currently not available. Please check back later.`,
      icon: AlertTriangle,
    },
  };

  const { title, subtitle, message, icon: Icon } = content[reason];

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900">
      <div className="max-w-md mx-auto p-8 text-center">
        {/* Icon */}
        <div className="mb-6 relative">
          <div className="h-20 w-20 mx-auto rounded-full bg-amber-500/10 flex items-center justify-center">
            <Icon className="h-10 w-10 text-amber-500" />
          </div>
          <div className="absolute inset-0 h-20 w-20 mx-auto rounded-full bg-amber-500/20 animate-ping" />
        </div>

        {/* Content */}
        <div className="space-y-4">
          <div>
            <p className="text-amber-500 text-sm font-medium uppercase tracking-wider mb-2">
              {subtitle}
            </p>
            <h1 className="text-2xl font-bold text-white">
              {title}
            </h1>
          </div>

          <p className="text-slate-400 text-sm leading-relaxed">
            {message}
          </p>

          {/* Actions */}
          <div className="pt-4 space-y-3">
            {contactEmail && (
              <Button
                variant="outline"
                className="w-full border-slate-700 text-slate-300 hover:bg-slate-800"
                onClick={() => window.location.href = `mailto:${contactEmail}`}
              >
                <Mail className="h-4 w-4 mr-2" />
                Contact Store Owner
              </Button>
            )}
            
            <Button
              variant="ghost"
              className="w-full text-slate-500 hover:text-slate-300"
              onClick={() => window.history.back()}
            >
              Go Back
            </Button>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-12 pt-8 border-t border-slate-800">
          <p className="text-xs text-slate-600">
            Powered by <span className="text-slate-500">E-COMETS</span>
          </p>
        </div>
      </div>
    </div>
  );
}
