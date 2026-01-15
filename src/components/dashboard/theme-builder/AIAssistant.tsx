import { useState } from 'react';
import { Sparkles, Lock, Wand2, FileText, Palette, Layout, LayoutGrid, Zap, AlertCircle, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Progress } from '@/components/ui/progress';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { cn } from '@/lib/utils';

interface AIAssistantProps {
  hasAIAccess: boolean;
  aiRequestsUsed: number;
  aiRequestsLimit: number;
  aiResetDate: string;
  onUpgrade: () => void;
  onGenerateSection: (prompt: string) => Promise<void>;
  onImproveLayout: (prompt: string) => Promise<void>;
  onRewriteContent: (prompt: string) => Promise<void>;
  onSuggestBranding: () => Promise<void>;
}

interface AIActionCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  onClick: () => void;
  disabled?: boolean;
}

function AIActionCard({ icon, title, description, onClick, disabled }: AIActionCardProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'flex items-start gap-3 p-4 rounded-lg border text-left transition-all w-full',
        disabled 
          ? 'opacity-50 cursor-not-allowed bg-muted' 
          : 'hover:border-primary hover:bg-primary/5 bg-card'
      )}
    >
      <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-violet-500 to-purple-600 flex items-center justify-center text-white shrink-0">
        {icon}
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-medium text-sm">{title}</p>
        <p className="text-xs text-muted-foreground mt-0.5">{description}</p>
      </div>
      <ArrowRight className="h-4 w-4 text-muted-foreground shrink-0 mt-1" />
    </button>
  );
}

export function AIAssistant({
  hasAIAccess,
  aiRequestsUsed,
  aiRequestsLimit,
  aiResetDate,
  onUpgrade,
  onGenerateSection,
  onImproveLayout,
  onRewriteContent,
  onSuggestBranding,
}: AIAssistantProps) {
  const [prompt, setPrompt] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [activeAction, setActiveAction] = useState<string | null>(null);

  const remainingRequests = aiRequestsLimit - aiRequestsUsed;
  const usagePercent = (aiRequestsUsed / aiRequestsLimit) * 100;
  const isLimitReached = remainingRequests <= 0;

  const handleAction = async (action: string, handler: (prompt: string) => Promise<void>) => {
    if (isLimitReached || !hasAIAccess) return;
    
    setActiveAction(action);
    setIsLoading(true);
    try {
      await handler(prompt);
    } finally {
      setIsLoading(false);
      setActiveAction(null);
    }
  };

  // Locked state for users without AI access
  if (!hasAIAccess) {
    return (
      <div className="space-y-4">
        <div>
          <h3 className="font-semibold text-sm mb-1 flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-violet-500" />
            AI Assistant
          </h3>
          <p className="text-xs text-muted-foreground">
            Generate sections, improve layouts, and more
          </p>
        </div>

        <Card className="border-dashed">
          <CardContent className="pt-6">
            <div className="text-center space-y-4">
              <div className="h-16 w-16 rounded-full bg-gradient-to-br from-violet-500/20 to-purple-600/20 flex items-center justify-center mx-auto">
                <Lock className="h-8 w-8 text-violet-500" />
              </div>
              <div>
                <h4 className="font-semibold">AI Features Locked</h4>
                <p className="text-sm text-muted-foreground mt-1">
                  Upgrade to Grow plan to unlock AI-powered design assistance
                </p>
              </div>
              <Button onClick={onUpgrade} className="bg-gradient-to-r from-violet-500 to-purple-600 text-white">
                <Sparkles className="h-4 w-4 mr-2" />
                Upgrade to Unlock AI
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <h3 className="font-semibold text-sm mb-1 flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-violet-500" />
          AI Assistant
        </h3>
        <p className="text-xs text-muted-foreground">
          Generate sections, improve layouts, and more
        </p>
      </div>

      {/* Usage Stats */}
      <Card>
        <CardContent className="pt-4 pb-3">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium">AI Requests</span>
            <span className="text-xs text-muted-foreground">
              {aiRequestsUsed} / {aiRequestsLimit} used
            </span>
          </div>
          <Progress value={usagePercent} className="h-2" />
          <p className="text-[10px] text-muted-foreground mt-2">
            Resets on {new Date(aiResetDate).toLocaleDateString()}
          </p>
        </CardContent>
      </Card>

      {isLimitReached && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="text-xs">
            You've reached your AI request limit. Upgrade for more requests.
          </AlertDescription>
        </Alert>
      )}

      <ScrollArea className="h-[calc(100vh-450px)]">
        <div className="space-y-4 pr-4">
          {/* Prompt Input */}
          <div className="space-y-2">
            <Textarea
              placeholder="Describe what you want AI to help with..."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="min-h-[80px] text-sm resize-none"
              disabled={isLimitReached}
            />
            <p className="text-[10px] text-muted-foreground">
              Each action consumes 1 AI request. Preview actions are free.
            </p>
          </div>

          {/* AI Actions */}
          <div className="space-y-2">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
              Quick Actions
            </p>
            
            <AIActionCard
              icon={<LayoutGrid className="h-5 w-5" />}
              title="Generate Section"
              description="Create a new section based on your description"
              onClick={() => handleAction('generate', onGenerateSection)}
              disabled={isLimitReached || isLoading}
            />

            <AIActionCard
              icon={<Layout className="h-5 w-5" />}
              title="Improve Layout"
              description="Optimize your current layout for conversions"
              onClick={() => handleAction('improve', onImproveLayout)}
              disabled={isLimitReached || isLoading}
            />

            <AIActionCard
              icon={<FileText className="h-5 w-5" />}
              title="Rewrite Content"
              description="Improve headings, descriptions, and CTAs"
              onClick={() => handleAction('rewrite', onRewriteContent)}
              disabled={isLimitReached || isLoading}
            />

            <AIActionCard
              icon={<Palette className="h-5 w-5" />}
              title="Suggest Branding"
              description="Get color and typography recommendations"
              onClick={() => handleAction('branding', async () => { await onSuggestBranding(); })}
              disabled={isLimitReached || isLoading}
            />
          </div>

          {/* Enterprise Features Teaser */}
          <Card className="bg-gradient-to-br from-violet-500/5 to-purple-600/5 border-violet-200">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <Zap className="h-4 w-4 text-violet-500" />
                Enterprise AI
              </CardTitle>
            </CardHeader>
            <CardContent className="pb-4">
              <ul className="text-xs text-muted-foreground space-y-1">
                <li>• Full page regeneration</li>
                <li>• Conversion optimization</li>
                <li>• Business-specific tuning</li>
                <li>• Priority processing</li>
              </ul>
              <Button variant="outline" size="sm" className="mt-3 text-xs" onClick={onUpgrade}>
                Learn More
              </Button>
            </CardContent>
          </Card>
        </div>
      </ScrollArea>
    </div>
  );
}
