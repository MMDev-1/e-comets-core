'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { PLANS, PlanId } from '@/lib/planConfig';
import { 
  Check, ArrowRight, Crown, Sparkles, 
  Building2, Zap, ChevronLeft, Gift
} from 'lucide-react';
import ecometsLogo from '@/assets/ecomets-logo.jpeg';
import { cn } from '@/lib/utils';

const planIcons: Record<PlanId, React.ReactNode> = {
  starter: <Zap className="h-5 w-5" />,
  grow: <Sparkles className="h-5 w-5" />,
  business: <Crown className="h-5 w-5" />,
  enterprise: <Building2 className="h-5 w-5" />,
};

const planColors: Record<PlanId, string> = {
  starter: 'from-blue-500 to-cyan-500',
  grow: 'from-violet-500 to-purple-500',
  business: 'from-amber-500 to-orange-500',
  enterprise: 'from-slate-600 to-slate-800',
};

export default function SelectPlan() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const source = searchParams?.get('source') || 'landing';
  const [selectedPlan, setSelectedPlan] = useState<PlanId>('grow');
  const [billingPeriod, setBillingPeriod] = useState<'monthly' | 'yearly'>('monthly');

  const displayPlans: PlanId[] = ['starter', 'grow', 'business'];

  const handleContinue = () => {
    router.push(`/auth?plan=${selectedPlan}&source=${source}`);
  };

  const getYearlyPrice = (monthlyPrice: number) => Math.round(monthlyPrice * 0.8);

  return (
    <div className="min-h-screen bg-[hsl(215,50%,6%)]">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-[hsl(215,50%,6%)]/90 backdrop-blur-lg border-b border-white/5">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <img src={ecometsLogo as unknown as string} alt="E-COMETS" className="h-9 w-9 rounded-lg" />
            <span className="font-semibold text-lg text-white tracking-tight">E-COMETS</span>
          </Link>
          
          <Button variant="ghost" asChild className="text-white/60 hover:text-white hover:bg-white/5">
            <Link href="/">
              <ChevronLeft className="mr-2 h-4 w-4" />
              Back
            </Link>
          </Button>
        </div>
      </nav>

      {/* Main Content */}
      <div className="pt-28 pb-16 px-6">
        <div className="max-w-5xl mx-auto">
          {/* Header */}
          <motion.div 
            className="text-center mb-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[hsl(199,100%,50%)]/10 border border-[hsl(199,100%,50%)]/20 mb-4">
              <Sparkles className="h-4 w-4 text-[hsl(199,100%,50%)]" />
              <span className="text-xs font-medium text-[hsl(199,100%,50%)]">Step 1 of 2</span>
            </div>
            <h1 className="text-3xl sm:text-4xl font-bold text-white mb-3">
              Choose Your Plan
            </h1>
            <p className="text-base text-white/50 max-w-md mx-auto">
              All plans include a 7-day free trial. No credit card required.
            </p>
          </motion.div>

          {/* Free Trial Highlight */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.05 }}
            className="max-w-2xl mx-auto mb-8"
          >
            <div className="flex items-center justify-center gap-3 px-4 py-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20">
              <Gift className="h-5 w-5 text-emerald-400" />
              <p className="text-sm text-emerald-300">
                <span className="font-semibold">7-Day Free Trial</span> — Try any plan free, cancel anytime. You won't be charged until the trial ends.
              </p>
            </div>
          </motion.div>

          {/* Billing Toggle */}
          <motion.div 
            className="flex justify-center mb-8"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
          >
            <div className="inline-flex items-center gap-1 p-1 bg-white/5 rounded-xl border border-white/10">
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
                <span className="text-[10px] px-1.5 py-0.5 rounded bg-green-500 text-white font-semibold">
                  -20%
                </span>
              </button>
            </div>
          </motion.div>

          {/* Plans Grid */}
          <div className="grid md:grid-cols-3 gap-4 mb-10">
            {displayPlans.map((planId, index) => {
              const plan = PLANS[planId];
              const isSelected = selectedPlan === planId;
              const price = billingPeriod === 'yearly' 
                ? getYearlyPrice(plan.price) 
                : plan.price;

              return (
                <motion.div
                  key={planId}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.1 + index * 0.1 }}
                  onClick={() => setSelectedPlan(planId)}
                  className={cn(
                    'relative cursor-pointer rounded-2xl border-2 p-5 transition-all duration-300',
                    isSelected 
                      ? 'border-[hsl(199,100%,50%)] bg-[hsl(199,100%,50%)]/5 scale-[1.02]' 
                      : 'border-white/10 bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.04]'
                  )}
                >
                  {/* Popular Badge */}
                  {plan.popular && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                      <span className="px-3 py-1 rounded-full text-[11px] font-semibold bg-gradient-to-r from-[hsl(199,100%,50%)] to-[hsl(199,100%,40%)] text-white">
                        Most Popular
                      </span>
                    </div>
                  )}

                  {/* Selection Indicator */}
                  <div className={cn(
                    'absolute top-4 right-4 h-5 w-5 rounded-full border-2 flex items-center justify-center transition-all',
                    isSelected 
                      ? 'border-[hsl(199,100%,50%)] bg-[hsl(199,100%,50%)]' 
                      : 'border-white/30'
                  )}>
                    {isSelected && <Check className="h-3 w-3 text-white" />}
                  </div>

                  {/* Plan Header */}
                  <div className="mb-4">
                    <div className={cn(
                      'inline-flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br text-white mb-3',
                      planColors[planId]
                    )}>
                      {planIcons[planId]}
                    </div>
                    <h3 className="text-lg font-bold text-white">{plan.name}</h3>
                    <p className="text-sm text-white/50">{plan.description}</p>
                  </div>

                  {/* Price */}
                  <div className="mb-5">
                    <div className="flex items-baseline gap-1">
                      <span className="text-3xl font-bold text-white">${price}</span>
                      <span className="text-white/50 text-sm">/month</span>
                    </div>
                    <p className="text-xs text-emerald-400 mt-1 font-medium">
                      First 7 days free
                    </p>
                    {billingPeriod === 'yearly' && (
                      <p className="text-xs text-white/40 mt-1">
                        <span className="line-through">${plan.price}</span> billed annually
                      </p>
                    )}
                  </div>

                  {/* Standout Features */}
                  <div className="space-y-2.5">
                    <p className="text-xs font-medium text-white/40 uppercase tracking-wide">
                      What's included
                    </p>
                    <ul className="space-y-2">
                      {plan.standoutFeatures?.map((feature) => (
                        <li key={feature} className="flex items-start gap-2.5 text-sm">
                          <Check className="h-4 w-4 text-[hsl(199,100%,50%)] mt-0.5 flex-shrink-0" />
                          <span className="text-white/70">{feature}</span>
                        </li>
                      ))}
                    </ul>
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
            className="text-center mb-8"
          >
            <p className="text-white/40 text-sm">
              Need more? <Link href="/contact" className="text-[hsl(199,100%,50%)] hover:underline">Contact us for Enterprise</Link>
            </p>
          </motion.div>

          {/* Continue Button */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.6 }}
            className="flex flex-col items-center gap-4"
          >
            <Button 
              size="lg" 
              onClick={handleContinue}
              className="bg-[hsl(199,100%,50%)] hover:bg-[hsl(199,100%,45%)] text-[hsl(215,50%,6%)] font-semibold h-12 px-10 rounded-xl text-sm shadow-lg shadow-[hsl(199,100%,50%)]/20"
            >
              Start 7-Day Free Trial
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
            <p className="text-white/40 text-xs">
              Selected: <span className="text-white font-medium">{PLANS[selectedPlan].name}</span> — ${billingPeriod === 'yearly' ? getYearlyPrice(PLANS[selectedPlan].price) : PLANS[selectedPlan].price}/month after trial
            </p>
          </motion.div>

          {/* Trust Badges */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.7 }}
            className="flex flex-wrap justify-center gap-5 mt-8 text-white/40 text-xs"
          >
            {['No credit card required', 'Cancel anytime', 'Instant setup'].map((text) => (
              <div key={text} className="flex items-center gap-1.5">
                <Check className="h-3.5 w-3.5 text-[hsl(199,100%,50%)]" />
                <span>{text}</span>
              </div>
            ))}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
