import { useState, useEffect, useMemo, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useStore } from '@/hooks/useStore';
import { isLaravelAuthEnabled } from '@/lib/laravelApi';
import {
  formatLaravelError,
  laravelGetCustomer,
  laravelListCustomers,
  laravelListOrders,
  type LaravelCustomerRow,
} from '@/lib/merchantApi';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { 
  Search, 
  Users, 
  Plus, 
  MoreHorizontal, 
  Pencil, 
  Trash2, 
  Loader2,
  Mail,
  Phone,
  ShoppingBag,
  DollarSign,
  UserPlus,
  TrendingUp,
  Filter,
  Download,
  Eye,
  Star,
  Calendar,
  MapPin,
  Package,
  Clock,
  CheckCircle2,
  XCircle,
  Truck,
  CreditCard,
  ArrowUpRight,
  History,
  Tag,
  MessageSquare,
  Activity,
  Circle,
  Layers,
  Settings,
  UserCheck,
  RefreshCw,
  Sparkles,
  Target
} from 'lucide-react';
import { format, formatDistanceToNow, subDays, isAfter } from 'date-fns';

interface Customer {
  id: string;
  email: string;
  first_name: string | null;
  last_name: string | null;
  phone: string | null;
  notes: string | null;
  accepts_marketing: boolean;
  total_orders: number;
  total_spent: number;
  created_at: string;
  updated_at: string;
  tags: string[];
}

interface Order {
  id: string;
  order_number: string;
  status: string;
  total: number;
  subtotal: number;
  shipping_amount: number;
  discount_amount: number;
  created_at: string;
  items_count?: number;
}

function mapLaravelCustomerRow(row: LaravelCustomerRow): Customer {
  const spent =
    typeof row.total_spent === 'string' ? parseFloat(row.total_spent) || 0 : row.total_spent ?? 0;
  const orders =
    typeof row.total_orders === 'string' ? parseInt(String(row.total_orders), 10) : row.total_orders ?? 0;
  return {
    id: row.id,
    email: row.email,
    first_name: row.first_name,
    last_name: row.last_name,
    phone: row.phone ?? null,
    notes: row.notes ?? null,
    accepts_marketing: row.accepts_marketing ?? false,
    total_orders: orders,
    total_spent: spent,
    created_at: row.created_at ?? '',
    updated_at: row.updated_at ?? row.created_at ?? '',
    tags: Array.isArray(row.tags) ? row.tags : [],
  };
}

interface Address {
  id: string;
  label: string | null;
  first_name: string;
  last_name: string;
  address_line1: string;
  address_line2: string | null;
  city: string;
  state: string | null;
  postal_code: string;
  country: string;
  phone: string | null;
  is_default: boolean;
}

interface SegmentCondition {
  id: string;
  field: 'total_spent' | 'total_orders' | 'days_since_signup' | 'days_since_order' | 'accepts_marketing' | 'has_tag';
  operator: 'gt' | 'gte' | 'lt' | 'lte' | 'eq' | 'contains';
  value: string | number | boolean;
}

interface CustomerSegment {
  id: string;
  name: string;
  description: string | null;
  color: string;
  conditions: any;
  is_auto: boolean;
  customer_count: number;
  created_at: string;
  updated_at: string;
}

interface CustomerActivity {
  id: string;
  activity_type: string;
  title: string;
  description: string | null;
  metadata: any;
  created_at: string;
}

const CONDITION_FIELDS = [
  { value: 'total_spent', label: 'Total Spent ($)', type: 'number' },
  { value: 'total_orders', label: 'Total Orders', type: 'number' },
  { value: 'days_since_signup', label: 'Days Since Signup', type: 'number' },
  { value: 'days_since_order', label: 'Days Since Last Order', type: 'number' },
  { value: 'accepts_marketing', label: 'Accepts Marketing', type: 'boolean' },
  { value: 'has_tag', label: 'Has Tag', type: 'string' },
];

const CONDITION_OPERATORS = {
  number: [
    { value: 'gt', label: 'Greater than' },
    { value: 'gte', label: 'Greater than or equal' },
    { value: 'lt', label: 'Less than' },
    { value: 'lte', label: 'Less than or equal' },
    { value: 'eq', label: 'Equals' },
  ],
  boolean: [
    { value: 'eq', label: 'Is' },
  ],
  string: [
    { value: 'contains', label: 'Contains' },
    { value: 'eq', label: 'Equals' },
  ],
};

type FilterType = 'all' | 'new' | 'repeat' | 'vip' | 'marketing' | 'inactive';
type SortType = 'newest' | 'oldest' | 'spent_high' | 'spent_low' | 'orders_high' | 'name';

const ORDER_STATUS_CONFIG: Record<string, { label: string; color: string; icon: React.ElementType }> = {
  pending: { label: 'Pending', color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400', icon: Clock },
  confirmed: { label: 'Confirmed', color: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400', icon: CheckCircle2 },
  processing: { label: 'Processing', color: 'bg-purple-100 text-purple-800 dark:bg-purple-900/30 dark:text-purple-400', icon: Package },
  shipped: { label: 'Shipped', color: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-400', icon: Truck },
  delivered: { label: 'Delivered', color: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400', icon: CheckCircle2 },
  canceled: { label: 'Canceled', color: 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400', icon: XCircle },
  refunded: { label: 'Refunded', color: 'bg-gray-100 text-gray-800 dark:bg-gray-900/30 dark:text-gray-400', icon: CreditCard },
};

const ACTIVITY_ICONS: Record<string, React.ElementType> = {
  order_placed: ShoppingBag,
  order_delivered: Truck,
  order_canceled: XCircle,
  order_refunded: CreditCard,
  account_created: UserPlus,
  profile_updated: Pencil,
  address_added: MapPin,
  marketing_optin: Mail,
  marketing_optout: Mail,
  tag_added: Tag,
  tag_removed: Tag,
  segment_assigned: Layers,
  note_added: MessageSquare,
  default: Activity,
};

const ACTIVITY_COLORS: Record<string, string> = {
  order_placed: 'bg-green-500',
  order_delivered: 'bg-blue-500',
  order_canceled: 'bg-red-500',
  order_refunded: 'bg-orange-500',
  account_created: 'bg-purple-500',
  profile_updated: 'bg-indigo-500',
  address_added: 'bg-cyan-500',
  marketing_optin: 'bg-emerald-500',
  marketing_optout: 'bg-gray-500',
  tag_added: 'bg-amber-500',
  tag_removed: 'bg-slate-500',
  segment_assigned: 'bg-pink-500',
  note_added: 'bg-teal-500',
  default: 'bg-gray-400',
};

const SEGMENT_COLORS = [
  '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6',
  '#EC4899', '#06B6D4', '#84CC16', '#F97316', '#6366F1'
];

export function CustomerList() {
  const { store } = useStore();
  const { toast } = useToast();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [segments, setSegments] = useState<CustomerSegment[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [showDialog, setShowDialog] = useState(false);
  const [showDetailDialog, setShowDetailDialog] = useState(false);
  const [showSegmentDialog, setShowSegmentDialog] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [customerOrders, setCustomerOrders] = useState<Order[]>([]);
  const [customerAddresses, setCustomerAddresses] = useState<Address[]>([]);
  const [customerActivities, setCustomerActivities] = useState<CustomerActivity[]>([]);
  const [customerSegments, setCustomerSegments] = useState<string[]>([]);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [editingSegment, setEditingSegment] = useState<CustomerSegment | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterType>('all');
  const [segmentFilter, setSegmentFilter] = useState<string>('all');
  const [sort, setSort] = useState<SortType>('newest');
  const [detailTab, setDetailTab] = useState('overview');
  const [mainTab, setMainTab] = useState<'customers' | 'segments'>('customers');

  const [form, setForm] = useState({
    email: '',
    first_name: '',
    last_name: '',
    phone: '',
    notes: '',
    accepts_marketing: false,
    tags: '',
  });

  const [segmentForm, setSegmentForm] = useState({
    name: '',
    description: '',
    color: SEGMENT_COLORS[0],
    is_auto: false,
  });

  const [segmentConditions, setSegmentConditions] = useState<SegmentCondition[]>([]);
  const [runningAutoAssign, setRunningAutoAssign] = useState<string | null>(null);

  useEffect(() => {
    if (store) {
      fetchCustomers();
      fetchSegments();
    }
  }, [store]);

  async function fetchCustomers() {
    if (!store) return;
    setLoading(true);

    if (isLaravelAuthEnabled()) {
      try {
        const rows = await laravelListCustomers(store.id);
        setCustomers(rows.map(mapLaravelCustomerRow));
      } catch (e) {
        toast({
          variant: 'destructive',
          title: 'Error loading customers',
          description: formatLaravelError(e),
        });
      }
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from('customers')
      .select('*')
      .eq('store_id', store.id)
      .order('created_at', { ascending: false });

    if (error) {
      toast({ variant: 'destructive', title: 'Error loading customers', description: error.message });
    } else {
      setCustomers(data || []);
    }
    setLoading(false);
  }

  async function fetchSegments() {
    if (!store) return;

    if (isLaravelAuthEnabled()) {
      setSegments([]);
      return;
    }

    const { data, error } = await supabase
      .from('customer_segments')
      .select('*')
      .eq('store_id', store.id)
      .order('created_at', { ascending: false });

    if (!error && data) {
      setSegments(data);
    }
  }

  async function fetchCustomerDetails(customerId: string) {
    setLoadingDetails(true);
    setCustomerOrders([]);
    setCustomerAddresses([]);
    setCustomerActivities([]);
    setCustomerSegments([]);

    if (!store) {
      setLoadingDetails(false);
      return;
    }

    if (isLaravelAuthEnabled()) {
      try {
        await laravelGetCustomer(store.id, customerId);
        const allOrders = await laravelListOrders(store.id);
        const forCustomer = allOrders.filter((o) => o.customer_id === customerId);
        const num = (v: number | string | null | undefined) =>
          v === null || v === undefined ? 0 : typeof v === 'string' ? parseFloat(v) || 0 : v;
        setCustomerOrders(
          forCustomer.map((o) => ({
            id: o.id,
            order_number: o.order_number,
            status: o.status,
            total: num(o.total),
            subtotal: num(o.subtotal ?? o.total),
            shipping_amount: num(o.shipping_amount),
            discount_amount: num(o.discount_amount),
            created_at: o.created_at ?? '',
            items_count: o.items?.length ?? 0,
          })),
        );
      } catch (e) {
        toast({
          variant: 'destructive',
          title: 'Error loading customer',
          description: formatLaravelError(e),
        });
      }
      setLoadingDetails(false);
      return;
    }

    // Fetch orders, addresses, activities, and segment assignments in parallel
    const [ordersRes, addressesRes, activitiesRes, segmentsRes] = await Promise.all([
      supabase
        .from('orders')
        .select(`
          id, order_number, status, total, subtotal, shipping_amount, discount_amount, created_at,
          order_items(id)
        `)
        .eq('customer_id', customerId)
        .order('created_at', { ascending: false }),
      supabase
        .from('customer_addresses')
        .select('*')
        .eq('customer_id', customerId)
        .order('is_default', { ascending: false }),
      supabase
        .from('customer_activities')
        .select('*')
        .eq('customer_id', customerId)
        .order('created_at', { ascending: false })
        .limit(50),
      supabase
        .from('customer_segment_assignments')
        .select('segment_id')
        .eq('customer_id', customerId)
    ]);

    if (ordersRes.data) {
      setCustomerOrders(ordersRes.data.map(o => ({
        ...o,
        items_count: Array.isArray(o.order_items) ? o.order_items.length : 0
      })));
    }

    if (addressesRes.data) {
      setCustomerAddresses(addressesRes.data);
    }

    if (activitiesRes.data) {
      setCustomerActivities(activitiesRes.data);
    }

    if (segmentsRes.data) {
      setCustomerSegments(segmentsRes.data.map(s => s.segment_id));
    }

    setLoadingDetails(false);
  }

  // Log activity helper
  const logActivity = useCallback(async (
    customerId: string, 
    activityType: string, 
    title: string, 
    description?: string,
    metadata?: any
  ) => {
    if (!store) return;
    if (isLaravelAuthEnabled()) {
      return;
    }

    await supabase.from('customer_activities').insert({
      customer_id: customerId,
      store_id: store.id,
      activity_type: activityType,
      title,
      description,
      metadata: metadata || {},
    });
  }, [store]);

  // Stats calculations
  const stats = useMemo(() => {
    const total = customers.length;
    const thirtyDaysAgo = subDays(new Date(), 30);
    
    const newCustomers = customers.filter(c => 
      isAfter(new Date(c.created_at), thirtyDaysAgo)
    ).length;
    
    const totalRevenue = customers.reduce((sum, c) => sum + c.total_spent, 0);
    const totalOrders = customers.reduce((sum, c) => sum + c.total_orders, 0);
    const avgOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
    const repeatCustomers = customers.filter(c => c.total_orders > 1).length;
    const marketingOptIn = customers.filter(c => c.accepts_marketing).length;
    const avgLifetimeValue = total > 0 ? totalRevenue / total : 0;

    return { 
      total, 
      newCustomers, 
      totalRevenue, 
      avgOrderValue, 
      repeatCustomers, 
      marketingOptIn,
      avgLifetimeValue,
      totalOrders
    };
  }, [customers]);

  // Filter and sort logic
  const filteredCustomers = useMemo(() => {
    let result = [...customers];

    // Apply segment filter
    const thirtyDaysAgo = subDays(new Date(), 30);
    const ninetyDaysAgo = subDays(new Date(), 90);
    
    switch (filter) {
      case 'new':
        result = result.filter(c => isAfter(new Date(c.created_at), thirtyDaysAgo));
        break;
      case 'repeat':
        result = result.filter(c => c.total_orders > 1);
        break;
      case 'vip':
        result = result.filter(c => c.total_spent >= 500 || c.tags?.includes('VIP'));
        break;
      case 'marketing':
        result = result.filter(c => c.accepts_marketing);
        break;
      case 'inactive':
        result = result.filter(c => 
          c.total_orders === 0 || !isAfter(new Date(c.updated_at), ninetyDaysAgo)
        );
        break;
    }

    // Apply search
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      result = result.filter(c =>
        c.email.toLowerCase().includes(query) ||
        `${c.first_name || ''} ${c.last_name || ''}`.toLowerCase().includes(query) ||
        c.phone?.toLowerCase().includes(query) ||
        c.tags?.some(t => t.toLowerCase().includes(query))
      );
    }

    // Apply sort
    switch (sort) {
      case 'newest':
        result.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
        break;
      case 'oldest':
        result.sort((a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime());
        break;
      case 'spent_high':
        result.sort((a, b) => b.total_spent - a.total_spent);
        break;
      case 'spent_low':
        result.sort((a, b) => a.total_spent - b.total_spent);
        break;
      case 'orders_high':
        result.sort((a, b) => b.total_orders - a.total_orders);
        break;
      case 'name':
        result.sort((a, b) => {
          const nameA = `${a.first_name || ''} ${a.last_name || ''}`.trim().toLowerCase();
          const nameB = `${b.first_name || ''} ${b.last_name || ''}`.trim().toLowerCase();
          return nameA.localeCompare(nameB);
        });
        break;
    }

    return result;
  }, [customers, filter, searchQuery, sort]);

  function getInitials(customer: Customer): string {
    const first = customer.first_name?.charAt(0) || '';
    const last = customer.last_name?.charAt(0) || '';
    if (first || last) return (first + last).toUpperCase();
    return customer.email.charAt(0).toUpperCase();
  }

  function getAvatarColor(email: string): string {
    const colors = [
      'bg-blue-500', 'bg-green-500', 'bg-purple-500', 'bg-orange-500',
      'bg-pink-500', 'bg-indigo-500', 'bg-teal-500', 'bg-rose-500'
    ];
    const index = email.charCodeAt(0) % colors.length;
    return colors[index];
  }

  function getCustomerTier(customer: Customer): { label: string; color: string } {
    if (customer.total_spent >= 1000 || customer.tags?.includes('VIP')) {
      return { label: 'VIP', color: 'bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400' };
    }
    if (customer.total_spent >= 500) {
      return { label: 'Gold', color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400' };
    }
    if (customer.total_orders > 2) {
      return { label: 'Loyal', color: 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400' };
    }
    if (customer.total_orders === 0) {
      return { label: 'New', color: 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' };
    }
    return { label: 'Regular', color: 'bg-gray-100 text-gray-800 dark:bg-gray-800/50 dark:text-gray-400' };
  }

  function getDisplayName(customer: Customer): string {
    if (customer.first_name || customer.last_name) {
      return `${customer.first_name || ''} ${customer.last_name || ''}`.trim();
    }
    return customer.email.split('@')[0];
  }

  function resetForm() {
    setForm({
      email: '',
      first_name: '',
      last_name: '',
      phone: '',
      notes: '',
      accepts_marketing: false,
      tags: '',
    });
    setEditingCustomer(null);
  }

  function resetSegmentForm() {
    setSegmentForm({
      name: '',
      description: '',
      color: SEGMENT_COLORS[Math.floor(Math.random() * SEGMENT_COLORS.length)],
      is_auto: false,
    });
    setEditingSegment(null);
  }

  function openEdit(customer: Customer) {
    setEditingCustomer(customer);
    setForm({
      email: customer.email,
      first_name: customer.first_name || '',
      last_name: customer.last_name || '',
      phone: customer.phone || '',
      notes: customer.notes || '',
      accepts_marketing: customer.accepts_marketing,
      tags: customer.tags?.join(', ') || '',
    });
    setShowDetailDialog(false);
    setShowDialog(true);
  }

  function openCreate() {
    resetForm();
    setShowDialog(true);
  }

  function openSegmentCreate() {
    resetSegmentForm();
    setSegmentConditions([]);
    setShowSegmentDialog(true);
  }

  function openSegmentEdit(segment: CustomerSegment) {
    setEditingSegment(segment);
    setSegmentForm({
      name: segment.name,
      description: segment.description || '',
      color: segment.color,
      is_auto: segment.is_auto,
    });
    // Parse conditions from segment
    const conditions = Array.isArray(segment.conditions) ? segment.conditions : [];
    setSegmentConditions(conditions as SegmentCondition[]);
    setShowSegmentDialog(true);
  }

  function addCondition() {
    setSegmentConditions([
      ...segmentConditions,
      {
        id: crypto.randomUUID(),
        field: 'total_spent',
        operator: 'gte',
        value: 100,
      }
    ]);
  }

  function updateCondition(id: string, updates: Partial<SegmentCondition>) {
    setSegmentConditions(conditions => 
      conditions.map(c => c.id === id ? { ...c, ...updates } : c)
    );
  }

  function removeCondition(id: string) {
    setSegmentConditions(conditions => conditions.filter(c => c.id !== id));
  }

  function evaluateCondition(customer: Customer, condition: SegmentCondition): boolean {
    const now = new Date();
    let fieldValue: any;

    switch (condition.field) {
      case 'total_spent':
        fieldValue = customer.total_spent;
        break;
      case 'total_orders':
        fieldValue = customer.total_orders;
        break;
      case 'days_since_signup':
        fieldValue = Math.floor((now.getTime() - new Date(customer.created_at).getTime()) / (1000 * 60 * 60 * 24));
        break;
      case 'days_since_order':
        fieldValue = Math.floor((now.getTime() - new Date(customer.updated_at).getTime()) / (1000 * 60 * 60 * 24));
        break;
      case 'accepts_marketing':
        fieldValue = customer.accepts_marketing;
        break;
      case 'has_tag':
        return customer.tags?.some(t => 
          t.toLowerCase().includes(String(condition.value).toLowerCase())
        ) || false;
      default:
        return false;
    }

    const compareValue = typeof condition.value === 'string' ? parseFloat(condition.value) || 0 : condition.value;

    switch (condition.operator) {
      case 'gt':
        return fieldValue > compareValue;
      case 'gte':
        return fieldValue >= compareValue;
      case 'lt':
        return fieldValue < compareValue;
      case 'lte':
        return fieldValue <= compareValue;
      case 'eq':
        return fieldValue === compareValue;
      case 'contains':
        return String(fieldValue).toLowerCase().includes(String(condition.value).toLowerCase());
      default:
        return false;
    }
  }

  function evaluateAllConditions(customer: Customer, conditions: SegmentCondition[]): boolean {
    if (conditions.length === 0) return false;
    return conditions.every(condition => evaluateCondition(customer, condition));
  }

  async function runAutoAssignment(segment: CustomerSegment) {
    if (!store) return;

    if (isLaravelAuthEnabled()) {
      toast({
        variant: 'destructive',
        title: 'Not available',
        description: 'Customer segments are not synced with Laravel yet.',
      });
      return;
    }

    const conditions = Array.isArray(segment.conditions) ? segment.conditions as SegmentCondition[] : [];
    if (conditions.length === 0) {
      toast({ variant: 'destructive', title: 'No conditions defined', description: 'Add conditions to auto-assign customers' });
      return;
    }

    setRunningAutoAssign(segment.id);

    // Get matching customers
    const matchingCustomers = customers.filter(c => evaluateAllConditions(c, conditions));
    
    // Get current assignments
    const { data: currentAssignments } = await supabase
      .from('customer_segment_assignments')
      .select('customer_id')
      .eq('segment_id', segment.id);

    const currentIds = new Set(currentAssignments?.map(a => a.customer_id) || []);
    const matchingIds = new Set(matchingCustomers.map(c => c.id));

    // Customers to add
    const toAdd = matchingCustomers.filter(c => !currentIds.has(c.id));
    // Customers to remove (no longer match)
    const toRemove = Array.from(currentIds).filter(id => !matchingIds.has(id));

    let addedCount = 0;
    let removedCount = 0;

    // Add new matches
    if (toAdd.length > 0) {
      const { error } = await supabase
        .from('customer_segment_assignments')
        .insert(toAdd.map(c => ({ customer_id: c.id, segment_id: segment.id })));
      
      if (!error) {
        addedCount = toAdd.length;
        // Log activities
        for (const customer of toAdd) {
          await logActivity(customer.id, 'segment_assigned', `Added to "${segment.name}"`, 'Auto-assigned based on segment rules');
        }
      }
    }

    // Remove non-matches
    if (toRemove.length > 0) {
      const { error } = await supabase
        .from('customer_segment_assignments')
        .delete()
        .eq('segment_id', segment.id)
        .in('customer_id', toRemove);
      
      if (!error) {
        removedCount = toRemove.length;
      }
    }

    // Update segment customer count
    await supabase
      .from('customer_segments')
      .update({ customer_count: matchingCustomers.length })
      .eq('id', segment.id);

    await fetchSegments();
    setRunningAutoAssign(null);
    
    toast({ 
      title: 'Auto-assignment complete', 
      description: `Added ${addedCount}, removed ${removedCount} customers. Total: ${matchingCustomers.length}`
    });
  }

  function getConditionPreview(conditions: SegmentCondition[]): string {
    if (!Array.isArray(conditions) || conditions.length === 0) return 'No rules defined';
    
    return conditions.map(c => {
      const field = CONDITION_FIELDS.find(f => f.value === c.field)?.label || c.field;
      const opLabel = c.operator === 'gt' ? '>' : c.operator === 'gte' ? '≥' : 
                      c.operator === 'lt' ? '<' : c.operator === 'lte' ? '≤' :
                      c.operator === 'eq' ? '=' : 'contains';
      return `${field} ${opLabel} ${c.value}`;
    }).join(' AND ');
  }

  async function openDetail(customer: Customer) {
    setSelectedCustomer(customer);
    setDetailTab('overview');
    setShowDetailDialog(true);
    await fetchCustomerDetails(customer.id);
  }

  async function handleSave() {
    if (!store || !form.email.trim()) {
      toast({ variant: 'destructive', title: 'Email is required' });
      return;
    }

    if (isLaravelAuthEnabled()) {
      toast({
        variant: 'destructive',
        title: 'Not available',
        description: 'Creating and editing customers from the dashboard requires a future API update.',
      });
      return;
    }

    setSaving(true);
    const data = {
      store_id: store.id,
      email: form.email.trim(),
      first_name: form.first_name.trim() || null,
      last_name: form.last_name.trim() || null,
      phone: form.phone.trim() || null,
      notes: form.notes.trim() || null,
      accepts_marketing: form.accepts_marketing,
      tags: form.tags ? form.tags.split(',').map(t => t.trim()).filter(Boolean) : [],
    };

    let error;
    if (editingCustomer) {
      ({ error } = await supabase.from('customers').update(data).eq('id', editingCustomer.id));
      if (!error) {
        await logActivity(editingCustomer.id, 'profile_updated', 'Profile updated', 'Customer profile information was updated');
      }
    } else {
      const { data: newCustomer, error: insertError } = await supabase.from('customers').insert(data).select().single();
      error = insertError;
      if (!error && newCustomer) {
        await logActivity(newCustomer.id, 'account_created', 'Account created', 'Customer account was manually created');
      }
    }

    if (error) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    } else {
      toast({ title: editingCustomer ? 'Customer updated' : 'Customer created' });
      setShowDialog(false);
      resetForm();
      await fetchCustomers();
    }
    setSaving(false);
  }

  async function handleSegmentSave() {
    if (!store || !segmentForm.name.trim()) {
      toast({ variant: 'destructive', title: 'Segment name is required' });
      return;
    }

    if (isLaravelAuthEnabled()) {
      toast({
        variant: 'destructive',
        title: 'Not available',
        description: 'Customer segments are not synced with Laravel yet.',
      });
      return;
    }

    // Validate auto segments must have conditions
    if (segmentForm.is_auto && segmentConditions.length === 0) {
      toast({ variant: 'destructive', title: 'Auto segments require at least one condition' });
      return;
    }

    setSaving(true);
    const data = {
      store_id: store.id,
      name: segmentForm.name.trim(),
      description: segmentForm.description.trim() || null,
      color: segmentForm.color,
      is_auto: segmentForm.is_auto,
      conditions: segmentConditions as unknown as any,
    };

    let error;
    let savedSegment: CustomerSegment | null = null;
    
    if (editingSegment) {
      const { data: updated, error: updateError } = await supabase
        .from('customer_segments')
        .update(data)
        .eq('id', editingSegment.id)
        .select()
        .single();
      error = updateError;
      savedSegment = updated;
    } else {
      const { data: inserted, error: insertError } = await supabase
        .from('customer_segments')
        .insert(data)
        .select()
        .single();
      error = insertError;
      savedSegment = inserted;
    }

    if (error) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    } else {
      toast({ title: editingSegment ? 'Segment updated' : 'Segment created' });
      setShowSegmentDialog(false);
      resetSegmentForm();
      setSegmentConditions([]);
      await fetchSegments();
      
      // Auto-run assignment if it's an auto segment
      if (segmentForm.is_auto && savedSegment) {
        await runAutoAssignment(savedSegment);
      }
    }
    setSaving(false);
  }

  async function handleDelete(id: string) {
    if (!confirm('Are you sure you want to delete this customer? This action cannot be undone and will remove all associated data.')) return;

    if (isLaravelAuthEnabled()) {
      toast({
        variant: 'destructive',
        title: 'Not available',
        description: 'Deleting customers is not exposed on the Laravel API yet.',
      });
      return;
    }

    setDeleting(id);
    const { error } = await supabase.from('customers').delete().eq('id', id);
    
    if (error) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    } else {
      toast({ title: 'Customer deleted' });
      setShowDetailDialog(false);
      await fetchCustomers();
    }
    setDeleting(null);
  }

  async function handleDeleteSegment(id: string) {
    if (!confirm('Are you sure you want to delete this segment? Customers will be unassigned from it.')) return;

    if (isLaravelAuthEnabled()) {
      toast({
        variant: 'destructive',
        title: 'Not available',
        description: 'Customer segments are not synced with Laravel yet.',
      });
      return;
    }

    setDeleting(id);
    const { error } = await supabase.from('customer_segments').delete().eq('id', id);
    
    if (error) {
      toast({ variant: 'destructive', title: 'Error', description: error.message });
    } else {
      toast({ title: 'Segment deleted' });
      await fetchSegments();
    }
    setDeleting(null);
  }

  async function toggleSegmentAssignment(segmentId: string) {
    if (!selectedCustomer) return;

    if (isLaravelAuthEnabled()) {
      toast({
        variant: 'destructive',
        title: 'Not available',
        description: 'Customer segments are not synced with Laravel yet.',
      });
      return;
    }

    const isAssigned = customerSegments.includes(segmentId);
    
    if (isAssigned) {
      await supabase
        .from('customer_segment_assignments')
        .delete()
        .eq('customer_id', selectedCustomer.id)
        .eq('segment_id', segmentId);
      setCustomerSegments(prev => prev.filter(s => s !== segmentId));
      await logActivity(
        selectedCustomer.id, 
        'segment_assigned', 
        'Removed from segment',
        `Customer was removed from a segment`
      );
    } else {
      await supabase
        .from('customer_segment_assignments')
        .insert({
          customer_id: selectedCustomer.id,
          segment_id: segmentId
        });
      setCustomerSegments(prev => [...prev, segmentId]);
      await logActivity(
        selectedCustomer.id, 
        'segment_assigned', 
        'Added to segment',
        `Customer was added to a segment`
      );
    }
    
    // Update segment counts
    await fetchSegments();
  }

  async function addActivityNote(note: string) {
    if (!selectedCustomer || !note.trim()) return;
    
    await logActivity(
      selectedCustomer.id,
      'note_added',
      'Note added',
      note.trim()
    );
    
    await fetchCustomerDetails(selectedCustomer.id);
    toast({ title: 'Note added' });
  }

  function exportCustomers() {
    const headers = ['Email', 'First Name', 'Last Name', 'Phone', 'Orders', 'Total Spent', 'Avg Order', 'Marketing', 'Tags', 'Tier', 'Joined'];
    const rows = filteredCustomers.map(c => {
      const avgOrder = c.total_orders > 0 ? (c.total_spent / c.total_orders).toFixed(2) : '0.00';
      return [
        c.email,
        c.first_name || '',
        c.last_name || '',
        c.phone || '',
        c.total_orders,
        c.total_spent.toFixed(2),
        avgOrder,
        c.accepts_marketing ? 'Yes' : 'No',
        c.tags?.join(';') || '',
        getCustomerTier(c).label,
        format(new Date(c.created_at), 'yyyy-MM-dd')
      ];
    });
    
    const csv = [headers.join(','), ...rows.map(r => r.map(v => `"${v}"`).join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `customers-${format(new Date(), 'yyyy-MM-dd')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast({ title: `Exported ${filteredCustomers.length} customers` });
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-foreground">Customers</h2>
          <p className="text-muted-foreground">
            {stats.total} customers · ${stats.totalRevenue.toLocaleString()} lifetime revenue
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={exportCustomers} disabled={filteredCustomers.length === 0}>
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
          <Button onClick={openCreate}>
            <Plus className="mr-2 h-4 w-4" />
            Add Customer
          </Button>
        </div>
      </div>

      {/* Main Tabs */}
      <Tabs value={mainTab} onValueChange={(v) => setMainTab(v as 'customers' | 'segments')}>
        <TabsList>
          <TabsTrigger value="customers" className="gap-2">
            <Users className="h-4 w-4 text-muted-foreground" />
            Customers
          </TabsTrigger>
          <TabsTrigger value="segments" className="gap-2">
            <Layers className="h-4 w-4 text-muted-foreground" />
            Segments
            {segments.length > 0 && (
              <Badge variant="secondary" className="ml-1">{segments.length}</Badge>
            )}
          </TabsTrigger>
        </TabsList>

        <TabsContent value="customers" className="space-y-6 mt-6">
          {/* Stats Cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Customers</p>
                    <p className="text-2xl font-bold">{stats.total}</p>
                    <p className="text-xs text-muted-foreground">
                      +{stats.newCustomers} this month
                    </p>
                  </div>
                  <div className="p-3 bg-muted rounded-full">
                    <Users className="h-5 w-5 text-muted-foreground" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Revenue</p>
                    <p className="text-2xl font-bold">${stats.totalRevenue.toLocaleString()}</p>
                    <p className="text-xs text-muted-foreground">
                      {stats.totalOrders} orders
                    </p>
                  </div>
                  <div className="p-3 bg-muted rounded-full">
                    <DollarSign className="h-5 w-5 text-muted-foreground" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Avg Order Value</p>
                    <p className="text-2xl font-bold">${stats.avgOrderValue.toFixed(2)}</p>
                    <p className="text-xs text-muted-foreground">
                      per transaction
                    </p>
                  </div>
                  <div className="p-3 bg-muted rounded-full">
                    <ShoppingBag className="h-5 w-5 text-muted-foreground" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Repeat Rate</p>
                    <p className="text-2xl font-bold">
                      {stats.total > 0 ? ((stats.repeatCustomers / stats.total) * 100).toFixed(0) : 0}%
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {stats.repeatCustomers} returning
                    </p>
                  </div>
                  <div className="p-3 bg-muted rounded-full">
                    <TrendingUp className="h-5 w-5 text-muted-foreground" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Filters & Search */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by name, email, phone, or tag..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
              />
            </div>
            <div className="flex gap-2">
              <Select value={filter} onValueChange={(v) => setFilter(v as FilterType)}>
                <SelectTrigger className="w-[160px]">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Customers</SelectItem>
                  <SelectItem value="new">New (30 days)</SelectItem>
                  <SelectItem value="repeat">Repeat Buyers</SelectItem>
                  <SelectItem value="vip">VIP Customers</SelectItem>
                  <SelectItem value="marketing">Marketing Opt-in</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
              <Select value={sort} onValueChange={(v) => setSort(v as SortType)}>
                <SelectTrigger className="w-[150px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="newest">Newest First</SelectItem>
                  <SelectItem value="oldest">Oldest First</SelectItem>
                  <SelectItem value="spent_high">Highest Spend</SelectItem>
                  <SelectItem value="spent_low">Lowest Spend</SelectItem>
                  <SelectItem value="orders_high">Most Orders</SelectItem>
                  <SelectItem value="name">Name A-Z</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Results count */}
          {(searchQuery || filter !== 'all') && (
            <div className="flex items-center justify-between">
              <p className="text-sm text-muted-foreground">
                Showing {filteredCustomers.length} of {customers.length} customers
              </p>
              {(searchQuery || filter !== 'all') && (
                <Button variant="ghost" size="sm" onClick={() => { setSearchQuery(''); setFilter('all'); }}>
                  Clear filters
                </Button>
              )}
            </div>
          )}

          {/* Customer List */}
          {filteredCustomers.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-16">
                <div className="p-4 bg-muted/50 rounded-full mb-4">
                  <Users className="h-10 w-10 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">
                  {searchQuery || filter !== 'all' ? 'No customers found' : 'No customers yet'}
                </h3>
                <p className="text-muted-foreground text-center max-w-sm mb-6">
                  {searchQuery || filter !== 'all' 
                    ? 'Try adjusting your search or filter criteria'
                    : 'Customers will appear here after their first purchase, or add them manually'}
                </p>
                {!searchQuery && filter === 'all' && (
                  <Button onClick={openCreate}>
                    <Plus className="mr-2 h-4 w-4" />
                    Add Your First Customer
                  </Button>
                )}
              </CardContent>
            </Card>
          ) : (
            <Card>
              <Table>
                <TableHeader>
                  <TableRow className="hover:bg-transparent">
                    <TableHead>Customer</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-center">Orders</TableHead>
                    <TableHead className="text-right">Total Spent</TableHead>
                    <TableHead className="text-right hidden md:table-cell">Avg Order</TableHead>
                    <TableHead className="hidden lg:table-cell">Last Activity</TableHead>
                    <TableHead className="w-12"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredCustomers.map((customer) => {
                    const tier = getCustomerTier(customer);
                    const avgOrder = customer.total_orders > 0 ? customer.total_spent / customer.total_orders : 0;
                    
                    return (
                      <TableRow 
                        key={customer.id} 
                        className="cursor-pointer group"
                        onClick={() => openDetail(customer)}
                      >
                        <TableCell>
                          <div className="flex items-center gap-3">
                            <Avatar className={`h-10 w-10 ${getAvatarColor(customer.email)}`}>
                              <AvatarFallback className="text-white text-sm font-medium">
                                {getInitials(customer)}
                              </AvatarFallback>
                            </Avatar>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <p className="font-medium text-foreground truncate">
                                  {getDisplayName(customer)}
                                </p>
                                {customer.accepts_marketing && (
                                  <Mail className="h-3.5 w-3.5 text-muted-foreground flex-shrink-0" />
                                )}
                              </div>
                              <p className="text-sm text-muted-foreground truncate">{customer.email}</p>
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <Badge className={tier.color} variant="secondary">
                              {tier.label}
                            </Badge>
                            {customer.tags && customer.tags.length > 0 && (
                              <span className="text-xs text-muted-foreground">
                                +{customer.tags.length}
                              </span>
                            )}
                          </div>
                        </TableCell>
                        <TableCell className="text-center">
                          <span className="font-medium tabular-nums">{customer.total_orders}</span>
                        </TableCell>
                        <TableCell className="text-right">
                          <span className="font-semibold tabular-nums">
                            ${customer.total_spent.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </span>
                        </TableCell>
                        <TableCell className="text-right hidden md:table-cell">
                          <span className="text-muted-foreground tabular-nums">
                            ${avgOrder.toFixed(2)}
                          </span>
                        </TableCell>
                        <TableCell className="hidden lg:table-cell text-muted-foreground text-sm">
                          {formatDistanceToNow(new Date(customer.updated_at), { addSuffix: true })}
                        </TableCell>
                        <TableCell onClick={(e) => e.stopPropagation()}>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button 
                                variant="ghost" 
                                size="icon" 
                                className="opacity-0 group-hover:opacity-100 transition-opacity"
                                disabled={deleting === customer.id}
                              >
                                {deleting === customer.id ? (
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                  <MoreHorizontal className="h-4 w-4" />
                                )}
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onClick={() => openDetail(customer)}>
                                <Eye className="h-4 w-4 mr-2" />
                                View Details
                              </DropdownMenuItem>
                              <DropdownMenuItem onClick={() => openEdit(customer)}>
                                <Pencil className="h-4 w-4 mr-2" />
                                Edit
                              </DropdownMenuItem>
                              <DropdownMenuSeparator />
                              <DropdownMenuItem 
                                onClick={() => handleDelete(customer.id)}
                                className="text-destructive focus:text-destructive"
                              >
                                <Trash2 className="h-4 w-4 mr-2" />
                                Delete
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </Card>
          )}
        </TabsContent>

        {/* Segments Tab */}
        <TabsContent value="segments" className="space-y-6 mt-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold">Customer Segments</h3>
              <p className="text-sm text-muted-foreground">
                Create and manage customer segments for targeted marketing
              </p>
            </div>
            <Button onClick={openSegmentCreate}>
              <Plus className="mr-2 h-4 w-4" />
              Create Segment
            </Button>
          </div>

          {segments.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-16">
                <div className="p-4 bg-muted/50 rounded-full mb-4">
                  <Layers className="h-10 w-10 text-muted-foreground" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">No segments yet</h3>
                <p className="text-muted-foreground text-center max-w-sm mb-6">
                  Create segments to group customers based on behavior, value, or custom criteria
                </p>
                <Button onClick={openSegmentCreate}>
                  <Plus className="mr-2 h-4 w-4" />
                  Create Your First Segment
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {segments.map((segment) => {
                const conditions = Array.isArray(segment.conditions) ? segment.conditions as SegmentCondition[] : [];
                const isRunning = runningAutoAssign === segment.id;
                
                return (
                  <Card key={segment.id} className="group relative overflow-hidden">
                    <div 
                      className="absolute top-0 left-0 w-1 h-full"
                      style={{ backgroundColor: segment.color }}
                    />
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div 
                            className="w-10 h-10 rounded-lg flex items-center justify-center"
                            style={{ backgroundColor: `${segment.color}20` }}
                          >
                            <Target className="h-5 w-5" style={{ color: segment.color }} />
                          </div>
                          <div>
                            <CardTitle className="text-base">{segment.name}</CardTitle>
                            {segment.description && (
                              <p className="text-sm text-muted-foreground line-clamp-1">
                                {segment.description}
                              </p>
                            )}
                          </div>
                        </div>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="h-8 w-8 opacity-0 group-hover:opacity-100 transition-opacity"
                            >
                              <MoreHorizontal className="h-4 w-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem onClick={() => openSegmentEdit(segment)}>
                              <Pencil className="h-4 w-4 mr-2" />
                              Edit
                            </DropdownMenuItem>
                            {segment.is_auto && conditions.length > 0 && (
                              <DropdownMenuItem onClick={() => runAutoAssignment(segment)}>
                                <RefreshCw className="h-4 w-4 mr-2" />
                                Run Auto-Assign
                              </DropdownMenuItem>
                            )}
                            <DropdownMenuSeparator />
                            <DropdownMenuItem 
                              onClick={() => handleDeleteSegment(segment.id)}
                              className="text-destructive focus:text-destructive"
                            >
                              <Trash2 className="h-4 w-4 mr-2" />
                              Delete
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </CardHeader>
                    <CardContent className="pt-0 space-y-3">
                      {/* Rules Preview */}
                      {segment.is_auto && conditions.length > 0 && (
                        <div className="p-2 bg-muted/50 rounded text-xs text-muted-foreground">
                          <div className="flex items-center gap-1 mb-1">
                            <Settings className="h-3 w-3" />
                            <span className="font-medium">Rules:</span>
                          </div>
                          <p className="line-clamp-2">{getConditionPreview(conditions)}</p>
                        </div>
                      )}
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                          <Users className="h-4 w-4" />
                          <span>{segment.customer_count} customers</span>
                        </div>
                        <div className="flex items-center gap-2">
                          {segment.is_auto && (
                            <>
                              <Badge variant="outline" className="text-xs">
                                <Sparkles className="h-3 w-3 mr-1" />
                                Auto
                              </Badge>
                              {conditions.length > 0 && (
                                <Button 
                                  variant="ghost" 
                                  size="icon" 
                                  className="h-7 w-7"
                                  onClick={() => runAutoAssignment(segment)}
                                  disabled={isRunning}
                                >
                                  {isRunning ? (
                                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                  ) : (
                                    <RefreshCw className="h-3.5 w-3.5" />
                                  )}
                                </Button>
                              )}
                            </>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </TabsContent>
      </Tabs>

      {/* Customer Detail Dialog */}
      <Dialog open={showDetailDialog} onOpenChange={setShowDetailDialog}>
        <DialogContent className="max-w-3xl max-h-[90vh] p-0 overflow-hidden">
          {selectedCustomer && (
            <>
              {/* Header */}
              <div className="p-6 pb-0">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-4">
                    <Avatar className={`h-16 w-16 ${getAvatarColor(selectedCustomer.email)}`}>
                      <AvatarFallback className="text-white text-xl font-medium">
                        {getInitials(selectedCustomer)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <div className="flex items-center gap-2">
                        <DialogTitle className="text-xl">
                          {getDisplayName(selectedCustomer)}
                        </DialogTitle>
                        <Badge className={getCustomerTier(selectedCustomer).color} variant="secondary">
                          {getCustomerTier(selectedCustomer).label}
                        </Badge>
                      </div>
                      <DialogDescription className="mt-1">
                        {selectedCustomer.email}
                      </DialogDescription>
                      <p className="text-xs text-muted-foreground mt-1">
                        Customer since {format(new Date(selectedCustomer.created_at), 'MMMM yyyy')}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" onClick={() => openEdit(selectedCustomer)}>
                      <Pencil className="h-4 w-4 mr-1" />
                      Edit
                    </Button>
                  </div>
                </div>
              </div>

              <Tabs value={detailTab} onValueChange={setDetailTab} className="flex-1">
                <div className="px-6 pt-4">
                  <TabsList className="grid w-full grid-cols-5">
                    <TabsTrigger value="overview">Overview</TabsTrigger>
                    <TabsTrigger value="orders">
                      Orders {customerOrders.length > 0 && `(${customerOrders.length})`}
                    </TabsTrigger>
                    <TabsTrigger value="addresses">
                      Addresses
                    </TabsTrigger>
                    <TabsTrigger value="activity">
                      Activity
                    </TabsTrigger>
                    <TabsTrigger value="segments">
                      Segments
                    </TabsTrigger>
                  </TabsList>
                </div>

                <ScrollArea className="h-[450px]">
                  <div className="p-6">
                    <TabsContent value="overview" className="mt-0 space-y-6">
                      {/* Quick Stats */}
                      <div className="grid grid-cols-3 gap-4">
                        <div className="text-center p-4 bg-muted/50 rounded-lg">
                          <p className="text-2xl font-bold">{selectedCustomer.total_orders}</p>
                          <p className="text-xs text-muted-foreground">Total Orders</p>
                        </div>
                        <div className="text-center p-4 bg-muted/50 rounded-lg">
                          <p className="text-2xl font-bold">
                            ${selectedCustomer.total_spent.toLocaleString()}
                          </p>
                          <p className="text-xs text-muted-foreground">Lifetime Value</p>
                        </div>
                        <div className="text-center p-4 bg-muted/50 rounded-lg">
                          <p className="text-2xl font-bold">
                            ${selectedCustomer.total_orders > 0 
                              ? (selectedCustomer.total_spent / selectedCustomer.total_orders).toFixed(0) 
                              : '0'}
                          </p>
                          <p className="text-xs text-muted-foreground">Avg Order</p>
                        </div>
                      </div>

                      {/* Contact Info */}
                      <div className="space-y-3">
                        <h4 className="text-sm font-semibold text-foreground flex items-center gap-2">
                          <MessageSquare className="h-4 w-4" />
                          Contact Information
                        </h4>
                        <div className="space-y-2">
                          <div className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg">
                            <Mail className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm flex-1">{selectedCustomer.email}</span>
                            {selectedCustomer.accepts_marketing && (
                              <Badge variant="outline" className="text-xs">Marketing Opt-in</Badge>
                            )}
                          </div>
                          {selectedCustomer.phone && (
                            <div className="flex items-center gap-3 p-3 bg-muted/30 rounded-lg">
                              <Phone className="h-4 w-4 text-muted-foreground" />
                              <span className="text-sm">{selectedCustomer.phone}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Tags */}
                      {selectedCustomer.tags && selectedCustomer.tags.length > 0 && (
                        <div className="space-y-3">
                          <h4 className="text-sm font-semibold text-foreground flex items-center gap-2">
                            <Tag className="h-4 w-4" />
                            Tags
                          </h4>
                          <div className="flex flex-wrap gap-2">
                            {selectedCustomer.tags.map((tag, i) => (
                              <Badge key={i} variant="secondary">{tag}</Badge>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Notes */}
                      {selectedCustomer.notes && (
                        <div className="space-y-3">
                          <h4 className="text-sm font-semibold text-foreground flex items-center gap-2">
                            <MessageSquare className="h-4 w-4" />
                            Internal Notes
                          </h4>
                          <p className="text-sm text-muted-foreground bg-muted/30 p-3 rounded-lg">
                            {selectedCustomer.notes}
                          </p>
                        </div>
                      )}
                    </TabsContent>

                    <TabsContent value="orders" className="mt-0">
                      {loadingDetails ? (
                        <div className="flex items-center justify-center py-12">
                          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                        </div>
                      ) : customerOrders.length === 0 ? (
                        <div className="text-center py-12 text-muted-foreground">
                          <ShoppingBag className="h-12 w-12 mx-auto mb-3 opacity-50" />
                          <p>No orders yet</p>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {customerOrders.map((order) => {
                            const statusConfig = ORDER_STATUS_CONFIG[order.status] || ORDER_STATUS_CONFIG.pending;
                            const StatusIcon = statusConfig.icon;
                            
                            return (
                              <div key={order.id} className="flex items-center gap-4 p-4 bg-muted/30 rounded-lg">
                                <div className={`p-2 rounded-full ${statusConfig.color}`}>
                                  <StatusIcon className="h-4 w-4" />
                                </div>
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-2">
                                    <p className="font-medium">#{order.order_number}</p>
                                    <Badge className={statusConfig.color} variant="secondary">
                                      {statusConfig.label}
                                    </Badge>
                                  </div>
                                  <div className="flex items-center gap-3 text-sm text-muted-foreground mt-1">
                                    <span>{format(new Date(order.created_at), 'MMM d, yyyy')}</span>
                                    <span>·</span>
                                    <span>{order.items_count} items</span>
                                  </div>
                                </div>
                                <div className="text-right">
                                  <p className="font-semibold">${order.total.toFixed(2)}</p>
                                  {order.discount_amount > 0 && (
                                    <p className="text-xs text-green-600">-${order.discount_amount.toFixed(2)}</p>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </TabsContent>

                    <TabsContent value="addresses" className="mt-0">
                      {loadingDetails ? (
                        <div className="flex items-center justify-center py-12">
                          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                        </div>
                      ) : customerAddresses.length === 0 ? (
                        <div className="text-center py-12 text-muted-foreground">
                          <MapPin className="h-12 w-12 mx-auto mb-3 opacity-50" />
                          <p>No addresses saved</p>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          {customerAddresses.map((address) => (
                            <div key={address.id} className="p-4 bg-muted/30 rounded-lg">
                              <div className="flex items-start justify-between mb-2">
                                <div className="flex items-center gap-2">
                                  <Badge variant="outline">{address.label || 'Address'}</Badge>
                                  {address.is_default && (
                                    <Badge variant="secondary" className="text-xs">Default</Badge>
                                  )}
                                </div>
                              </div>
                              <p className="font-medium">{address.first_name} {address.last_name}</p>
                              <p className="text-sm text-muted-foreground">{address.address_line1}</p>
                              {address.address_line2 && (
                                <p className="text-sm text-muted-foreground">{address.address_line2}</p>
                              )}
                              <p className="text-sm text-muted-foreground">
                                {address.city}, {address.state} {address.postal_code}
                              </p>
                              <p className="text-sm text-muted-foreground">{address.country}</p>
                              {address.phone && (
                                <p className="text-sm text-muted-foreground mt-1">{address.phone}</p>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </TabsContent>

                    {/* Activity Timeline Tab */}
                    <TabsContent value="activity" className="mt-0">
                      {loadingDetails ? (
                        <div className="flex items-center justify-center py-12">
                          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                        </div>
                      ) : (
                        <div className="space-y-4">
                          {/* Add Note Form */}
                          <div className="flex gap-2">
                            <Input
                              placeholder="Add a note about this customer..."
                              id="activity-note-input"
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  const input = e.target as HTMLInputElement;
                                  addActivityNote(input.value);
                                  input.value = '';
                                }
                              }}
                            />
                            <Button
                              variant="outline"
                              onClick={() => {
                                const input = document.getElementById('activity-note-input') as HTMLInputElement;
                                if (input) {
                                  addActivityNote(input.value);
                                  input.value = '';
                                }
                              }}
                            >
                              <Plus className="h-4 w-4" />
                            </Button>
                          </div>

                          {customerActivities.length === 0 ? (
                            <div className="text-center py-12 text-muted-foreground">
                              <History className="h-12 w-12 mx-auto mb-3 opacity-50" />
                              <p>No activity recorded yet</p>
                            </div>
                          ) : (
                            <div className="relative">
                              <div className="absolute left-4 top-0 bottom-0 w-px bg-border" />
                              <div className="space-y-4">
                                {customerActivities.map((activity) => {
                                  const Icon = ACTIVITY_ICONS[activity.activity_type] || ACTIVITY_ICONS.default;
                                  const color = ACTIVITY_COLORS[activity.activity_type] || ACTIVITY_COLORS.default;
                                  
                                  return (
                                    <div key={activity.id} className="flex gap-4 relative">
                                      <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${color} z-10`}>
                                        <Icon className="h-4 w-4 text-white" />
                                      </div>
                                      <div className="flex-1 bg-muted/30 rounded-lg p-3 min-w-0">
                                        <div className="flex items-start justify-between gap-2">
                                          <p className="font-medium text-sm">{activity.title}</p>
                                          <span className="text-xs text-muted-foreground whitespace-nowrap">
                                            {formatDistanceToNow(new Date(activity.created_at), { addSuffix: true })}
                                          </span>
                                        </div>
                                        {activity.description && (
                                          <p className="text-sm text-muted-foreground mt-1">
                                            {activity.description}
                                          </p>
                                        )}
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </TabsContent>

                    {/* Segments Tab */}
                    <TabsContent value="segments" className="mt-0">
                      {loadingDetails ? (
                        <div className="flex items-center justify-center py-12">
                          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                        </div>
                      ) : segments.length === 0 ? (
                        <div className="text-center py-12 text-muted-foreground">
                          <Layers className="h-12 w-12 mx-auto mb-3 opacity-50" />
                          <p>No segments created yet</p>
                          <Button variant="outline" size="sm" className="mt-4" onClick={() => {
                            setShowDetailDialog(false);
                            setMainTab('segments');
                            openSegmentCreate();
                          }}>
                            <Plus className="h-4 w-4 mr-2" />
                            Create Segment
                          </Button>
                        </div>
                      ) : (
                        <div className="space-y-3">
                          <p className="text-sm text-muted-foreground mb-4">
                            Assign this customer to segments for targeted marketing and analysis
                          </p>
                          {segments.map((segment) => {
                            const isAssigned = customerSegments.includes(segment.id);
                            return (
                              <div 
                                key={segment.id} 
                                className={`flex items-center justify-between p-4 rounded-lg border cursor-pointer transition-colors ${
                                  isAssigned ? 'bg-primary/5 border-primary/20' : 'bg-muted/30 hover:bg-muted/50'
                                }`}
                                onClick={() => toggleSegmentAssignment(segment.id)}
                              >
                                <div className="flex items-center gap-3">
                                  <div 
                                    className="w-8 h-8 rounded-lg flex items-center justify-center"
                                    style={{ backgroundColor: `${segment.color}20` }}
                                  >
                                    <Target className="h-4 w-4" style={{ color: segment.color }} />
                                  </div>
                                  <div>
                                    <p className="font-medium">{segment.name}</p>
                                    {segment.description && (
                                      <p className="text-sm text-muted-foreground">{segment.description}</p>
                                    )}
                                  </div>
                                </div>
                                <Checkbox checked={isAssigned} />
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </TabsContent>
                  </div>
                </ScrollArea>
              </Tabs>
            </>
          )}
        </DialogContent>
      </Dialog>

      {/* Customer Edit/Create Dialog */}
      <Dialog open={showDialog} onOpenChange={setShowDialog}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingCustomer ? 'Edit Customer' : 'Add Customer'}</DialogTitle>
            <DialogDescription>
              {editingCustomer ? 'Update customer information' : 'Create a new customer record'}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4 py-4">
            <div className="grid gap-4">
              <div>
                <Label htmlFor="email">Email *</Label>
                <Input
                  id="email"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="customer@example.com"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="first_name">First Name</Label>
                  <Input
                    id="first_name"
                    value={form.first_name}
                    onChange={(e) => setForm({ ...form, first_name: e.target.value })}
                    placeholder="John"
                  />
                </div>
                <div>
                  <Label htmlFor="last_name">Last Name</Label>
                  <Input
                    id="last_name"
                    value={form.last_name}
                    onChange={(e) => setForm({ ...form, last_name: e.target.value })}
                    placeholder="Doe"
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="phone">Phone</Label>
                <Input
                  id="phone"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+1 (555) 123-4567"
                />
              </div>
              <div>
                <Label htmlFor="tags">Tags</Label>
                <Input
                  id="tags"
                  value={form.tags}
                  onChange={(e) => setForm({ ...form, tags: e.target.value })}
                  placeholder="VIP, wholesale, new (comma-separated)"
                />
              </div>
              <div>
                <Label htmlFor="notes">Internal Notes</Label>
                <Textarea
                  id="notes"
                  value={form.notes}
                  onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  placeholder="Notes about this customer..."
                  rows={3}
                />
              </div>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="accepts_marketing"
                  checked={form.accepts_marketing}
                  onCheckedChange={(checked) => setForm({ ...form, accepts_marketing: !!checked })}
                />
                <Label htmlFor="accepts_marketing" className="text-sm font-normal">
                  Customer has opted in to marketing emails
                </Label>
              </div>
            </div>
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave} disabled={saving}>
              {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {editingCustomer ? 'Save Changes' : 'Create Customer'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Segment Create/Edit Dialog */}
      <Dialog open={showSegmentDialog} onOpenChange={setShowSegmentDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingSegment ? 'Edit Segment' : 'Create Segment'}</DialogTitle>
            <DialogDescription>
              {editingSegment ? 'Update segment details and rules' : 'Create a new customer segment with automatic rules'}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-6 py-4">
            {/* Basic Info */}
            <div className="grid gap-4">
              <div>
                <Label htmlFor="segment_name">Segment Name *</Label>
                <Input
                  id="segment_name"
                  value={segmentForm.name}
                  onChange={(e) => setSegmentForm({ ...segmentForm, name: e.target.value })}
                  placeholder="e.g., High Value Customers"
                />
              </div>
              <div>
                <Label htmlFor="segment_description">Description</Label>
                <Textarea
                  id="segment_description"
                  value={segmentForm.description}
                  onChange={(e) => setSegmentForm({ ...segmentForm, description: e.target.value })}
                  placeholder="Describe this segment..."
                  rows={2}
                />
              </div>
              <div>
                <Label>Color</Label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {SEGMENT_COLORS.map((color) => (
                    <button
                      key={color}
                      type="button"
                      className={`w-8 h-8 rounded-full border-2 transition-all ${
                        segmentForm.color === color ? 'border-foreground scale-110' : 'border-transparent'
                      }`}
                      style={{ backgroundColor: color }}
                      onClick={() => setSegmentForm({ ...segmentForm, color })}
                    />
                  ))}
                </div>
              </div>
            </div>

            <Separator />

            {/* Auto-Assignment Toggle */}
            <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary/10 rounded-lg">
                  <Sparkles className="h-5 w-5 text-primary" />
                </div>
                <div>
                  <p className="font-medium">Automatic Assignment</p>
                  <p className="text-sm text-muted-foreground">
                    Auto-assign customers based on rules
                  </p>
                </div>
              </div>
              <Checkbox
                checked={segmentForm.is_auto}
                onCheckedChange={(checked) => setSegmentForm({ ...segmentForm, is_auto: !!checked })}
              />
            </div>

            {/* Conditions Builder */}
            {segmentForm.is_auto && (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-base">Segment Rules</Label>
                    <p className="text-sm text-muted-foreground">
                      Customers matching ALL rules will be added
                    </p>
                  </div>
                  <Button variant="outline" size="sm" onClick={addCondition}>
                    <Plus className="h-4 w-4 mr-1" />
                    Add Rule
                  </Button>
                </div>

                {segmentConditions.length === 0 ? (
                  <div className="text-center py-8 border-2 border-dashed rounded-lg">
                    <Target className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
                    <p className="text-sm text-muted-foreground">No rules defined</p>
                    <Button variant="link" size="sm" onClick={addCondition}>
                      Add your first rule
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {segmentConditions.map((condition, index) => {
                      const fieldConfig = CONDITION_FIELDS.find(f => f.value === condition.field);
                      const fieldType = fieldConfig?.type || 'number';
                      const operators = CONDITION_OPERATORS[fieldType as keyof typeof CONDITION_OPERATORS] || CONDITION_OPERATORS.number;

                      return (
                        <div key={condition.id} className="flex items-center gap-2 p-3 bg-muted/30 rounded-lg">
                          {index > 0 && (
                            <Badge variant="outline" className="mr-2">AND</Badge>
                          )}
                          
                          {/* Field Select */}
                          <Select
                            value={condition.field}
                            onValueChange={(value) => {
                              const newField = CONDITION_FIELDS.find(f => f.value === value);
                              const newType = newField?.type || 'number';
                              const defaultOp = CONDITION_OPERATORS[newType as keyof typeof CONDITION_OPERATORS]?.[0]?.value || 'eq';
                              const defaultVal = newType === 'boolean' ? true : newType === 'string' ? '' : 0;
                              updateCondition(condition.id, { 
                                field: value as SegmentCondition['field'],
                                operator: defaultOp as SegmentCondition['operator'],
                                value: defaultVal
                              });
                            }}
                          >
                            <SelectTrigger className="w-[180px]">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {CONDITION_FIELDS.map((field) => (
                                <SelectItem key={field.value} value={field.value}>
                                  {field.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>

                          {/* Operator Select */}
                          <Select
                            value={condition.operator}
                            onValueChange={(value) => updateCondition(condition.id, { 
                              operator: value as SegmentCondition['operator'] 
                            })}
                          >
                            <SelectTrigger className="w-[160px]">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {operators.map((op) => (
                                <SelectItem key={op.value} value={op.value}>
                                  {op.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>

                          {/* Value Input */}
                          {fieldType === 'boolean' ? (
                            <Select
                              value={String(condition.value)}
                              onValueChange={(value) => updateCondition(condition.id, { 
                                value: value === 'true' 
                              })}
                            >
                              <SelectTrigger className="w-[100px]">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="true">Yes</SelectItem>
                                <SelectItem value="false">No</SelectItem>
                              </SelectContent>
                            </Select>
                          ) : (
                            <Input
                              type={fieldType === 'number' ? 'number' : 'text'}
                              value={typeof condition.value === 'boolean' ? '' : condition.value}
                              onChange={(e) => updateCondition(condition.id, { 
                                value: fieldType === 'number' ? parseFloat(e.target.value) || 0 : e.target.value 
                              })}
                              className="w-[120px]"
                              placeholder={fieldType === 'number' ? '0' : 'value'}
                            />
                          )}

                          {/* Remove Button */}
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-muted-foreground hover:text-destructive"
                            onClick={() => removeCondition(condition.id)}
                          >
                            <XCircle className="h-4 w-4" />
                          </Button>
                        </div>
                      );
                    })}

                    {/* Preview */}
                    {segmentConditions.length > 0 && (
                      <div className="p-3 bg-primary/5 border border-primary/20 rounded-lg">
                        <p className="text-sm font-medium text-primary mb-1">Preview</p>
                        <p className="text-sm text-muted-foreground">
                          {getConditionPreview(segmentConditions)}
                        </p>
                        <p className="text-xs text-muted-foreground mt-2">
                          ~{customers.filter(c => evaluateAllConditions(c, segmentConditions)).length} customers match these rules
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
          </div>
          
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowSegmentDialog(false)}>
              Cancel
            </Button>
            <Button onClick={handleSegmentSave} disabled={saving}>
              {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {editingSegment ? 'Save Changes' : 'Create Segment'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
