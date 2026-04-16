import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { 
  MessageSquare, Plus, Search, Edit2, Trash2, 
  Save, X, HelpCircle, ChevronDown, ChevronRight 
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';

interface FAQ {
  id: string;
  question: string;
  answer: string;
  category: string;
}

const DEFAULT_FAQS: FAQ[] = [
  {
    id: '1',
    question: 'How do I add products to my store?',
    answer: 'Go to Dashboard → Products → Click "Add Product". Fill in the product details including name, price, description, and images. Click Save to publish.',
    category: 'Products',
  },
  {
    id: '2',
    question: 'How do I connect my custom domain?',
    answer: 'Navigate to Dashboard → Settings → Domain. Enter your domain name and follow the DNS configuration instructions. Verification usually takes 24-48 hours.',
    category: 'Settings',
  },
  {
    id: '3',
    question: 'How do I process a refund?',
    answer: 'Go to Orders → Select the order → Click "Refund". Enter the refund amount and reason. The customer will be notified automatically.',
    category: 'Orders',
  },
  {
    id: '4',
    question: 'How do I upgrade my subscription plan?',
    answer: 'Go to Dashboard → Subscription → Select your desired plan → Complete the payment. Your new features will be available immediately.',
    category: 'Billing',
  },
  {
    id: '5',
    question: 'How do I enable AI features?',
    answer: 'AI features are available on Grow plan and above. Upgrade your plan to access AI product descriptions, content generation, and recommendations.',
    category: 'Features',
  },
  {
    id: '6',
    question: 'How do I add staff members?',
    answer: 'Go to Dashboard → Staff Access → Click "Invite Staff". Enter their email and select their permissions. They will receive an invitation email.',
    category: 'Settings',
  },
  {
    id: '7',
    question: 'How do I set up shipping methods?',
    answer: 'Navigate to Dashboard → Shipping. Add shipping methods with rates, estimated delivery times, and any conditions like minimum order value.',
    category: 'Settings',
  },
  {
    id: '8',
    question: 'How do I create discount codes?',
    answer: 'Go to Dashboard → Discounts → Create Discount. Set the code, discount type (percentage/fixed), and any conditions like expiry date or minimum order.',
    category: 'Marketing',
  },
];

const CATEGORIES = ['All', 'Products', 'Orders', 'Settings', 'Billing', 'Features', 'Marketing'];

export function AdminMerchantSupport() {
  const { toast } = useToast();
  const [faqs, setFaqs] = useState<FAQ[]>(DEFAULT_FAQS);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [editingFaq, setEditingFaq] = useState<FAQ | null>(null);
  const [isAdding, setIsAdding] = useState(false);
  const [newFaq, setNewFaq] = useState<Partial<FAQ>>({ question: '', answer: '', category: 'Products' });
  const [expandedFaqs, setExpandedFaqs] = useState<Set<string>>(new Set());

  const toggleExpanded = (id: string) => {
    setExpandedFaqs(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const filteredFaqs = faqs.filter(faq => {
    const matchesSearch = faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || faq.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const handleSaveFaq = () => {
    if (!editingFaq) return;
    setFaqs(prev => prev.map(f => f.id === editingFaq.id ? editingFaq : f));
    setEditingFaq(null);
    toast({ title: 'FAQ updated' });
  };

  const handleAddFaq = () => {
    if (!newFaq.question || !newFaq.answer) {
      toast({ title: 'Error', description: 'Please fill in all fields', variant: 'destructive' });
      return;
    }
    const id = Date.now().toString();
    setFaqs(prev => [...prev, { ...newFaq, id } as FAQ]);
    setNewFaq({ question: '', answer: '', category: 'Products' });
    setIsAdding(false);
    toast({ title: 'FAQ added' });
  };

  const handleDeleteFaq = (id: string) => {
    setFaqs(prev => prev.filter(f => f.id !== id));
    toast({ title: 'FAQ deleted' });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <HelpCircle className="h-5 w-5 text-primary" />
                Quick Support Answers
              </CardTitle>
              <CardDescription>
                Common questions and answers for merchant support
              </CardDescription>
            </div>
            <Button onClick={() => setIsAdding(true)} size="sm">
              <Plus className="h-4 w-4 mr-2" />
              Add FAQ
            </Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Search and Filter */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search FAQs..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <div className="flex gap-2 flex-wrap">
              {CATEGORIES.map(cat => (
                <Button
                  key={cat}
                  variant={selectedCategory === cat ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSelectedCategory(cat)}
                  className="text-xs"
                >
                  {cat}
                </Button>
              ))}
            </div>
          </div>

          {/* Add New FAQ Form */}
          {isAdding && (
            <Card className="border-primary/50 bg-primary/5">
              <CardContent className="pt-4 space-y-3">
                <Input
                  placeholder="Question"
                  value={newFaq.question}
                  onChange={(e) => setNewFaq({ ...newFaq, question: e.target.value })}
                />
                <Textarea
                  placeholder="Answer"
                  value={newFaq.answer}
                  onChange={(e) => setNewFaq({ ...newFaq, answer: e.target.value })}
                  rows={3}
                />
                <div className="flex items-center gap-2">
                  <select
                    value={newFaq.category}
                    onChange={(e) => setNewFaq({ ...newFaq, category: e.target.value })}
                    className="h-9 rounded-md border border-input bg-background px-3 text-sm"
                  >
                    {CATEGORIES.filter(c => c !== 'All').map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                  <div className="flex-1" />
                  <Button variant="ghost" size="sm" onClick={() => setIsAdding(false)}>
                    <X className="h-4 w-4" />
                  </Button>
                  <Button size="sm" onClick={handleAddFaq}>
                    <Save className="h-4 w-4 mr-2" />
                    Save
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* FAQ List */}
          <div className="space-y-2">
            {filteredFaqs.map(faq => (
              <Collapsible
                key={faq.id}
                open={expandedFaqs.has(faq.id)}
                onOpenChange={() => toggleExpanded(faq.id)}
              >
                <div className="border rounded-lg overflow-hidden">
                  <CollapsibleTrigger asChild>
                    <button className="w-full flex items-center justify-between p-4 text-left hover:bg-muted/50 transition-colors">
                      <div className="flex items-center gap-3 flex-1 min-w-0">
                        {expandedFaqs.has(faq.id) ? (
                          <ChevronDown className="h-4 w-4 text-muted-foreground shrink-0" />
                        ) : (
                          <ChevronRight className="h-4 w-4 text-muted-foreground shrink-0" />
                        )}
                        <span className="font-medium truncate">{faq.question}</span>
                      </div>
                      <Badge variant="secondary" className="ml-2 shrink-0">{faq.category}</Badge>
                    </button>
                  </CollapsibleTrigger>
                  <CollapsibleContent>
                    <div className="px-4 pb-4 pt-0">
                      {editingFaq?.id === faq.id ? (
                        <div className="space-y-3">
                          <Input
                            value={editingFaq.question}
                            onChange={(e) => setEditingFaq({ ...editingFaq, question: e.target.value })}
                          />
                          <Textarea
                            value={editingFaq.answer}
                            onChange={(e) => setEditingFaq({ ...editingFaq, answer: e.target.value })}
                            rows={3}
                          />
                          <div className="flex gap-2">
                            <Button size="sm" onClick={handleSaveFaq}>
                              <Save className="h-4 w-4 mr-2" />
                              Save
                            </Button>
                            <Button size="sm" variant="ghost" onClick={() => setEditingFaq(null)}>
                              Cancel
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <p className="text-sm text-muted-foreground whitespace-pre-wrap pl-7">
                            {faq.answer}
                          </p>
                          <div className="flex gap-2 mt-3 pl-7">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={(e) => {
                                e.stopPropagation();
                                setEditingFaq(faq);
                              }}
                            >
                              <Edit2 className="h-4 w-4 mr-2" />
                              Edit
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              className="text-destructive hover:text-destructive"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteFaq(faq.id);
                              }}
                            >
                              <Trash2 className="h-4 w-4 mr-2" />
                              Delete
                            </Button>
                          </div>
                        </>
                      )}
                    </div>
                  </CollapsibleContent>
                </div>
              </Collapsible>
            ))}

            {filteredFaqs.length === 0 && (
              <div className="text-center py-8 text-muted-foreground">
                <MessageSquare className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p>No FAQs found matching your search.</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
