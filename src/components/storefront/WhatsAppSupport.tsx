import { useState } from 'react';
import { MessageCircle, X } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface WhatsAppWidgetSettings {
  enabled?: boolean;
  position?: 'bottom-right' | 'bottom-left';
  buttonColor?: string;
  welcomeMessage?: string;
  responseTime?: string;
  headerTitle?: string;
}

interface WhatsAppSupportProps {
  whatsappNumber: string;
  storeName?: string;
  defaultMessage?: string;
  widgetSettings?: WhatsAppWidgetSettings;
}

export function WhatsAppSupport({ 
  whatsappNumber, 
  storeName = "our store", 
  defaultMessage,
  widgetSettings 
}: WhatsAppSupportProps) {
  const [isOpen, setIsOpen] = useState(false);

  // Merge with defaults
  const settings: Required<WhatsAppWidgetSettings> = {
    enabled: widgetSettings?.enabled ?? true,
    position: widgetSettings?.position ?? 'bottom-right',
    buttonColor: widgetSettings?.buttonColor ?? '#25D366',
    welcomeMessage: widgetSettings?.welcomeMessage ?? 'Have questions? Chat with us on WhatsApp for quick support!',
    responseTime: widgetSettings?.responseTime ?? 'Typically replies within minutes',
    headerTitle: widgetSettings?.headerTitle ?? 'Customer Support',
  };

  const message = defaultMessage || `Hello! I have a question about ${storeName}.`;

  const openWhatsApp = () => {
    if (!whatsappNumber) return;
    
    // Format number - remove spaces, dashes, and ensure it starts with country code
    const formattedNumber = whatsappNumber.replace(/[\s-]/g, '').replace(/^\+/, '');
    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${formattedNumber}?text=${encodedMessage}`;
    
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  };

  if (!whatsappNumber || !settings.enabled) {
    return null;
  }

  const positionClasses = settings.position === 'bottom-left' 
    ? 'left-6' 
    : 'right-6';

  return (
    <>
      {/* Floating WhatsApp Button */}
      <div className={`fixed bottom-6 ${positionClasses} z-50`}>
        {isOpen && (
          <div className="mb-4 bg-card border border-border rounded-xl shadow-xl p-4 w-72 animate-in slide-in-from-bottom-2">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <div 
                  className="w-10 h-10 rounded-full flex items-center justify-center"
                  style={{ backgroundColor: settings.buttonColor }}
                >
                  <MessageCircle className="h-5 w-5 text-white" />
                </div>
                <div>
                  <p className="font-semibold text-sm">{settings.headerTitle}</p>
                  <p className="text-xs text-muted-foreground">{settings.responseTime}</p>
                </div>
              </div>
              <button 
                onClick={() => setIsOpen(false)}
                className="text-muted-foreground hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-sm text-muted-foreground mb-3">
              {settings.welcomeMessage}
            </p>
            <Button 
              onClick={openWhatsApp}
              className="w-full text-white"
              style={{ backgroundColor: settings.buttonColor }}
            >
              <MessageCircle className="h-4 w-4 mr-2" />
              Start Chat
            </Button>
          </div>
        )}
        
        <button
          onClick={() => setIsOpen(!isOpen)}
          className="w-14 h-14 rounded-full text-white flex items-center justify-center shadow-lg transition-all hover:scale-105"
          style={{ backgroundColor: settings.buttonColor }}
          aria-label="WhatsApp Support"
        >
          {isOpen ? (
            <X className="h-6 w-6" />
          ) : (
            <MessageCircle className="h-6 w-6" />
          )}
        </button>
      </div>
    </>
  );
}
