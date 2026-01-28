// Onboarding Wizard - 7-Step Guided Setup for Lebanese Merchants
// Includes progress tracker, Lebanese presets, and product templates

import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/hooks/useAuth';
import { useOnboarding } from '@/hooks/useOnboarding';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { 
  ONBOARDING_STEPS,
  LEBANESE_PAYMENT_METHODS,
  LEBANESE_SHIPPING_ZONES,
  PRODUCT_TEMPLATES,
  DEFAULT_SHIPPING_RULES,
} from '@/lib/onboardingConfig';
import { THEME_DISPLAY_CONFIG } from '@/themes/themeMapping';
import { ThemeId } from '@/themes/types';
import ecometsLogo from '@/assets/ecomets-logo.jpeg';
import {
  Store, Palette, Package, CreditCard, Truck, Sparkles,
  Check, ChevronRight, ChevronLeft, Loader2, Upload, 
  Building2, Smartphone, Banknote, Landmark, MessageCircle,
  Play, HelpCircle, Trophy, X, Eye
} from 'lucide-react';

interface OnboardingWizardProps {
  onComplete: () => void;
}

const stepIcons: Record<string, React.ReactNode> = {
  'store-basics': <Store className="h-5 w-5" />,
  'theme-branding': <Palette className="h-5 w-5" />,
  'first-product': <Package className="h-5 w-5" />,
  'payments': <CreditCard className="h-5 w-5" />,
  'shipping': <Truck className="h-5 w-5" />,
};

const paymentIcons: Record<string, React.ReactNode> = {
  'Banknote': <Banknote className="h-5 w-5" />,
  'Building2': <Building2 className="h-5 w-5" />,
  'Smartphone': <Smartphone className="h-5 w-5" />,
  'Landmark': <Landmark className="h-5 w-5" />,
};

// Theme options from config
const themes = Object.values(THEME_DISPLAY_CONFIG).map(config => ({
  id: config.id,
  name: config.name,
  emoji: config.emoji,
  color: config.color,
}));

export function OnboardingWizard({ onComplete }: OnboardingWizardProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const { 
    progress, 
    completionPercentage, 
    completeStep, 
    skipStep, 
    goToStep,
    setStoreId,
    earnedBadges,
  } = useOnboarding();

  const [currentStep, setCurrentStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showBadgeAnimation, setShowBadgeAnimation] = useState<string | null>(null);

  // Step 1: Store Basics
  const [storeName, setStoreName] = useState('');
  const [storeDescription, setStoreDescription] = useState('');
  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);

  // Step 2: Theme & Branding
  const [selectedTheme, setSelectedTheme] = useState<string>('fashion');

  // Step 3: First Product
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const [productName, setProductName] = useState('');
  const [productDescription, setProductDescription] = useState('');
  const [productPrice, setProductPrice] = useState('');
  const [productImages, setProductImages] = useState<string[]>([]);

  // Step 4: Payments
  const [enabledPayments, setEnabledPayments] = useState<string[]>(['cod']);

  // Step 5: Shipping
  const [enabledZones, setEnabledZones] = useState<string[]>(['beirut', 'mount-lebanon']);
  const [flatShippingRate, setFlatShippingRate] = useState('5');
  const [freeShippingEnabled, setFreeShippingEnabled] = useState(true);
  const [freeShippingThreshold, setFreeShippingThreshold] = useState('50');

  // Created store ID
  const [createdStoreId, setCreatedStoreId] = useState<string | null>(null);

  // Generate slug from store name
  const generateSlug = (name: string) => {
    return name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  };

  // Handle logo upload
  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setLogoFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  // Apply product template
  const applyTemplate = (templateId: string) => {
    const templates = PRODUCT_TEMPLATES[selectedTheme as keyof typeof PRODUCT_TEMPLATES] || 
                      PRODUCT_TEMPLATES.fashion;
    const template = templates.find(t => t.id === templateId);
    if (template) {
      setSelectedTemplate(templateId);
      setProductName(template.name);
      setProductDescription(template.description);
      setProductPrice(template.price.toString());
      setProductImages(template.images);
    }
  };

  // Create store (Step 1 completion)
  const handleCreateStore = async () => {
    if (!user || !storeName.trim()) return;
    
    setIsSubmitting(true);
    
    try {
      // Add merchant role
      await supabase
        .from('user_roles')
        .insert({ user_id: user.id, role: 'merchant' })
        .single();

      // Upload logo if provided
      let logoUrl = null;
      if (logoFile) {
        const fileExt = logoFile.name.split('.').pop();
        const fileName = `${user.id}-logo.${fileExt}`;
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('store-media')
          .upload(fileName, logoFile, { upsert: true });
        
        if (!uploadError && uploadData) {
          const { data: { publicUrl } } = supabase.storage
            .from('store-media')
            .getPublicUrl(fileName);
          logoUrl = publicUrl;
        }
      }

      // Create store with theme settings
      const { data: store, error: storeError } = await supabase
        .from('stores')
        .insert({
          owner_id: user.id,
          name: storeName.trim(),
          slug: generateSlug(storeName),
          description: storeDescription.trim() || null,
          logo_url: logoUrl,
          settings: {
            themeId: selectedTheme,
          },
        })
        .select('id')
        .single();

      if (storeError) throw storeError;

      setCreatedStoreId(store.id);
      setStoreId(store.id);
      
      const badge = completeStep('store-basics');
      if (badge) {
        setShowBadgeAnimation(badge.id);
        setTimeout(() => setShowBadgeAnimation(null), 3000);
      }

      toast({
        title: '🎉 Store created!',
        description: 'Great start! Now let\'s customize your theme.',
      });

      setCurrentStep(1);
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Error creating store',
        description: error.message,
      });
    }
    
    setIsSubmitting(false);
  };

  // Save theme (Step 2 completion)
  const handleSaveTheme = async () => {
    if (!createdStoreId) return;
    
    setIsSubmitting(true);
    
    try {
      await supabase
        .from('stores')
        .update({
          settings: {
            themeId: selectedTheme,
          },
        })
        .eq('id', createdStoreId);

      const badge = completeStep('theme-branding');
      if (badge) {
        setShowBadgeAnimation(badge.id);
        setTimeout(() => setShowBadgeAnimation(null), 3000);
      }

      toast({
        title: '🎨 Theme saved!',
        description: 'Looking good! Ready to add your first product?',
      });

      setCurrentStep(2);
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Error saving theme',
        description: error.message,
      });
    }
    
    setIsSubmitting(false);
  };

  // Create first product (Step 3 completion)
  const handleCreateProduct = async () => {
    if (!createdStoreId || !productName.trim()) return;
    
    setIsSubmitting(true);
    
    try {
      await supabase
        .from('products')
        .insert({
          store_id: createdStoreId,
          name: productName.trim(),
          slug: generateSlug(productName),
          description: productDescription.trim() || null,
          price: parseFloat(productPrice) || 0,
          images: productImages,
          is_active: true,
        });

      const badge = completeStep('first-product');
      if (badge) {
        setShowBadgeAnimation(badge.id);
        setTimeout(() => setShowBadgeAnimation(null), 3000);
      }

      toast({
        title: '📦 Product added!',
        description: 'Your first product is live! Let\'s set up payments.',
      });

      setCurrentStep(3);
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Error creating product',
        description: error.message,
      });
    }
    
    setIsSubmitting(false);
  };

  // Save payment methods (Step 4 completion)
  const handleSavePayments = async () => {
    if (!createdStoreId) return;
    
    setIsSubmitting(true);
    
    try {
      // Create payment methods
      const paymentMethods = LEBANESE_PAYMENT_METHODS
        .filter(pm => enabledPayments.includes(pm.id))
        .map((pm, index) => ({
          store_id: createdStoreId,
          name: pm.name,
          type: pm.type,
          instructions: pm.instructions,
          is_active: true,
          sort_order: index,
        }));

      if (paymentMethods.length > 0) {
        await supabase
          .from('payment_methods')
          .insert(paymentMethods);
      }

      const badge = completeStep('payments');
      if (badge) {
        setShowBadgeAnimation(badge.id);
        setTimeout(() => setShowBadgeAnimation(null), 3000);
      }

      toast({
        title: '💳 Payments configured!',
        description: 'You can now accept orders! One more step...',
      });

      setCurrentStep(4);
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Error saving payments',
        description: error.message,
      });
    }
    
    setIsSubmitting(false);
  };

  // Save shipping (Step 5 completion - Final)
  const handleSaveShipping = async () => {
    if (!createdStoreId) return;
    
    setIsSubmitting(true);
    
    try {
      const shippingMethods = [];

      // Add free shipping method if enabled
      if (freeShippingEnabled && freeShippingThreshold) {
        shippingMethods.push({
          store_id: createdStoreId,
          name: 'Free Shipping',
          description: `Free delivery on orders over $${freeShippingThreshold}`,
          price: 0,
          min_order_amount: parseFloat(freeShippingThreshold),
          is_active: true,
        });
      }

      // Add standard shipping method
      shippingMethods.push({
        store_id: createdStoreId,
        name: 'Standard Delivery',
        description: `Delivery to ${enabledZones.length} regions in Lebanon`,
        price: parseFloat(flatShippingRate) || 5,
        is_active: true,
      });

      // Insert shipping methods
      await supabase
        .from('shipping_methods')
        .insert(shippingMethods);

      const badge = completeStep('shipping');
      if (badge) {
        setShowBadgeAnimation(badge.id);
        setTimeout(() => setShowBadgeAnimation(null), 3000);
      }

      toast({
        title: '🚀 You\'re all set!',
        description: 'Your store is ready to accept orders!',
      });

      // Complete onboarding
      setTimeout(() => {
        onComplete();
      }, 2000);
      
    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'Error saving shipping',
        description: error.message,
      });
    }
    
    setIsSubmitting(false);
  };

  // Skip current step
  const handleSkipStep = () => {
    const stepId = ONBOARDING_STEPS[currentStep]?.id;
    if (stepId) {
      skipStep(stepId);
      if (currentStep < ONBOARDING_STEPS.length - 1) {
        setCurrentStep(currentStep + 1);
      } else {
        onComplete();
      }
    }
  };

  // Get templates for current theme
  const currentTemplates = PRODUCT_TEMPLATES[selectedTheme as keyof typeof PRODUCT_TEMPLATES] || 
                          PRODUCT_TEMPLATES.fashion;

  return (
    <div className="min-h-screen bg-background">
      {/* Badge Animation Overlay */}
      <AnimatePresence>
        {showBadgeAnimation && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              exit={{ scale: 0, opacity: 0 }}
              transition={{ type: 'spring', duration: 0.6 }}
              className="text-center"
            >
              <div className="text-8xl mb-4">
                {earnedBadges.find(b => b.id === showBadgeAnimation)?.icon || '🏆'}
              </div>
              <h3 className="text-2xl font-bold text-foreground mb-2">
                Badge Earned!
              </h3>
              <p className="text-muted-foreground">
                {earnedBadges.find(b => b.id === showBadgeAnimation)?.name}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex min-h-screen">
        {/* Left Sidebar - Progress Tracker */}
        <div className="hidden lg:flex w-80 bg-muted/30 border-r flex-col p-6">
          <div className="flex items-center gap-3 mb-8">
            <img src={ecometsLogo} alt="E-COMETS" className="h-10 w-10 rounded-lg" />
            <span className="font-semibold text-lg">E-COMETS</span>
          </div>

          {/* Progress */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">Setup Progress</span>
              <span className="text-sm text-muted-foreground">{completionPercentage}%</span>
            </div>
            <Progress value={completionPercentage} className="h-2" />
          </div>

          {/* Steps */}
          <div className="flex-1 space-y-2">
            {ONBOARDING_STEPS.map((step, index) => {
              const isCompleted = progress.completedSteps.includes(step.id);
              const isSkipped = progress.skippedSteps.includes(step.id);
              const isCurrent = currentStep === index;
              const isLocked = index > currentStep && !isCompleted && !isSkipped;

              return (
                <button
                  key={step.id}
                  onClick={() => !isLocked && setCurrentStep(index)}
                  disabled={isLocked}
                  className={cn(
                    'w-full flex items-center gap-3 p-3 rounded-lg text-left transition-all',
                    isCurrent && 'bg-primary/10 border border-primary/20',
                    isCompleted && 'bg-emerald-500/10',
                    isSkipped && 'opacity-50',
                    isLocked && 'opacity-40 cursor-not-allowed',
                    !isCurrent && !isCompleted && !isLocked && 'hover:bg-muted'
                  )}
                >
                  <div className={cn(
                    'h-8 w-8 rounded-full flex items-center justify-center text-sm',
                    isCompleted ? 'bg-emerald-500 text-white' : 
                    isCurrent ? 'bg-primary text-primary-foreground' : 
                    'bg-muted text-muted-foreground'
                  )}>
                    {isCompleted ? <Check className="h-4 w-4" /> : index + 1}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={cn(
                      'font-medium text-sm truncate',
                      isCompleted && 'text-emerald-600 dark:text-emerald-400'
                    )}>
                      {step.title}
                    </p>
                  </div>
                  {!step.required && (
                    <Badge variant="outline" className="text-xs">
                      Optional
                    </Badge>
                  )}
                </button>
              );
            })}
          </div>

          {/* Earned Badges */}
          {earnedBadges.length > 0 && (
            <div className="mt-6 pt-6 border-t">
              <p className="text-sm font-medium mb-3 flex items-center gap-2">
                <Trophy className="h-4 w-4 text-amber-500" />
                Badges Earned
              </p>
              <div className="flex flex-wrap gap-2">
                {earnedBadges.map(badge => (
                  <div
                    key={badge.id}
                    className="h-10 w-10 rounded-full bg-amber-500/10 flex items-center justify-center text-xl"
                    title={badge.name}
                  >
                    {badge.icon}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Help */}
          <div className="mt-6 p-4 bg-muted rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <MessageCircle className="h-4 w-4 text-emerald-500" />
              <span className="text-sm font-medium">Need help?</span>
            </div>
            <p className="text-xs text-muted-foreground mb-3">
              Our team is here to assist you via WhatsApp
            </p>
            <Button variant="outline" size="sm" className="w-full" asChild>
              <a href="https://wa.me/96170000000" target="_blank" rel="noopener noreferrer">
                Chat on WhatsApp
              </a>
            </Button>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 flex flex-col">
          {/* Mobile Header */}
          <div className="lg:hidden p-4 border-b">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <img src={ecometsLogo} alt="E-COMETS" className="h-8 w-8 rounded-lg" />
                <span className="font-semibold">E-COMETS</span>
              </div>
              <Badge variant="outline">
                Step {currentStep + 1} of {ONBOARDING_STEPS.length}
              </Badge>
            </div>
            <Progress value={completionPercentage} className="h-2" />
          </div>

          {/* Step Content */}
          <div className="flex-1 p-6 lg:p-12 overflow-auto">
            <div className="max-w-2xl mx-auto">
              <AnimatePresence mode="wait">
                {/* Step 1: Store Basics */}
                {currentStep === 0 && (
                  <motion.div
                    key="step-1"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-6"
                  >
                    <div>
                      <h1 className="text-2xl lg:text-3xl font-bold mb-2">
                        Let's name your store
                      </h1>
                      <p className="text-muted-foreground">
                        Choose a name that represents your brand. You can change this later.
                      </p>
                    </div>

                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="store-name">Store Name *</Label>
                        <Input
                          id="store-name"
                          placeholder="e.g., Beirut Boutique, Cedar Electronics"
                          value={storeName}
                          onChange={(e) => setStoreName(e.target.value)}
                          className="h-12 text-lg"
                        />
                        {storeName && (
                          <p className="text-sm text-muted-foreground">
                            Your store URL: <span className="text-primary">{generateSlug(storeName)}.e-comets.com</span>
                          </p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="store-desc">
                          Tagline <span className="text-muted-foreground">(optional)</span>
                        </Label>
                        <Textarea
                          id="store-desc"
                          placeholder="e.g., Premium Lebanese fashion for modern women"
                          value={storeDescription}
                          onChange={(e) => setStoreDescription(e.target.value)}
                          rows={2}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>Store Logo <span className="text-muted-foreground">(optional)</span></Label>
                        <div className="flex items-center gap-4">
                          {logoPreview ? (
                            <div className="relative">
                              <img
                                src={logoPreview}
                                alt="Logo preview"
                                className="h-20 w-20 rounded-lg object-cover border"
                              />
                              <button
                                onClick={() => {
                                  setLogoFile(null);
                                  setLogoPreview(null);
                                }}
                                className="absolute -top-2 -right-2 h-6 w-6 bg-destructive text-destructive-foreground rounded-full flex items-center justify-center"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </div>
                          ) : (
                            <label className="h-20 w-20 border-2 border-dashed rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-primary transition-colors">
                              <Upload className="h-6 w-6 text-muted-foreground" />
                              <span className="text-xs text-muted-foreground mt-1">Upload</span>
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={handleLogoUpload}
                              />
                            </label>
                          )}
                          <div className="text-sm text-muted-foreground">
                            <p>Square image recommended</p>
                            <p>PNG, JPG up to 2MB</p>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-3 pt-4">
                      <Button
                        size="lg"
                        className="flex-1"
                        onClick={handleCreateStore}
                        disabled={!storeName.trim() || isSubmitting}
                      >
                        {isSubmitting ? (
                          <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Creating...
                          </>
                        ) : (
                          <>
                            Continue
                            <ChevronRight className="ml-2 h-4 w-4" />
                          </>
                        )}
                      </Button>
                    </div>
                  </motion.div>
                )}

                {/* Step 2: Theme & Branding */}
                {currentStep === 1 && (
                  <motion.div
                    key="step-2"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-6"
                  >
                    <div>
                      <h1 className="text-2xl lg:text-3xl font-bold mb-2">
                        Choose your store theme
                      </h1>
                      <p className="text-muted-foreground">
                        Select a theme that matches your products. Each theme is optimized for its category.
                      </p>
                    </div>

                    <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
                      {themes.map((theme) => (
                        <button
                          key={theme.id}
                          onClick={() => setSelectedTheme(theme.id)}
                          className={cn(
                            'p-4 rounded-xl border-2 text-left transition-all',
                            selectedTheme === theme.id
                              ? 'border-primary bg-primary/5 ring-2 ring-primary/20'
                              : 'border-border hover:border-primary/50'
                          )}
                        >
                          <div className={cn(
                            'h-12 w-12 rounded-lg flex items-center justify-center text-2xl mb-3',
                            theme.color
                          )}>
                            {theme.emoji}
                          </div>
                          <p className="font-medium">{theme.name}</p>
                          {selectedTheme === theme.id && (
                            <Badge className="mt-2" variant="default">
                              Selected
                            </Badge>
                          )}
                        </button>
                      ))}
                    </div>

                    <div className="flex gap-3 pt-4">
                      <Button
                        variant="outline"
                        size="lg"
                        onClick={() => setCurrentStep(0)}
                      >
                        <ChevronLeft className="mr-2 h-4 w-4" />
                        Back
                      </Button>
                      <Button
                        size="lg"
                        className="flex-1"
                        onClick={handleSaveTheme}
                        disabled={isSubmitting}
                      >
                        {isSubmitting ? (
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        ) : (
                          <>
                            Continue
                            <ChevronRight className="ml-2 h-4 w-4" />
                          </>
                        )}
                      </Button>
                    </div>
                  </motion.div>
                )}

                {/* Step 3: First Product */}
                {currentStep === 2 && (
                  <motion.div
                    key="step-3"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-6"
                  >
                    <div>
                      <h1 className="text-2xl lg:text-3xl font-bold mb-2">
                        Add your first product
                      </h1>
                      <p className="text-muted-foreground">
                        Start with a template or create your own. You can add more products later.
                      </p>
                    </div>

                    {/* Product Templates */}
                    <div className="space-y-3">
                      <Label className="flex items-center gap-2">
                        <Sparkles className="h-4 w-4 text-primary" />
                        Quick Start Templates
                      </Label>
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {currentTemplates.slice(0, 3).map((template) => (
                          <button
                            key={template.id}
                            onClick={() => applyTemplate(template.id)}
                            className={cn(
                              'p-3 rounded-lg border-2 text-left transition-all',
                              selectedTemplate === template.id
                                ? 'border-primary bg-primary/5'
                                : 'border-border hover:border-primary/50'
                            )}
                          >
                            <img
                              src={template.images[0]}
                              alt={template.name}
                              className="w-full h-24 object-cover rounded mb-2"
                            />
                            <p className="font-medium text-sm truncate">{template.name}</p>
                            <p className="text-primary font-semibold">${template.price}</p>
                          </button>
                        ))}
                      </div>
                    </div>

                    <Separator />

                    {/* Product Form */}
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="product-name">Product Name *</Label>
                        <Input
                          id="product-name"
                          placeholder="e.g., Summer Floral Dress"
                          value={productName}
                          onChange={(e) => setProductName(e.target.value)}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="product-desc">Description</Label>
                        <Textarea
                          id="product-desc"
                          placeholder="Describe your product..."
                          value={productDescription}
                          onChange={(e) => setProductDescription(e.target.value)}
                          rows={3}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="product-price">Price (USD) *</Label>
                        <Input
                          id="product-price"
                          type="number"
                          placeholder="29.99"
                          value={productPrice}
                          onChange={(e) => setProductPrice(e.target.value)}
                        />
                      </div>
                    </div>

                    <div className="flex gap-3 pt-4">
                      <Button
                        variant="outline"
                        size="lg"
                        onClick={() => setCurrentStep(1)}
                      >
                        <ChevronLeft className="mr-2 h-4 w-4" />
                        Back
                      </Button>
                      <Button
                        variant="ghost"
                        size="lg"
                        onClick={handleSkipStep}
                      >
                        Skip for now
                      </Button>
                      <Button
                        size="lg"
                        className="flex-1"
                        onClick={handleCreateProduct}
                        disabled={!productName.trim() || !productPrice || isSubmitting}
                      >
                        {isSubmitting ? (
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        ) : (
                          <>
                            Add Product
                            <ChevronRight className="ml-2 h-4 w-4" />
                          </>
                        )}
                      </Button>
                    </div>
                  </motion.div>
                )}

                {/* Step 4: Payments */}
                {currentStep === 3 && (
                  <motion.div
                    key="step-4"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-6"
                  >
                    <div>
                      <h1 className="text-2xl lg:text-3xl font-bold mb-2">
                        How will customers pay?
                      </h1>
                      <p className="text-muted-foreground">
                        Enable payment methods popular in Lebanon. You can add more later.
                      </p>
                    </div>

                    <div className="space-y-3">
                      {LEBANESE_PAYMENT_METHODS.map((method) => (
                        <div
                          key={method.id}
                          className={cn(
                            'flex items-center gap-4 p-4 rounded-lg border-2 transition-all',
                            enabledPayments.includes(method.id)
                              ? 'border-primary bg-primary/5'
                              : 'border-border'
                          )}
                        >
                          <div className="h-12 w-12 rounded-lg bg-muted flex items-center justify-center">
                            {paymentIcons[method.icon]}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <p className="font-medium">{method.name}</p>
                              {method.popular && (
                                <Badge variant="secondary" className="text-xs">
                                  Popular
                                </Badge>
                              )}
                            </div>
                            <p className="text-sm text-muted-foreground">
                              {method.description}
                            </p>
                          </div>
                          <Switch
                            checked={enabledPayments.includes(method.id)}
                            onCheckedChange={(checked) => {
                              if (checked) {
                                setEnabledPayments([...enabledPayments, method.id]);
                              } else {
                                setEnabledPayments(enabledPayments.filter(id => id !== method.id));
                              }
                            }}
                          />
                        </div>
                      ))}
                    </div>

                    <div className="flex gap-3 pt-4">
                      <Button
                        variant="outline"
                        size="lg"
                        onClick={() => setCurrentStep(2)}
                      >
                        <ChevronLeft className="mr-2 h-4 w-4" />
                        Back
                      </Button>
                      <Button
                        variant="ghost"
                        size="lg"
                        onClick={handleSkipStep}
                      >
                        Skip for now
                      </Button>
                      <Button
                        size="lg"
                        className="flex-1"
                        onClick={handleSavePayments}
                        disabled={enabledPayments.length === 0 || isSubmitting}
                      >
                        {isSubmitting ? (
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        ) : (
                          <>
                            Continue
                            <ChevronRight className="ml-2 h-4 w-4" />
                          </>
                        )}
                      </Button>
                    </div>
                  </motion.div>
                )}

                {/* Step 5: Shipping */}
                {currentStep === 4 && (
                  <motion.div
                    key="step-5"
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-6"
                  >
                    <div>
                      <h1 className="text-2xl lg:text-3xl font-bold mb-2">
                        Set up delivery
                      </h1>
                      <p className="text-muted-foreground">
                        Configure shipping rates and free delivery options.
                      </p>
                    </div>

                    <div className="space-y-6">
                      {/* Free Shipping Rule */}
                      <Card className="p-4">
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                              <Truck className="h-5 w-5 text-emerald-500" />
                            </div>
                            <div>
                              <p className="font-medium">Free Shipping</p>
                              <p className="text-sm text-muted-foreground">
                                Encourage larger orders with free delivery
                              </p>
                            </div>
                          </div>
                          <Switch
                            checked={freeShippingEnabled}
                            onCheckedChange={setFreeShippingEnabled}
                          />
                        </div>
                        {freeShippingEnabled && (
                          <div className="pl-13 space-y-2">
                            <Label>Free shipping on orders over (USD)</Label>
                            <Input
                              type="number"
                              placeholder="50"
                              value={freeShippingThreshold}
                              onChange={(e) => setFreeShippingThreshold(e.target.value)}
                              className="max-w-[150px]"
                            />
                            <p className="text-xs text-muted-foreground">
                              Orders above ${freeShippingThreshold || '50'} get free delivery
                            </p>
                          </div>
                        )}
                      </Card>

                      {/* Standard Rate */}
                      <div className="space-y-2">
                        <Label>Standard Shipping Rate (USD)</Label>
                        <Input
                          type="number"
                          placeholder="5"
                          value={flatShippingRate}
                          onChange={(e) => setFlatShippingRate(e.target.value)}
                          className="max-w-[150px]"
                        />
                        <p className="text-sm text-muted-foreground">
                          Applied to orders below your free shipping threshold
                        </p>
                      </div>

                      {/* Delivery Regions */}
                      <div className="space-y-2">
                        <Label>Delivery Regions</Label>
                        <div className="grid grid-cols-2 gap-2">
                          {LEBANESE_SHIPPING_ZONES.map((zone) => (
                            <button
                              key={zone.id}
                              onClick={() => {
                                if (enabledZones.includes(zone.id)) {
                                  setEnabledZones(enabledZones.filter(id => id !== zone.id));
                                } else {
                                  setEnabledZones([...enabledZones, zone.id]);
                                }
                              }}
                              className={cn(
                                'p-3 rounded-lg border-2 text-left transition-all',
                                enabledZones.includes(zone.id)
                                  ? 'border-primary bg-primary/5'
                                  : 'border-border'
                              )}
                            >
                              <div className="flex items-center justify-between">
                                <span className="font-medium">{zone.name}</span>
                                {enabledZones.includes(zone.id) && (
                                  <Check className="h-4 w-4 text-primary" />
                                )}
                              </div>
                              <p className="text-xs text-muted-foreground">
                                {zone.estimatedDays} days
                              </p>
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-3 pt-4">
                      <Button
                        variant="outline"
                        size="lg"
                        onClick={() => setCurrentStep(3)}
                      >
                        <ChevronLeft className="mr-2 h-4 w-4" />
                        Back
                      </Button>
                      <Button
                        variant="ghost"
                        size="lg"
                        onClick={handleSkipStep}
                      >
                        Skip for now
                      </Button>
                      <Button
                        size="lg"
                        className="flex-1"
                        onClick={handleSaveShipping}
                        disabled={isSubmitting}
                      >
                        {isSubmitting ? (
                          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        ) : (
                          <>
                            🚀 Launch My Store
                          </>
                        )}
                      </Button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
