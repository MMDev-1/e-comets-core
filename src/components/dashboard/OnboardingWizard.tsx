// Onboarding Wizard - Streamlined Setup for Lebanese Merchants
// Fast, focused flow without badge interruptions

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { 
  ONBOARDING_STEPS,
  LEBANESE_PAYMENT_METHODS,
  LEBANESE_SHIPPING_ZONES,
  PRODUCT_TEMPLATES,
} from '@/lib/onboardingConfig';
import { THEME_DISPLAY_CONFIG } from '@/themes/themeMapping';
import ecometsLogo from '@/assets/ecomets-logo.jpeg';
import {
  Check, ChevronRight, ChevronLeft, Loader2, Upload, 
  Building2, Smartphone, Banknote, Landmark, MessageCircle, X, Truck
} from 'lucide-react';

interface OnboardingWizardProps {
  onComplete: () => void;
}

const paymentIcons: Record<string, React.ReactNode> = {
  'Banknote': <Banknote className="h-5 w-5" />,
  'Building2': <Building2 className="h-5 w-5" />,
  'Smartphone': <Smartphone className="h-5 w-5" />,
  'Landmark': <Landmark className="h-5 w-5" />,
};

// Theme options with preview info
const themes = Object.values(THEME_DISPLAY_CONFIG).map(config => ({
  id: config.id,
  name: config.name,
  description: config.description,
  emoji: config.emoji,
  color: config.color,
  inspiration: config.inspiration[0],
}));

export function OnboardingWizard({ onComplete }: OnboardingWizardProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [currentStep, setCurrentStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [completedSteps, setCompletedSteps] = useState<string[]>([]);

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

  // Calculate progress
  const completionPercentage = Math.round((completedSteps.length / ONBOARDING_STEPS.length) * 100);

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

  // Mark step complete and advance
  const completeAndAdvance = (stepId: string) => {
    if (!completedSteps.includes(stepId)) {
      setCompletedSteps([...completedSteps, stepId]);
    }
    if (currentStep < ONBOARDING_STEPS.length - 1) {
      setCurrentStep(currentStep + 1);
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
      completeAndAdvance('store-basics');

      toast({
        title: 'Store created!',
        description: 'Now choose your theme.',
      });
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

      completeAndAdvance('theme-branding');

      toast({
        title: 'Theme saved!',
        description: 'Add your first product or skip to continue.',
      });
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

      completeAndAdvance('first-product');

      toast({
        title: 'Product added!',
        description: 'Now set up payments.',
      });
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

      completeAndAdvance('payments');

      toast({
        title: 'Payments configured!',
        description: 'One more step - set up shipping.',
      });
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

      shippingMethods.push({
        store_id: createdStoreId,
        name: 'Standard Delivery',
        description: `Delivery to ${enabledZones.length} regions in Lebanon`,
        price: parseFloat(flatShippingRate) || 5,
        is_active: true,
      });

      await supabase
        .from('shipping_methods')
        .insert(shippingMethods);

      toast({
        title: '🚀 Store ready!',
        description: 'Your store is live and ready for orders.',
      });

      onComplete();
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
    if (currentStep < ONBOARDING_STEPS.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      onComplete();
    }
  };

  // Get templates for current theme
  const currentTemplates = PRODUCT_TEMPLATES[selectedTheme as keyof typeof PRODUCT_TEMPLATES] || 
                          PRODUCT_TEMPLATES.fashion;

  return (
    <div className="min-h-screen bg-background">
      <div className="flex min-h-screen">
        {/* Left Sidebar - Progress Tracker */}
        <div className="hidden lg:flex w-72 bg-muted/30 border-r flex-col p-6">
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
              const isCompleted = completedSteps.includes(step.id);
              const isCurrent = currentStep === index;
              const isLocked = index > currentStep && !isCompleted;

              return (
                <button
                  key={step.id}
                  onClick={() => !isLocked && setCurrentStep(index)}
                  disabled={isLocked}
                  className={cn(
                    'w-full flex items-center gap-3 p-3 rounded-lg text-left transition-all',
                    isCurrent && 'bg-primary/10 border border-primary/20',
                    isCompleted && 'bg-emerald-500/10',
                    isLocked && 'opacity-40 cursor-not-allowed',
                    !isCurrent && !isCompleted && !isLocked && 'hover:bg-muted'
                  )}
                >
                  <div className={cn(
                    'h-8 w-8 rounded-full flex items-center justify-center text-sm font-medium',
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

          {/* Help */}
          <div className="mt-6 p-4 bg-muted rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <MessageCircle className="h-4 w-4 text-emerald-500" />
              <span className="text-sm font-medium">Need help?</span>
            </div>
            <p className="text-xs text-muted-foreground mb-3">
              Chat with us on WhatsApp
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
                        Choose a name that represents your brand.
                      </p>
                    </div>

                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="store-name">Store Name *</Label>
                        <Input
                          id="store-name"
                          placeholder="e.g., Beirut Boutique"
                          value={storeName}
                          onChange={(e) => setStoreName(e.target.value)}
                          className="h-12 text-lg"
                        />
                        {storeName && (
                          <p className="text-sm text-muted-foreground">
                            URL: <span className="text-primary font-medium">{generateSlug(storeName)}.e-comets.com</span>
                          </p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="description">Description (optional)</Label>
                        <Textarea
                          id="description"
                          placeholder="What do you sell?"
                          value={storeDescription}
                          onChange={(e) => setStoreDescription(e.target.value)}
                          rows={2}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>Logo (optional)</Label>
                        <div className="flex items-center gap-4">
                          {logoPreview ? (
                            <div className="relative">
                              <img
                                src={logoPreview}
                                alt="Logo preview"
                                className="h-16 w-16 rounded-lg object-cover"
                              />
                              <button
                                onClick={() => {
                                  setLogoFile(null);
                                  setLogoPreview(null);
                                }}
                                className="absolute -top-2 -right-2 h-5 w-5 bg-destructive text-destructive-foreground rounded-full flex items-center justify-center"
                              >
                                <X className="h-3 w-3" />
                              </button>
                            </div>
                          ) : (
                            <label className="h-16 w-16 border-2 border-dashed rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-primary transition-colors">
                              <Upload className="h-5 w-5 text-muted-foreground" />
                              <input
                                type="file"
                                accept="image/*"
                                className="hidden"
                                onChange={handleLogoUpload}
                              />
                            </label>
                          )}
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
                        Choose your theme
                      </h1>
                      <p className="text-muted-foreground">
                        Each theme is designed for specific product types.
                      </p>
                    </div>

                    <div className="grid gap-3">
                      {themes.map((theme) => (
                        <button
                          key={theme.id}
                          onClick={() => setSelectedTheme(theme.id)}
                          className={cn(
                            'flex items-center gap-4 p-4 rounded-xl border-2 text-left transition-all',
                            selectedTheme === theme.id
                              ? 'border-primary bg-primary/5 ring-2 ring-primary/20'
                              : 'border-border hover:border-primary/50'
                          )}
                        >
                          <div className={cn(
                            'h-14 w-14 rounded-lg flex items-center justify-center text-2xl shrink-0',
                            theme.color
                          )}>
                            {theme.emoji}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold">{theme.name}</p>
                            <p className="text-sm text-muted-foreground truncate">
                              {theme.description}
                            </p>
                          </div>
                          {selectedTheme === theme.id && (
                            <Check className="h-5 w-5 text-primary shrink-0" />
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
                        Use a template or enter your own product details.
                      </p>
                    </div>

                    {/* Templates */}
                    <div className="space-y-3">
                      <Label>Quick Start Templates</Label>
                      <div className="grid grid-cols-3 gap-2">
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
                            <div className="aspect-square rounded bg-muted mb-2 overflow-hidden">
                              <img
                                src={template.images[0]}
                                alt={template.name}
                                className="w-full h-full object-cover"
                              />
                            </div>
                            <p className="text-xs font-medium truncate">{template.name}</p>
                            <p className="text-xs text-muted-foreground">${template.price}</p>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Product Form */}
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label htmlFor="product-name">Product Name</Label>
                        <Input
                          id="product-name"
                          placeholder="e.g., Classic T-Shirt"
                          value={productName}
                          onChange={(e) => setProductName(e.target.value)}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="product-price">Price (USD)</Label>
                        <Input
                          id="product-price"
                          type="number"
                          placeholder="29.99"
                          value={productPrice}
                          onChange={(e) => setProductPrice(e.target.value)}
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
                        Skip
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
                        Payment methods
                      </h1>
                      <p className="text-muted-foreground">
                        Enable payment options for your customers.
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
                          <div className="h-10 w-10 rounded-lg bg-muted flex items-center justify-center">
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
                        Skip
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
                        Shipping setup
                      </h1>
                      <p className="text-muted-foreground">
                        Configure delivery rates and free shipping.
                      </p>
                    </div>

                    <div className="space-y-6">
                      {/* Free Shipping */}
                      <Card className="p-4">
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                              <Truck className="h-5 w-5 text-emerald-500" />
                            </div>
                            <div>
                              <p className="font-medium">Free Shipping</p>
                              <p className="text-sm text-muted-foreground">
                                On orders over a minimum amount
                              </p>
                            </div>
                          </div>
                          <Switch
                            checked={freeShippingEnabled}
                            onCheckedChange={setFreeShippingEnabled}
                          />
                        </div>
                        {freeShippingEnabled && (
                          <div className="space-y-2">
                            <Label>Minimum order (USD)</Label>
                            <Input
                              type="number"
                              placeholder="50"
                              value={freeShippingThreshold}
                              onChange={(e) => setFreeShippingThreshold(e.target.value)}
                              className="max-w-[150px]"
                            />
                          </div>
                        )}
                      </Card>

                      {/* Standard Rate */}
                      <div className="space-y-2">
                        <Label>Standard Rate (USD)</Label>
                        <Input
                          type="number"
                          placeholder="5"
                          value={flatShippingRate}
                          onChange={(e) => setFlatShippingRate(e.target.value)}
                          className="max-w-[150px]"
                        />
                      </div>

                      {/* Regions */}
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
                                <span className="font-medium text-sm">{zone.name}</span>
                                {enabledZones.includes(zone.id) && (
                                  <Check className="h-4 w-4 text-primary" />
                                )}
                              </div>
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
                        Skip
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
                          '🚀 Launch Store'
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
