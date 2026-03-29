// Admin Authentication - Sign In Only (No Registration)
import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { isLaravelAuthEnabled } from '@/lib/laravelApi';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { motion } from 'framer-motion';
import { Loader2, ArrowRight, Eye, EyeOff, Mail, Lock, Shield, AlertTriangle } from 'lucide-react';
import ecometsLogo from '@/assets/ecomets-logo.jpeg';
import { SEOHead } from '@/components/seo/SEOHead';

export default function AdminAuth() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { user, signIn, signOut } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  useEffect(() => {
    if (user) {
      checkAdminRole();
    }
  }, [user]);

  const checkAdminRole = async () => {
    if (!user) return;

    if (isLaravelAuthEnabled()) {
      const roles = (user.user_metadata as { laravel_roles?: string[] } | undefined)?.laravel_roles ?? [];
      if (roles.includes('admin')) {
        navigate('/admin');
      } else {
        await signOut();
        setError('This account does not have admin access.');
      }
      return;
    }

    const { data: roleData } = await supabase
      .from('user_roles')
      .select('role')
      .eq('user_id', user.id)
      .eq('role', 'admin')
      .single();

    if (roleData) {
      navigate('/admin');
    } else {
      await supabase.auth.signOut();
      setError('This account does not have admin access.');
    }
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);

    const { error: signInError } = await signIn(email, password);

    if (signInError) {
      const invalidCreds =
        signInError.message === 'Invalid login credentials' ||
        signInError.message.toLowerCase().includes('credentials');
      setError(invalidCreds ? 'Invalid email or password.' : signInError.message);
      setIsLoading(false);
      return;
    }

    // Wait for user state to update, then check role
    // The useEffect will handle the role check
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 flex items-center justify-center p-6">
      <SEOHead
        title="Admin Sign In | E-COMETS"
        description="E-COMETS platform administration portal."
        noIndex={true}
      />
      
      <motion.div 
        className="w-full max-w-md"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-6">
            <img src={ecometsLogo} alt="E-COMETS" className="h-12 w-12 rounded-lg" />
          </div>
          
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-500/10 border border-indigo-500/20 mb-4">
            <Shield className="h-4 w-4 text-indigo-300" />
            <span className="text-sm font-medium text-indigo-200">E-ComETS Admin</span>
          </div>
          
          <h1 className="text-2xl font-bold text-white mb-2">Platform Administration</h1>
          <p className="text-slate-400 text-sm">Sign in with your admin credentials</p>
        </div>

        {/* Error Alert */}
        {error && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/20 flex items-start gap-3"
          >
            <AlertTriangle className="h-5 w-5 text-red-400 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-sm text-red-400 font-medium">Access Denied</p>
              <p className="text-xs text-red-400/70 mt-1">{error}</p>
            </div>
          </motion.div>
        )}

        {/* Form Card */}
        <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 shadow-xl shadow-indigo-500/5">
          <form onSubmit={handleSignIn} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email" className="text-slate-300">Email</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-500" />
                <Input
                  id="email"
                  type="email"
                  placeholder="admin@ecomets.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  disabled={isLoading}
                  className="h-12 pl-11 bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500 rounded-xl focus:border-indigo-400 focus:ring-indigo-500/20"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="password" className="text-slate-300">Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-500" />
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  disabled={isLoading}
                  className="h-12 pl-11 pr-11 bg-slate-800/50 border-slate-700 text-white placeholder:text-slate-500 rounded-xl focus:border-indigo-400 focus:ring-indigo-500/20"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            <Button 
              type="submit" 
              className="w-full h-12 bg-indigo-500 hover:bg-indigo-600 text-white font-semibold rounded-xl"
              disabled={isLoading}
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Authenticating...
                </>
              ) : (
                <>
                  Sign In
                  <ArrowRight className="ml-2 h-5 w-5" />
                </>
              )}
            </Button>
          </form>
        </div>

        {/* Footer */}
        <div className="text-center mt-6">
          <p className="text-xs text-slate-600">
            Not an admin?{' '}
            <Link to="/merchant/auth" className="text-slate-400 hover:text-white underline">
              Merchant login
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
