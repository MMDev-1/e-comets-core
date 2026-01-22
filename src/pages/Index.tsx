import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/useAuth';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';
import { 
  ArrowRight, Check, ChevronRight,
  Store, CreditCard, BarChart3, Package, Users, 
  Layout, Sparkles, Globe, Zap, Shield, Quote,
  Play, Star, TrendingUp, Clock, Layers, MessageCircle
} from 'lucide-react';
import ecometsLogo from '@/assets/ecomets-logo.jpeg';
import { PLANS, getPlanFeaturesList, PlanId } from '@/lib/planConfig';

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

  // Use centralized plan config for pricing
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
                  <Link to="/select-plan">Start Free</Link>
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
                  <Link to="/select-plan">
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
                    <Link to={`/select-plan?plan=${plan.id}`}>Get Started</Link>
                  </Button>
                </motion.div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* Discord Community Section */}
      <section className="py-24 px-6 border-t border-white/5">
        <div className="max-w-4xl mx-auto">
          <FadeIn>
            <motion.div 
              className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#5865F2]/20 via-[#5865F2]/10 to-transparent border border-[#5865F2]/30 p-8 md:p-12"
              whileHover={{ scale: 1.01 }}
              transition={{ duration: 0.3 }}
            >
              {/* Discord Brand Background Pattern */}
              <div className="absolute inset-0 opacity-5">
                <div className="absolute top-0 right-0 w-96 h-96 bg-[#5865F2] rounded-full blur-[120px]" />
                <div className="absolute bottom-0 left-0 w-64 h-64 bg-[#5865F2] rounded-full blur-[100px]" />
              </div>

              <div className="relative z-10 flex flex-col md:flex-row items-center gap-8">
                {/* Discord Icon */}
                <div className="flex-shrink-0">
                  <div className="h-20 w-20 md:h-24 md:w-24 rounded-2xl bg-[#5865F2] flex items-center justify-center shadow-lg shadow-[#5865F2]/30">
                    <svg 
                      viewBox="0 0 24 24" 
                      className="h-10 w-10 md:h-12 md:w-12 text-white fill-current"
                    >
                      <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"/>
                    </svg>
                  </div>
                </div>

                {/* Content */}
                <div className="flex-1 text-center md:text-left">
                  <h3 className="text-2xl md:text-3xl font-bold text-white mb-3">
                    Join Our Merchant Community
                  </h3>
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
                        <MessageCircle className="mr-2 h-5 w-5" />
                        Join Discord Server
                      </a>
                    </Button>
                    <div className="flex items-center gap-2 text-white/50 text-sm">
                      <div className="h-2 w-2 rounded-full bg-green-500 animate-pulse" />
                      <span>50+ members online</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Decorative elements */}
              <div className="absolute top-4 right-4 text-[#5865F2]/20 text-6xl font-bold">#</div>
            </motion.div>
          </FadeIn>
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
                <Link to="/select-plan">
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
            <div className="flex items-center gap-6 md:gap-8 text-sm text-white/40 flex-wrap justify-center">
              <a href="#features" className="hover:text-white transition-colors">Features</a>
              <a href="#pricing" className="hover:text-white transition-colors">Pricing</a>
              <a href="#testimonials" className="hover:text-white transition-colors">Testimonials</a>
              <a href="https://discord.gg/mpNYdF77UF" target="_blank" rel="noopener noreferrer" className="hover:text-[#5865F2] transition-colors flex items-center gap-1.5">
                <svg viewBox="0 0 24 24" className="h-4 w-4 fill-current">
                  <path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z"/>
                </svg>
                Discord
              </a>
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
