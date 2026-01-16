// V2 Room Visualizer - Home & Garden room scene builder
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Link } from 'react-router-dom';
import {
  Home,
  Sofa,
  Lamp,
  Frame,
  Palette,
  ShoppingCart,
  Plus,
  X,
  Info,
  Eye,
  RotateCcw,
  Download,
  Share2,
  Heart,
} from 'lucide-react';

interface RoomProduct {
  id: string;
  name: string;
  category: 'furniture' | 'lighting' | 'decor' | 'textiles';
  price: number;
  image: string;
  slug: string;
  position?: { x: number; y: number };
  scale?: number;
}

interface RoomScene {
  id: string;
  name: string;
  type: 'living-room' | 'bedroom' | 'dining' | 'office' | 'outdoor';
  backgroundImage: string;
  products: RoomProduct[];
  colorScheme?: string;
}

export interface V2RoomVisualizerProps {
  title?: string;
  subtitle?: string;
  scenes: RoomScene[];
  showProductPanel?: boolean;
  allowCustomization?: boolean;
  onAddToCart?: (productIds: string[]) => void;
  onSaveDesign?: (scene: RoomScene) => void;
  className?: string;
}

const defaultScenes: RoomScene[] = [
  {
    id: '1',
    name: 'Modern Living Room',
    type: 'living-room',
    backgroundImage: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?w=1200',
    colorScheme: 'Neutral Minimalist',
    products: [
      { id: 'p1', name: 'Modular Sofa', category: 'furniture', price: 2499, image: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=300', slug: 'modular-sofa', position: { x: 30, y: 60 } },
      { id: 'p2', name: 'Floor Lamp', category: 'lighting', price: 349, image: 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=300', slug: 'floor-lamp', position: { x: 70, y: 40 } },
      { id: 'p3', name: 'Abstract Art Print', category: 'decor', price: 199, image: 'https://images.unsplash.com/photo-1549887534-1541e9326642?w=300', slug: 'abstract-art', position: { x: 50, y: 20 } },
      { id: 'p4', name: 'Wool Area Rug', category: 'textiles', price: 599, image: 'https://images.unsplash.com/photo-1600166898405-da9535204843?w=300', slug: 'wool-rug', position: { x: 50, y: 80 } },
    ],
  },
  {
    id: '2',
    name: 'Cozy Bedroom',
    type: 'bedroom',
    backgroundImage: 'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?w=1200',
    colorScheme: 'Warm Earth Tones',
    products: [
      { id: 'p5', name: 'Platform Bed', category: 'furniture', price: 1299, image: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=300', slug: 'platform-bed', position: { x: 50, y: 55 } },
      { id: 'p6', name: 'Bedside Table Lamps', category: 'lighting', price: 249, image: 'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?w=300', slug: 'bedside-lamps', position: { x: 20, y: 45 } },
      { id: 'p7', name: 'Linen Bedding Set', category: 'textiles', price: 399, image: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=300', slug: 'linen-bedding', position: { x: 50, y: 60 } },
    ],
  },
  {
    id: '3',
    name: 'Home Office',
    type: 'office',
    backgroundImage: 'https://images.unsplash.com/photo-1593062096033-9a26b09da705?w=1200',
    colorScheme: 'Clean & Productive',
    products: [
      { id: 'p8', name: 'Standing Desk', category: 'furniture', price: 899, image: 'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?w=300', slug: 'standing-desk', position: { x: 50, y: 50 } },
      { id: 'p9', name: 'Ergonomic Chair', category: 'furniture', price: 649, image: 'https://images.unsplash.com/photo-1580480055273-228ff5388ef8?w=300', slug: 'ergonomic-chair', position: { x: 45, y: 65 } },
      { id: 'p10', name: 'Desk Lamp', category: 'lighting', price: 129, image: 'https://images.unsplash.com/photo-1534073828943-f801091bb18c?w=300', slug: 'desk-lamp', position: { x: 35, y: 35 } },
    ],
  },
];

const categoryIcons = {
  furniture: Sofa,
  lighting: Lamp,
  decor: Frame,
  textiles: Palette,
};

const roomTypeIcons = {
  'living-room': Home,
  bedroom: Home,
  dining: Home,
  office: Home,
  outdoor: Home,
};

export function V2RoomVisualizer({
  title = 'Design Your Space',
  subtitle = 'Visualize products in real room settings',
  scenes = defaultScenes,
  showProductPanel = true,
  allowCustomization = true,
  onAddToCart,
  onSaveDesign,
  className,
}: V2RoomVisualizerProps) {
  const [activeScene, setActiveScene] = useState(scenes[0]);
  const [selectedProducts, setSelectedProducts] = useState<string[]>(
    activeScene.products.map((p) => p.id)
  );
  const [hoveredProduct, setHoveredProduct] = useState<string | null>(null);
  const [showInfo, setShowInfo] = useState<string | null>(null);

  const toggleProduct = (productId: string) => {
    setSelectedProducts((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };

  const calculateTotal = () => {
    return activeScene.products
      .filter((p) => selectedProducts.includes(p.id))
      .reduce((sum, p) => sum + p.price, 0);
  };

  const handleAddAllToCart = () => {
    onAddToCart?.(selectedProducts);
  };

  const handleReset = () => {
    setSelectedProducts(activeScene.products.map((p) => p.id));
  };

  const handleSceneChange = (scene: RoomScene) => {
    setActiveScene(scene);
    setSelectedProducts(scene.products.map((p) => p.id));
    setShowInfo(null);
  };

  return (
    <section className={cn('py-16 bg-muted/30', className)}>
      <div className="container mx-auto px-4">
        {/* Header */}
        {(title || subtitle) && (
          <motion.div
            className="text-center mb-12"
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
          >
            {subtitle && (
              <p className="text-sm font-medium text-primary mb-2 uppercase tracking-wider">
                {subtitle}
              </p>
            )}
            {title && (
              <h2 className="text-3xl md:text-4xl font-bold">{title}</h2>
            )}
          </motion.div>
        )}

        {/* Scene Selector */}
        <div className="flex justify-center gap-3 mb-8">
          {scenes.map((scene) => {
            const Icon = roomTypeIcons[scene.type];
            return (
              <button
                key={scene.id}
                onClick={() => handleSceneChange(scene)}
                className={cn(
                  'flex items-center gap-2 px-4 py-2 rounded-full border transition-all',
                  activeScene.id === scene.id
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'bg-background hover:bg-muted border-border'
                )}
              >
                <Icon className="h-4 w-4" />
                <span className="font-medium">{scene.name}</span>
              </button>
            );
          })}
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Room Visualization */}
          <div className="lg:col-span-2">
            <Card className="overflow-hidden">
              <div className="relative aspect-[16/10]">
                {/* Background Room Image */}
                <img
                  src={activeScene.backgroundImage}
                  alt={activeScene.name}
                  className="w-full h-full object-cover"
                />

                {/* Product Hotspots */}
                {activeScene.products.map((product) => {
                  const isSelected = selectedProducts.includes(product.id);
                  const isHovered = hoveredProduct === product.id;
                  const isShowingInfo = showInfo === product.id;

                  if (!isSelected && !isShowingInfo) return null;

                  return (
                    <motion.div
                      key={product.id}
                      className="absolute z-10"
                      style={{
                        left: `${product.position?.x || 50}%`,
                        top: `${product.position?.y || 50}%`,
                        transform: 'translate(-50%, -50%)',
                      }}
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      exit={{ scale: 0 }}
                    >
                      <button
                        onClick={() => setShowInfo(isShowingInfo ? null : product.id)}
                        onMouseEnter={() => setHoveredProduct(product.id)}
                        onMouseLeave={() => setHoveredProduct(null)}
                        className={cn(
                          'w-8 h-8 rounded-full flex items-center justify-center transition-all',
                          isSelected
                            ? 'bg-primary text-primary-foreground'
                            : 'bg-muted text-muted-foreground',
                          isHovered && 'scale-110'
                        )}
                      >
                        {isShowingInfo ? (
                          <X className="h-4 w-4" />
                        ) : (
                          <Plus className="h-4 w-4" />
                        )}
                      </button>

                      {/* Pulse animation */}
                      {!isShowingInfo && (
                        <motion.div
                          className="absolute inset-0 rounded-full border-2 border-primary"
                          animate={{ scale: [1, 1.5], opacity: [0.5, 0] }}
                          transition={{ duration: 1.5, repeat: Infinity }}
                        />
                      )}

                      {/* Product Info Popup */}
                      <AnimatePresence>
                        {isShowingInfo && (
                          <motion.div
                            initial={{ opacity: 0, y: 10, scale: 0.9 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 10, scale: 0.9 }}
                            className="absolute left-1/2 -translate-x-1/2 mt-2 w-56 bg-background rounded-lg shadow-xl border p-3 z-20"
                          >
                            <img
                              src={product.image}
                              alt={product.name}
                              className="w-full h-24 object-cover rounded mb-2"
                            />
                            <p className="font-medium text-sm">{product.name}</p>
                            <p className="text-primary font-bold">${product.price.toLocaleString()}</p>
                            <div className="flex gap-2 mt-2">
                              <Button
                                size="sm"
                                variant="outline"
                                className="flex-1 text-xs"
                                asChild
                              >
                                <Link to={`/products/${product.slug}`}>View</Link>
                              </Button>
                              <Button
                                size="sm"
                                variant={isSelected ? 'destructive' : 'default'}
                                className="flex-1 text-xs"
                                onClick={() => toggleProduct(product.id)}
                              >
                                {isSelected ? 'Remove' : 'Add'}
                              </Button>
                            </div>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </motion.div>
                  );
                })}

                {/* Color Scheme Badge */}
                {activeScene.colorScheme && (
                  <Badge className="absolute top-4 left-4 bg-background/80 backdrop-blur-sm text-foreground">
                    <Palette className="h-3 w-3 mr-1" />
                    {activeScene.colorScheme}
                  </Badge>
                )}

                {/* Actions */}
                <div className="absolute top-4 right-4 flex gap-2">
                  <button className="p-2 rounded-full bg-background/80 backdrop-blur-sm hover:bg-background transition-colors">
                    <Heart className="h-4 w-4" />
                  </button>
                  <button className="p-2 rounded-full bg-background/80 backdrop-blur-sm hover:bg-background transition-colors">
                    <Share2 className="h-4 w-4" />
                  </button>
                  <button className="p-2 rounded-full bg-background/80 backdrop-blur-sm hover:bg-background transition-colors">
                    <Download className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </Card>

            {/* Legend */}
            <div className="flex justify-center gap-4 mt-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <div className="w-3 h-3 rounded-full bg-primary" />
                In your selection
              </span>
              <span className="flex items-center gap-1">
                <Plus className="h-3 w-3" />
                Click to view product
              </span>
            </div>
          </div>

          {/* Product Panel */}
          {showProductPanel && (
            <div className="space-y-6">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-lg">Products in Scene</h3>
                    <Button variant="ghost" size="sm" onClick={handleReset}>
                      <RotateCcw className="h-4 w-4 mr-1" />
                      Reset
                    </Button>
                  </div>

                  <Tabs defaultValue="all">
                    <TabsList className="grid grid-cols-4 mb-4">
                      <TabsTrigger value="all">All</TabsTrigger>
                      <TabsTrigger value="furniture">
                        <Sofa className="h-4 w-4" />
                      </TabsTrigger>
                      <TabsTrigger value="lighting">
                        <Lamp className="h-4 w-4" />
                      </TabsTrigger>
                      <TabsTrigger value="decor">
                        <Frame className="h-4 w-4" />
                      </TabsTrigger>
                    </TabsList>

                    <TabsContent value="all" className="space-y-3">
                      {activeScene.products.map((product) => {
                        const isSelected = selectedProducts.includes(product.id);
                        const CategoryIcon = categoryIcons[product.category];

                        return (
                          <div
                            key={product.id}
                            className={cn(
                              'flex items-center gap-3 p-3 rounded-lg border transition-all',
                              isSelected
                                ? 'border-primary bg-primary/5'
                                : 'border-border hover:border-primary/50'
                            )}
                          >
                            <img
                              src={product.image}
                              alt={product.name}
                              className="w-16 h-16 rounded object-cover"
                            />
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <CategoryIcon className="h-3 w-3 text-muted-foreground" />
                                <span className="text-xs text-muted-foreground capitalize">
                                  {product.category}
                                </span>
                              </div>
                              <p className="font-medium truncate">{product.name}</p>
                              <p className="text-sm font-bold text-primary">
                                ${product.price.toLocaleString()}
                              </p>
                            </div>
                            <button
                              onClick={() => toggleProduct(product.id)}
                              className={cn(
                                'p-2 rounded-full transition-colors',
                                isSelected
                                  ? 'bg-primary text-primary-foreground'
                                  : 'bg-muted hover:bg-muted-foreground/20'
                              )}
                            >
                              {isSelected ? (
                                <X className="h-4 w-4" />
                              ) : (
                                <Plus className="h-4 w-4" />
                              )}
                            </button>
                          </div>
                        );
                      })}
                    </TabsContent>

                    {['furniture', 'lighting', 'decor', 'textiles'].map((category) => (
                      <TabsContent key={category} value={category} className="space-y-3">
                        {activeScene.products
                          .filter((p) => p.category === category)
                          .map((product) => {
                            const isSelected = selectedProducts.includes(product.id);
                            return (
                              <div
                                key={product.id}
                                className={cn(
                                  'flex items-center gap-3 p-3 rounded-lg border transition-all',
                                  isSelected
                                    ? 'border-primary bg-primary/5'
                                    : 'border-border hover:border-primary/50'
                                )}
                              >
                                <img
                                  src={product.image}
                                  alt={product.name}
                                  className="w-16 h-16 rounded object-cover"
                                />
                                <div className="flex-1">
                                  <p className="font-medium">{product.name}</p>
                                  <p className="text-sm font-bold text-primary">
                                    ${product.price.toLocaleString()}
                                  </p>
                                </div>
                                <button
                                  onClick={() => toggleProduct(product.id)}
                                  className={cn(
                                    'p-2 rounded-full transition-colors',
                                    isSelected
                                      ? 'bg-primary text-primary-foreground'
                                      : 'bg-muted hover:bg-muted-foreground/20'
                                  )}
                                >
                                  {isSelected ? (
                                    <X className="h-4 w-4" />
                                  ) : (
                                    <Plus className="h-4 w-4" />
                                  )}
                                </button>
                              </div>
                            );
                          })}
                      </TabsContent>
                    ))}
                  </Tabs>
                </CardContent>
              </Card>

              {/* Summary & CTA */}
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-muted-foreground">
                      {selectedProducts.length} items selected
                    </span>
                    <span className="text-2xl font-bold">
                      ${calculateTotal().toLocaleString()}
                    </span>
                  </div>

                  <Button className="w-full" size="lg" onClick={handleAddAllToCart}>
                    <ShoppingCart className="h-5 w-5 mr-2" />
                    Add All to Cart
                  </Button>

                  {onSaveDesign && (
                    <Button
                      variant="outline"
                      className="w-full mt-2"
                      onClick={() => onSaveDesign(activeScene)}
                    >
                      Save This Design
                    </Button>
                  )}
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default V2RoomVisualizer;
