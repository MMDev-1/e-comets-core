import { MessageCircle, ExternalLink } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface WhatsAppOrderButtonProps {
  orderNumber: string;
  phoneNumber: string;
  storeName?: string;
}

export function WhatsAppOrderButton({ orderNumber, phoneNumber, storeName = "the store" }: WhatsAppOrderButtonProps) {
  const handleClick = () => {
    const formattedNumber = phoneNumber.replace(/[\s-]/g, '').replace(/^\+/, '');
    const message = encodeURIComponent(
      `Hello! I'd like to inquire about my order #${orderNumber} from ${storeName}.`
    );
    const whatsappUrl = `https://wa.me/${formattedNumber}?text=${message}`;
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  };

  if (!phoneNumber) return null;

  return (
    <Button 
      variant="outline" 
      onClick={handleClick}
      className="gap-2 border-green-500 text-green-600 hover:bg-green-50 hover:text-green-700"
    >
      <MessageCircle className="h-4 w-4" />
      Chat on WhatsApp
      <ExternalLink className="h-3 w-3" />
    </Button>
  );
}

interface WhatsAppProductInquiryProps {
  productName: string;
  phoneNumber: string;
  productUrl?: string;
}

export function WhatsAppProductInquiry({ productName, phoneNumber, productUrl }: WhatsAppProductInquiryProps) {
  const handleClick = () => {
    const formattedNumber = phoneNumber.replace(/[\s-]/g, '').replace(/^\+/, '');
    const url = productUrl || window.location.href;
    const message = encodeURIComponent(
      `Hi! I'm interested in "${productName}". Can you tell me more about it?\n\n${url}`
    );
    const whatsappUrl = `https://wa.me/${formattedNumber}?text=${message}`;
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  };

  if (!phoneNumber) return null;

  return (
    <Button 
      variant="ghost" 
      size="sm"
      onClick={handleClick}
      className="gap-1.5 text-green-600 hover:text-green-700 hover:bg-green-50"
    >
      <MessageCircle className="h-4 w-4" />
      Ask on WhatsApp
    </Button>
  );
}
