import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface V2HeroSplitProps {
  // Content
  title: string;
  subtitle?: string;
  description?: string;
  
  // Media
  image: string;
  imageAlt?: string;
  
  // CTA
  primaryCta?: {
    text: string;
    href: string;
  };
  secondaryCta?: {
    text: string;
    href: string;
  };
  
  // Features list
  features?: string[];
  
  // Layout
  imagePosition?: 'left' | 'right';
  contentBackground?: string;
  
  className?: string;
}

export function V2HeroSplit({
  title,
  subtitle,
  description,
  image,
  imageAlt = 'Hero image',
  primaryCta,
  secondaryCta,
  features,
  imagePosition = 'right',
  contentBackground,
  className,
}: V2HeroSplitProps) {
  const contentVariants = {
    hidden: { opacity: 0, x: imagePosition === 'right' ? -50 : 50 },
    visible: { 
      opacity: 1, 
      x: 0,
      transition: { duration: 0.6, ease: [0, 0, 0.2, 1] as const }
    },
  };

  const imageVariants = {
    hidden: { opacity: 0, x: imagePosition === 'right' ? 50 : -50 },
    visible: { 
      opacity: 1, 
      x: 0,
      transition: { duration: 0.6, ease: [0, 0, 0.2, 1] as const, delay: 0.2 }
    },
  };

  return (
    <section 
      className={cn(
        'min-h-[80vh] flex items-center',
        className
      )}
      style={{ backgroundColor: contentBackground }}
    >
      <div className="container mx-auto px-4">
        <div className={cn(
          'grid lg:grid-cols-2 gap-8 lg:gap-16 items-center',
          imagePosition === 'left' && 'lg:grid-flow-dense'
        )}>
          {/* Content */}
          <motion.div
            variants={contentVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className={cn(
              'flex flex-col gap-6',
              imagePosition === 'left' && 'lg:col-start-2'
            )}
          >
            {subtitle && (
              <span className="text-sm font-medium uppercase tracking-wider text-primary">
                {subtitle}
              </span>
            )}

            <h1 
              className="text-3xl md:text-4xl lg:text-5xl font-bold leading-tight"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {title}
            </h1>

            {description && (
              <p className="text-lg text-muted-foreground leading-relaxed max-w-lg">
                {description}
              </p>
            )}

            {/* Features */}
            {features && features.length > 0 && (
              <ul className="space-y-3 mt-2">
                {features.map((feature, index) => (
                  <motion.li
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.4 + index * 0.1 }}
                    className="flex items-center gap-3"
                  >
                    <div className="h-2 w-2 rounded-full bg-primary shrink-0" />
                    <span className="text-muted-foreground">{feature}</span>
                  </motion.li>
                ))}
              </ul>
            )}

            {/* CTAs */}
            {(primaryCta || secondaryCta) && (
              <div className="flex flex-wrap gap-4 mt-4">
                {primaryCta && (
                  <Button asChild size="lg" className="min-w-[160px]">
                    <Link to={primaryCta.href}>{primaryCta.text}</Link>
                  </Button>
                )}
                {secondaryCta && (
                  <Button asChild variant="outline" size="lg" className="min-w-[160px]">
                    <Link to={secondaryCta.href}>{secondaryCta.text}</Link>
                  </Button>
                )}
              </div>
            )}
          </motion.div>

          {/* Image */}
          <motion.div
            variants={imageVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className={cn(
              'relative',
              imagePosition === 'left' && 'lg:col-start-1 lg:row-start-1'
            )}
          >
            <div className="relative overflow-hidden rounded-2xl">
              <img
                src={image}
                alt={imageAlt}
                className="w-full h-auto object-cover aspect-[4/5] lg:aspect-[4/3]"
              />
              
              {/* Decorative elements */}
              <div className="absolute -bottom-4 -right-4 w-32 h-32 bg-primary/10 rounded-full -z-10" />
              <div className="absolute -top-4 -left-4 w-24 h-24 bg-secondary/20 rounded-full -z-10" />
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

export default V2HeroSplit;
