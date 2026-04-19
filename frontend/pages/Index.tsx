'use client';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef, useState } from 'react';
import { 
  ArrowRight, Check, ChevronRight, ChevronDown,
  Store, CreditCard, BarChart3, Package, Users, 
  Layout, Sparkles, Globe, Zap, Shield, Quote,
  Play, Star, TrendingUp, Clock, Layers, MessageCircle,
  Minus, Plus
} from 'lucide-react';
import ecometsLogo from '@/assets/ecomets-logo.jpeg';
import { PLANS, getPlanFeaturesList, PlanId } from '@/lib/planConfig';
import { ThemeShowcase } from '@/components/landing/ThemeShowcase';
import { SEOHead } from '@/components/seo/SEOHead';

// Simple fade animation
function FadeIn({ 
  children, 
  className = '', 
  delay = 0 
}: { 
  children: React.ReactNode; 
  className?: string; 
  delay?: number;
}) {
  return (
    <motion.div 
      className={className}
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.5, delay, ease: "easeOut" }}
    >
      {children}
    </motion.div>
  );
}

// FAQ Accordion Item
function FAQItem({ question, answer, isOpen, onClick }: { 
  question: string; 
  answer: string; 
  isOpen: boolean;
  onClick: () => void;
}) {
  return (
    <div className="border-b border-white/10">
      <button
        onClick={onClick}
        className="flex items-center justify-between w-full py-6 text-left"
        aria-expanded={isOpen}
      >
        <h4 className="text-lg font-medium text-white pr-8">{question}</h4>
        {isOpen ? (
          <Minus className="h-5 w-5 text-[hsl(199,100%,50%)] flex-shrink-0" />
        ) : (
          <Plus className="h-5 w-5 text-white/50 flex-shrink-0" />
        )}
      </button>
      <motion.div
        initial={false}
        animate={{ height: isOpen ? 'auto' : 0, opacity: isOpen ? 1 : 0 }}
        transition={{ duration: 0.3 }}
        className="overflow-hidden"
      >
        <p className="pb-6 text-white/60 leading-relaxed">{answer}</p>
      </motion.div>
    </div>
  );
}

export default function Index() {
  const { user, loading } = useAuth();
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"]
  });
  const heroOpacity = useTransform(scrollYProgress, [0, 1], [1, 0]);
  const heroScale = useTransform(scrollYProgress, [0, 1], [1, 0.95]);
  const [openFAQ, setOpenFAQ] = useState<number | null>(0);

  // Real platform statistics
  const stats = [
    { value: '10+', label: 'Active Stores', icon: Store },
    { value: '34+', label: 'Products Listed', icon: Package },
    { value: '$3.6K+', label: 'Revenue Processed', icon: TrendingUp },
    { value: '99.9%', label: 'Uptime', icon: Zap },
  ];

  const features = [
    { 
      icon: Store, 
      title: 'Professional Storefronts', 
      description: '7 industry-optimized themes designed by experts for maximum conversion. Choose from Fashion, Electronics, Food, Beauty, Jewelry, Home, and Kids categories.',
      highlight: 'Conversion-focused'
    },
    { 
      icon: CreditCard, 
      title: 'Secure Payments', 
      description: 'Accept credit cards, digital wallets, and local payments with Stripe integration. PCI-compliant processing with fraud protection.',
      highlight: 'PCI Compliant'
    },
    { 
      icon: Package, 
      title: 'Smart Inventory', 
      description: 'Real-time stock tracking with product variants, SKU management, and automated low-stock alerts. Never oversell again.',
      highlight: 'Automated'
    },
    { 
      icon: BarChart3, 
      title: 'Business Analytics', 
      description: 'Comprehensive dashboards with sales metrics, customer insights, and growth tracking. Make data-driven decisions.',
      highlight: 'Data-driven'
    },
    { 
      icon: Layout, 
      title: 'Visual Page Builder', 
      description: 'Drag-and-drop editor to customize every page without code. Add sections, rearrange layouts, and preview changes in real-time.',
      highlight: 'No-code'
    },
    { 
      icon: Sparkles, 
      title: 'AI-Powered Content', 
      description: 'Generate product descriptions, banners, and marketing copy instantly with AI. Save hours on content creation.',
      highlight: 'AI-assisted'
    },
  ];

  const testimonials = [
    { 
      name: 'Rami Khoury', 
      role: 'Founder, Beirut Fashion House', 
      text: 'E-COMETS transformed our online presence. We launched in under 24 hours and saw a 280% increase in online orders within the first quarter.',
      image: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=120&h=120&fit=crop&crop=face',
      revenue: '$45K/month'
    },
    { 
      name: 'Nadia Mansour', 
      role: 'CEO, Levant Cosmetics', 
      text: 'The platform is incredibly intuitive. Our team manages everything from inventory to customer relationships without any technical background.',
      image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=120&h=120&fit=crop&crop=face',
      revenue: '$32K/month'
    },
    { 
      name: 'Karim Haddad', 
      role: 'Director, Cedar Electronics', 
      text: 'What impressed us most was the analytics dashboard. We now have complete visibility into our sales performance and customer behavior.',
      image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=120&h=120&fit=crop&crop=face',
      revenue: '$78K/month'
    },
  ];

  const capabilities = [
    { icon: Users, title: 'Customer CRM', description: 'Built-in customer management' },
    { icon: Globe, title: 'Multi-Store', description: 'Manage multiple brands' },
    { icon: Shield, title: 'Enterprise Security', description: 'Bank-grade protection' },
    { icon: Layers, title: 'Unlimited Products', description: 'No catalog limits' },
    { icon: Clock, title: '24/7 Support', description: 'Always here to help' },
    { icon: TrendingUp, title: 'Growth Tools', description: 'Scale your business' },
  ];

  const pricingPlans = [
    { 
      id: 'starter' as PlanId,
      name: PLANS.starter.name, 
      price: PLANS.starter.priceLabel.replace('/mo', ''), 
      description: PLANS.starter.description,
      features: getPlanFeaturesList('starter'),
    },
    { 
      id: 'grow' as PlanId,
      name: PLANS.grow.name, 
      price: PLANS.grow.priceLabel.replace('/mo', ''), 
      description: PLANS.grow.description,
      features: getPlanFeaturesList('grow'),
      popular: PLANS.grow.popular,
    },
    { 
      id: 'business' as PlanId,
      name: PLANS.business.name, 
      price: PLANS.business.priceLabel.replace('/mo', ''), 
      description: PLANS.business.description,
      features: getPlanFeaturesList('business'),
    },
  ];

  const faqs = [
    {
      question: "What is E-COMETS and who is it for?",
      answer: "E-COMETS is a multi-tenant e-commerce SaaS platform designed for entrepreneurs, small businesses, and established brands looking to launch or expand their online presence. Our platform provides everything you need to create, manage, and scale an online store—from professional themes and payment processing to AI-powered content generation and business analytics."
    },
    {
      question: "How does E-COMETS compare to Shopify or WooCommerce?",
      answer: "Unlike Shopify, E-COMETS charges no transaction fees and includes AI content generation as a built-in feature (not a paid app). Compared to WooCommerce, E-COMETS is fully hosted—no server management, plugins, or security updates needed. We're also optimized for MENA markets with region-specific features and support."
    },
    {
      question: "How much does E-COMETS cost?",
      answer: "E-COMETS offers a free Starter plan with up to 50 products—perfect for testing. Paid plans start at $29/month (Grow) with 500 products and AI features, and $79/month (Business) with 5,000 products and advanced analytics. Enterprise pricing is custom. No hidden fees, and you can cancel anytime."
    },
    {
      question: "Can I use my own domain name?",
      answer: "Yes! All paid plans include custom domain support. You can connect your own domain (e.g., mystore.com) with SSL automatically configured. We also provide a free subdomain (yourstore.e-comets.com) if you prefer."
    },
    {
      question: "How does the AI content generation work?",
      answer: "Our AI automatically generates product descriptions, banner text, and marketing copy based on your product information. Simply enter basic details, and the AI creates compelling, SEO-optimized content in seconds. This saves hours of writing time while maintaining professional quality."
    },
    {
      question: "Can I migrate my existing store to E-COMETS?",
      answer: "Yes! E-COMETS supports CSV import for bulk product migration. You can export products from Shopify, WooCommerce, or other platforms and import them directly. Our support team can also assist with complex migrations."
    },
    {
      question: "What payment methods are supported?",
      answer: "E-COMETS integrates with Stripe to support credit/debit cards (Visa, Mastercard, Amex), Apple Pay, Google Pay, and other digital wallets. We're PCI-compliant with built-in fraud protection. Cash on Delivery is also available for applicable regions."
    },
    {
      question: "Is there a free trial?",
      answer: "Yes! Our Starter plan is completely free with up to 50 products. You can also try paid plans with a 14-day money-back guarantee. No credit card required to start."
    }
  ];

  const comparisonData = [
    { feature: 'AI Content Generation', ecomets: true, shopify: 'Paid App', woocommerce: 'Paid Plugin' },
    { feature: 'Transaction Fees', ecomets: '0%', shopify: '0.5-2%', woocommerce: '0%' },
    { feature: 'Hosting Included', ecomets: true, shopify: true, woocommerce: false },
    { feature: 'Free Plan Available', ecomets: true, shopify: false, woocommerce: true },
    { feature: 'Visual Page Builder', ecomets: true, shopify: true, woocommerce: 'Paid Plugin' },
    { feature: 'Built-in Analytics', ecomets: true, shopify: true, woocommerce: 'Paid Plugin' },
    { feature: 'MENA Optimization', ecomets: true, shopify: false, woocommerce: false },
  ];

  return (
    <div className="min-h-screen bg-[hsl(215,50%,6%)]">
      <SEOHead
        title="E-COMETS – AI-Powered E-Commerce Platform"
        description="Build your online store in minutes with E-COMETS. AI-powered content generation, 7 professional themes, smart inventory, analytics dashboard. Start free today."
        keywords={['e-commerce platform', 'online store builder', 'shopify alternative', 'ai ecommerce', 'free online store']}
        canonicalUrl="https://www.e-comets.com/"
        ogType="website"
        ogImage="https://www.e-comets.com/og-image.png"
        ogImageAlt="E-COMETS - AI-Powered E-Commerce Platform"
      />

      {/* Navigation - semantic header */}
      <motion.header 
        className="fixed top-0 left-0 right-0 z-50 bg-[hsl(215,50%,6%)]/80 backdrop-blur-xl border-b border-white/5"
        initial={{ y: -80 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.4 }}
        role="banner"
      >
        <nav className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between" aria-label="Main navigation">
          <Link href="/" className="flex items-center gap-3" aria-label="E-COMETS Homepage">
            <img src={ecometsLogo as unknown as string} alt="E-COMETS logo - AI-powered e-commerce platform" className="h-9 w-9 rounded-lg" />
            <span className="font-semibold text-lg text-white tracking-tight">E-COMETS</span>
          </Link>
          
          <div className="hidden md:flex items-center gap-10">
            {['Features', 'Testimonials', 'Pricing', 'FAQ'].map((item) => (
              <a
                key={item}
                href={`#${item.toLowerCase()}`}
                className="text-sm font-medium text-white/60 hover:text-white transition-colors"
              >
                {item}
              </a>
            ))}
          </div>
          
          <div className="flex items-center gap-4">
            {loading ? null : user ? (
              <Button asChild className="bg-[hsl(199,100%,50%)] hover:bg-[hsl(199,100%,45%)] text-[hsl(215,50%,6%)] font-medium h-10 px-5 rounded-lg">
                <Link href="/dashboard">Dashboard</Link>
              </Button>
            ) : (
              <>
                <Button variant="ghost" asChild className="text-white/60 hover:text-white hover:bg-white/5 hidden sm:flex h-10">
                  <Link href="/merchant/auth?mode=signin">Log in</Link>
                </Button>
                <Button asChild className="bg-[hsl(199,100%,50%)] hover:bg-[hsl(199,100%,45%)] text-[hsl(215,50%,6%)] font-medium h-10 px-5 rounded-lg">
                  <Link href="/select-plan">Start Free</Link>
                </Button>
              </>
            )}
          </div>
        </nav>
      </motion.header>

      <main id="main-content" role="main">
        {/* Hero Section */}
        <section ref={heroRef} className="relative min-h-screen flex items-center pt-16 overflow-hidden" aria-labelledby="hero-heading">
          {/* Animated Background */}
          <div className="absolute inset-0" aria-hidden="true">
            <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-[hsl(199,100%,50%)]/10 rounded-full blur-[150px] animate-pulse" />
            <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-[hsl(199,100%,50%)]/5 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '1s' }} />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-[hsl(199,100%,50%)]/5 rounded-full blur-[200px]" />
          </div>

          {/* Grid Pattern */}
          <div 
            className="absolute inset-0 opacity-[0.02]" 
            aria-hidden="true"
            style={{ 
              backgroundImage: 'linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)',
              backgroundSize: '80px 80px'
            }} 
          />

          <motion.div 
            className="max-w-7xl mx-auto px-6 py-20 relative z-10 w-full"
            style={{ opacity: heroOpacity, scale: heroScale }}
          >
            <div className="grid lg:grid-cols-2 gap-16 items-center">
              {/* Left Column - Content */}
              <div>
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5 }}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[hsl(199,100%,50%)]/10 border border-[hsl(199,100%,50%)]/20 mb-8"
                >
                  <div className="h-2 w-2 rounded-full bg-[hsl(199,100%,50%)] animate-pulse" aria-hidden="true" />
                  <span className="text-sm font-medium text-[hsl(199,100%,50%)]">Now with AI-powered content generation</span>
                </motion.div>

                <motion.h1
                  id="hero-heading"
                  initial={{ opacity: 0, y: 24 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, delay: 0.1 }}
                  className="text-5xl sm:text-6xl lg:text-7xl font-bold text-white leading-[1.05] tracking-tight mb-6"
                >
                  Build Your Online Store.
                  <br />
                  <span className="text-[hsl(199,100%,50%)]">Scale Your Business.</span>
                </motion.h1>

                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.2 }}
                  className="text-xl text-white/50 max-w-lg mb-10 leading-relaxed"
                >
                  The AI-powered e-commerce platform that helps entrepreneurs and businesses launch professional online stores in minutes. No coding required. Start free today.
                </motion.p>

                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.3 }}
                  className="flex flex-col sm:flex-row gap-4 mb-4"
                >
                  <Button size="lg" asChild className="bg-[hsl(199,100%,50%)] hover:bg-[hsl(199,100%,45%)] text-[hsl(215,50%,6%)] font-semibold h-14 px-8 rounded-xl text-base shadow-lg shadow-[hsl(199,100%,50%)]/20">
                    <Link href="/select-plan">
                      Start Free Trial
                      <ArrowRight className="ml-2 h-5 w-5" aria-hidden="true" />
                    </Link>
                  </Button>
                  <Button size="lg" variant="outline" asChild className="border-white/20 text-white hover:bg-white/5 hover:text-white h-14 px-8 rounded-xl text-base bg-transparent">
                    <a href="#demo">
                      <Play className="mr-2 h-5 w-5" aria-hidden="true" />
                      Watch Demo
                    </a>
                  </Button>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.5, delay: 0.35 }}
                  className="mb-8"
                >
                  <Link 
                    href="/store/oleum-perfumes" 
                    className="inline-flex items-center gap-2 text-[hsl(199,100%,50%)] hover:text-[hsl(199,100%,60%)] text-sm font-medium transition-colors group"
                  >
                    <Store className="h-4 w-4" aria-hidden="true" />
                    Explore Live Demo Store
                    <ChevronRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" aria-hidden="true" />
                  </Link>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.5, delay: 0.4 }}
                  className="flex items-center gap-8"
                >
                  <div className="flex -space-x-3">
                    {[
                      { src: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=40&h=40&fit=crop&crop=face', alt: 'Satisfied E-COMETS customer - Fashion store owner' },
                      { src: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=40&h=40&fit=crop&crop=face', alt: 'Satisfied E-COMETS customer - Electronics retailer' },
                      { src: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=40&h=40&fit=crop&crop=face', alt: 'Satisfied E-COMETS customer - Beauty brand owner' },
                      { src: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=40&h=40&fit=crop&crop=face', alt: 'Satisfied E-COMETS customer - Food business entrepreneur' },
                    ].map((user, i) => (
                      <img 
                        key={i}
                        src={user.src} 
                        alt={user.alt}
                        loading="lazy"
                        className="h-10 w-10 rounded-full border-2 border-[hsl(215,50%,6%)] object-cover"
                      />
                    ))}
                  </div>
                  <div>
                    <div className="flex items-center gap-1 mb-1" aria-label="5 star rating">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" aria-hidden="true" />
                      ))}
                    </div>
                    <p className="text-sm text-white/50">Trusted by <span className="text-white font-medium">10+ merchants</span></p>
                  </div>
                </motion.div>
              </div>

              {/* Right Column - Visual */}
              <motion.div
                initial={{ opacity: 0, x: 40 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8, delay: 0.3 }}
                className="relative hidden lg:block"
                aria-hidden="true"
              >
                <div className="relative">
                  {/* Main Dashboard Preview */}
                  <div className="relative rounded-2xl overflow-hidden border border-white/10 shadow-2xl shadow-black/50 bg-gradient-to-br from-[hsl(215,45%,12%)] to-[hsl(215,45%,8%)] p-8">
                    <div className="absolute inset-0 opacity-20" style={{
                      backgroundImage: 'linear-gradient(hsl(199,100%,50%) 1px, transparent 1px), linear-gradient(90deg, hsl(199,100%,50%) 1px, transparent 1px)',
                      backgroundSize: '40px 40px'
                    }} />
                    
                    <div className="relative flex flex-col items-center justify-center py-12">
                      <div className="h-24 w-24 rounded-2xl bg-gradient-to-br from-[hsl(199,100%,50%)] to-[hsl(199,100%,40%)] flex items-center justify-center shadow-lg shadow-[hsl(199,100%,50%)]/30 mb-6">
                        <Store className="h-12 w-12 text-white" />
                      </div>
                      <div className="text-center">
                        <h3 className="text-2xl font-bold text-white mb-2">Your Store</h3>
                        <p className="text-white/50 text-sm">Launches in minutes</p>
                      </div>
                      
                      <div className="absolute inset-0 flex items-center justify-center">
                        <motion.div 
                          className="absolute"
                          animate={{ rotate: 360 }}
                          transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                        >
                          <div className="relative w-64 h-64">
                            <div className="absolute top-0 left-1/2 -translate-x-1/2 h-8 w-8 rounded-lg bg-[hsl(199,100%,50%)]/20 border border-[hsl(199,100%,50%)]/30 flex items-center justify-center">
                              <CreditCard className="h-4 w-4 text-[hsl(199,100%,50%)]" />
                            </div>
                            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 h-8 w-8 rounded-lg bg-green-500/20 border border-green-500/30 flex items-center justify-center">
                              <BarChart3 className="h-4 w-4 text-green-400" />
                            </div>
                            <div className="absolute left-0 top-1/2 -translate-y-1/2 h-8 w-8 rounded-lg bg-purple-500/20 border border-purple-500/30 flex items-center justify-center">
                              <Users className="h-4 w-4 text-purple-400" />
                            </div>
                            <div className="absolute right-0 top-1/2 -translate-y-1/2 h-8 w-8 rounded-lg bg-amber-500/20 border border-amber-500/30 flex items-center justify-center">
                              <Package className="h-4 w-4 text-amber-400" />
                            </div>
                          </div>
                        </motion.div>
                      </div>
                    </div>
                  </div>

                  {/* Floating Cards */}
                  <motion.div 
                    className="absolute -left-8 top-1/4 bg-[hsl(215,45%,12%)] rounded-xl p-4 border border-white/10 shadow-xl"
                    animate={{ y: [0, -10, 0] }}
                    transition={{ duration: 3, repeat: Infinity }}
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-lg bg-green-500/20 flex items-center justify-center">
                        <TrendingUp className="h-5 w-5 text-green-400" />
                      </div>
                      <div>
                        <p className="text-xs text-white/50">Revenue</p>
                        <p className="text-lg font-bold text-white">+127%</p>
                      </div>
                    </div>
                  </motion.div>

                  <motion.div 
                    className="absolute -right-4 bottom-1/4 bg-[hsl(215,45%,12%)] rounded-xl p-4 border border-white/10 shadow-xl"
                    animate={{ y: [0, 10, 0] }}
                    transition={{ duration: 4, repeat: Infinity }}
                  >
                    <div className="flex items-center gap-3">
                      <div className="h-10 w-10 rounded-lg bg-[hsl(199,100%,50%)]/20 flex items-center justify-center">
                        <Package className="h-5 w-5 text-[hsl(199,100%,50%)]" />
                      </div>
                      <div>
                        <p className="text-xs text-white/50">New Order</p>
                        <p className="text-sm font-medium text-white">$234.00</p>
                      </div>
                    </div>
                  </motion.div>
                </div>
              </motion.div>
            </div>
          </motion.div>

          {/* Scroll Indicator */}
          <motion.div 
            className="absolute bottom-8 left-1/2 -translate-x-1/2"
            animate={{ y: [0, 10, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
            aria-hidden="true"
          >
            <div className="w-6 h-10 rounded-full border-2 border-white/20 flex items-start justify-center p-2">
              <motion.div 
                className="w-1.5 h-1.5 bg-white/60 rounded-full"
                animate={{ y: [0, 12, 0] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
            </div>
          </motion.div>
        </section>

        {/* Stats Section */}
        <section className="py-20 px-6 border-b border-white/5" aria-labelledby="stats-heading">
          <h2 id="stats-heading" className="sr-only">Platform Statistics</h2>
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
              {stats.map((stat, index) => (
                <FadeIn key={stat.label} delay={index * 0.1} className="text-center">
                  <div className="inline-flex items-center justify-center h-14 w-14 rounded-xl bg-[hsl(199,100%,50%)]/10 mb-4">
                    <stat.icon className="h-6 w-6 text-[hsl(199,100%,50%)]" aria-hidden="true" />
                  </div>
                  <p className="text-4xl font-bold text-white mb-2">{stat.value}</p>
                  <p className="text-sm text-white/50">{stat.label}</p>
                </FadeIn>
              ))}
            </div>
          </div>
        </section>

        {/* Theme Showcase Section */}
        <ThemeShowcase />

        {/* Features Section */}
        <section id="features" className="py-24 px-6 border-t border-white/5" aria-labelledby="features-heading">
          <div className="max-w-7xl mx-auto">
            <FadeIn className="max-w-3xl mb-16">
              <p className="text-[hsl(199,100%,50%)] font-medium text-sm mb-4 tracking-wide uppercase">Platform Features</p>
              <h2 id="features-heading" className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-6 tracking-tight">
                Everything You Need to Sell Online
              </h2>
              <p className="text-lg text-white/50">
                A complete suite of e-commerce tools designed for modern businesses. From AI-powered content creation to real-time analytics—no technical skills required.
              </p>
            </FadeIn>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {features.map((feature, index) => (
                <FadeIn key={feature.title} delay={index * 0.08}>
                  <motion.article 
                    className="p-8 rounded-2xl bg-gradient-to-br from-white/[0.03] to-transparent border border-white/5 hover:border-[hsl(199,100%,50%)]/30 transition-all h-full group"
                    whileHover={{ y: -4 }}
                  >
                    <div className="flex items-start justify-between mb-6">
                      <div className="h-12 w-12 rounded-xl bg-[hsl(199,100%,50%)]/10 flex items-center justify-center group-hover:bg-[hsl(199,100%,50%)]/20 transition-colors">
                        <feature.icon className="h-6 w-6 text-[hsl(199,100%,50%)]" aria-hidden="true" />
                      </div>
                      <span className="text-xs font-medium text-[hsl(199,100%,50%)] px-2 py-1 rounded-full bg-[hsl(199,100%,50%)]/10">
                        {feature.highlight}
                      </span>
                    </div>
                    <h3 className="text-xl font-semibold text-white mb-3">{feature.title}</h3>
                    <p className="text-white/50 leading-relaxed">{feature.description}</p>
                  </motion.article>
                </FadeIn>
              ))}
            </div>
          </div>
        </section>

        {/* Capabilities Row */}
        <section className="py-16 px-6 border-y border-white/5 bg-white/[0.01]" aria-labelledby="capabilities-heading">
          <h2 id="capabilities-heading" className="sr-only">Additional Capabilities</h2>
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
              {capabilities.map((cap, index) => (
                <FadeIn key={cap.title} delay={index * 0.05} className="text-center">
                  <div className="h-12 w-12 rounded-xl bg-white/5 flex items-center justify-center mx-auto mb-4">
                    <cap.icon className="h-5 w-5 text-[hsl(199,100%,50%)]" aria-hidden="true" />
                  </div>
                  <h3 className="font-medium text-white text-sm mb-1">{cap.title}</h3>
                  <p className="text-xs text-white/40">{cap.description}</p>
                </FadeIn>
              ))}
            </div>
          </div>
        </section>

        {/* Platform Comparison Section */}
        <section id="comparison" className="py-24 px-6 border-b border-white/5" aria-labelledby="comparison-heading">
          <div className="max-w-5xl mx-auto">
            <FadeIn className="text-center max-w-3xl mx-auto mb-16">
              <p className="text-[hsl(199,100%,50%)] font-medium text-sm mb-4 tracking-wide uppercase">Platform Comparison</p>
              <h2 id="comparison-heading" className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-6 tracking-tight">
                How E-COMETS Compares to Shopify & WooCommerce
              </h2>
              <p className="text-lg text-white/50">
                See why growing businesses choose E-COMETS over traditional e-commerce platforms.
              </p>
            </FadeIn>

            <FadeIn>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-white/10">
                      <th className="py-4 px-4 text-left text-white font-semibold">Feature</th>
                      <th className="py-4 px-4 text-center text-[hsl(199,100%,50%)] font-semibold">E-COMETS</th>
                      <th className="py-4 px-4 text-center text-white/60 font-medium">Shopify</th>
                      <th className="py-4 px-4 text-center text-white/60 font-medium">WooCommerce</th>
                    </tr>
                  </thead>
                  <tbody>
                    {comparisonData.map((row, index) => (
                      <tr key={row.feature} className="border-b border-white/5">
                        <td className="py-4 px-4 text-white/80">{row.feature}</td>
                        <td className="py-4 px-4 text-center">
                          {typeof row.ecomets === 'boolean' ? (
                            row.ecomets ? <Check className="h-5 w-5 text-green-400 mx-auto" /> : <span className="text-white/40">—</span>
                          ) : (
                            <span className="text-green-400 font-medium">{row.ecomets}</span>
                          )}
                        </td>
                        <td className="py-4 px-4 text-center">
                          {typeof row.shopify === 'boolean' ? (
                            row.shopify ? <Check className="h-5 w-5 text-white/40 mx-auto" /> : <span className="text-white/40">—</span>
                          ) : (
                            <span className="text-white/50 text-sm">{row.shopify}</span>
                          )}
                        </td>
                        <td className="py-4 px-4 text-center">
                          {typeof row.woocommerce === 'boolean' ? (
                            row.woocommerce ? <Check className="h-5 w-5 text-white/40 mx-auto" /> : <span className="text-white/40">—</span>
                          ) : (
                            <span className="text-white/50 text-sm">{row.woocommerce}</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </FadeIn>
          </div>
        </section>

        {/* Testimonials Section */}
        <section id="testimonials" className="py-24 px-6" aria-labelledby="testimonials-heading">
          <div className="max-w-7xl mx-auto">
            <FadeIn className="text-center max-w-3xl mx-auto mb-16">
              <p className="text-[hsl(199,100%,50%)] font-medium text-sm mb-4 tracking-wide uppercase">Client Success Stories</p>
              <h2 id="testimonials-heading" className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-6 tracking-tight">
                Trusted by Growing Businesses
              </h2>
              <p className="text-lg text-white/50">
                See how leading brands are scaling their online sales with E-COMETS.
              </p>
            </FadeIn>

            <div className="grid lg:grid-cols-3 gap-8">
              {testimonials.map((testimonial, index) => (
                <FadeIn key={testimonial.name} delay={index * 0.12}>
                  <article className="p-8 rounded-2xl bg-gradient-to-br from-white/[0.03] to-transparent border border-white/5 h-full flex flex-col">
                    <Quote className="h-10 w-10 text-[hsl(199,100%,50%)]/20 mb-6" aria-hidden="true" />
                    <blockquote className="text-white/80 text-lg leading-relaxed mb-8 flex-1">
                      "{testimonial.text}"
                    </blockquote>
                    <div className="flex items-center gap-2 mb-6">
                      <TrendingUp className="h-4 w-4 text-green-400" aria-hidden="true" />
                      <span className="text-green-400 font-semibold">{testimonial.revenue}</span>
                    </div>
                    <footer className="flex items-center gap-4 pt-6 border-t border-white/5">
                      <img 
                        src={testimonial.image} 
                        alt={`${testimonial.name} - ${testimonial.role}`}
                        loading="lazy"
                        className="h-12 w-12 rounded-full object-cover"
                      />
                      <div>
                        <cite className="font-medium text-white not-italic">{testimonial.name}</cite>
                        <p className="text-sm text-white/40">{testimonial.role}</p>
                      </div>
                    </footer>
                  </article>
                </FadeIn>
              ))}
            </div>
          </div>
        </section>

        {/* Pricing Section */}
        <section id="pricing" className="py-24 px-6 border-t border-white/5" aria-labelledby="pricing-heading">
          <div className="max-w-7xl mx-auto">
            <FadeIn className="text-center max-w-3xl mx-auto mb-16">
              <p className="text-[hsl(199,100%,50%)] font-medium text-sm mb-4 tracking-wide uppercase">Simple, Transparent Pricing</p>
              <h2 id="pricing-heading" className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-6 tracking-tight">
                Start Free, Scale as You Grow
              </h2>
              <p className="text-lg text-white/50">
                No hidden fees. No transaction charges. Cancel anytime. Choose the plan that fits your business.
              </p>
            </FadeIn>

            <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
              {pricingPlans.map((plan, index) => (
                <FadeIn key={plan.name} delay={index * 0.1}>
                  <motion.article 
                    className={`p-8 rounded-2xl h-full flex flex-col relative ${
                      plan.popular 
                        ? 'bg-gradient-to-br from-[hsl(199,100%,50%)]/20 to-[hsl(199,100%,50%)]/5 border-2 border-[hsl(199,100%,50%)]' 
                        : 'bg-white/[0.02] border border-white/5'
                    }`}
                    whileHover={{ y: -8 }}
                  >
                    {plan.popular && (
                      <span className="absolute -top-4 left-1/2 -translate-x-1/2 text-xs font-semibold text-[hsl(215,50%,6%)] bg-[hsl(199,100%,50%)] px-4 py-1.5 rounded-full">
                        Most Popular
                      </span>
                    )}
                    <h3 className="text-xl font-bold text-white mb-1">{plan.name}</h3>
                    <p className="text-sm text-white/40 mb-6">{plan.description}</p>
                    <div className="mb-8">
                      <span className="text-5xl font-bold text-white">{plan.price}</span>
                      <span className="text-white/40">/month</span>
                    </div>
                    <ul className="space-y-4 mb-8 flex-1" aria-label={`${plan.name} plan features`}>
                      {plan.features.map((feature) => (
                        <li key={feature} className="flex items-center gap-3 text-white/70">
                          <Check className="h-5 w-5 text-[hsl(199,100%,50%)] flex-shrink-0" aria-hidden="true" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                    <Button 
                      asChild 
                      className={`w-full h-12 rounded-xl font-medium ${
                        plan.popular 
                          ? 'bg-[hsl(199,100%,50%)] hover:bg-[hsl(199,100%,45%)] text-[hsl(215,50%,6%)]' 
                          : 'bg-white/10 hover:bg-white/15 text-white'
                      }`}
                    >
                      <Link href={`/select-plan?plan=${plan.id}`}>Get Started</Link>
                    </Button>
                  </motion.article>
                </FadeIn>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section id="faq" className="py-24 px-6 border-t border-white/5" aria-labelledby="faq-heading">
          <div className="max-w-3xl mx-auto">
            <FadeIn className="text-center mb-16">
              <p className="text-[hsl(199,100%,50%)] font-medium text-sm mb-4 tracking-wide uppercase">Frequently Asked Questions</p>
              <h2 id="faq-heading" className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-6 tracking-tight">
                Got Questions? We've Got Answers
              </h2>
              <p className="text-lg text-white/50">
                Everything you need to know about E-COMETS and how it can help your business succeed online.
              </p>
            </FadeIn>

            <FadeIn>
              <div className="divide-y divide-white/10">
                {faqs.map((faq, index) => (
                  <FAQItem
                    key={index}
                    question={faq.question}
                    answer={faq.answer}
                    isOpen={openFAQ === index}
                    onClick={() => setOpenFAQ(openFAQ === index ? null : index)}
                  />
                ))}
              </div>
            </FadeIn>
          </div>
        </section>

        {/* Discord Community Section */}
        <section className="py-24 px-6 border-t border-white/5" aria-labelledby="community-heading">
          <div className="max-w-4xl mx-auto">
            <FadeIn>
              <motion.div 
                className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#5865F2]/20 via-[#5865F2]/10 to-transparent border border-[#5865F2]/30 p-8 md:p-12"
                whileHover={{ scale: 1.01 }}
                transition={{ duration: 0.3 }}
              >
                <div className="absolute inset-0 opacity-5" aria-hidden="true">
                  <div className="absolute top-0 right-0 w-96 h-96 bg-[#5865F2] rounded-full blur-[120px]" />
                  <div className="absolute bottom-0 left-0 w-64 h-64 bg-[#5865F2] rounded-full blur-[100px]" />
                </div>

                <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
                  <div className="flex-shrink-0">
                    <div className="h-20 w-20 md:h-24 md:w-24 rounded-2xl bg-[#5865F2] flex items-center justify-center shadow-lg shadow-[#5865F2]/30">
                      <svg 
                        viewBox="0 0 24 24" 
                        className="h-10 w-10 md:h-12 md:w-12 text-white fill-current"
                        aria-hidden="true"
                      >
                        <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"/>
                      </svg>
                    </div>
                  </div>

                  <div className="flex-1 text-center md:text-left">
                    <h2 id="community-heading" className="text-2xl md:text-3xl font-bold text-white mb-3">
                      Join Our Merchant Community
                    </h2>
                    <p className="text-white/60 mb-6 max-w-xl">
                      Connect with fellow entrepreneurs, get exclusive tips, share experiences, and get direct support from the E-COMETS team.
                    </p>
                    <div className="flex flex-col sm:flex-row items-center gap-4 justify-center md:justify-start">
                      <Button 
                        size="lg" 
                        asChild 
                        className="bg-[#5865F2] hover:bg-[#4752C4] text-white font-semibold h-12 px-8 rounded-xl shadow-lg shadow-[#5865F2]/20"
                      >
                        <a href="https://discord.gg/mpNYdF77UF" target="_blank" rel="noopener noreferrer">
                          <MessageCircle className="mr-2 h-5 w-5" aria-hidden="true" />
                          Join Discord Server
                        </a>
                      </Button>
                      <div className="flex items-center gap-2 text-white/50 text-sm">
                        <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" aria-hidden="true" />
                        <span>50+ members online</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="absolute top-4 right-4 text-[#5865F2]/20 text-6xl font-bold" aria-hidden="true">#</div>
              </motion.div>
            </FadeIn>
          </div>
        </section>

        {/* Final CTA */}
        <section className="py-32 px-6 relative overflow-hidden" aria-labelledby="cta-heading">
          <div className="absolute inset-0 bg-gradient-to-r from-[hsl(199,100%,50%)]/10 via-[hsl(199,100%,50%)]/5 to-[hsl(199,100%,50%)]/10" aria-hidden="true" />
          <div className="max-w-4xl mx-auto text-center relative z-10">
            <FadeIn>
              <h2 id="cta-heading" className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-6 tracking-tight">
                Ready to Launch Your Online Store?
              </h2>
              <p className="text-xl text-white/50 mb-10 max-w-2xl mx-auto">
                Join thousands of merchants who chose E-COMETS to power their e-commerce success. Start your free trial today—no credit card required.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                <Button size="lg" asChild className="bg-[hsl(199,100%,50%)] hover:bg-[hsl(199,100%,45%)] text-[hsl(215,50%,6%)] font-semibold h-14 px-10 rounded-xl text-base shadow-lg shadow-[hsl(199,100%,50%)]/20">
                  <Link href="/select-plan">
                    Start Your Free Trial
                    <ArrowRight className="ml-2 h-5 w-5" aria-hidden="true" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" asChild className="border-white/20 text-white hover:bg-white/5 hover:text-white h-14 px-10 rounded-xl text-base bg-transparent">
                  <a href="mailto:sales@ecomets.com">
                    Talk to Sales
                    <ChevronRight className="ml-1 h-5 w-5" aria-hidden="true" />
                  </a>
                </Button>
              </div>
            </FadeIn>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="py-12 px-6 border-t border-white/5" role="contentinfo">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <img src={ecometsLogo as unknown as string} alt="E-COMETS logo" className="h-8 w-8 rounded-lg" />
              <span className="font-medium text-white">E-COMETS</span>
            </div>
            <nav className="flex items-center gap-6 md:gap-8 text-sm text-white/40 flex-wrap justify-center" aria-label="Footer navigation">
              <a href="#features" className="hover:text-white transition-colors">Features</a>
              <a href="#pricing" className="hover:text-white transition-colors">Pricing</a>
              <a href="#testimonials" className="hover:text-white transition-colors">Testimonials</a>
              <a href="#faq" className="hover:text-white transition-colors">FAQ</a>
              <Link href="/docs/ecomets-documentation" className="hover:text-white transition-colors">
                Documentation
              </Link>
              <a href="https://discord.gg/mpNYdF77UF" target="_blank" rel="noopener noreferrer" className="hover:text-[#5865F2] transition-colors flex items-center gap-1.5">
                <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current" aria-hidden="true">
                  <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"/>
                </svg>
                Discord
              </a>
            </nav>
            <p className="text-sm text-white/30">
              © {new Date().getFullYear()} E-COMETS. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}