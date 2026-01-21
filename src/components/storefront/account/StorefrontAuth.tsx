// Storefront Authentication Component (Login/Register)
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { ThemeId } from '@/themes/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import { Loader2, Eye, EyeOff, AlertTriangle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { getAccountConfig, ThemedAuthHeader, ThemedAccountCard } from './ThemedAccountLayout';

interface StorefrontAuthProps {
  themeId: ThemeId;
  storeSlug: string;
  storeId: string;
  storeOwnerId: string;
  initialMode?: 'login' | 'register';
  onSuccess?: () => void;
}

export function StorefrontAuth({ 
  themeId, 
  storeSlug, 
  storeId,
  storeOwnerId,
  initialMode = 'login',
  onSuccess 
}: StorefrontAuthProps) {
  const navigate = useNavigate();
  const { toast } = useToast();
  const config = getAccountConfig(themeId);
  
  const [mode, setMode] = useState<'login' | 'register'>(initialMode);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    firstName: '',
    lastName: '',
    acceptsMarketing: false,
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (mode === 'login') {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: formData.email,
          password: formData.password,
        });
        
        if (error) throw error;
        
        // Check if this user is the store owner - merchants cannot login as customers
        if (data.user?.id === storeOwnerId) {
          await supabase.auth.signOut();
          toast({ 
            title: 'Access Denied', 
            description: 'Store owners cannot use customer accounts. Please use the merchant dashboard.',
            variant: 'destructive'
          });
          return;
        }
        
        toast({ title: 'Welcome back!', description: 'You have been signed in.' });
        onSuccess?.();
      } else {
        // Register new user
        const { data: authData, error: authError } = await supabase.auth.signUp({
          email: formData.email,
          password: formData.password,
          options: {
            emailRedirectTo: `${window.location.origin}/store/${storeSlug}/account`,
            data: {
              first_name: formData.firstName,
              last_name: formData.lastName,
            },
          },
        });

        if (authError) throw authError;

        // Create customer record for this store
        if (authData.user) {
          await supabase.from('customers').insert({
            store_id: storeId,
            user_id: authData.user.id,
            email: formData.email,
            first_name: formData.firstName,
            last_name: formData.lastName,
            accepts_marketing: formData.acceptsMarketing,
          });
        }

        toast({ 
          title: 'Account created!', 
          description: 'Please check your email to verify your account.' 
        });
        onSuccess?.();
      }
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Something went wrong',
        variant: 'destructive',
      });
    }

    setLoading(false);
  };

  return (
    <ThemedAccountCard themeId={themeId} className="max-w-md mx-auto">
      <ThemedAuthHeader themeId={themeId} mode={mode} />

      {/* Mode Toggle */}
      <div className="flex gap-4 justify-center mb-6">
        <button
          type="button"
          onClick={() => setMode('login')}
          className={cn(
            'text-sm pb-1 border-b-2 transition-colors',
            mode === 'login' 
              ? 'border-primary text-foreground font-medium' 
              : 'border-transparent text-muted-foreground hover:text-foreground'
          )}
        >
          Sign In
        </button>
        <button
          type="button"
          onClick={() => setMode('register')}
          className={cn(
            'text-sm pb-1 border-b-2 transition-colors',
            mode === 'register' 
              ? 'border-primary text-foreground font-medium' 
              : 'border-transparent text-muted-foreground hover:text-foreground'
          )}
        >
          Create Account
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {mode === 'register' && (
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="firstName">First Name</Label>
              <Input
                id="firstName"
                value={formData.firstName}
                onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                required
                className={cn(config.inputClass)}
              />
            </div>
            <div>
              <Label htmlFor="lastName">Last Name</Label>
              <Input
                id="lastName"
                value={formData.lastName}
                onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                required
                className={cn(config.inputClass)}
              />
            </div>
          </div>
        )}

        <div>
          <Label htmlFor="email">Email</Label>
          <Input
            id="email"
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            required
            className={cn(config.inputClass)}
            placeholder="your@email.com"
          />
        </div>

        <div>
          <Label htmlFor="password">Password</Label>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? 'text' : 'password'}
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              required
              minLength={6}
              className={cn(config.inputClass, 'pr-10')}
              placeholder="••••••••"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {mode === 'register' && (
          <div className="flex items-center gap-2">
            <Checkbox
              id="marketing"
              checked={formData.acceptsMarketing}
              onCheckedChange={(checked) => 
                setFormData({ ...formData, acceptsMarketing: checked as boolean })
              }
            />
            <Label htmlFor="marketing" className="text-sm text-muted-foreground cursor-pointer">
              Sign up for exclusive offers and updates
            </Label>
          </div>
        )}

        <Button 
          type="submit" 
          className={cn('w-full', config.buttonClass)}
          disabled={loading}
        >
          {loading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
          {mode === 'login' ? 'Sign In' : 'Create Account'}
        </Button>

        {mode === 'login' && (
          <button
            type="button"
            className="w-full text-sm text-muted-foreground hover:text-foreground text-center"
            onClick={() => {
              // Could implement forgot password modal
              toast({ title: 'Coming soon', description: 'Password reset will be available soon.' });
            }}
          >
            Forgot your password?
          </button>
        )}
      </form>
    </ThemedAccountCard>
  );
}
