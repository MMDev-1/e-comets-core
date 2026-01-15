import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef, useEffect, useState } from 'react';
import { 
  ArrowRight, Check, ChevronRight,
  Store, CreditCard, BarChart3, Package, Users, 
  Layout, Sparkles, Globe, Zap, Shield, Quote,
  Play, Star, TrendingUp, Clock, Layers
} from 'lucide-react';
import ecometsLogo from '@/assets/ecomets-logo.jpeg';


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

export default function Index() {
  const { user, loading } = useAuth();
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"]
  });
  const heroOpacity = useTransform(scrollYProgress, [0, 1], [1, 0]);
  const heroScale = useTransform(scrollYProgress, [0, 1], [1, 0.95]);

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
      description: '7 industry-optimized themes designed by experts for maximum conversion.',
      highlight: 'Conversion-focused'
    },
    { 
      icon: CreditCard, 
      title: 'Secure Payments', 
      description: 'Accept credit cards, digital wallets, and local payments with Stripe.',
      highlight: 'PCI Compliant'
    },
    { 
      icon: Package, 
      title: 'Smart Inventory', 
      description: 'Real-time stock tracking, variants, and automated low-stock alerts.',
      highlight: 'Automated'
    },
    { 
      icon: BarChart3, 
      title: 'Business Analytics', 
      description: 'Comprehensive dashboards with sales metrics and growth tracking.',
      highlight: 'Data-driven'
    },
    { 
      icon: Layout, 
      title: 'Visual Page Builder', 
      description: 'Drag-and-drop editor to customize every page without code.',
      highlight: 'No-code'
    },
    { 
      icon: Sparkles, 
      title: 'AI-Powered Content', 
      description: 'Generate product descriptions, banners, and marketing copy instantly.',
      highlight: 'AI-assisted'
    },
  ];

  const showcaseImages = [
    { 
      image: 'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=600&h=400&fit=crop',
      title: 'Fashion Store',
      revenue: '$45K/mo'
    },
    { 
      image: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=600&h=400&fit=crop',
      title: 'Beauty Brand',
      revenue: '$32K/mo'
    },
    { 
      image: 'https://images.unsplash.com/photo-1468495244123-6c6c332eeece?w=600&h=400&fit=crop',
      title: 'Electronics',
      revenue: '$78K/mo'
    },
    { 
      image: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=600&h=400&fit=crop',
      title: 'Home & Living',
      revenue: '$28K/mo'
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
      name: 'Starter', 
      price: '$29', 
      description: 'For new businesses',
      features: ['1 Store', '100 Products', 'Basic Themes', 'Email Support'],
    },
    { 
      name: 'Growth', 
      price: '$79', 
      description: 'For scaling businesses',
      features: ['3 Stores', 'Unlimited Products', 'All Themes', 'AI Features', 'Priority Support'],
      popular: true
    },
    { 
      name: 'Enterprise', 
      price: '$299', 
      description: 'For established brands',
      features: ['Unlimited Stores', 'White Label', 'API Access', 'Dedicated Manager'],
    },
  ];

  return (
    <div className="min-h-screen bg-[hsl(215,50%,6%)]">
      {/* Navigation */}
      <motion.nav 
        className="fixed top-0 left-0 right-0 z-50 bg-[hsl(215,50%,6%)]/80 backdrop-blur-xl border-b border-white/5"
        initial={{ y: -80 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <img src={ecometsLogo} alt="E-COMETS" className="h-9 w-9 rounded-lg" />
            <span className="font-semibold text-lg text-white tracking-tight">E-COMETS</span>
          </Link>
          
          <div className="hidden md:flex items-center gap-10">
            {['Features', 'Testimonials', 'Pricing'].map((item) => (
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
                <Link to="/dashboard">Dashboard</Link>
              </Button>
            ) : (
              <>
                <Button variant="ghost" asChild className="text-white/60 hover:text-white hover:bg-white/5 hidden sm:flex h-10">
                  <Link to="/auth">Log in</Link>
                </Button>
                <Button asChild className="bg-[hsl(199,100%,50%)] hover:bg-[hsl(199,100%,45%)] text-[hsl(215,50%,6%)] font-medium h-10 px-5 rounded-lg">
                  <Link to="/auth">Start Free</Link>
                </Button>
              </>
            )}
          </div>
        </div>
      </motion.nav>

      {/* Hero Section - Immersive */}
      <section ref={heroRef} className="relative min-h-screen flex items-center pt-16 overflow-hidden">
        {/* Animated Background */}
        <div className="absolute inset-0">
          <div className="absolute top-1/4 left-1/4 w-[600px] h-[600px] bg-[hsl(199,100%,50%)]/10 rounded-full blur-[150px] animate-pulse" />
          <div className="absolute bottom-1/4 right-1/4 w-[400px] h-[400px] bg-[hsl(199,100%,50%)]/5 rounded-full blur-[120px] animate-pulse" style={{ animationDelay: '1s' }} />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-[hsl(199,100%,50%)]/5 rounded-full blur-[200px]" />
        </div>

        {/* Grid Pattern */}
        <div 
          className="absolute inset-0 opacity-[0.02]" 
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
                <div className="h-2 w-2 rounded-full bg-[hsl(199,100%,50%)] animate-pulse" />
                <span className="text-sm font-medium text-[hsl(199,100%,50%)]">Now with AI-powered content generation</span>
              </motion.div>

              <motion.h1
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.1 }}
                className="text-5xl sm:text-6xl lg:text-7xl font-bold text-white leading-[1.05] tracking-tight mb-6"
              >
                Launch your store.
                <br />
                <span className="text-[hsl(199,100%,50%)]">Scale your empire.</span>
              </motion.h1>

              <motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="text-xl text-white/50 max-w-lg mb-10 leading-relaxed"
              >
                The all-in-one commerce platform that turns your idea into a thriving online business. Build, sell, and grow—all in one place.
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
                className="flex flex-col sm:flex-row gap-4 mb-4"
              >
                <Button size="lg" asChild className="bg-[hsl(199,100%,50%)] hover:bg-[hsl(199,100%,45%)] text-[hsl(215,50%,6%)] font-semibold h-14 px-8 rounded-xl text-base shadow-lg shadow-[hsl(199,100%,50%)]/20">
                  <Link to="/auth">
                    Start Free Trial
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
                <Button size="lg" variant="outline" asChild className="border-white/20 text-white hover:bg-white/5 hover:text-white h-14 px-8 rounded-xl text-base bg-transparent">
                  <a href="#demo">
                    <Play className="mr-2 h-5 w-5" />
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
                <a 
                  href="/store/demo" 
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-[hsl(199,100%,50%)] hover:text-[hsl(199,100%,60%)] text-sm font-medium transition-colors group"
                >
                  <Store className="h-4 w-4" />
                  Explore Live Demo Store
                  <ChevronRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                </a>
              </motion.div>

              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.4 }}
                className="flex items-center gap-8"
              >
                <div className="flex -space-x-3">
                  {[
                    'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=40&h=40&fit=crop&crop=face',
                    'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=40&h=40&fit=crop&crop=face',
                    'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=40&h=40&fit=crop&crop=face',
                    'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=40&h=40&fit=crop&crop=face',
                  ].map((src, i) => (
                    <img 
                      key={i}
                      src={src} 
                      alt="" 
                      className="h-10 w-10 rounded-full border-2 border-[hsl(215,50%,6%)] object-cover"
                    />
                  ))}
                </div>
                <div>
                  <div className="flex items-center gap-1 mb-1">
                    {[...Array(5)].map((_, i) => (
                      <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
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
            >
              <div className="relative">
                {/* Main Dashboard Preview - Abstract Commerce Visual */}
                <div className="relative rounded-2xl overflow-hidden border border-white/10 shadow-2xl shadow-black/50 bg-gradient-to-br from-[hsl(215,45%,12%)] to-[hsl(215,45%,8%)] p-8">
                  {/* Abstract Grid Pattern */}
                  <div className="absolute inset-0 opacity-20" style={{
                    backgroundImage: 'linear-gradient(hsl(199,100%,50%) 1px, transparent 1px), linear-gradient(90deg, hsl(199,100%,50%) 1px, transparent 1px)',
                    backgroundSize: '40px 40px'
                  }} />
                  
                  {/* Central Store Icon */}
                  <div className="relative flex flex-col items-center justify-center py-12">
                    <div className="h-24 w-24 rounded-2xl bg-gradient-to-br from-[hsl(199,100%,50%)] to-[hsl(199,100%,40%)] flex items-center justify-center shadow-lg shadow-[hsl(199,100%,50%)]/30 mb-6">
                      <Store className="h-12 w-12 text-white" />
                    </div>
                    <div className="text-center">
                      <h3 className="text-2xl font-bold text-white mb-2">Your Store</h3>
                      <p className="text-white/50 text-sm">Launches in minutes</p>
                    </div>
                    
                    {/* Orbiting Elements */}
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

      {/* Trusted Partners Section */}
      <section className="py-12 px-6 border-y border-white/5">
        <div className="max-w-7xl mx-auto">
          <FadeIn className="text-center mb-8">
            <p className="text-sm text-white/40 uppercase tracking-wider font-medium">Powered by trusted integrations</p>
          </FadeIn>
          <div className="flex flex-wrap items-center justify-center gap-8 md:gap-16">
            {/* Stripe */}
            <FadeIn delay={0.1} className="flex items-center gap-2 opacity-60 hover:opacity-100 transition-opacity">
              <svg className="h-8" viewBox="0 0 60 25" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M59.64 14.28C59.64 9.15 56.78 5.36 52.16 5.36C47.54 5.36 44.12 9.15 44.12 14.28C44.12 20.1 48.07 23.2 53.07 23.2C55.52 23.2 57.38 22.68 58.79 21.96V18.25C57.38 18.97 55.79 19.41 53.77 19.41C51.85 19.41 50.15 18.77 49.91 16.53H59.58C59.58 16.28 59.64 15.01 59.64 14.28ZM49.85 13.19C49.85 10.97 51.19 9.88 52.16 9.88C53.11 9.88 54.39 10.97 54.39 13.19H49.85Z" fill="white"/>
                <path d="M38.23 5.36C36.29 5.36 35.05 6.22 34.35 6.82L34.1 5.62H29.23V28L34.5 26.89V21.13C35.22 21.63 36.26 22.35 38.17 22.35C42.02 22.35 45.5 19.27 45.5 13.61C45.48 8.47 41.95 5.36 38.23 5.36ZM37 18.63C35.72 18.63 34.97 18.21 34.5 17.69V10.18C35.02 9.6 35.82 9.22 37 9.22C38.93 9.22 40.21 11.22 40.21 13.91C40.21 16.68 38.95 18.63 37 18.63Z" fill="white"/>
                <path d="M24.94 4.57L30.22 3.44V0L24.94 1.12V4.57Z" fill="white"/>
                <path d="M30.22 5.62H24.94V22.08H30.22V5.62Z" fill="white"/>
                <path d="M21.15 7.07L20.84 5.62H16.05V22.08H21.31V11.24C22.5 9.69 24.5 10 25.12 10.18V5.62C24.46 5.42 22.34 5.06 21.15 7.07Z" fill="white"/>
                <path d="M10.52 2.18L5.36 3.28L5.34 17.95C5.34 20.47 7.25 22.35 9.77 22.35C11.17 22.35 12.19 22.11 12.75 21.83V18.04C12.21 18.24 10.5 18.76 10.5 16.24V9.54H12.75V5.62H10.5V2.18H10.52Z" fill="white"/>
                <path d="M0 10.2C0 9.47 0.59 9.16 1.58 9.16C3 9.16 4.8 9.58 6.22 10.32V5.88C4.68 5.26 3.16 5.02 1.58 5.02C-1.29 5.02 -3.11 6.6 -3.11 9.58C-3.11 14.08 3.07 13.29 3.07 15.27C3.07 16.14 2.34 16.43 1.29 16.43C-0.25 16.43 -2.23 15.83 -3.79 14.97V19.47C-2.05 20.23 -0.29 20.57 1.29 20.57C4.24 20.57 6.18 19.05 6.18 16.02C6.14 11.18 0 12.13 0 10.2Z" fill="white" transform="translate(3.11, 0)"/>
              </svg>
            </FadeIn>
            {/* Visa */}
            <FadeIn delay={0.2} className="flex items-center opacity-60 hover:opacity-100 transition-opacity">
              <svg className="h-6" viewBox="0 0 48 16" fill="white" xmlns="http://www.w3.org/2000/svg">
                <path d="M19.5 0.5L16.8 15.5H13.3L16 0.5H19.5ZM33.3 10.1L35.1 4.9L36.2 10.1H33.3ZM37.2 15.5H40.5L37.6 0.5H34.6C33.8 0.5 33.1 1 32.8 1.7L27.2 15.5H31.1L31.8 13.5H36.7L37.2 15.5ZM28.8 10.6C28.8 6.5 23.2 6.3 23.2 4.5C23.2 3.9 23.8 3.3 25 3.1C25.6 3 27.2 2.9 28.9 3.7L29.5 0.9C28.6 0.6 27.5 0.2 26 0.2C22.3 0.2 19.8 2.1 19.7 4.9C19.7 6.9 21.5 8.1 22.9 8.8C24.3 9.5 24.8 10 24.8 10.6C24.7 11.5 23.7 12 22.6 12C20.8 12 19.7 11.5 18.8 11.1L18.2 14C19.2 14.4 20.9 14.8 22.7 14.8C26.6 14.9 28.8 13 28.8 10.6ZM14 0.5L8.3 15.5H4.3L1.6 3.3C1.4 2.5 1.2 2.2 0.5 1.8C-0.6 1.2 -0.1 0.9 0 0.5H6.6C7.5 0.5 8.2 1.1 8.4 2L9.9 10.1L13.8 0.5H14Z"/>
              </svg>
            </FadeIn>
            {/* Mastercard */}
            <FadeIn delay={0.3} className="flex items-center opacity-60 hover:opacity-100 transition-opacity">
              <svg className="h-8" viewBox="0 0 40 25" fill="none" xmlns="http://www.w3.org/2000/svg">
                <circle cx="14" cy="12.5" r="10" fill="#EB001B"/>
                <circle cx="26" cy="12.5" r="10" fill="#F79E1B"/>
                <path d="M20 5.5C22.1 7.1 23.5 9.6 23.5 12.5C23.5 15.4 22.1 17.9 20 19.5C17.9 17.9 16.5 15.4 16.5 12.5C16.5 9.6 17.9 7.1 20 5.5Z" fill="#FF5F00"/>
              </svg>
            </FadeIn>
            {/* PayPal */}
            <FadeIn delay={0.4} className="flex items-center opacity-60 hover:opacity-100 transition-opacity">
              <svg className="h-6" viewBox="0 0 80 20" fill="white" xmlns="http://www.w3.org/2000/svg">
                <path d="M30.2 6.7H26.5C26.3 6.7 26.1 6.9 26 7.1L24.6 16.2C24.5 16.4 24.7 16.5 24.9 16.5H26.7C26.9 16.5 27.1 16.3 27.2 16.1L27.6 13.5C27.7 13.3 27.9 13.1 28.1 13.1H29.3C31.8 13.1 33.2 11.9 33.6 9.5C33.8 8.4 33.6 7.6 33.1 7C32.5 6.8 31.5 6.7 30.2 6.7ZM30.6 9.7C30.4 11.1 29.3 11.1 28.3 11.1H27.7L28.1 8.7C28.1 8.6 28.2 8.5 28.4 8.5H28.6C29.3 8.5 30 8.5 30.4 8.9C30.6 9.1 30.7 9.4 30.6 9.7Z"/>
                <path d="M42.6 9.6H40.8C40.6 9.6 40.5 9.7 40.5 9.8L40.4 10.4L40.3 10.2C39.9 9.6 39 9.4 38.1 9.4C36 9.4 34.2 11 33.9 13.2C33.7 14.3 34 15.4 34.6 16.1C35.2 16.8 36 17.1 37 17.1C38.6 17.1 39.5 16.1 39.5 16.1L39.4 16.7C39.3 16.9 39.5 17 39.7 17H41.3C41.5 17 41.7 16.8 41.8 16.6L42.8 9.9C42.9 9.8 42.8 9.6 42.6 9.6ZM40.1 13.3C39.9 14.3 39.1 15 38 15C37.5 15 37.1 14.8 36.8 14.5C36.5 14.2 36.4 13.7 36.5 13.2C36.7 12.2 37.5 11.5 38.6 11.5C39.1 11.5 39.5 11.7 39.8 12C40.1 12.3 40.2 12.8 40.1 13.3Z"/>
                <path d="M52.4 9.6H50.5C50.3 9.6 50.2 9.7 50.1 9.9L48.1 12.8L47.2 10C47.1 9.8 46.9 9.6 46.7 9.6H44.9C44.7 9.6 44.5 9.8 44.6 10L46.3 15.3L44.7 17.6C44.5 17.8 44.7 18.1 44.9 18.1H46.8C47 18.1 47.1 18 47.2 17.9L52.7 10.1C52.8 9.8 52.6 9.6 52.4 9.6Z"/>
                <path d="M59.9 6.7H56.2C56 6.7 55.8 6.9 55.7 7.1L54.3 16.2C54.2 16.4 54.4 16.5 54.6 16.5H56.5C56.6 16.5 56.8 16.4 56.8 16.2L57.3 13.5C57.4 13.3 57.6 13.1 57.8 13.1H59C61.5 13.1 62.9 11.9 63.3 9.5C63.5 8.4 63.3 7.6 62.8 7C62.2 6.8 61.2 6.7 59.9 6.7ZM60.3 9.7C60.1 11.1 59 11.1 58 11.1H57.4L57.8 8.7C57.8 8.6 57.9 8.5 58.1 8.5H58.3C59 8.5 59.7 8.5 60.1 8.9C60.3 9.1 60.4 9.4 60.3 9.7Z"/>
                <path d="M72.3 9.6H70.5C70.3 9.6 70.2 9.7 70.2 9.8L70.1 10.4L70 10.2C69.6 9.6 68.7 9.4 67.8 9.4C65.7 9.4 63.9 11 63.6 13.2C63.4 14.3 63.7 15.4 64.3 16.1C64.9 16.8 65.7 17.1 66.7 17.1C68.3 17.1 69.2 16.1 69.2 16.1L69.1 16.7C69 16.9 69.2 17 69.4 17H71C71.2 17 71.4 16.8 71.5 16.6L72.5 9.9C72.6 9.8 72.5 9.6 72.3 9.6ZM69.8 13.3C69.6 14.3 68.8 15 67.7 15C67.2 15 66.8 14.8 66.5 14.5C66.2 14.2 66.1 13.7 66.2 13.2C66.4 12.2 67.2 11.5 68.3 11.5C68.8 11.5 69.2 11.7 69.5 12C69.8 12.3 69.9 12.8 69.8 13.3Z"/>
                <path d="M74.1 7L72.6 16.2C72.5 16.4 72.7 16.5 72.9 16.5H74.5C74.7 16.5 74.9 16.3 75 16.1L76.4 7C76.5 6.8 76.3 6.7 76.1 6.7H74.4C74.2 6.7 74.1 6.8 74.1 7Z"/>
              </svg>
            </FadeIn>
            {/* Apple Pay */}
            <FadeIn delay={0.5} className="flex items-center opacity-60 hover:opacity-100 transition-opacity">
              <svg className="h-6" viewBox="0 0 50 20" fill="white" xmlns="http://www.w3.org/2000/svg">
                <path d="M9.4 3.1C8.7 4 7.6 4.6 6.6 4.5C6.5 3.5 7 2.4 7.6 1.6C8.3 0.7 9.4 0.1 10.3 0C10.4 1.1 10 2.2 9.4 3.1ZM10.3 4.8C8.8 4.7 7.5 5.6 6.8 5.6C6 5.6 4.9 4.8 3.6 4.9C2 4.9 0.5 5.7 -0.3 7.1C-2 9.8 -0.7 13.9 0.9 16.1C1.7 17.2 2.6 18.4 3.9 18.3C5.1 18.3 5.6 17.5 7.1 17.5C8.6 17.5 9 18.3 10.3 18.3C11.6 18.3 12.4 17.2 13.2 16.1C14.1 14.8 14.5 13.6 14.5 13.5C14.5 13.5 12 12.5 12 9.6C12 7.1 14 5.9 14.1 5.9C12.8 4 10.9 4.8 10.3 4.8Z" transform="translate(0.3, 0)"/>
                <path d="M22.6 1.3V18.2H25.5V12.5H29.6C33.3 12.5 35.8 10 35.8 6.9C35.8 3.8 33.4 1.3 29.7 1.3H22.6ZM25.5 3.8H28.8C31.2 3.8 32.8 5.2 32.8 6.9C32.8 8.6 31.2 10.1 28.8 10.1H25.5V3.8Z"/>
                <path d="M41.9 18.4C44.1 18.4 46.1 17.3 47 15.5H47.1V18.2H49.8V9.4C49.8 6.3 47.4 4.3 43.8 4.3C40.4 4.3 37.9 6.3 37.8 9H40.5C40.7 7.7 41.9 6.8 43.7 6.8C45.8 6.8 47 7.8 47 9.4V10.6L43.2 10.8C39.6 11 37.6 12.6 37.6 15.1C37.6 17.6 39.5 18.4 41.9 18.4ZM42.6 16.1C40.8 16.1 40.3 15.3 40.3 14.4C40.3 13.3 41.4 12.7 43.4 12.6L47 12.4V13.6C47 15.1 45.3 16.1 42.6 16.1Z"/>
              </svg>
            </FadeIn>
            {/* Google Pay */}
            <FadeIn delay={0.6} className="flex items-center opacity-60 hover:opacity-100 transition-opacity">
              <svg className="h-6" viewBox="0 0 56 22" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M26.3 11V21H23.6V1H30.3C32 1 33.4 1.5 34.5 2.6C35.6 3.7 36.2 5 36.2 6.5C36.2 8.1 35.6 9.4 34.5 10.5C33.4 11.5 32 12 30.3 12H26.3V11ZM26.3 3.5V9.5H30.4C31.4 9.5 32.2 9.2 32.8 8.5C33.4 7.9 33.7 7.2 33.7 6.5C33.7 5.7 33.4 5 32.8 4.4C32.2 3.8 31.4 3.5 30.4 3.5H26.3Z" fill="white"/>
                <path d="M42 7C43.9 7 45.4 7.5 46.5 8.6C47.6 9.7 48.1 11.1 48.1 12.9V21H45.5V19.1H45.4C44.4 20.6 43 21.3 41.3 21.3C39.8 21.3 38.6 20.9 37.6 20C36.6 19.1 36.1 18 36.1 16.7C36.1 15.3 36.6 14.2 37.7 13.3C38.8 12.5 40.2 12 42 12C43.6 12 44.9 12.3 45.8 12.9V12.4C45.8 11.5 45.5 10.7 44.8 10.1C44.1 9.5 43.3 9.2 42.3 9.2C40.8 9.2 39.7 9.8 38.9 11L36.6 9.6C37.8 7.9 39.6 7 42 7ZM38.7 16.8C38.7 17.4 39 17.9 39.5 18.3C40 18.7 40.6 18.9 41.4 18.9C42.5 18.9 43.5 18.5 44.3 17.7C45.1 16.9 45.5 16 45.5 15C44.7 14.4 43.6 14 42.1 14C40.9 14 40 14.3 39.3 14.8C38.6 15.4 38.7 16 38.7 16.8Z" fill="white"/>
                <path d="M56 7.3L49.4 22.8H46.6L49 17.7L44.3 7.3H47.2L50.4 15L53.2 7.3H56Z" fill="white"/>
                <path d="M18.2 10.2C18.2 9.6 18.2 9 18.1 8.4H9.3V11.8H14.3C14.1 12.9 13.5 13.9 12.5 14.5V16.8H15.5C17.2 15.3 18.2 12.9 18.2 10.2Z" fill="#4285F4"/>
                <path d="M9.3 19C11.7 19 13.7 18.2 15.5 16.8L12.5 14.5C11.7 15 10.6 15.4 9.3 15.4C7 15.4 5 13.9 4.3 11.8H1.2V14.2C2.9 17.4 5.9 19 9.3 19Z" fill="#34A853"/>
                <path d="M4.3 11.8C4 10.7 4 9.5 4.3 8.4V6H1.2C-0.1 8.3 -0.1 11.9 1.2 14.2L4.3 11.8Z" fill="#FBBC04"/>
                <path d="M9.3 4.8C10.7 4.8 12 5.3 13 6.3L15.5 3.9C13.7 2.2 11.6 1.3 9.3 1.3C5.9 1.3 2.9 2.9 1.2 6L4.3 8.4C5 6.3 7 4.8 9.3 4.8Z" fill="#EA4335"/>
              </svg>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 px-6 border-b border-white/5">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <FadeIn key={stat.label} delay={index * 0.1} className="text-center">
                <div className="inline-flex items-center justify-center h-14 w-14 rounded-xl bg-[hsl(199,100%,50%)]/10 mb-4">
                  <stat.icon className="h-6 w-6 text-[hsl(199,100%,50%)]" />
                </div>
                <p className="text-4xl font-bold text-white mb-2">{stat.value}</p>
                <p className="text-sm text-white/50">{stat.label}</p>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* Showcase Section */}
      <section className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <FadeIn className="text-center max-w-3xl mx-auto mb-16">
            <p className="text-[hsl(199,100%,50%)] font-medium text-sm mb-4 tracking-wide uppercase">Success Stories</p>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-6 tracking-tight">
              Powering stores across every industry
            </h2>
            <p className="text-lg text-white/50">
              From fashion to electronics, see what's possible with E-COMETS.
            </p>
          </FadeIn>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {showcaseImages.map((item, index) => (
              <FadeIn key={item.title} delay={index * 0.1}>
                <motion.div
                  className="group relative aspect-[4/3] rounded-2xl overflow-hidden cursor-pointer"
                  whileHover={{ y: -8 }}
                  transition={{ duration: 0.3 }}
                >
                  <img 
                    src={item.image} 
                    alt={item.title}
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-5">
                    <p className="text-white font-semibold mb-1">{item.title}</p>
                    <p className="text-[hsl(199,100%,50%)] text-sm font-medium">{item.revenue}</p>
                  </div>
                </motion.div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-24 px-6 border-t border-white/5">
        <div className="max-w-7xl mx-auto">
          <FadeIn className="max-w-3xl mb-16">
            <p className="text-[hsl(199,100%,50%)] font-medium text-sm mb-4 tracking-wide uppercase">Platform Features</p>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-6 tracking-tight">
              Everything you need to dominate online
            </h2>
            <p className="text-lg text-white/50">
              A complete suite of tools designed for modern commerce. No technical skills required.
            </p>
          </FadeIn>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <FadeIn key={feature.title} delay={index * 0.08}>
                <motion.div 
                  className="p-8 rounded-2xl bg-gradient-to-br from-white/[0.03] to-transparent border border-white/5 hover:border-[hsl(199,100%,50%)]/30 transition-all h-full group"
                  whileHover={{ y: -4 }}
                >
                  <div className="flex items-start justify-between mb-6">
                    <div className="h-12 w-12 rounded-xl bg-[hsl(199,100%,50%)]/10 flex items-center justify-center group-hover:bg-[hsl(199,100%,50%)]/20 transition-colors">
                      <feature.icon className="h-6 w-6 text-[hsl(199,100%,50%)]" />
                    </div>
                    <span className="text-xs font-medium text-[hsl(199,100%,50%)] px-2 py-1 rounded-full bg-[hsl(199,100%,50%)]/10">
                      {feature.highlight}
                    </span>
                  </div>
                  <h3 className="text-xl font-semibold text-white mb-3">{feature.title}</h3>
                  <p className="text-white/50 leading-relaxed">{feature.description}</p>
                </motion.div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* Capabilities Row */}
      <section className="py-16 px-6 border-y border-white/5 bg-white/[0.01]">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            {capabilities.map((cap, index) => (
              <FadeIn key={cap.title} delay={index * 0.05} className="text-center">
                <div className="h-12 w-12 rounded-xl bg-white/5 flex items-center justify-center mx-auto mb-4">
                  <cap.icon className="h-5 w-5 text-[hsl(199,100%,50%)]" />
                </div>
                <h3 className="font-medium text-white text-sm mb-1">{cap.title}</h3>
                <p className="text-xs text-white/40">{cap.description}</p>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section id="testimonials" className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <FadeIn className="text-center max-w-3xl mx-auto mb-16">
            <p className="text-[hsl(199,100%,50%)] font-medium text-sm mb-4 tracking-wide uppercase">Client Success</p>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-6 tracking-tight">
              Trusted by growing businesses
            </h2>
            <p className="text-lg text-white/50">
              See how leading brands are scaling with E-COMETS.
            </p>
          </FadeIn>

          <div className="grid lg:grid-cols-3 gap-8">
            {testimonials.map((testimonial, index) => (
              <FadeIn key={testimonial.name} delay={index * 0.12}>
                <div className="p-8 rounded-2xl bg-gradient-to-br from-white/[0.03] to-transparent border border-white/5 h-full flex flex-col">
                  <Quote className="h-10 w-10 text-[hsl(199,100%,50%)]/20 mb-6" />
                  <p className="text-white/80 text-lg leading-relaxed mb-8 flex-1">
                    "{testimonial.text}"
                  </p>
                  <div className="flex items-center gap-2 mb-6">
                    <TrendingUp className="h-4 w-4 text-green-400" />
                    <span className="text-green-400 font-semibold">{testimonial.revenue}</span>
                  </div>
                  <div className="flex items-center gap-4 pt-6 border-t border-white/5">
                    <img 
                      src={testimonial.image} 
                      alt={testimonial.name}
                      className="h-12 w-12 rounded-full object-cover"
                    />
                    <div>
                      <p className="font-medium text-white">{testimonial.name}</p>
                      <p className="text-sm text-white/40">{testimonial.role}</p>
                    </div>
                  </div>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-24 px-6 border-t border-white/5">
        <div className="max-w-7xl mx-auto">
          <FadeIn className="text-center max-w-3xl mx-auto mb-16">
            <p className="text-[hsl(199,100%,50%)] font-medium text-sm mb-4 tracking-wide uppercase">Pricing</p>
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-6 tracking-tight">
              Invest in your growth
            </h2>
            <p className="text-lg text-white/50">
              Start free, scale as you grow. No hidden fees, cancel anytime.
            </p>
          </FadeIn>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {pricingPlans.map((plan, index) => (
              <FadeIn key={plan.name} delay={index * 0.1}>
                <motion.div 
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
                  <ul className="space-y-4 mb-8 flex-1">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-center gap-3 text-white/70">
                        <Check className="h-5 w-5 text-[hsl(199,100%,50%)] flex-shrink-0" />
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
                    <Link to="/auth">Get Started</Link>
                  </Button>
                </motion.div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-32 px-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-[hsl(199,100%,50%)]/10 via-[hsl(199,100%,50%)]/5 to-[hsl(199,100%,50%)]/10" />
        <div className="max-w-4xl mx-auto text-center relative z-10">
          <FadeIn>
            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-6 tracking-tight">
              Ready to build your empire?
            </h2>
            <p className="text-xl text-white/50 mb-10 max-w-2xl mx-auto">
              Join the merchants who chose E-COMETS to power their success. Start your free trial today.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button size="lg" asChild className="bg-[hsl(199,100%,50%)] hover:bg-[hsl(199,100%,45%)] text-[hsl(215,50%,6%)] font-semibold h-14 px-10 rounded-xl text-base shadow-lg shadow-[hsl(199,100%,50%)]/20">
                <Link to="/auth">
                  Start Your Free Trial
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild className="border-white/20 text-white hover:bg-white/5 hover:text-white h-14 px-10 rounded-xl text-base bg-transparent">
                <a href="mailto:sales@ecomets.com">
                  Talk to Sales
                  <ChevronRight className="ml-1 h-5 w-5" />
                </a>
              </Button>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 border-t border-white/5">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <img src={ecometsLogo} alt="E-COMETS" className="h-8 w-8 rounded-lg" />
              <span className="font-medium text-white">E-COMETS</span>
            </div>
            <div className="flex items-center gap-8 text-sm text-white/40">
              <a href="#features" className="hover:text-white transition-colors">Features</a>
              <a href="#pricing" className="hover:text-white transition-colors">Pricing</a>
              <a href="#testimonials" className="hover:text-white transition-colors">Testimonials</a>
              <Link to="/auth" className="hover:text-white transition-colors">Sign In</Link>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t border-white/5 text-center text-sm text-white/30">
            <p>© {new Date().getFullYear()} E-COMETS. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
