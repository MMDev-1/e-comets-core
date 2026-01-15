import { Button } from '@/components/ui/button';
import { GitCompareArrows, X } from 'lucide-react';
import { useCompare } from '@/hooks/useCompare';
import { motion, AnimatePresence } from 'framer-motion';

export function CompareFloatingButton() {
  const { compareItems, openCompare, removeFromCompare } = useCompare();

  if (compareItems.length === 0) return null;

  return (
    <motion.div
      initial={{ y: 100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: 100, opacity: 0 }}
      className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50"
    >
      <div className="bg-background border border-border rounded-full shadow-xl px-4 py-2 flex items-center gap-3">
        <div className="flex -space-x-2">
          {compareItems.slice(0, 4).map((product) => (
            <div
              key={product.id}
              className="relative h-10 w-10 rounded-full border-2 border-background overflow-hidden group"
            >
              {product.images[0] ? (
                <img 
                  src={product.images[0]} 
                  alt={product.name}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="h-full w-full bg-muted flex items-center justify-center text-xs font-medium">
                  {product.name[0]}
                </div>
              )}
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  removeFromCompare(product.id);
                }}
                className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center"
              >
                <X className="h-4 w-4 text-white" />
              </button>
            </div>
          ))}
        </div>
        
        <Button onClick={openCompare} size="sm" className="rounded-full gap-2">
          <GitCompareArrows className="h-4 w-4" />
          Compare ({compareItems.length})
        </Button>
      </div>
    </motion.div>
  );
}
