// WhatsApp Button Component
import { Button } from '@/components/ui/button';
import { MessageCircle } from 'lucide-react';

interface WhatsAppOrderButtonProps {
  orderNumber: string;
  phoneNumber: string;
  storeName: string;
}

export function WhatsAppOrderButton({ orderNumber, phoneNumber, storeName }: WhatsAppOrderButtonProps) {
  const message = encodeURIComponent(`Hi ${storeName}! I have a question about my order #${orderNumber}`);
  const whatsappUrl = `https://wa.me/${phoneNumber.replace(/\D/g, '')}?text=${message}`;

  return (
    <Button asChild variant="outline" size="lg" className="bg-green-500 hover:bg-green-600 text-white border-green-500">
      <a href={whatsappUrl} target="_blank" rel="noopener noreferrer">
        <MessageCircle className="h-4 w-4 mr-2" />
        Contact via WhatsApp
      </a>
    </Button>
  );
}
