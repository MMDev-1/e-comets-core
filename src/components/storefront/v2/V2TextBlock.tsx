// V2 Text Block - Rich text with alignment options
import React from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export interface V2TextBlockProps {
  heading?: string;
  headingSize?: 'sm' | 'md' | 'lg' | 'xl';
  subheading?: string;
  content?: string;
  alignment?: 'left' | 'center' | 'right';
  maxWidth?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  cta?: {
    text: string;
    link: string;
    variant?: 'default' | 'outline' | 'secondary' | 'ghost';
  };
  secondaryCta?: {
    text: string;
    link: string;
    variant?: 'default' | 'outline' | 'secondary' | 'ghost';
  };
  backgroundColor?: 'transparent' | 'muted' | 'primary' | 'secondary';
  paddingY?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

export function V2TextBlock({
  heading,
  headingSize = 'lg',
  subheading,
  content,
  alignment = 'center',
  maxWidth = 'lg',
  cta,
  secondaryCta,
  backgroundColor = 'transparent',
  paddingY = 'lg',
  className,
}: V2TextBlockProps) {
  const alignmentClasses = {
    left: 'text-left items-start',
    center: 'text-center items-center mx-auto',
    right: 'text-right items-end ml-auto',
  };

  const maxWidthClasses = {
    sm: 'max-w-sm',
    md: 'max-w-xl',
    lg: 'max-w-3xl',
    xl: 'max-w-5xl',
    full: 'max-w-full',
  };

  const headingSizeClasses = {
    sm: 'text-xl md:text-2xl',
    md: 'text-2xl md:text-3xl',
    lg: 'text-3xl md:text-4xl lg:text-5xl',
    xl: 'text-4xl md:text-5xl lg:text-6xl',
  };

  const backgroundClasses = {
    transparent: '',
    muted: 'bg-muted',
    primary: 'bg-primary text-primary-foreground',
    secondary: 'bg-secondary text-secondary-foreground',
  };

  const paddingClasses = {
    sm: 'py-6',
    md: 'py-8 md:py-12',
    lg: 'py-12 md:py-16',
    xl: 'py-16 md:py-24',
  };

  const isPrimaryBg = backgroundColor === 'primary';

  return (
    <section
      className={cn(
        paddingClasses[paddingY],
        backgroundClasses[backgroundColor],
        className
      )}
    >
      <div className="container px-4">
        <motion.div
          className={cn(
            'flex flex-col',
            alignmentClasses[alignment],
            maxWidthClasses[maxWidth]
          )}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          {subheading && (
            <motion.span
              className={cn(
                'text-sm font-medium uppercase tracking-wider mb-3',
                isPrimaryBg ? 'text-primary-foreground/80' : 'text-primary'
              )}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.1 }}
            >
              {subheading}
            </motion.span>
          )}

          {heading && (
            <motion.h2
              className={cn(
                'font-bold leading-tight',
                headingSizeClasses[headingSize],
                isPrimaryBg ? 'text-primary-foreground' : 'text-foreground'
              )}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
            >
              {heading}
            </motion.h2>
          )}

          {content && (
            <motion.div
              className={cn(
                'prose prose-lg mt-4',
                isPrimaryBg
                  ? 'prose-invert text-primary-foreground/90'
                  : 'text-muted-foreground'
              )}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.2 }}
              dangerouslySetInnerHTML={{ __html: content }}
            />
          )}

          {(cta || secondaryCta) && (
            <motion.div
              className={cn(
                'flex flex-wrap gap-4 mt-6',
                alignment === 'center' && 'justify-center',
                alignment === 'right' && 'justify-end'
              )}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
            >
              {cta && (
                <Button
                  variant={cta.variant || 'default'}
                  size="lg"
                  asChild
                  className={cn(
                    isPrimaryBg && cta.variant !== 'outline' && 'bg-background text-primary hover:bg-background/90'
                  )}
                >
                  <a href={cta.link}>{cta.text}</a>
                </Button>
              )}
              {secondaryCta && (
                <Button
                  variant={secondaryCta.variant || 'outline'}
                  size="lg"
                  asChild
                  className={cn(
                    isPrimaryBg && 'border-primary-foreground text-primary-foreground hover:bg-primary-foreground/10'
                  )}
                >
                  <a href={secondaryCta.link}>{secondaryCta.text}</a>
                </Button>
              )}
            </motion.div>
          )}
        </motion.div>
      </div>
    </section>
  );
}
