import { useMemo } from 'react';
import { ThemeConfig } from '@/lib/themes';

interface CustomHtmlProps {
  theme: ThemeConfig;
  htmlContent?: string;
}

// Sanitize HTML to remove script tags and event handlers
function sanitizeHtml(html: string): string {
  // Remove script tags
  let sanitized = html.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
  
  // Remove event handlers (onclick, onload, onerror, etc.)
  sanitized = sanitized.replace(/\s*on\w+\s*=\s*["'][^"']*["']/gi, '');
  sanitized = sanitized.replace(/\s*on\w+\s*=\s*[^\s>]*/gi, '');
  
  // Remove javascript: URLs
  sanitized = sanitized.replace(/href\s*=\s*["']javascript:[^"']*["']/gi, 'href="#"');
  
  return sanitized;
}

export function CustomHtml({ theme, htmlContent }: CustomHtmlProps) {
  const sanitizedContent = useMemo(() => {
    if (!htmlContent) return '';
    return sanitizeHtml(htmlContent);
  }, [htmlContent]);

  if (!htmlContent) {
    return (
      <section className="py-12 px-4">
        <div className="max-w-5xl mx-auto text-center p-8 border-2 border-dashed rounded-xl">
          <p className="text-muted-foreground">Add custom HTML content in page builder settings</p>
        </div>
      </section>
    );
  }

  return (
    <section className="py-6">
      <div 
        className="custom-html-section"
        dangerouslySetInnerHTML={{ __html: sanitizedContent }}
      />
    </section>
  );
}
