// High-converting Theme Showcase Component for Landing Page
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { 
  ArrowRight, Store, Sparkles, Eye, 
  ShoppingBag, Palette, Zap, Star
} from 'lucide-react';
import { THEME_DISPLAY_CONFIG, ALL_THEME_IDS } from '@/themes/themeMapping';
import { ThemeId } from '@/themes/types';

// Theme showcase data with compelling visuals and stats
const THEME_SHOWCASE_DATA: Record<ThemeId, {
  image: string;
  gradient: string;
  stats: { label: string; value: string }[];
  features: string[];
}> = {
  fashion: {
    image: 'https://images.unsplash.com/photo-1441984904996-e0b6ba687e04?w=800&h=600&fit=crop',
    gradient: 'from-purple-600 to-pink-500',
    stats: [
      { label: 'Avg. Conversion', value: '4.2%' },
      { label: 'Lookbook Views', value: '+180%' },
    ],
    features: ['Shoppable Lookbooks', 'Size Guide AI', 'Virtual Try-On Ready'],
  },
  cosmetics: {
    image: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=800&h=600&fit=crop',
    gradient: 'from-pink-500 to-rose-400',
    stats: [
      { label: 'Shade Match Rate', value: '92%' },
      { label: 'Return Rate', value: '-45%' },
    ],
    features: ['Shade Finder', 'Before/After Gallery', 'Ingredient Scanner'],
  },
  electronics: {
    image: 'https://images.unsplash.com/photo-1468495244123-6c6c332eeece?w=800&h=600&fit=crop',
    gradient: 'from-blue-600 to-cyan-500',
    stats: [
      { label: 'Comparison Uses', value: '78%' },
      { label: 'Cart Value', value: '+35%' },
    ],
    features: ['Spec Comparison', 'Compatibility Checker', 'Tech Support Chat'],
  },
  food: {
    image: 'https://images.unsplash.com/photo-1498837167922-ddd27525d352?w=800&h=600&fit=crop',
    gradient: 'from-green-500 to-emerald-400',
    stats: [
      { label: 'Repeat Orders', value: '68%' },
      { label: 'Subscription Rate', value: '42%' },
    ],
    features: ['Recipe Cards', 'Nutrition Facts', 'Subscription Boxes'],
  },
  health: {
    image: 'https://images.unsplash.com/photo-1515377905703-c4788e51af15?w=800&h=600&fit=crop',
    gradient: 'from-teal-500 to-cyan-400',
    stats: [
      { label: 'Trust Score', value: '96%' },
      { label: 'Avg. Order', value: '$128' },
    ],
    features: ['Wellness Quiz', 'Ingredient Transparency', 'Subscription Plans'],
  },
  home: {
    image: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?w=800&h=600&fit=crop',
    gradient: 'from-amber-500 to-orange-400',
    stats: [
      { label: 'Room Planner', value: '3D' },
      { label: 'Avg. Cart', value: '$340' },
    ],
    features: ['Room Visualizer', 'Style Quiz', 'Bulk Discounts'],
  },
  toys: {
    image: 'https://images.unsplash.com/photo-1558060370-d644479cb6f7?w=800&h=600&fit=crop',
    gradient: 'from-orange-500 to-yellow-400',
    stats: [
      { label: 'Gift Finder', value: 'AI' },
      { label: 'Parent Trust', value: '98%' },
    ],
    features: ['Age-Based Filters', 'Safety Badges', 'Gift Registry'],
  },
};

export function ThemeShowcase() {
  const [activeTheme, setActiveTheme] = useState<ThemeId>('fashion');
  const activeConfig = THEME_DISPLAY_CONFIG[activeTheme];
  const activeData = THEME_SHOWCASE_DATA[activeTheme];

  return (
    <section className="py-24 px-6 border-t border-white/5 overflow-hidden">
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <motion.div 
          className="text-center max-w-3xl mx-auto mb-16"
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
        >
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[hsl(199,100%,50%)]/10 border border-[hsl(199,100%,50%)]/20 mb-6">
            <Palette className="h-4 w-4 text-[hsl(199,100%,50%)]" />
            <span className="text-sm font-medium text-[hsl(199,100%,50%)]">7 Industry-Optimized Themes</span>
          </div>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white mb-6 tracking-tight">
            Themes built to <span className="text-[hsl(199,100%,50%)]">convert</span>
          </h2>
          <p className="text-lg text-white/50">
            Each theme is meticulously designed for its industry, featuring specialized components 
            and conversion-optimized layouts inspired by the world's top brands.
          </p>
        </motion.div>

        {/* Theme Selector Pills */}
        <div className="flex flex-wrap justify-center gap-3 mb-12">
          {ALL_THEME_IDS.map((themeId) => {
            const config = THEME_DISPLAY_CONFIG[themeId];
            const isActive = activeTheme === themeId;
            return (
              <motion.button
                key={themeId}
                onClick={() => setActiveTheme(themeId)}
                className={`
                  px-5 py-2.5 rounded-full text-sm font-medium transition-all flex items-center gap-2
                  ${isActive 
                    ? 'bg-[hsl(199,100%,50%)] text-[hsl(215,50%,6%)] shadow-lg shadow-[hsl(199,100%,50%)]/20' 
                    : 'bg-white/5 text-white/70 hover:bg-white/10 hover:text-white border border-white/10'
                  }
                `}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <span>{config.emoji}</span>
                <span>{config.name.split(' ')[0]}</span>
              </motion.button>
            );
          })}
        </div>

        {/* Active Theme Showcase */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTheme}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center"
          >
            {/* Theme Preview Card */}
            <div className="relative group">
              <div className={`absolute -inset-4 bg-gradient-to-br ${activeData.gradient} opacity-20 blur-2xl rounded-3xl transition-opacity group-hover:opacity-30`} />
              <div className="relative rounded-2xl overflow-hidden border border-white/10 shadow-2xl">
                {/* Browser Chrome */}
                <div className="bg-[hsl(215,45%,10%)] px-4 py-3 flex items-center gap-3 border-b border-white/5">
                  <div className="flex gap-1.5">
                    <div className="h-3 w-3 rounded-full bg-red-500/60" />
                    <div className="h-3 w-3 rounded-full bg-yellow-500/60" />
                    <div className="h-3 w-3 rounded-full bg-green-500/60" />
                  </div>
                  <div className="flex-1 bg-white/5 rounded-md px-3 py-1.5 text-xs text-white/40 font-mono">
                    yourstore.ecomets.app
                  </div>
                </div>
                
                {/* Theme Preview Image */}
                <div className="relative aspect-[4/3] overflow-hidden">
                  <img 
                    src={activeData.image} 
                    alt={`${activeConfig.name} theme preview - Professional e-commerce storefront design for ${activeConfig.name.toLowerCase()} businesses`}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                  
                  {/* Overlay Stats */}
                  <div className="absolute bottom-0 left-0 right-0 p-6">
                    <div className="flex gap-4">
                      {activeData.stats.map((stat) => (
                        <div key={stat.label} className="bg-black/40 backdrop-blur-sm rounded-lg px-4 py-2">
                          <p className="text-2xl font-bold text-white">{stat.value}</p>
                          <p className="text-xs text-white/60">{stat.label}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* Floating Feature Badge */}
              <motion.div 
                className="absolute -right-4 top-1/4 bg-[hsl(215,45%,12%)] rounded-xl p-3 border border-white/10 shadow-xl"
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 3, repeat: Infinity }}
              >
                <div className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-[hsl(199,100%,50%)]" />
                  <span className="text-sm font-medium text-white">AI-Powered</span>
                </div>
              </motion.div>
            </div>

            {/* Theme Details */}
            <div className="lg:pl-8">
              <div className="flex items-center gap-3 mb-4">
                <span className="text-4xl">{activeConfig.emoji}</span>
                <div>
                  <h3 className="text-2xl font-bold text-white">{activeConfig.name}</h3>
                  <p className="text-white/50 text-sm">Inspired by {activeConfig.inspiration.join(', ')}</p>
                </div>
              </div>

              <p className="text-white/60 text-lg mb-8">
                {activeConfig.description}
              </p>

              {/* Feature List */}
              <div className="space-y-4 mb-8">
                <p className="text-sm font-medium text-white/40 uppercase tracking-wide">Industry-Specific Features</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {activeData.features.map((feature) => (
                    <div 
                      key={feature}
                      className="flex items-center gap-3 bg-white/5 rounded-lg px-4 py-3 border border-white/5"
                    >
                      <div className="h-2 w-2 rounded-full bg-[hsl(199,100%,50%)]" />
                      <span className="text-sm text-white/80">{feature}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Trust Indicators */}
              <div className="flex items-center gap-6 mb-8 py-4 border-y border-white/5">
                <div className="flex items-center gap-2">
                  <Store className="h-4 w-4 text-[hsl(199,100%,50%)]" />
                  <span className="text-sm text-white/60">50+ stores using this theme</span>
                </div>
                <div className="flex items-center gap-1">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-4 w-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
              </div>

              {/* CTAs */}
              <div className="flex flex-col sm:flex-row gap-4">
                <Button 
                  size="lg" 
                  asChild 
                  className="bg-[hsl(199,100%,50%)] hover:bg-[hsl(199,100%,45%)] text-[hsl(215,50%,6%)] font-semibold h-12 px-6 rounded-xl"
                >
                  <Link to="/select-plan">
                    <ShoppingBag className="mr-2 h-5 w-5" />
                    Start with {activeConfig.name.split(' ')[0]}
                  </Link>
                </Button>
                <Button 
                  size="lg" 
                  variant="outline" 
                  asChild 
                  className="border-white/20 text-white hover:bg-white/5 hover:text-white h-12 px-6 rounded-xl bg-transparent"
                >
                  <Link to="/store/oleum-perfumes">
                    <Eye className="mr-2 h-5 w-5" />
                    Preview Demo Store
                  </Link>
                </Button>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Bottom Feature Grid - Quick Overview of All Themes */}
        <motion.div 
          className="mt-20 pt-16 border-t border-white/5"
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
        >
          <div className="text-center mb-10">
            <h3 className="text-xl font-semibold text-white mb-2">All Themes at a Glance</h3>
            <p className="text-white/50">Click any theme above to explore its features</p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
            {ALL_THEME_IDS.map((themeId) => {
              const config = THEME_DISPLAY_CONFIG[themeId];
              const data = THEME_SHOWCASE_DATA[themeId];
              const isActive = activeTheme === themeId;
              
              return (
                <motion.button
                  key={themeId}
                  onClick={() => setActiveTheme(themeId)}
                  className={`
                    relative rounded-xl overflow-hidden aspect-[3/4] group cursor-pointer
                    ${isActive ? 'ring-2 ring-[hsl(199,100%,50%)] ring-offset-2 ring-offset-[hsl(215,50%,6%)]' : ''}
                  `}
                  whileHover={{ y: -4 }}
                >
                  <img 
                    src={data.image} 
                    alt={`${config.name} - E-COMETS theme for ${config.name.split(' ')[0].toLowerCase()} online stores`}
                    loading="lazy"
                    className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-3 text-center">
                    <span className="text-2xl mb-1 block">{config.emoji}</span>
                    <span className="text-xs font-medium text-white">{config.name.split(' ')[0]}</span>
                  </div>
                  {isActive && (
                    <div className="absolute top-2 right-2">
                      <Zap className="h-4 w-4 text-[hsl(199,100%,50%)]" />
                    </div>
                  )}
                </motion.button>
              );
            })}
          </div>
        </motion.div>
      </div>
    </section>
  );
}
