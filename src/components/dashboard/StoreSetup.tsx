import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useStore } from '@/hooks/useStore';
import { useSubscription } from '@/hooks/useSubscription';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { trackCustomEvent } from '@/hooks/useFacebookPixel';
import { Loader2, Sparkles, Store, ShieldAlert, UserX, Lock, Crown } from 'lucide-react';
import ecometsLogo from '@/assets/ecomets-logo.jpeg';
import { getPlanName } from '@/hooks/useSubscription';

interface StoreSetupProps {
  onComplete: () => void;
}

const themes = [
  { id: 'cosmetics', name: 'Cosmetics & Beauty', emoji: '💄', color: 'bg-pink-500' },
  { id: 'electronics', name: 'Electronics & Tech', emoji: '📱', color: 'bg-blue-600' },
  { id: 'fashion', name: 'Fashion & Apparel', emoji: '👗', color: 'bg-purple-500' },
  { id: 'food', name: 'Food & Grocery', emoji: '🥗', color: 'bg-green-500' },
  { id: 'home', name: 'Home & Living', emoji: '🏠', color: 'bg-amber-500' },
  { id: 'health', name: 'Health & Fitness', emoji: '💪', color: 'bg-teal-500' },
  { id: 'toys', name: 'Toys & Kids', emoji: '🧸', color: 'bg-orange-500' },
] as const;

export function StoreSetup({ onComplete }: StoreSetupProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [checkingRole, setCheckingRole] = useState(true);
  const [restrictedRole, setRestrictedRole] = useState<'admin' | 'customer' | null>(null);
  
  const [storeName, setStoreName] = useState('');
  const [storeDescription, setStoreDescription] = useState('');
  const [selectedTheme, setSelectedTheme] = useState<string>('fashion');

  useEffect(() => {
    checkUserRole();
  }, [user]);

  async function checkUserRole() {
    if (!user) return;

    setCheckingRole(true);

    // Check if user is admin - admins cannot have stores
    const { data: adminRole } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', user.id)
      .eq('role', 'admin')
      .maybeSingle();

    if (adminRole) {
      setRestrictedRole('admin');
      setCheckingRole(false);
      return;
    }

    // Check if user is customer - customers cannot become merchants
    const { data: customerRole } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', user.id)
      .eq('role', 'customer')
      .maybeSingle();

    if (customerRole) {
      setRestrictedRole('customer');
      setCheckingRole(false);
      return;
    }

    setRestrictedRole(null);
    setCheckingRole(false);
  }

  const generateSlug = (name: string) => {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  };

  // Get store data for subscription check
  const { stores, store: existingStore } = useStore();
  const subscription = useSubscription(existingStore);
  const storeCount = stores.length;
  const canCreateStore = subscription.isWithinStoreLimit(storeCount);
  const isAtStoreLimit = !canCreateStore && storeCount > 0;

  const handleCreateStore = async () => {
    if (!user || !storeName.trim()) return;

    // Check store limit before creating
    if (isAtStoreLimit) {
      toast({
        variant: 'destructive',
        title: 'Store Limit Reached',
        description: `Your ${getPlanName(subscription.plan)} plan allows up to ${subscription.limits.maxStores} store(s). Upgrade to create more stores.`
      });
      return;
    }

    setIsLoading(true);

    try {
      // First, add merchant role
      const { error: roleError } = await supabase
        .from('user_roles')
        .insert({ user_id: user.id, role: 'merchant' });

      if (roleError && !roleError.message.includes('duplicate')) {
        throw roleError;
      }

      // Create the store
      const { error: storeError } = await supabase
        .from('stores')
        .insert({
          owner_id: user.id,
          name: storeName.trim(),
          slug: generateSlug(storeName),
          description: storeDescription.trim() || null,
          theme: selectedTheme as 'cosmetics' | 'electronics' | 'fashion' | 'food' | 'home' | 'health' | 'toys'
        });

      if (storeError) {
        if (storeError.message.includes('duplicate')) {
          toast({
            variant: 'destructive',
            title: 'Store name taken',
            description: 'Please choose a different store name.'
          });
          setIsLoading(false);
          return;
        }
        throw storeError;
      }

      // Track Start Trial event
      trackCustomEvent('Start trial event', {
        store_name: storeName.trim(),
        theme: selectedTheme,
      });

      toast({
        title: 'Store created!',
        description: 'Your store is ready. Let\'s start adding products!'
      });

      onComplete();
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Error creating store',
        description: error.message
      });
    }

    setIsLoading(false);
  };

  // Show store limit warning if user has existing stores and is at limit
  if (isAtStoreLimit) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="max-w-md w-full border-amber-500/50">
          <CardHeader className="text-center">
            <div className="mx-auto h-16 w-16 rounded-full bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center mb-4">
              <Lock className="h-8 w-8 text-amber-600" />
            </div>
            <CardTitle>Store Limit Reached</CardTitle>
            <CardDescription>
              Your {getPlanName(subscription.plan)} plan allows a maximum of {subscription.limits.maxStores} store(s).
              You currently have {storeCount} store(s).
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Alert className="border-amber-500 bg-amber-50 dark:bg-amber-950/20">
              <Crown className="h-4 w-4 text-amber-600" />
              <AlertTitle className="text-amber-800 dark:text-amber-200">Upgrade Your Plan</AlertTitle>
              <AlertDescription className="text-amber-700 dark:text-amber-300">
                Upgrade to a higher plan to create more stores and unlock additional features.
              </AlertDescription>
            </Alert>
            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={() => navigate('/dashboard')}>
                Back to Dashboard
              </Button>
              <Button asChild className="flex-1">
                <Link to="/dashboard/subscription">Upgrade Plan</Link>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (checkingRole) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // Admin restriction
  if (restrictedRole === 'admin') {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardContent className="pt-6 text-center space-y-4">
            <div className="mx-auto w-16 h-16 rounded-full bg-amber-500/10 flex items-center justify-center">
              <ShieldAlert className="h-8 w-8 text-amber-500" />
            </div>
            <h2 className="text-xl font-bold text-foreground">Admin Account Restriction</h2>
            <p className="text-muted-foreground">
              Super Admin accounts cannot own stores. This ensures separation between platform administration and merchant operations.
            </p>
            <Button onClick={() => navigate('/admin')} className="w-full">
              Go to Admin Dashboard
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Customer restriction
  if (restrictedRole === 'customer') {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardContent className="pt-6 text-center space-y-4">
            <div className="mx-auto w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center">
              <UserX className="h-8 w-8 text-destructive" />
            </div>
            <h2 className="text-xl font-bold text-foreground">Customer Account Restriction</h2>
            <p className="text-muted-foreground">
              Customer accounts cannot create stores. To become a merchant, please register with a different email address.
            </p>
            <Button variant="outline" onClick={() => navigate('/')} className="w-full">
              Go to Homepage
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      {/* Background effect */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-primary/5 rounded-full blur-3xl" />
      </div>

      <div className="w-full max-w-2xl relative z-10">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <img 
              src={ecometsLogo} 
              alt="E-COMETS" 
              className="h-12 w-auto rounded-lg"
            />
          </div>
          <h1 className="text-3xl font-bold text-foreground mb-2">
            Let's create your store
          </h1>
          <p className="text-muted-foreground">
            Set up your online store in just a few steps
          </p>
        </div>

        {/* Progress */}
        <div className="flex justify-center mb-8">
          <div className="flex items-center gap-2">
            <div className={`h-2 w-16 rounded-full ${step >= 1 ? 'bg-primary' : 'bg-muted'}`} />
            <div className={`h-2 w-16 rounded-full ${step >= 2 ? 'bg-primary' : 'bg-muted'}`} />
          </div>
        </div>

        <Card className="border-border/50 shadow-xl">
          {step === 1 && (
            <>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Store className="h-5 w-5 text-primary" />
                  Store Details
                </CardTitle>
                <CardDescription>
                  Tell us about your business
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="store-name">Store Name *</Label>
                  <Input
                    id="store-name"
                    placeholder="My Awesome Store"
                    value={storeName}
                    onChange={(e) => setStoreName(e.target.value)}
                  />
                  {storeName && (
                    <p className="text-xs text-muted-foreground">
                      Your store URL: {window.location.origin}/store/{generateSlug(storeName)}
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="store-description">Description (optional)</Label>
                  <Textarea
                    id="store-description"
                    placeholder="Tell customers what makes your store special..."
                    value={storeDescription}
                    onChange={(e) => setStoreDescription(e.target.value)}
                    rows={3}
                  />
                </div>
                <Button 
                  className="w-full" 
                  onClick={() => setStep(2)}
                  disabled={!storeName.trim()}
                >
                  Continue
                </Button>
              </CardContent>
            </>
          )}

          {step === 2 && (
            <>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-primary" />
                  Choose Your Theme
                </CardTitle>
                <CardDescription>
                  Select a theme that matches your products. You can change this anytime.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {themes.map((theme) => (
                    <button
                      key={theme.id}
                      onClick={() => setSelectedTheme(theme.id)}
                      className={`p-4 rounded-lg border-2 text-left transition-all ${
                        selectedTheme === theme.id
                          ? 'border-primary bg-primary/5'
                          : 'border-border hover:border-primary/50'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <div className={`h-10 w-10 rounded-lg ${theme.color} flex items-center justify-center text-xl`}>
                          {theme.emoji}
                        </div>
                        <div>
                          <p className="font-medium text-foreground">{theme.name}</p>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
                
                <div className="flex gap-3 pt-4">
                  <Button 
                    variant="outline" 
                    onClick={() => setStep(1)}
                    className="flex-1"
                  >
                    Back
                  </Button>
                  <Button 
                    className="flex-1"
                    onClick={handleCreateStore}
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Creating...
                      </>
                    ) : (
                      'Create Store'
                    )}
                  </Button>
                </div>
              </CardContent>
            </>
          )}
        </Card>
      </div>
    </div>
  );
}
