'use client';
import { useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import { trackEvent } from '@/hooks/useFacebookPixel';
import { 
  Sparkles, Zap, Check, X, ArrowRight, 
  MessageSquare, ShoppingBag, CreditCard, 
  Clock, Smartphone, Link2, Store,
  TrendingUp, Instagram, Quote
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

export default function InstagramLanding() {
  // Track ViewContent event for Facebook Pixel
  useEffect(() => {
    trackEvent('ViewContent', {
      content_name: 'Instagram to Website Landing Page',
      content_category: 'Landing Page',
      content_type: 'page',
    });
  }, []);

  const stats = [
    { value: '15 min', label: 'Average Build Time' },
    { value: '300%', label: 'Sales Increase' },
    { value: '$0', label: 'Setup Cost' },
    { value: '24/7', label: 'Always Online' },
  ];

  const painPoints = [
    { icon: MessageSquare, text: 'Orders lost in DMs', stat: '47% of inquiries never convert' },
    { icon: ShoppingBag, text: 'No product catalog', stat: 'Customers struggle to browse' },
    { icon: CreditCard, text: 'Manual payments', stat: 'No secure checkout' },
    { icon: Clock, text: 'Hours replying to messages', stat: 'Time you could spend growing' },
  ];

  const howItWorks = [
    { step: '01', title: 'Describe your business', description: 'Tell us what you sell and your brand style' },
    { step: '02', title: 'AI builds everything', description: 'Pages, products, and professional design' },
    { step: '03', title: 'Share and sell', description: 'Add your link to bio and start selling' },
  ];

  const features = [
    { icon: Link2, title: 'Bio Link Store', description: 'One link for your entire product catalog' },
    { icon: Smartphone, title: 'Mobile-First Design', description: 'Perfect on every phone and device' },
    { icon: Sparkles, title: 'AI Content', description: 'Auto-generated product descriptions' },
    { icon: CreditCard, title: 'Real Checkout', description: 'Secure payments with Stripe' },
    { icon: Store, title: 'Professional Look', description: 'Build instant customer trust' },
    { icon: Zap, title: 'Instant Updates', description: 'Edit anything without developers' },
  ];

  const testimonials = [
    { 
      name: 'Maya Khalil', 
      role: 'Fashion Boutique, Beirut', 
      text: 'I went from managing 50+ DMs daily to having a real online store. My sales doubled in the first month.',
      image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=120&h=120&fit=crop&crop=face',
      revenue: '+$8K/month'
    },
    { 
      name: 'Ahmad Nassar', 
      role: 'Electronics Seller, Tripoli', 
      text: 'Built my store in under 20 minutes. No more lost orders, no more payment confusion. This changed everything.',
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=120&h=120&fit=crop&crop=face',
      revenue: '+$15K/month'
    },
    { 
      name: 'Layla Hanna', 
      role: 'Beauty Products, Jounieh', 
      text: 'My customers finally trust my brand. The professional website made all the difference in conversion rates.',
      image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=120&h=120&fit=crop&crop=face',
      revenue: '+$6K/month'
    },
  ];

  const comparison = [
    { feature: 'Setup Time', instagram: 'Ongoing work', ecomets: '15 minutes' },
    { feature: 'Cost', instagram: 'Free but limited', ecomets: 'From $29/month' },
    { feature: 'Product Catalog', instagram: 'Posts only', ecomets: 'Full store' },
    { feature: 'Checkout', instagram: 'None', ecomets: 'Secure payments' },
    { feature: 'Customer Trust', instagram: 'Limited', ecomets: 'Professional' },
    { feature: 'Order Management', instagram: 'DMs', ecomets: 'Dashboard' },
  ];

  return (
    <div className="min-h-screen bg-[hsl(215,50%,6%)]">
      {/* Navigation */}
      <motion.nav 
        className="fixed top-0 left-0 right-0 z-50 bg-[hsl(215,50%,6%)]/90 backdrop-blur-lg border-b border-[hsl(199,100%,50%)]/10"
        initial={{ y: -80 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.4 }}
      >
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3">
            <img src={ecometsLogo as unknown as string} alt="E-COMETS" className="h-9 w-9 rounded-lg" />
            <span className="font-semibold text-lg text-white tracking-tight">E-COMETS</span>
          </Link>
          
          <div className="flex items-center gap-4">
            <Button variant="ghost" asChild className="text-[hsl(210,20%,70%)] hover:text-white hover:bg-white/5 hidden sm:flex h-10">
              <Link href="/merchant/auth?mode=signin">Log in</Link>
            </Button>
            <Button asChild className="bg-[hsl(199,100%,50%)] hover:bg-[hsl(199,100%,45%)] text-[hsl(215,50%,6%)] font-medium h-10 px-5 rounded-lg">
              <Link href="/select-plan?source=instagram">Get Started</Link>
            </Button>
          </div>
        </div>
      </motion.nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-3xl">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#E1306C]/10 border border-[#E1306C]/20 mb-8"
            >
              <Instagram className="h-4 w-4 text-[#E1306C]" />
              <span className="text-xs font-medium text-[#E1306C]">For Instagram Sellers</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1 }}
              className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-[1.1] tracking-tight mb-6"
            >
              Still selling only on Instagram?{' '}
              <span className="text-[hsl(199,100%,50%)]">There's a better way.</span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.2 }}
              className="text-lg text-[hsl(210,20%,60%)] max-w-xl mb-10 leading-relaxed"
            >
              Stop losing sales in DMs. Build a professional online store in minutes with AI. 
              No coding, no developers, no hassle.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.3 }}
              className="flex flex-col sm:flex-row gap-4 mb-10"
            >
              <Button size="lg" asChild className="bg-[hsl(199,100%,50%)] hover:bg-[hsl(199,100%,45%)] text-[hsl(215,50%,6%)] font-semibold h-12 px-8 rounded-lg">
                <Link href="/select-plan?source=instagram">
                  Build My Store with AI
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
            </motion.div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.4 }}
              className="flex flex-wrap gap-6 text-sm text-[hsl(210,20%,55%)]"
            >
              {['Free to start', 'Ready in 15 minutes', 'No credit card'].map((text) => (
                <div key={text} className="flex items-center gap-2">
                  <Check className="h-4 w-4 text-[hsl(199,100%,50%)]" />
                  <span>{text}</span>
                </div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 px-6 border-y border-[hsl(210,20%,15%)]">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <FadeIn key={stat.label} delay={index * 0.1} className="text-center">
                <p className="text-3xl sm:text-4xl font-bold text-white mb-2">{stat.value}</p>
                <p className="text-sm text-[hsl(210,20%,55%)]">{stat.label}</p>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* Problem Section */}
      <section className="py-24 px-6">
        <div className="max-w-7xl mx-auto">
          <FadeIn className="max-w-2xl mb-16">
            <p className="text-red-400 font-medium text-sm mb-4 tracking-wide uppercase">The Problem</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4 tracking-tight">
              Instagram is great for reach. Not for sales.
            </h2>
            <p className="text-[hsl(210,20%,60%)] text-lg leading-relaxed">
              Every day you lose potential customers because DMs aren't a checkout.
            </p>
          </FadeIn>

          <div className="grid sm:grid-cols-2 gap-6 mb-12">
            {painPoints.map((point, index) => (
              <FadeIn key={point.text} delay={index * 0.08}>
                <div className="p-6 rounded-xl bg-[hsl(215,45%,10%)] border border-red-500/20 flex gap-5">
                  <div className="h-11 w-11 rounded-lg bg-red-500/10 flex items-center justify-center flex-shrink-0">
                    <point.icon className="h-5 w-5 text-red-400" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-white mb-1">{point.text}</h3>
                    <p className="text-sm text-red-400/80">{point.stat}</p>
                  </div>
                </div>
              </FadeIn>
            ))}
          </div>

          <FadeIn>
            <div className="p-8 rounded-xl bg-[hsl(199,100%,50%)]/5 border border-[hsl(199,100%,50%)]/20 text-center max-w-2xl mx-auto">
              <p className="text-xl text-[hsl(210,20%,70%)] mb-2">You don't need a developer.</p>
              <p className="text-2xl font-bold text-[hsl(199,100%,50%)]">You need AI.</p>
            </div>
          </FadeIn>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-24 px-6 border-t border-[hsl(210,20%,15%)]">
        <div className="max-w-7xl mx-auto">
          <FadeIn className="text-center max-w-2xl mx-auto mb-16">
            <p className="text-[hsl(199,100%,50%)] font-medium text-sm mb-4 tracking-wide uppercase">How It Works</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4 tracking-tight">
              From Instagram to website in 3 steps
            </h2>
          </FadeIn>

          <div className="grid md:grid-cols-3 gap-8">
            {howItWorks.map((step, index) => (
              <FadeIn key={step.step} delay={index * 0.12}>
                <div className="text-center">
                  <div className="inline-flex items-center justify-center h-14 w-14 rounded-full bg-[hsl(199,100%,50%)]/10 border border-[hsl(199,100%,50%)]/30 text-[hsl(199,100%,50%)] font-bold text-lg mb-6">
                    {step.step}
                  </div>
                  <h3 className="text-xl font-semibold text-white mb-3">{step.title}</h3>
                  <p className="text-[hsl(210,20%,55%)]">{step.description}</p>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>


      {/* Features */}
      <section className="py-24 px-6 border-t border-[hsl(210,20%,15%)]">
        <div className="max-w-7xl mx-auto">
          <FadeIn className="max-w-2xl mb-16">
            <p className="text-[hsl(199,100%,50%)] font-medium text-sm mb-4 tracking-wide uppercase">Features</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4 tracking-tight">
              Built specifically for Instagram sellers
            </h2>
            <p className="text-[hsl(210,20%,60%)] text-lg leading-relaxed">
              Everything you need to convert followers into paying customers.
            </p>
          </FadeIn>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <FadeIn key={feature.title} delay={index * 0.08}>
                <div className="p-6 rounded-xl bg-[hsl(215,45%,10%)] border border-[hsl(210,20%,15%)] hover:border-[hsl(199,100%,50%)]/30 transition-colors">
                  <div className="h-11 w-11 rounded-lg bg-[hsl(199,100%,50%)]/10 flex items-center justify-center mb-5">
                    <feature.icon className="h-5 w-5 text-[hsl(199,100%,50%)]" />
                  </div>
                  <h3 className="font-semibold text-white mb-2">{feature.title}</h3>
                  <p className="text-sm text-[hsl(210,20%,55%)]">{feature.description}</p>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* Comparison */}
      <section className="py-24 px-6 border-t border-[hsl(210,20%,15%)]">
        <div className="max-w-4xl mx-auto">
          <FadeIn className="text-center mb-16">
            <p className="text-[hsl(199,100%,50%)] font-medium text-sm mb-4 tracking-wide uppercase">Comparison</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4 tracking-tight">
              Instagram Only vs. E-COMETS
            </h2>
          </FadeIn>

          <FadeIn>
            <div className="rounded-xl border border-[hsl(210,20%,15%)] overflow-hidden">
              <div className="grid grid-cols-3 bg-[hsl(215,45%,12%)] p-4 border-b border-[hsl(210,20%,15%)]">
                <div className="text-sm font-medium text-[hsl(210,20%,55%)]">Feature</div>
                <div className="text-sm font-medium text-[hsl(210,20%,55%)] text-center">Instagram Only</div>
                <div className="text-sm font-medium text-[hsl(199,100%,50%)] text-center">E-COMETS</div>
              </div>
              {comparison.map((row, index) => (
                <div key={row.feature} className={`grid grid-cols-3 p-4 ${index !== comparison.length - 1 ? 'border-b border-[hsl(210,20%,15%)]' : ''}`}>
                  <div className="text-sm text-white">{row.feature}</div>
                  <div className="text-sm text-[hsl(210,20%,50%)] text-center flex items-center justify-center gap-2">
                    <X className="h-4 w-4 text-red-400" />
                    {row.instagram}
                  </div>
                  <div className="text-sm text-white text-center flex items-center justify-center gap-2">
                    <Check className="h-4 w-4 text-[hsl(199,100%,50%)]" />
                    {row.ecomets}
                  </div>
                </div>
              ))}
            </div>
          </FadeIn>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-24 px-6 border-t border-[hsl(210,20%,15%)]">
        <div className="max-w-7xl mx-auto">
          <FadeIn className="text-center max-w-2xl mx-auto mb-16">
            <p className="text-[hsl(199,100%,50%)] font-medium text-sm mb-4 tracking-wide uppercase">Success Stories</p>
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4 tracking-tight">
              Instagram sellers who made the switch
            </h2>
          </FadeIn>

          <div className="grid lg:grid-cols-3 gap-6">
            {testimonials.map((testimonial, index) => (
              <FadeIn key={testimonial.name} delay={index * 0.12}>
                <div className="p-8 rounded-xl bg-[hsl(215,45%,10%)] border border-[hsl(210,20%,15%)] h-full flex flex-col">
                  <Quote className="h-8 w-8 text-[hsl(199,100%,50%)]/30 mb-6" />
                  <p className="text-[hsl(210,20%,75%)] leading-relaxed mb-6 flex-1">
                    "{testimonial.text}"
                  </p>
                  <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-green-500/10 text-green-400 text-xs font-medium mb-6 w-fit">
                    <TrendingUp className="h-3.5 w-3.5" />
                    {testimonial.revenue}
                  </div>
                  <div className="flex items-center gap-4 pt-6 border-t border-[hsl(210,20%,15%)]">
                    <img 
                      src={testimonial.image} 
                      alt={testimonial.name}
                      className="h-12 w-12 rounded-full object-cover"
                    />
                    <div>
                      <p className="font-medium text-white">{testimonial.name}</p>
                      <p className="text-sm text-[hsl(210,20%,50%)]">{testimonial.role}</p>
                    </div>
                  </div>
                </div>
              </FadeIn>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-24 px-6 border-t border-[hsl(210,20%,15%)]">
        <div className="max-w-7xl mx-auto text-center">
          <FadeIn>
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-6 tracking-tight">
              Ready to upgrade from Instagram?
            </h2>
            <p className="text-lg text-[hsl(210,20%,60%)] mb-10 max-w-xl mx-auto">
              Join sellers who turned their Instagram into a real business with E-COMETS.
            </p>
            <Button size="lg" asChild className="bg-[hsl(199,100%,50%)] hover:bg-[hsl(199,100%,45%)] text-[hsl(215,50%,6%)] font-semibold h-12 px-8 rounded-lg">
              <Link href="/select-plan?source=instagram">
                Build My Store Now
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </FadeIn>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 border-t border-[hsl(210,20%,15%)]">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-3">
              <img src={ecometsLogo as unknown as string} alt="E-COMETS" className="h-8 w-8 rounded-lg" />
              <span className="font-medium text-white">E-COMETS</span>
            </div>
            <div className="flex items-center gap-8 text-sm text-[hsl(210,20%,50%)]">
              <Link href="/" className="hover:text-white transition-colors">Home</Link>
              <Link href="/merchant/auth?mode=signin" className="hover:text-white transition-colors">Sign In</Link>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t border-[hsl(210,20%,12%)] text-center text-sm text-[hsl(210,20%,40%)]">
            <p>© {new Date().getFullYear()} E-COMETS. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
