import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { PLANS, getPlanFeaturesList, PlanId } from '@/lib/planConfig';
import { 
  Check, ArrowRight, Crown, Sparkles, 
  Building2, Zap, ChevronLeft
} from 'lucide-react';
import ecometsLogo from '@/assets/ecomets-logo.jpeg';
import { cn } from '@/lib/utils';

const planIcons: Record<PlanId, React.ReactNode> = {
  starter: <Zap className="h-6 w-6" />,
  grow: <Sparkles className="h-6 w-6" />,
  business: <Crown className="h-6 w-6" />,
  enterprise: <Building2 className="h-6 w-6" />,
};

const planColors: Record<PlanId, string> = {
  starter: 'from-blue-500 to-cyan-500',
  grow: 'from-violet-500 to-purple-500',
  business: 'from-amber-500 to-orange-500',
  enterprise: 'from-slate-600 to-slate-800',
};

export default function SelectPlan() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const source = searchParams.get('source') || 'landing';
  const [selectedPlan, setSelectedPlan] = useState<PlanId>('grow');
  const [billingPeriod, setBillingPeriod] = useState<'monthly' | 'yearly'>('monthly');

  const displayPlans: PlanId[] = ['starter', 'grow', 'business'];

  const handleContinue = () => {
    // Navigate to auth with selected plan
    navigate(`/auth?plan=${selectedPlan}&source=${source}`);
  };

  return (
    <div className="min-h-screen bg-[hsl(215,50%,6%)]">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[hsl(215,50%,6%)]/90 backdrop-blur-lg border-b border-white/5">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <img src={ecometsLogo} alt="E-COMETS" className="h-9 w-9 rounded-lg" />
            <span className="font-semibold text-lg text-white tracking-tight">E-COMETS</span>
          </Link>
          
          <Button variant="ghost" asChild className="text-white/60 hover:text-white hover:bg-white/5">
            <Link to="/">
              <ChevronLeft className="mr-2 h-4 w-4" />
              Back
            </Link>
          </Button>
        </div>
      </nav>

      {/* Main Content */}
      <div className="pt-32 pb-20 px-6">
        <div className="max-w-5xl mx-auto">
          {/* Header */}
          <motion.div 
            className="text-center mb-12"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[hsl(199,100%,50%)]/10 border border-[hsl(199,100%,50%)]/20 mb-6">
              <Sparkles className="h-4 w-4 text-[hsl(199,100%,50%)]" />
              <span className="text-xs font-medium text-[hsl(199,100%,50%)]">Step 1 of 2</span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-4">
              Choose Your Plan
            </h1>
            <p className="text-lg text-white/50 max-w-xl mx-auto">
              Start with 14 days free trial. No credit card required.
              Upgrade or downgrade anytime.
            </p>
          </motion.div>

          {/* Billing Toggle */}
          <motion.div 
            className="flex justify-center mb-10"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <div className="inline-flex items-center gap-2 p-1 bg-white/5 rounded-xl border border-white/10">
              <button
                onClick={() => setBillingPeriod('monthly')}
                className={cn(
                  'px-4 py-2 rounded-lg text-sm font-medium transition-all',
                  billingPeriod === 'monthly' 
                    ? 'bg-white text-[hsl(215,50%,6%)]' 
                    : 'text-white/60 hover:text-white'
                )}
              >
                Monthly
              </button>
              <button
                onClick={() => setBillingPeriod('yearly')}
                className={cn(
                  'px-4 py-2 rounded-lg text-sm font-medium transition-all flex items-center gap-2',
                  billingPeriod === 'yearly' 
                    ? 'bg-white text-[hsl(215,50%,6%)]' 
                    : 'text-white/60 hover:text-white'
                )}
              >
                Yearly
                <span className="text-xs px-1.5 py-0.5 rounded bg-green-500 text-white">
                  Save 20%
                </span>
              </button>
            </div>
          </motion.div>

          {/* Plans Grid */}
          <div className="grid md:grid-cols-3 gap-6 mb-12">
            {displayPlans.map((planId, index) => {
              const plan = PLANS[planId];
              const features = getPlanFeaturesList(planId);
              const isSelected = selectedPlan === planId;
              const price = billingPeriod === 'yearly' 
                ? Math.round(plan.price * 0.8) 
                : plan.price;

              return (
                <motion.div
                  key={planId}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.1 + index * 0.1 }}
                  onClick={() => setSelectedPlan(planId)}
                  className={cn(
                    'relative cursor-pointer rounded-2xl border-2 p-6 transition-all duration-300',
                    isSelected 
                      ? 'border-[hsl(199,100%,50%)] bg-[hsl(199,100%,50%)]/5 scale-[1.02]' 
                      : 'border-white/10 bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.04]'
                  )}
                >
                  {/* Popular Badge */}
                  {plan.popular && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                      <span className="px-3 py-1 rounded-full text-xs font-semibold bg-gradient-to-r from-[hsl(199,100%,50%)] to-[hsl(199,100%,40%)] text-white">
                        Most Popular
                      </span>
                    </div>
                  )}

                  {/* Plan Header */}
                  <div className="mb-6">
                    <div className={cn(
                      'inline-flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br text-white mb-4',
                      planColors[planId]
                    )}>
                      {planIcons[planId]}
                    </div>
                    <h3 className="text-xl font-bold text-white mb-1">{plan.name}</h3>
                    <p className="text-sm text-white/50">{plan.description}</p>
                  </div>

                  {/* Price */}
                  <div className="mb-6">
                    <div className="flex items-baseline gap-1">
                      <span className="text-4xl font-bold text-white">${price}</span>
                      <span className="text-white/50">/month</span>
                    </div>
                    {billingPeriod === 'yearly' && (
                      <p className="text-sm text-green-400 mt-1">
                        Billed ${price * 12}/year
                      </p>
                    )}
                  </div>

                  {/* Features */}
                  <ul className="space-y-3 mb-6">
                    {features.slice(0, 6).map((feature) => (
                      <li key={feature} className="flex items-start gap-3 text-sm">
                        <Check className="h-4 w-4 text-[hsl(199,100%,50%)] mt-0.5 flex-shrink-0" />
                        <span className="text-white/70">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  {/* Selection Indicator */}
                  <div className={cn(
                    'absolute top-4 right-4 h-6 w-6 rounded-full border-2 flex items-center justify-center transition-all',
                    isSelected 
                      ? 'border-[hsl(199,100%,50%)] bg-[hsl(199,100%,50%)]' 
                      : 'border-white/30'
                  )}>
                    {isSelected && <Check className="h-4 w-4 text-white" />}
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Enterprise CTA */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.5 }}
            className="text-center mb-10"
          >
            <p className="text-white/50 text-sm">
              Need more? <Link to="/contact" className="text-[hsl(199,100%,50%)] hover:underline">Contact us for Enterprise pricing</Link>
            </p>
          </motion.div>

          {/* Continue Button */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.6 }}
            className="flex justify-center"
          >
            <Button 
              size="lg" 
              onClick={handleContinue}
              className="bg-[hsl(199,100%,50%)] hover:bg-[hsl(199,100%,45%)] text-[hsl(215,50%,6%)] font-semibold h-14 px-12 rounded-xl text-base shadow-lg shadow-[hsl(199,100%,50%)]/20"
            >
              Continue with {PLANS[selectedPlan].name}
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </motion.div>

          {/* Trust Badges */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.7 }}
            className="flex flex-wrap justify-center gap-6 mt-12 text-white/40 text-sm"
          >
            {['14-day free trial', 'No credit card required', 'Cancel anytime', 'Instant setup'].map((text) => (
              <div key={text} className="flex items-center gap-2">
                <Check className="h-4 w-4 text-[hsl(199,100%,50%)]" />
                <span>{text}</span>
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
