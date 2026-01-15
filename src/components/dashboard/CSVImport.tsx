import { useState, useRef, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useStore } from '@/hooks/useStore';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { ArrowLeft, Upload, FileSpreadsheet, Loader2, CheckCircle2, AlertCircle, Download, Image as ImageIcon, Tag, Folder } from 'lucide-react';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';

interface CSVImportProps {
  type: 'products' | 'categories';
  onBack: () => void;
}

interface CSVRow {
  [key: string]: string;
}

interface ColumnMapping {
  csvColumn: string;
  dbColumn: string;
}

interface Category {
  id: string;
  name: string;
  slug: string;
}

const PRODUCT_FIELDS = [
  { key: 'name', label: 'Product Name', required: true, group: 'basic' },
  { key: 'price', label: 'Price', required: true, group: 'basic' },
  { key: 'description', label: 'Description', required: false, group: 'basic' },
  { key: 'short_description', label: 'Short Description', required: false, group: 'basic' },
  { key: 'sku', label: 'SKU', required: false, group: 'inventory' },
  { key: 'barcode', label: 'Barcode', required: false, group: 'inventory' },
  { key: 'quantity', label: 'Quantity', required: false, group: 'inventory' },
  { key: 'compare_at_price', label: 'Compare at Price', required: false, group: 'pricing' },
  { key: 'cost_price', label: 'Cost Price', required: false, group: 'pricing' },
  { key: 'weight', label: 'Weight', required: false, group: 'shipping' },
  { key: 'tags', label: 'Tags (comma-separated)', required: false, group: 'organization' },
  { key: 'category', label: 'Category (name or slug)', required: false, group: 'organization' },
  { key: 'image_url', label: 'Main Image URL', required: false, group: 'media' },
  { key: 'image_urls', label: 'Additional Images (comma-separated URLs)', required: false, group: 'media' },
  { key: 'is_active', label: 'Active (true/false)', required: false, group: 'status' },
  { key: 'is_featured', label: 'Featured (true/false)', required: false, group: 'status' },
];

const CATEGORY_FIELDS = [
  { key: 'name', label: 'Category Name', required: true, group: 'basic' },
  { key: 'description', label: 'Description', required: false, group: 'basic' },
  { key: 'slug', label: 'Slug', required: false, group: 'basic' },
  { key: 'image_url', label: 'Category Image URL', required: false, group: 'media' },
  { key: 'parent_category', label: 'Parent Category (name or slug)', required: false, group: 'organization' },
  { key: 'sort_order', label: 'Sort Order', required: false, group: 'display' },
  { key: 'is_active', label: 'Active (true/false)', required: false, group: 'status' },
];

export function CSVImport({ type, onBack }: CSVImportProps) {
  const { store } = useStore();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [step, setStep] = useState<'upload' | 'mapping' | 'importing' | 'complete'>('upload');
  const [csvData, setCsvData] = useState<CSVRow[]>([]);
  const [csvHeaders, setCsvHeaders] = useState<string[]>([]);
  const [mappings, setMappings] = useState<ColumnMapping[]>([]);
  const [importProgress, setImportProgress] = useState(0);
  const [importResults, setImportResults] = useState({ success: 0, errors: 0 });
  const [errors, setErrors] = useState<string[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [createMissingCategories, setCreateMissingCategories] = useState(true);
  const [isDragging, setIsDragging] = useState(false);

  const fields = type === 'products' ? PRODUCT_FIELDS : CATEGORY_FIELDS;

  // Fetch existing categories for mapping
  useEffect(() => {
    if (store && type === 'products') {
      fetchCategories();
    }
  }, [store, type]);

  async function fetchCategories() {
    if (!store) return;
    const { data } = await supabase
      .from('categories')
      .select('id, name, slug')
      .eq('store_id', store.id);
    if (data) setCategories(data);
  }

  function parseCSV(text: string): { headers: string[]; rows: CSVRow[] } {
    const lines = text.split(/\r?\n/).filter(line => line.trim());
    if (lines.length < 2) return { headers: [], rows: [] };

    const headers = parseCSVLine(lines[0]);
    const rows: CSVRow[] = [];

    for (let i = 1; i < lines.length; i++) {
      const values = parseCSVLine(lines[i]);
      if (values.length === headers.length) {
        const row: CSVRow = {};
        headers.forEach((header, idx) => {
          row[header] = values[idx];
        });
        rows.push(row);
      }
    }

    return { headers, rows };
  }

  function parseCSVLine(line: string): string[] {
    const result: string[] = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"') {
        if (inQuotes && line[i + 1] === '"') {
          current += '"';
          i++;
        } else {
          inQuotes = !inQuotes;
        }
      } else if (char === ',' && !inQuotes) {
        result.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
    result.push(current.trim());
    return result;
  }

  function handleFileUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const { headers, rows } = parseCSV(text);
      
      if (headers.length === 0 || rows.length === 0) {
        toast({ variant: 'destructive', title: 'Invalid CSV', description: 'Could not parse the CSV file' });
        return;
      }

      setCsvHeaders(headers);
      setCsvData(rows);

      // Auto-map columns based on similar names
      const autoMappings: ColumnMapping[] = fields.map(field => {
        const matchingHeader = headers.find(h => 
          h.toLowerCase().replace(/[^a-z0-9]/g, '') === field.key.toLowerCase().replace(/[^a-z0-9]/g, '') ||
          h.toLowerCase().includes(field.key.toLowerCase()) ||
          field.label.toLowerCase().includes(h.toLowerCase())
        );
        return {
          csvColumn: matchingHeader || '',
          dbColumn: field.key,
        };
      });
      
      setMappings(autoMappings);
      setStep('mapping');
    };
    reader.readAsText(file);
  }

  function updateMapping(dbColumn: string, csvColumn: string) {
    setMappings(mappings.map(m => 
      m.dbColumn === dbColumn ? { ...m, csvColumn } : m
    ));
  }

  function generateSlug(text: string): string {
    return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  }

  async function startImport() {
    if (!store) return;
    
    const requiredFields = fields.filter(f => f.required);
    const missingRequired = requiredFields.filter(f => {
      const mapping = mappings.find(m => m.dbColumn === f.key);
      return !mapping?.csvColumn;
    });

    if (missingRequired.length > 0) {
      toast({ 
        variant: 'destructive', 
        title: 'Missing required fields', 
        description: `Please map: ${missingRequired.map(f => f.label).join(', ')}` 
      });
      return;
    }

    setStep('importing');
    setImportProgress(0);
    setImportResults({ success: 0, errors: 0 });
    setErrors([]);

    const importErrors: string[] = [];
    let successCount = 0;

    for (let i = 0; i < csvData.length; i++) {
      const row = csvData[i];
      
      try {
        if (type === 'products') {
          await importProduct(row);
        } else {
          await importCategory(row);
        }
        successCount++;
      } catch (error: any) {
        importErrors.push(`Row ${i + 2}: ${error.message}`);
      }

      setImportProgress(Math.round(((i + 1) / csvData.length) * 100));
      setImportResults({ success: successCount, errors: importErrors.length });
    }

    setErrors(importErrors);
    setStep('complete');
  }

  async function findOrCreateCategory(categoryValue: string): Promise<string | null> {
    if (!categoryValue || !store) return null;
    
    const trimmedValue = categoryValue.trim();
    if (!trimmedValue) return null;

    // Try to find existing category by name or slug
    const existing = categories.find(
      c => c.name.toLowerCase() === trimmedValue.toLowerCase() || 
           c.slug.toLowerCase() === trimmedValue.toLowerCase()
    );
    
    if (existing) return existing.id;

    // Create new category if enabled
    if (createMissingCategories) {
      const slug = generateSlug(trimmedValue);
      const { data, error } = await supabase
        .from('categories')
        .insert({ 
          store_id: store.id, 
          name: trimmedValue, 
          slug,
          is_active: true 
        })
        .select('id, name, slug')
        .single();
      
      if (data && !error) {
        setCategories(prev => [...prev, data]);
        return data.id;
      }
    }

    return null;
  }

  async function importProduct(row: CSVRow) {
    const getValue = (dbColumn: string) => {
      const mapping = mappings.find(m => m.dbColumn === dbColumn);
      return mapping?.csvColumn ? row[mapping.csvColumn] : '';
    };

    const name = getValue('name');
    if (!name) throw new Error('Product name is required');

    const price = parseFloat(getValue('price'));
    if (isNaN(price)) throw new Error('Valid price is required');

    // Handle category mapping
    const categoryValue = getValue('category');
    const categoryId = await findOrCreateCategory(categoryValue);

    // Handle images
    const mainImage = getValue('image_url')?.trim();
    const additionalImages = getValue('image_urls')
      ?.split(',')
      .map(url => url.trim())
      .filter(url => url && isValidUrl(url));
    
    const images: { url: string; alt: string }[] = [];
    if (mainImage && isValidUrl(mainImage)) {
      images.push({ url: mainImage, alt: name });
    }
    if (additionalImages) {
      additionalImages.forEach((url, idx) => {
        images.push({ url, alt: `${name} - Image ${idx + 2}` });
      });
    }

    const productData = {
      store_id: store!.id,
      name: name.trim(),
      slug: generateSlug(name) + '-' + Date.now().toString(36),
      price,
      category_id: categoryId,
      description: getValue('description') || null,
      short_description: getValue('short_description') || null,
      sku: getValue('sku') || null,
      barcode: getValue('barcode') || null,
      quantity: parseInt(getValue('quantity')) || 0,
      compare_at_price: getValue('compare_at_price') ? parseFloat(getValue('compare_at_price')) : null,
      cost_price: getValue('cost_price') ? parseFloat(getValue('cost_price')) : null,
      weight: getValue('weight') ? parseFloat(getValue('weight')) : null,
      tags: getValue('tags') ? getValue('tags').split(',').map(t => t.trim()).filter(Boolean) : [],
      images: images.length > 0 ? images : null,
      is_active: getValue('is_active')?.toLowerCase() === 'true' || getValue('is_active') === '1' || !getValue('is_active'),
      is_featured: getValue('is_featured')?.toLowerCase() === 'true' || getValue('is_featured') === '1',
    };

    const { error } = await supabase.from('products').insert(productData);
    if (error) throw new Error(error.message);
  }

  function isValidUrl(string: string): boolean {
    try {
      new URL(string);
      return true;
    } catch {
      return false;
    }
  }

  async function findOrCreateParentCategory(parentValue: string): Promise<string | null> {
    if (!parentValue || !store) return null;
    
    const trimmedValue = parentValue.trim();
    if (!trimmedValue) return null;

    const existing = categories.find(
      c => c.name.toLowerCase() === trimmedValue.toLowerCase() || 
           c.slug.toLowerCase() === trimmedValue.toLowerCase()
    );
    
    if (existing) return existing.id;

    if (createMissingCategories) {
      const slug = generateSlug(trimmedValue);
      const { data, error } = await supabase
        .from('categories')
        .insert({ store_id: store.id, name: trimmedValue, slug, is_active: true })
        .select('id, name, slug')
        .single();
      
      if (data && !error) {
        setCategories(prev => [...prev, data]);
        return data.id;
      }
    }

    return null;
  }

  async function importCategory(row: CSVRow) {
    const getValue = (dbColumn: string) => {
      const mapping = mappings.find(m => m.dbColumn === dbColumn);
      return mapping?.csvColumn ? row[mapping.csvColumn] : '';
    };

    const name = getValue('name');
    if (!name) throw new Error('Category name is required');

    // Handle parent category
    const parentValue = getValue('parent_category');
    const parentId = await findOrCreateParentCategory(parentValue);

    // Handle image URL
    const imageUrl = getValue('image_url')?.trim();

    const categoryData = {
      store_id: store!.id,
      name: name.trim(),
      slug: getValue('slug') || generateSlug(name),
      description: getValue('description') || null,
      image_url: imageUrl && isValidUrl(imageUrl) ? imageUrl : null,
      parent_id: parentId,
      sort_order: parseInt(getValue('sort_order')) || 0,
      is_active: getValue('is_active')?.toLowerCase() === 'true' || getValue('is_active') === '1' || !getValue('is_active'),
    };

    const { data, error } = await supabase
      .from('categories')
      .insert(categoryData)
      .select('id, name, slug')
      .single();
    
    if (error) throw new Error(error.message);
    
    // Add to local categories list for subsequent imports
    if (data) {
      setCategories(prev => [...prev, data]);
    }
  }

  function downloadTemplate() {
    const headers = fields.map(f => f.key).join(',');
    let exampleRow: string;
    
    if (type === 'products') {
      exampleRow = [
        'Example Product',                     // name
        '29.99',                              // price
        'A great product description',         // description
        'Short desc',                         // short_description
        'SKU-001',                            // sku
        '',                                   // barcode
        '100',                                // quantity
        '39.99',                              // compare_at_price
        '15.00',                              // cost_price
        '0.5',                                // weight
        'tag1,tag2,tag3',                     // tags
        'Electronics',                        // category
        'https://example.com/image.jpg',      // image_url
        'https://example.com/img2.jpg,https://example.com/img3.jpg', // image_urls
        'true',                               // is_active
        'false',                              // is_featured
      ].join(',');
    } else {
      exampleRow = [
        'Example Category',                   // name
        'Category description',               // description
        'example-category',                   // slug
        'https://example.com/category.jpg',   // image_url
        '',                                   // parent_category
        '0',                                  // sort_order
        'true',                               // is_active
      ].join(',');
    }

    const csv = `${headers}\n${exampleRow}`;
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${type}_template.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleDragOver(e: React.DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  }

  function handleDragLeave(e: React.DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const file = e.dataTransfer.files?.[0];
    if (file && file.name.endsWith('.csv')) {
      processFile(file);
    } else {
      toast({ variant: 'destructive', title: 'Invalid file', description: 'Please upload a CSV file' });
    }
  }

  function processFile(file: File) {
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target?.result as string;
      const { headers, rows } = parseCSV(text);
      
      if (headers.length === 0 || rows.length === 0) {
        toast({ variant: 'destructive', title: 'Invalid CSV', description: 'Could not parse the CSV file' });
        return;
      }

      setCsvHeaders(headers);
      setCsvData(rows);

      // Auto-map columns based on similar names
      const autoMappings: ColumnMapping[] = fields.map(field => {
        const matchingHeader = headers.find(h => 
          h.toLowerCase().replace(/[^a-z0-9]/g, '') === field.key.toLowerCase().replace(/[^a-z0-9]/g, '') ||
          h.toLowerCase().includes(field.key.toLowerCase()) ||
          field.label.toLowerCase().includes(h.toLowerCase())
        );
        return {
          csvColumn: matchingHeader || '',
          dbColumn: field.key,
        };
      });
      
      setMappings(autoMappings);
      setStep('mapping');
    };
    reader.readAsText(file);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button type="button" variant="ghost" size="icon" onClick={onBack}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h2 className="text-2xl font-bold text-foreground">
            Import {type === 'products' ? 'Products' : 'Categories'}
          </h2>
          <p className="text-muted-foreground">Upload a CSV file to import data in bulk</p>
        </div>
      </div>

      {step === 'upload' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileSpreadsheet className="h-5 w-5" />
              Upload CSV File
            </CardTitle>
            <CardDescription>
              Upload a CSV file with your {type}. The first row should contain column headers.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div 
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              className={`border-2 border-dashed rounded-xl p-12 text-center transition-all cursor-pointer ${
                isDragging 
                  ? 'border-primary bg-primary/10 scale-[1.02]' 
                  : 'border-border hover:border-primary/50 hover:bg-muted/30'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".csv"
                onChange={handleFileUpload}
                className="hidden"
              />
              {isDragging ? (
                <>
                  <Upload className="h-12 w-12 mx-auto text-primary animate-bounce mb-4" />
                  <p className="text-lg font-medium text-primary mb-2">
                    Drop your CSV file here
                  </p>
                </>
              ) : (
                <>
                  <FileSpreadsheet className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-lg font-medium text-foreground mb-2">
                    Drag & drop your CSV file or click to browse
                  </p>
                  <p className="text-sm text-muted-foreground">CSV files only • Max 10,000 rows</p>
                </>
              )}
            </div>

            {/* Feature highlights */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <ImageIcon className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium text-sm">Image URLs</p>
                  <p className="text-xs text-muted-foreground">Import product images</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <Folder className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium text-sm">Category Mapping</p>
                  <p className="text-xs text-muted-foreground">Auto-create categories</p>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <Tag className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium text-sm">Tags Support</p>
                  <p className="text-xs text-muted-foreground">Comma-separated tags</p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
              <div>
                <p className="font-medium text-foreground">Need a template?</p>
                <p className="text-sm text-muted-foreground">Download a sample CSV with the correct format</p>
              </div>
              <Button variant="outline" onClick={downloadTemplate}>
                <Download className="mr-2 h-4 w-4" />
                Download Template
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {step === 'mapping' && (
        <Card>
          <CardHeader>
            <CardTitle>Map Columns</CardTitle>
            <CardDescription>
              Match your CSV columns to the corresponding fields. Found <strong>{csvData.length}</strong> rows to import.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Import Options */}
            {type === 'products' && (
              <div className="p-4 bg-muted/30 rounded-xl space-y-4">
                <h3 className="font-medium flex items-center gap-2">
                  <Folder className="h-4 w-4" />
                  Import Options
                </h3>
                <div className="flex items-center gap-3">
                  <Checkbox 
                    id="createCategories" 
                    checked={createMissingCategories}
                    onCheckedChange={(checked) => setCreateMissingCategories(checked === true)}
                  />
                  <label htmlFor="createCategories" className="text-sm cursor-pointer">
                    Automatically create categories that don't exist
                  </label>
                </div>
                {categories.length > 0 && (
                  <p className="text-xs text-muted-foreground">
                    {categories.length} existing categories will be used for matching
                  </p>
                )}
              </div>
            )}

            {/* Field Groups */}
            {['basic', 'media', 'organization', 'inventory', 'pricing', 'shipping', 'status', 'display'].map(group => {
              const groupFields = fields.filter(f => f.group === group);
              if (groupFields.length === 0) return null;

              const groupLabels: Record<string, { label: string; icon: React.ReactNode }> = {
                basic: { label: 'Basic Info', icon: <FileSpreadsheet className="h-4 w-4" /> },
                media: { label: 'Images', icon: <ImageIcon className="h-4 w-4" /> },
                organization: { label: 'Organization', icon: <Folder className="h-4 w-4" /> },
                inventory: { label: 'Inventory', icon: <Tag className="h-4 w-4" /> },
                pricing: { label: 'Pricing', icon: <Tag className="h-4 w-4" /> },
                shipping: { label: 'Shipping', icon: <Tag className="h-4 w-4" /> },
                status: { label: 'Status', icon: <CheckCircle2 className="h-4 w-4" /> },
                display: { label: 'Display', icon: <Tag className="h-4 w-4" /> },
              };

              return (
                <div key={group} className="space-y-3">
                  <h3 className="text-sm font-medium flex items-center gap-2 text-muted-foreground">
                    {groupLabels[group]?.icon}
                    {groupLabels[group]?.label || group}
                  </h3>
                  <div className="border rounded-lg divide-y">
                    {groupFields.map(field => {
                      const mapping = mappings.find(m => m.dbColumn === field.key);
                      const previewValue = mapping?.csvColumn && csvData[0] ? csvData[0][mapping.csvColumn] : '';
                      const isImage = field.key.includes('image');
                      
                      return (
                        <div key={field.key} className="flex items-center gap-4 p-3">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-medium text-sm">{field.label}</span>
                              {field.required && <Badge variant="destructive" className="text-[10px] px-1">Required</Badge>}
                              {isImage && <Badge variant="secondary" className="text-[10px] px-1">URL</Badge>}
                            </div>
                          </div>
                          <Select 
                            value={mapping?.csvColumn || 'skip'} 
                            onValueChange={(v) => updateMapping(field.key, v === 'skip' ? '' : v)}
                          >
                            <SelectTrigger className="w-[180px]">
                              <SelectValue placeholder="Select column" />
                            </SelectTrigger>
                            <SelectContent className="bg-popover border border-border z-50">
                              <SelectItem value="skip">— Skip —</SelectItem>
                              {csvHeaders.map(header => (
                                <SelectItem key={header} value={header}>{header}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <div className="w-32 truncate">
                            {previewValue ? (
                              isImage && isValidUrl(previewValue) ? (
                                <img src={previewValue} alt="" className="h-8 w-8 rounded object-cover" />
                              ) : (
                                <span className="text-muted-foreground text-xs">
                                  {previewValue.length > 20 ? previewValue.slice(0, 20) + '...' : previewValue}
                                </span>
                              )
                            ) : (
                              <span className="text-muted-foreground/50 text-xs">—</span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}

            <div className="flex justify-end gap-4 pt-4 border-t">
              <Button variant="outline" onClick={() => setStep('upload')}>Back</Button>
              <Button onClick={startImport} size="lg">
                <Upload className="mr-2 h-4 w-4" />
                Import {csvData.length} {type}
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {step === 'importing' && (
        <Card>
          <CardHeader>
            <CardTitle>Importing...</CardTitle>
            <CardDescription>Please wait while your data is being imported</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Progress</span>
                <span>{importProgress}%</span>
              </div>
              <Progress value={importProgress} />
            </div>
            <div className="flex gap-8 text-center">
              <div>
                <p className="text-2xl font-bold text-success">{importResults.success}</p>
                <p className="text-sm text-muted-foreground">Successful</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-destructive">{importResults.errors}</p>
                <p className="text-sm text-muted-foreground">Errors</p>
              </div>
            </div>
            <div className="flex justify-center">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          </CardContent>
        </Card>
      )}

      {step === 'complete' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle2 className="h-6 w-6 text-success" />
              Import Complete
            </CardTitle>
            <CardDescription>Your data has been imported</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex gap-8">
              <div className="p-4 bg-success/10 rounded-lg text-center flex-1">
                <p className="text-3xl font-bold text-success">{importResults.success}</p>
                <p className="text-sm text-muted-foreground">Successfully imported</p>
              </div>
              <div className="p-4 bg-destructive/10 rounded-lg text-center flex-1">
                <p className="text-3xl font-bold text-destructive">{importResults.errors}</p>
                <p className="text-sm text-muted-foreground">Failed</p>
              </div>
            </div>

            {errors.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-destructive">
                  <AlertCircle className="h-4 w-4" />
                  <span className="font-medium">Errors</span>
                </div>
                <div className="max-h-40 overflow-y-auto bg-muted p-3 rounded-lg text-sm space-y-1">
                  {errors.map((error, idx) => (
                    <p key={idx} className="text-muted-foreground">{error}</p>
                  ))}
                </div>
              </div>
            )}

            <Button onClick={onBack} className="w-full">
              Done
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}