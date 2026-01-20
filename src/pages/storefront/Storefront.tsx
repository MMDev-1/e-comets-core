// Placeholder - will be expanded with full storefront
import { useParams } from 'react-router-dom';
import { ThemeProvider } from '@/themes';

export default function Storefront() {
  const { storeSlug } = useParams();
  
  return (
    <ThemeProvider>
      <div id="storefront-root" className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <h1 className="text-3xl font-bold">Store: {storeSlug}</h1>
          <p className="text-muted-foreground mt-2">Storefront coming soon...</p>
        </div>
      </div>
    </ThemeProvider>
  );
}
