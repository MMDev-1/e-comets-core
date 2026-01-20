// Address Book Component
import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { ThemeId } from '@/themes/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { 
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger 
} from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { MapPin, Plus, Edit2, Trash2, Star, Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import { getAccountConfig, ThemedAccountCard } from './ThemedAccountLayout';

interface Address {
  id: string;
  label: string | null;
  first_name: string;
  last_name: string;
  address_line1: string;
  address_line2: string | null;
  city: string;
  postal_code: string;
  phone: string | null;
  is_default: boolean;
}

interface AddressBookProps {
  themeId: ThemeId;
  customerId: string;
}

export function AddressBook({ themeId, customerId }: AddressBookProps) {
  const { toast } = useToast();
  const config = getAccountConfig(themeId);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingAddress, setEditingAddress] = useState<Address | null>(null);
  const [saving, setSaving] = useState(false);
  const [formData, setFormData] = useState({
    label: '',
    first_name: '',
    last_name: '',
    address_line1: '',
    city: '',
    postal_code: '',
    phone: '',
    is_default: false,
  });

  useEffect(() => {
    if (customerId) loadAddresses();
  }, [customerId]);

  async function loadAddresses() {
    const { data, error } = await supabase
      .from('customer_addresses')
      .select('*')
      .eq('customer_id', customerId)
      .order('is_default', { ascending: false });

    if (!error && data) {
      setAddresses(data);
    }
    setLoading(false);
  }

  const openNewDialog = () => {
    setEditingAddress(null);
    setFormData({
      label: '',
      first_name: '',
      last_name: '',
      address_line1: '',
      city: '',
      postal_code: '',
      phone: '',
      is_default: addresses.length === 0,
    });
    setDialogOpen(true);
  };

  const openEditDialog = (address: Address) => {
    setEditingAddress(address);
    setFormData({
      label: address.label || '',
      first_name: address.first_name,
      last_name: address.last_name,
      address_line1: address.address_line1,
      city: address.city,
      postal_code: address.postal_code,
      phone: address.phone || '',
      is_default: address.is_default,
    });
    setDialogOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      // If setting as default, unset other defaults first
      if (formData.is_default && addresses.some(a => a.is_default && a.id !== editingAddress?.id)) {
        await supabase
          .from('customer_addresses')
          .update({ is_default: false })
          .eq('customer_id', customerId);
      }

      if (editingAddress) {
        // Update existing
        const { error } = await supabase
          .from('customer_addresses')
          .update({
            label: formData.label || null,
            first_name: formData.first_name,
            last_name: formData.last_name,
            address_line1: formData.address_line1,
            city: formData.city,
            postal_code: formData.postal_code,
            phone: formData.phone || null,
            is_default: formData.is_default,
          })
          .eq('id', editingAddress.id);

        if (error) throw error;
        toast({ title: 'Address updated' });
      } else {
        // Create new
        const { error } = await supabase
          .from('customer_addresses')
          .insert({
            customer_id: customerId,
            label: formData.label || null,
            first_name: formData.first_name,
            last_name: formData.last_name,
            address_line1: formData.address_line1,
            city: formData.city,
            postal_code: formData.postal_code,
            phone: formData.phone || null,
            is_default: formData.is_default,
          });

        if (error) throw error;
        toast({ title: 'Address added' });
      }

      setDialogOpen(false);
      loadAddresses();
    } catch (error: any) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    }

    setSaving(false);
  };

  const handleDelete = async (addressId: string) => {
    if (!confirm('Delete this address?')) return;

    const { error } = await supabase
      .from('customer_addresses')
      .delete()
      .eq('id', addressId);

    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Address deleted' });
      loadAddresses();
    }
  };

  const setAsDefault = async (addressId: string) => {
    // Unset current default
    await supabase
      .from('customer_addresses')
      .update({ is_default: false })
      .eq('customer_id', customerId);

    // Set new default
    await supabase
      .from('customer_addresses')
      .update({ is_default: true })
      .eq('id', addressId);

    toast({ title: 'Default address updated' });
    loadAddresses();
  };

  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2].map((i) => (
          <Skeleton key={i} className="h-32 w-full" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="font-medium">Saved Addresses</h3>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button 
              size="sm" 
              className={cn(config.buttonClass)}
              onClick={openNewDialog}
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Address
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingAddress ? 'Edit Address' : 'Add New Address'}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="label">Label (optional)</Label>
                <Input
                  id="label"
                  placeholder="Home, Work, etc."
                  value={formData.label}
                  onChange={(e) => setFormData({ ...formData, label: e.target.value })}
                  className={cn(config.inputClass)}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="first_name">First Name</Label>
                  <Input
                    id="first_name"
                    required
                    value={formData.first_name}
                    onChange={(e) => setFormData({ ...formData, first_name: e.target.value })}
                    className={cn(config.inputClass)}
                  />
                </div>
                <div>
                  <Label htmlFor="last_name">Last Name</Label>
                  <Input
                    id="last_name"
                    required
                    value={formData.last_name}
                    onChange={(e) => setFormData({ ...formData, last_name: e.target.value })}
                    className={cn(config.inputClass)}
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="address">Address</Label>
                <Input
                  id="address"
                  required
                  value={formData.address_line1}
                  onChange={(e) => setFormData({ ...formData, address_line1: e.target.value })}
                  className={cn(config.inputClass)}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="city">City</Label>
                  <Input
                    id="city"
                    required
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    className={cn(config.inputClass)}
                  />
                </div>
                <div>
                  <Label htmlFor="postal_code">Postal Code</Label>
                  <Input
                    id="postal_code"
                    required
                    value={formData.postal_code}
                    onChange={(e) => setFormData({ ...formData, postal_code: e.target.value })}
                    className={cn(config.inputClass)}
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="phone">Phone (optional)</Label>
                <Input
                  id="phone"
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className={cn(config.inputClass)}
                />
              </div>
              <div className="flex justify-end gap-2 pt-4">
                <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="submit" disabled={saving} className={cn(config.buttonClass)}>
                  {saving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  {editingAddress ? 'Save Changes' : 'Add Address'}
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {addresses.length === 0 ? (
        <ThemedAccountCard themeId={themeId} className="text-center py-12">
          <MapPin className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-medium mb-2">No addresses saved</h3>
          <p className="text-muted-foreground mb-4">
            Add an address for faster checkout
          </p>
        </ThemedAccountCard>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {addresses.map((address) => (
            <ThemedAccountCard key={address.id} themeId={themeId}>
              <div className="flex justify-between items-start mb-2">
                <div className="flex items-center gap-2">
                  {address.label && (
                    <Badge variant="outline" className="text-xs">
                      {address.label}
                    </Badge>
                  )}
                  {address.is_default && (
                    <Badge className="bg-primary/10 text-primary text-xs">
                      <Star className="h-3 w-3 mr-1" />
                      Default
                    </Badge>
                  )}
                </div>
                <div className="flex gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                    onClick={() => openEditDialog(address)}
                  >
                    <Edit2 className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-destructive"
                    onClick={() => handleDelete(address.id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              <div className="text-sm space-y-1">
                <p className="font-medium">{address.first_name} {address.last_name}</p>
                <p className="text-muted-foreground">{address.address_line1}</p>
                <p className="text-muted-foreground">{address.city}, {address.postal_code}</p>
                {address.phone && (
                  <p className="text-muted-foreground">{address.phone}</p>
                )}
              </div>
              {!address.is_default && (
                <Button
                  variant="link"
                  size="sm"
                  className="px-0 mt-2"
                  onClick={() => setAsDefault(address.id)}
                >
                  Set as default
                </Button>
              )}
            </ThemedAccountCard>
          ))}
        </div>
      )}
    </div>
  );
}
