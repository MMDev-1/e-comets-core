import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { trackEvent } from '@/hooks/useFacebookPixel';
import { PLANS, PlanId } from '@/lib/planConfig';
import { motion } from 'framer-motion';
import { 
  Loader2, ArrowRight, Check, Eye, EyeOff,
  Mail, Lock, User, Phone, ChevronLeft, Sparkles
} from 'lucide-react';
import ecometsLogo from '@/assets/ecomets-logo.jpeg';
import { cn } from '@/lib/utils';

export default function Auth() {
  const [searchParams] = useSearchParams();
  const selectedPlan = (searchParams.get('plan') as PlanId) || 'grow';
  const source = searchParams.get('source') || 'landing';
  
  const [mode, setMode] = useState<'signin' | 'signup'>('signup');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const { user, signIn, signUp } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const plan = PLANS[selectedPlan] || PLANS.grow;

  useEffect(() => {
    if (user) {
      navigate('/dashboard');
    }
  }, [user, navigate]);

  const handleGoogleSignIn = async () => {
    setIsGoogleLoading(true);
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/dashboard`,
          queryParams: {
            access_type: 'offline',
            prompt: 'consent',
          },
        },
      });

      if (error) throw error;
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Google sign in failed',
        description: error.message || 'Please try again',
      });
      setIsGoogleLoading(false);
    }
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    const { error } = await signIn(email, password);

    if (error) {
      toast({
        variant: 'destructive',
        title: 'Sign in failed',
        description: error.message === 'Invalid login credentials' 
          ? 'Invalid email or password. Please try again.'
          : error.message
      });
    }

    setIsLoading(false);
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    if (password.length < 6) {
      toast({
        variant: 'destructive',
        title: 'Password too short',
        description: 'Password must be at least 6 characters.'
      });
      setIsLoading(false);
      return;
    }

    const { error, session } = await signUp(email, password, fullName);

    if (error) {
      if (error.message.includes('already registered')) {
        toast({
          variant: 'destructive',
          title: 'Account exists',
          description: 'An account with this email already exists. Please sign in instead.'
        });
      } else {
        toast({
          variant: 'destructive',
          title: 'Sign up failed',
          description: error.message
        });
      }
    } else {
      // Track Checkout event
      trackEvent('Checkout', {
        content_name: 'Merchant Registration',
        content_category: 'Registration',
        content_type: 'merchant_signup',
        plan: selectedPlan,
        source: source,
      });

      // Store phone number in profile if provided
      if (phone && session?.user) {
        await supabase.from('profiles').upsert({
          user_id: session.user.id,
          email: email,
          phone: phone,
          full_name: fullName,
        });
      }
      
      // Auto sign-in after registration if no session yet
      if (!session) {
        await signIn(email, password);
      }
      
      toast({
        title: 'Account created!',
        description: 'Welcome to E-COMETS! Let\'s set up your store.'
      });
      navigate('/dashboard');
    }

    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-[hsl(215,50%,6%)] flex">
      {/* Left Side - Form */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-12">
        <motion.div 
          className="w-full max-w-md"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {/* Back Button */}
          <Link 
            to="/select-plan" 
            className="inline-flex items-center gap-2 text-white/50 hover:text-white text-sm mb-8 transition-colors"
          >
            <ChevronLeft className="h-4 w-4" />
            Change plan
          </Link>

          {/* Logo */}
          <div className="flex items-center gap-3 mb-8">
            <img src={ecometsLogo} alt="E-COMETS" className="h-10 w-10 rounded-lg" />
            <span className="font-semibold text-xl text-white">E-COMETS</span>
          </div>

          {/* Header */}
          <div className="mb-8">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[hsl(199,100%,50%)]/10 border border-[hsl(199,100%,50%)]/20 mb-4">
              <Sparkles className="h-4 w-4 text-[hsl(199,100%,50%)]" />
              <span className="text-xs font-medium text-[hsl(199,100%,50%)]">Step 2 of 2</span>
            </div>
            <h1 className="text-2xl font-bold text-white mb-2">
              {mode === 'signup' ? 'Create your account' : 'Welcome back'}
            </h1>
            <p className="text-white/50">
              {mode === 'signup' 
                ? 'Start your 14-day free trial today' 
                : 'Sign in to access your dashboard'}
            </p>
          </div>

          {/* Mode Toggle */}
          <div className="flex gap-1 p-1 bg-white/5 rounded-lg mb-6">
            <button
              onClick={() => setMode('signup')}
              className={cn(
                'flex-1 px-4 py-2.5 rounded-md text-sm font-medium transition-all',
                mode === 'signup' 
                  ? 'bg-white text-[hsl(215,50%,6%)]' 
                  : 'text-white/60 hover:text-white'
              )}
            >
              Create Account
            </button>
            <button
              onClick={() => setMode('signin')}
              className={cn(
                'flex-1 px-4 py-2.5 rounded-md text-sm font-medium transition-all',
                mode === 'signin' 
                  ? 'bg-white text-[hsl(215,50%,6%)]' 
                  : 'text-white/60 hover:text-white'
              )}
            >
              Sign In
            </button>
          </div>

          {/* Google Sign In */}
          <Button
            type="button"
            variant="outline"
            onClick={handleGoogleSignIn}
            disabled={isGoogleLoading}
            className="w-full h-12 bg-white hover:bg-gray-50 text-gray-900 border-0 rounded-xl mb-4"
          >
            {isGoogleLoading ? (
              <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            ) : (
              <svg className="mr-2 h-5 w-5" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
            )}
            Continue with Google
          </Button>

          {/* Divider */}
          <div className="relative my-6">
            <Separator className="bg-white/10" />
            <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-[hsl(215,50%,6%)] px-4 text-sm text-white/40">
              or
            </span>
          </div>

          {/* Form */}
          <form onSubmit={mode === 'signup' ? handleSignUp : handleSignIn} className="space-y-4">
            {mode === 'signup' && (
              <>
                <div className="space-y-2">
                  <Label htmlFor="fullName" className="text-white/70">Full Name</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-white/30" />
                    <Input
                      id="fullName"
                      type="text"
                      placeholder="John Doe"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      disabled={isLoading}
                      className="h-12 pl-11 bg-white/5 border-white/10 text-white placeholder:text-white/30 rounded-xl focus:border-[hsl(199,100%,50%)] focus:ring-[hsl(199,100%,50%)]/20"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="phone" className="text-white/70">Phone Number (Optional)</Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-white/30" />
                    <Input
                      id="phone"
                      type="tel"
                      placeholder="+1 234 567 8900"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      disabled={isLoading}
                      className="h-12 pl-11 bg-white/5 border-white/10 text-white placeholder:text-white/30 rounded-xl focus:border-[hsl(199,100%,50%)] focus:ring-[hsl(199,100%,50%)]/20"
                    />
                  </div>
                </div>
              </>
            )}

            <div className="space-y-2">
              <Label htmlFor="email" className="text-white/70">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-white/30" />
                <Input
                  id="email"
                  type="email"
                  placeholder="you@company.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  disabled={isLoading}
                  className="h-12 pl-11 bg-white/5 border-white/10 text-white placeholder:text-white/30 rounded-xl focus:border-[hsl(199,100%,50%)] focus:ring-[hsl(199,100%,50%)]/20"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-white/70">Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-white/30" />
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  disabled={isLoading}
                  className="h-12 pl-11 pr-11 bg-white/5 border-white/10 text-white placeholder:text-white/30 rounded-xl focus:border-[hsl(199,100%,50%)] focus:ring-[hsl(199,100%,50%)]/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white/60"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
              {mode === 'signup' && (
                <p className="text-xs text-white/40">Minimum 6 characters</p>
              )}
            </div>

            <Button 
              type="submit" 
              className="w-full h-12 bg-[hsl(199,100%,50%)] hover:bg-[hsl(199,100%,45%)] text-[hsl(215,50%,6%)] font-semibold rounded-xl"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  {mode === 'signup' ? 'Creating account...' : 'Signing in...'}
                </>
              ) : (
                <>
                  {mode === 'signup' ? 'Start Free Trial' : 'Sign In'}
                  <ArrowRight className="ml-2 h-5 w-5" />
                </>
              )}
            </Button>
          </form>

          {/* Terms */}
          <p className="text-center text-xs text-white/30 mt-6">
            By continuing, you agree to our{' '}
            <Link to="/terms" className="text-white/50 hover:text-white underline">Terms of Service</Link>
            {' '}and{' '}
            <Link to="/privacy" className="text-white/50 hover:text-white underline">Privacy Policy</Link>
          </p>
        </motion.div>
      </div>

      {/* Right Side - Plan Summary */}
      <motion.div 
        className="hidden lg:flex flex-1 items-center justify-center p-12 bg-gradient-to-br from-[hsl(215,45%,10%)] to-[hsl(215,50%,6%)] border-l border-white/5"
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.5, delay: 0.2 }}
      >
        <div className="max-w-md">
          <div className="mb-8">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[hsl(199,100%,50%)]/10 border border-[hsl(199,100%,50%)]/20 mb-4">
              <span className="text-xs font-medium text-[hsl(199,100%,50%)]">Selected Plan</span>
            </div>
            <h2 className="text-3xl font-bold text-white mb-2">{plan.name}</h2>
            <p className="text-white/50">{plan.description}</p>
          </div>

          <div className="mb-8">
            <div className="flex items-baseline gap-2 mb-4">
              <span className="text-5xl font-bold text-white">${plan.price}</span>
              <span className="text-white/50">/month</span>
            </div>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-green-500/10 border border-green-500/20 text-green-400 text-sm">
              <Check className="h-4 w-4" />
              14-day free trial included
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-sm font-medium text-white/70 uppercase tracking-wider">What's included</h3>
            <ul className="space-y-3">
              {[
                plan.limits.stores === -1 ? 'Unlimited Stores' : `${plan.limits.stores} Store${plan.limits.stores > 1 ? 's' : ''}`,
                plan.limits.products === -1 ? 'Unlimited Products' : `Up to ${plan.limits.products} Products`,
                'All 7 Industry Themes',
                plan.features.aiFeatures ? 'AI Content Generation' : 'Basic Analytics',
                plan.features.customDomain ? 'Custom Domain' : 'E-COMETS Subdomain',
                plan.features.staffAccess ? `${plan.limits.staff} Staff Members` : 'Solo Account',
              ].map((feature) => (
                <li key={feature} className="flex items-start gap-3">
                  <Check className="h-5 w-5 text-[hsl(199,100%,50%)] flex-shrink-0" />
                  <span className="text-white/70">{feature}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-8 pt-8 border-t border-white/10">
            <div className="flex items-center gap-4">
              <div className="flex -space-x-2">
                {[
                  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=32&h=32&fit=crop&crop=face',
                  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=32&h=32&fit=crop&crop=face',
                  'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=32&h=32&fit=crop&crop=face',
                ].map((src, i) => (
                  <img 
                    key={i}
                    src={src} 
                    alt="" 
                    className="h-8 w-8 rounded-full border-2 border-[hsl(215,50%,6%)] object-cover"
                  />
                ))}
              </div>
              <p className="text-sm text-white/50">
                Join 10+ merchants already growing with E-COMETS
              </p>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
