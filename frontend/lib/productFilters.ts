// Utility functions for extracting and managing product filter attributes

export interface FilterAttribute {
  name: string;
  values: { value: string; count: number }[];
}

export interface ProductForFiltering {
  id: string;
  tags?: string[] | null;
  variants?: {
    options?: Record<string, string> | null;
  }[];
}

// Common attribute keywords to look for in tags
const ATTRIBUTE_PATTERNS = {
  size: ['xs', 'sm', 's', 'm', 'l', 'xl', 'xxl', '2xl', '3xl', '4xl', 'small', 'medium', 'large', 'extra large', 'one size', 'free size'],
  color: ['red', 'blue', 'green', 'yellow', 'black', 'white', 'pink', 'purple', 'orange', 'brown', 'grey', 'gray', 'navy', 'beige', 'cream', 'gold', 'silver', 'rose', 'burgundy', 'teal', 'coral', 'mint', 'lavender', 'maroon', 'olive', 'tan', 'turquoise', 'magenta', 'indigo', 'charcoal', 'ivory'],
  brand: [], // Will be extracted from tags with "brand:" prefix
  material: ['cotton', 'polyester', 'silk', 'wool', 'linen', 'leather', 'denim', 'velvet', 'satin', 'nylon', 'spandex', 'cashmere', 'suede', 'canvas', 'fleece', 'jersey'],
};

// Extract attributes from product tags
function extractFromTags(tags: string[]): Record<string, string[]> {
  const attributes: Record<string, string[]> = {
    size: [],
    color: [],
    brand: [],
    material: [],
  };

  tags.forEach(tag => {
    const lowerTag = tag.toLowerCase().trim();
    
    // Check for prefixed tags (e.g., "brand:Nike", "size:L")
    if (lowerTag.includes(':')) {
      const [key, value] = lowerTag.split(':').map(s => s.trim());
      if (key && value && attributes[key] !== undefined) {
        attributes[key].push(value);
        return;
      }
    }

    // Match against known patterns
    for (const [attrName, patterns] of Object.entries(ATTRIBUTE_PATTERNS)) {
      if (patterns.length === 0) continue; // Skip if no patterns (like brand)
      
      for (const pattern of patterns) {
        if (lowerTag === pattern || lowerTag.includes(pattern)) {
          if (!attributes[attrName].includes(lowerTag)) {
            attributes[attrName].push(tag); // Keep original casing
          }
          break;
        }
      }
    }
  });

  return attributes;
}

// Extract attributes from variant options
function extractFromVariants(variants: ProductForFiltering['variants']): Record<string, string[]> {
  const attributes: Record<string, string[]> = {};

  variants?.forEach(variant => {
    if (variant.options && typeof variant.options === 'object') {
      for (const [key, value] of Object.entries(variant.options)) {
        if (!value) continue;
        const normalizedKey = key.toLowerCase();
        if (!attributes[normalizedKey]) {
          attributes[normalizedKey] = [];
        }
        if (!attributes[normalizedKey].includes(String(value))) {
          attributes[normalizedKey].push(String(value));
        }
      }
    }
  });

  return attributes;
}

// Extract all unique attributes from a list of products
export function extractProductAttributes(products: ProductForFiltering[]): FilterAttribute[] {
  const attributeMap: Record<string, Map<string, number>> = {};

  products.forEach(product => {
    // Extract from tags
    if (product.tags && Array.isArray(product.tags)) {
      const tagAttrs = extractFromTags(product.tags);
      for (const [attrName, values] of Object.entries(tagAttrs)) {
        if (!attributeMap[attrName]) {
          attributeMap[attrName] = new Map();
        }
        values.forEach(value => {
          attributeMap[attrName].set(value, (attributeMap[attrName].get(value) || 0) + 1);
        });
      }
    }

    // Extract from variants
    if (product.variants) {
      const variantAttrs = extractFromVariants(product.variants);
      for (const [attrName, values] of Object.entries(variantAttrs)) {
        if (!attributeMap[attrName]) {
          attributeMap[attrName] = new Map();
        }
        values.forEach(value => {
          attributeMap[attrName].set(value, (attributeMap[attrName].get(value) || 0) + 1);
        });
      }
    }
  });

  // Convert to array format, filter out empty attributes, and sort by name
  const result: FilterAttribute[] = [];
  
  // Priority order for attributes
  const priorityOrder = ['size', 'color', 'brand', 'material'];
  
  // Add priority attributes first
  priorityOrder.forEach(attrName => {
    if (attributeMap[attrName] && attributeMap[attrName].size > 0) {
      const values = Array.from(attributeMap[attrName].entries())
        .map(([value, count]) => ({ value, count }))
        .sort((a, b) => {
          // For sizes, use custom sort order
          if (attrName === 'size') {
            return getSizeSortOrder(a.value) - getSizeSortOrder(b.value);
          }
          // Otherwise sort alphabetically
          return a.value.localeCompare(b.value);
        });
      
      result.push({ name: attrName, values });
      delete attributeMap[attrName];
    }
  });

  // Add remaining attributes
  for (const [attrName, valueMap] of Object.entries(attributeMap)) {
    if (valueMap.size > 0) {
      const values = Array.from(valueMap.entries())
        .map(([value, count]) => ({ value, count }))
        .sort((a, b) => a.value.localeCompare(b.value));
      
      result.push({ name: attrName, values });
    }
  }

  return result;
}

// Size sort order helper
function getSizeSortOrder(size: string): number {
  const sizeOrder: Record<string, number> = {
    'xs': 1, 'extra small': 1,
    's': 2, 'sm': 2, 'small': 2,
    'm': 3, 'md': 3, 'medium': 3,
    'l': 4, 'lg': 4, 'large': 4,
    'xl': 5, 'extra large': 5,
    'xxl': 6, '2xl': 6,
    '3xl': 7, 'xxxl': 7,
    '4xl': 8,
    'one size': 100, 'free size': 100,
  };
  
  const lowerSize = size.toLowerCase();
  return sizeOrder[lowerSize] ?? 50; // Default to middle for unknown sizes
}

// Filter products by selected attributes
export function filterByAttributes(
  products: ProductForFiltering[],
  selectedAttributes: Record<string, string[]>
): ProductForFiltering[] {
  if (Object.keys(selectedAttributes).length === 0) {
    return products;
  }

  return products.filter(product => {
    for (const [attrName, selectedValues] of Object.entries(selectedAttributes)) {
      if (selectedValues.length === 0) continue;

      // Check tags
      const productTags = product.tags || [];
      const tagMatches = selectedValues.some(val => 
        productTags.some(tag => tag.toLowerCase().includes(val.toLowerCase()))
      );

      // Check variants
      const variantMatches = product.variants?.some(variant => {
        if (!variant.options) return false;
        const optionValue = (variant.options as Record<string, string>)[attrName];
        return optionValue && selectedValues.some(val => 
          optionValue.toLowerCase() === val.toLowerCase()
        );
      });

      if (!tagMatches && !variantMatches) {
        return false;
      }
    }

    return true;
  });
}
