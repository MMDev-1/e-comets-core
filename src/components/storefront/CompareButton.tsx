import { Button } from '@/components/ui/button';
import { GitCompareArrows, Check } from 'lucide-react';
import { useCompare } from '@/hooks/useCompare';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';

interface CompareButtonProps {
  product: {
    id: string;
    name: string;
    slug: string;
    price: number;
    compare_at_price: number | null;
    images: string[];
    description?: string | null;
  };
  storeSlug: string;
  variant?: 'icon' | 'full';
  className?: string;
}

export function CompareButton({ product, storeSlug, variant = 'icon', className }: CompareButtonProps) {
  const { addToCompare, removeFromCompare, isInCompare, compareItems } = useCompare();
  const isComparing = isInCompare(product.id);

  const handleClick = () => {
    if (isComparing) {
      removeFromCompare(product.id);
      toast.success('Removed from compare');
    } else {
      if (compareItems.length >= 4) {
        toast.error('Maximum 4 products can be compared');
        return;
      }
      addToCompare({ ...product, storeSlug });
      toast.success('Added to compare');
    }
  };

  if (variant === 'icon') {
    return (
      <Button
        variant="ghost"
        size="icon"
        className={cn(
          "h-9 w-9 rounded-full",
          isComparing && "bg-primary text-primary-foreground hover:bg-primary/90",
          className
        )}
        onClick={handleClick}
      >
        {isComparing ? (
          <Check className="h-4 w-4" />
        ) : (
          <GitCompareArrows className="h-4 w-4" />
        )}
      </Button>
    );
  }

  return (
    <Button
      variant={isComparing ? "default" : "outline"}
      size="sm"
      className={cn("gap-2", className)}
      onClick={handleClick}
    >
      {isComparing ? (
        <>
          <Check className="h-4 w-4" />
          In Compare
        </>
      ) : (
        <>
          <GitCompareArrows className="h-4 w-4" />
          Compare
        </>
      )}
    </Button>
  );
}
