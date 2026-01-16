// Section Library - Searchable, categorized section picker
import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';
import {
  v2SectionRegistry,
  V2SectionType,
  V2SectionDefinition,
  getSectionCategories,
  getSectionsByCategory,
} from '@/components/storefront/v2/registry';
import {
  Search,
  Plus,
  Sparkles,
  LayoutGrid,
  ShoppingBag,
  Type,
  Image,
  MessageSquare,
  Settings,
  Zap,
} from 'lucide-react';

interface SectionLibraryProps {
  onAddSection: (type: V2SectionType) => void;
  currentTheme?: string;
}

const categoryIcons: Record<string, React.ReactNode> = {
  'header': <LayoutGrid className="h-4 w-4" />,
  'hero': <Image className="h-4 w-4" />,
  'products': <ShoppingBag className="h-4 w-4" />,
  'content': <Type className="h-4 w-4" />,
  'social': <MessageSquare className="h-4 w-4" />,
  'footer': <Settings className="h-4 w-4" />,
  'industry': <Zap className="h-4 w-4" />,
};

export function SectionLibrary({ onAddSection, currentTheme }: SectionLibraryProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('all');
  
  const categories = useMemo(() => getSectionCategories(), []);
  
  const allSections = useMemo(() => {
    return Object.values(v2SectionRegistry) as V2SectionDefinition[];
  }, []);

  const filteredSections = useMemo(() => {
    let sections = allSections;
    
    // Filter by search
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      sections = sections.filter(s => 
        s.name.toLowerCase().includes(query) ||
        s.description.toLowerCase().includes(query)
      );
    }
    
    // Filter by category
    if (activeCategory !== 'all') {
      sections = sections.filter(s => s.category === activeCategory);
    }
    
    return sections;
  }, [allSections, searchQuery, activeCategory]);

  // Group sections by category for display
  const sectionsByCategory = useMemo(() => {
    const grouped: Record<string, V2SectionDefinition[]> = {};
    filteredSections.forEach(section => {
      const cat = section.category;
      if (!grouped[cat]) grouped[cat] = [];
      grouped[cat].push(section);
    });
    return grouped;
  }, [filteredSections]);

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b space-y-4">
        <div className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-primary" />
          <h3 className="font-semibold">Add Section</h3>
        </div>
        
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            placeholder="Search sections..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9"
          />
        </div>

        {/* Category Tabs */}
        <div className="flex gap-1 overflow-x-auto pb-1 scrollbar-hide">
          <button
            onClick={() => setActiveCategory('all')}
            className={cn(
              'px-3 py-1.5 text-xs font-medium rounded-full whitespace-nowrap transition-colors',
              activeCategory === 'all'
                ? 'bg-primary text-primary-foreground'
                : 'bg-muted text-muted-foreground hover:text-foreground'
            )}
          >
            All
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={cn(
                'flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-full whitespace-nowrap transition-colors',
                activeCategory === cat.id
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground hover:text-foreground'
              )}
            >
              <span>{cat.icon}</span>
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Section List */}
      <ScrollArea className="flex-1">
        <div className="p-4 space-y-6">
          <AnimatePresence mode="popLayout">
            {activeCategory === 'all' ? (
              // Show grouped by category
              Object.entries(sectionsByCategory).map(([category, sections]) => (
                <motion.div
                  key={category}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                >
                  <div className="flex items-center gap-2 mb-3">
                    {categoryIcons[category] || <LayoutGrid className="h-4 w-4" />}
                    <span className="text-sm font-medium capitalize">{category}</span>
                    <Badge variant="secondary" className="text-xs">
                      {sections.length}
                    </Badge>
                  </div>
                  <div className="grid grid-cols-1 gap-2">
                    {sections.map((section) => (
                      <SectionCard
                        key={section.type}
                        section={section}
                        onAdd={() => onAddSection(section.type)}
                      />
                    ))}
                  </div>
                </motion.div>
              ))
            ) : (
              // Show flat list for filtered category
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="grid grid-cols-1 gap-2"
              >
                {filteredSections.map((section) => (
                  <SectionCard
                    key={section.type}
                    section={section}
                    onAdd={() => onAddSection(section.type)}
                  />
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          {filteredSections.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              <Search className="h-8 w-8 mx-auto mb-2 opacity-50" />
              <p>No sections found</p>
              <p className="text-sm">Try a different search term</p>
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}

// Section Card Component
function SectionCard({
  section,
  onAdd,
}: {
  section: V2SectionDefinition;
  onAdd: () => void;
}) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <motion.button
      layout
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onClick={onAdd}
      className={cn(
        'w-full flex items-center gap-3 p-3 rounded-lg border text-left transition-all',
        'hover:bg-muted/50 hover:border-primary/30',
        isHovered && 'shadow-sm'
      )}
    >
      {/* Icon */}
      <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-muted flex items-center justify-center text-xl">
        {section.icon}
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className="font-medium text-sm truncate">{section.name}</p>
        <p className="text-xs text-muted-foreground truncate">
          {section.description}
        </p>
      </div>

      {/* Add button */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: isHovered ? 1 : 0, scale: isHovered ? 1 : 0.8 }}
        className="flex-shrink-0"
      >
        <div className="p-1.5 rounded-full bg-primary text-primary-foreground">
          <Plus className="h-3.5 w-3.5" />
        </div>
      </motion.div>
    </motion.button>
  );
}
