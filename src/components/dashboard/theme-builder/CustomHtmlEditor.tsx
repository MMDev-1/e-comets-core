import { useState } from 'react';
import { Code, Eye, EyeOff, AlertTriangle, Copy, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/lib/utils';

interface CustomHtmlEditorProps {
  htmlContent: string;
  cssContent: string;
  onChange: (html: string, css: string) => void;
}

export function CustomHtmlEditor({ htmlContent, cssContent, onChange }: CustomHtmlEditorProps) {
  const [showPreview, setShowPreview] = useState(true);
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'html' | 'css'>('html');

  const handleCopy = async () => {
    const content = activeTab === 'html' ? htmlContent : cssContent;
    await navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Sanitize HTML for preview (basic XSS prevention)
  const sanitizedHtml = htmlContent
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '<!-- script removed -->')
    .replace(/on\w+="[^"]*"/gi, '');

  return (
    <div className="space-y-4">
      <div>
        <h3 className="font-semibold text-sm mb-1 flex items-center gap-2">
          <Code className="h-4 w-4" />
          Custom HTML
        </h3>
        <p className="text-xs text-muted-foreground">
          Add custom code blocks to your pages
        </p>
      </div>

      <Alert>
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription className="text-xs">
          Custom code runs in a sandboxed environment. Inline scripts are removed for security.
        </AlertDescription>
      </Alert>

      <div className="border rounded-lg overflow-hidden bg-card">
        {/* Editor Header */}
        <div className="flex items-center justify-between px-3 py-2 border-b bg-muted/50">
          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'html' | 'css')}>
            <TabsList className="h-7 p-0.5">
              <TabsTrigger value="html" className="h-6 text-xs px-3">HTML</TabsTrigger>
              <TabsTrigger value="css" className="h-6 text-xs px-3">CSS</TabsTrigger>
            </TabsList>
          </Tabs>
          
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              className="h-7 text-xs"
              onClick={handleCopy}
            >
              {copied ? <Check className="h-3 w-3 mr-1" /> : <Copy className="h-3 w-3 mr-1" />}
              {copied ? 'Copied' : 'Copy'}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-7 text-xs"
              onClick={() => setShowPreview(!showPreview)}
            >
              {showPreview ? <EyeOff className="h-3 w-3 mr-1" /> : <Eye className="h-3 w-3 mr-1" />}
              {showPreview ? 'Hide' : 'Show'} Preview
            </Button>
          </div>
        </div>

        {/* Code Editor */}
        <div className={cn('grid', showPreview && 'grid-cols-2')}>
          <div className="border-r">
            {activeTab === 'html' ? (
              <Textarea
                value={htmlContent}
                onChange={(e) => onChange(e.target.value, cssContent)}
                className="min-h-[300px] font-mono text-xs border-0 rounded-none resize-none focus-visible:ring-0"
                placeholder="<div class='my-section'>
  <h2>Custom Section</h2>
  <p>Your content here...</p>
</div>"
              />
            ) : (
              <Textarea
                value={cssContent}
                onChange={(e) => onChange(htmlContent, e.target.value)}
                className="min-h-[300px] font-mono text-xs border-0 rounded-none resize-none focus-visible:ring-0"
                placeholder=".my-section {
  padding: 2rem;
  text-align: center;
}

.my-section h2 {
  font-size: 2rem;
  margin-bottom: 1rem;
}"
              />
            )}
          </div>

          {/* Preview */}
          {showPreview && (
            <div className="bg-white dark:bg-gray-950 min-h-[300px]">
              <div className="p-2 border-b bg-muted/30">
                <span className="text-[10px] text-muted-foreground uppercase tracking-wider">Preview</span>
              </div>
              <div className="p-4">
                <style>{cssContent}</style>
                <div dangerouslySetInnerHTML={{ __html: sanitizedHtml }} />
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Templates */}
      <div className="space-y-2">
        <Label className="text-xs">Quick Templates</Label>
        <div className="grid grid-cols-2 gap-2">
          <Button
            variant="outline"
            size="sm"
            className="text-xs justify-start"
            onClick={() => onChange(
              `<div class="custom-banner">\n  <h2>Special Announcement</h2>\n  <p>Your message here</p>\n</div>`,
              `.custom-banner {\n  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);\n  color: white;\n  padding: 3rem 2rem;\n  text-align: center;\n  border-radius: 0.5rem;\n}\n.custom-banner h2 {\n  font-size: 1.5rem;\n  margin-bottom: 0.5rem;\n}\n.custom-banner p {\n  opacity: 0.9;\n}`
            )}
          >
            📢 Banner Block
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="text-xs justify-start"
            onClick={() => onChange(
              `<div class="feature-grid">\n  <div class="feature">\n    <span class="icon">🚚</span>\n    <h3>Free Shipping</h3>\n    <p>On orders over $50</p>\n  </div>\n  <div class="feature">\n    <span class="icon">↩️</span>\n    <h3>Easy Returns</h3>\n    <p>30-day return policy</p>\n  </div>\n  <div class="feature">\n    <span class="icon">🔒</span>\n    <h3>Secure Checkout</h3>\n    <p>SSL encrypted</p>\n  </div>\n</div>`,
              `.feature-grid {\n  display: grid;\n  grid-template-columns: repeat(3, 1fr);\n  gap: 1.5rem;\n  padding: 2rem;\n}\n.feature {\n  text-align: center;\n  padding: 1.5rem;\n  border: 1px solid #e5e7eb;\n  border-radius: 0.5rem;\n}\n.feature .icon {\n  font-size: 2rem;\n  display: block;\n  margin-bottom: 0.5rem;\n}\n.feature h3 {\n  font-weight: 600;\n  margin-bottom: 0.25rem;\n}\n.feature p {\n  font-size: 0.875rem;\n  color: #6b7280;\n}`
            )}
          >
            🎯 Feature Grid
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="text-xs justify-start"
            onClick={() => onChange(
              `<div class="cta-section">\n  <h2>Ready to get started?</h2>\n  <p>Join thousands of happy customers today.</p>\n  <a href="/shop" class="cta-button">Shop Now</a>\n</div>`,
              `.cta-section {\n  background: #000;\n  color: #fff;\n  padding: 4rem 2rem;\n  text-align: center;\n}\n.cta-section h2 {\n  font-size: 2rem;\n  margin-bottom: 0.5rem;\n}\n.cta-section p {\n  opacity: 0.8;\n  margin-bottom: 1.5rem;\n}\n.cta-button {\n  display: inline-block;\n  background: #fff;\n  color: #000;\n  padding: 0.75rem 2rem;\n  text-decoration: none;\n  font-weight: 600;\n  transition: transform 0.2s;\n}\n.cta-button:hover {\n  transform: scale(1.05);\n}`
            )}
          >
            🎬 CTA Section
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="text-xs justify-start"
            onClick={() => onChange(
              `<div class="testimonial-card">\n  <p class="quote">"This product changed my life! Highly recommended."</p>\n  <div class="author">\n    <strong>Jane Doe</strong>\n    <span>Verified Buyer</span>\n  </div>\n</div>`,
              `.testimonial-card {\n  background: #f9fafb;\n  padding: 2rem;\n  border-radius: 1rem;\n  max-width: 500px;\n  margin: 0 auto;\n}\n.quote {\n  font-size: 1.125rem;\n  font-style: italic;\n  margin-bottom: 1rem;\n  line-height: 1.6;\n}\n.author {\n  display: flex;\n  flex-direction: column;\n}\n.author strong {\n  font-weight: 600;\n}\n.author span {\n  font-size: 0.875rem;\n  color: #6b7280;\n}`
            )}
          >
            💬 Testimonial
          </Button>
        </div>
      </div>
    </div>
  );
}
