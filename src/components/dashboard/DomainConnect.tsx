import { useState, useEffect, useCallback } from 'react';
import { useStore } from '@/hooks/useStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { 
  Globe, Copy, ExternalLink, CheckCircle2, Server, AlertCircle, 
  Loader2, Link, Shield, Zap, ArrowRight, Lock, Sparkles, RefreshCw, XCircle,
  AlertTriangle, Clock, Info, Trash2
} from 'lucide-react';
import { Switch } from '@/components/ui/switch';
import { useSubscription } from '@/hooks/useSubscription';
import { UpgradePrompt } from './UpgradePrompt';
import { supabase } from '@/integrations/supabase/client';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

// Platform configuration - Cloudflare SaaS setup with Worker proxy
const PLATFORM_DOMAIN = 'e-comets.com';
const FALLBACK_ORIGIN = 'proxy.e-comets.com';

// Cloudflare hostname status types
type CloudflareHostnameStatus = 'pending' | 'active' | 'pending_deletion' | 'pending_blocked' | 'pending_migration' | 'deleted' | 'blocked' | 'moved';
type CloudflareSslStatus = 'initializing' | 'pending_validation' | 'pending_issuance' | 'pending_deployment' | 'active' | 'deleted' | 'validation_timed_out' | 'issuance_timed_out' | 'deployment_timed_out';

interface DomainConfig {
  domain: string;
  hostnameId: string;
  status: CloudflareHostnameStatus;
  sslStatus: CloudflareSslStatus;
  isActive: boolean;
  verifiedAt: string | null;
  dnsRecords: DnsRecord[];
  verificationErrors: string[];
  sslValidationErrors: string[];
}

interface DnsRecord {
  type: 'A' | 'CNAME' | 'TXT';
  name: string;
  value: string;
  purpose: 'routing' | 'ssl_validation' | 'ownership_verification';
  required: boolean;
  proxyOff?: boolean;
}

// Helper functions
const isApexDomain = (domain: string): boolean => {
  const cleaned = domain.replace(/^www\./, '');
  const parts = cleaned.split('.');
  return parts.length === 2;
};

const getDomainType = (domain: string): 'apex' | 'subdomain' => {
  return isApexDomain(domain) ? 'apex' : 'subdomain';
};

const getStatusDisplay = (status: CloudflareHostnameStatus, sslStatus: CloudflareSslStatus): { 
  label: string; 
  variant: 'default' | 'secondary' | 'destructive' | 'outline';
  icon: typeof CheckCircle2;
  color: string;
} => {
  const isActive = status === 'active' && sslStatus === 'active';
  
  if (isActive) {
    return { label: 'Live', variant: 'default', icon: CheckCircle2, color: 'text-green-500' };
  }
  
  if (status === 'blocked' || status === 'pending_blocked') {
    return { label: 'Blocked', variant: 'destructive', icon: XCircle, color: 'text-destructive' };
  }
  
  if (sslStatus === 'validation_timed_out' || sslStatus === 'issuance_timed_out' || sslStatus === 'deployment_timed_out') {
    return { label: 'Timed Out', variant: 'destructive', icon: AlertTriangle, color: 'text-destructive' };
  }
  
  if (status === 'pending' || sslStatus === 'pending_validation' || sslStatus === 'pending_issuance') {
    return { label: 'Pending Verification', variant: 'secondary', icon: Clock, color: 'text-amber-500' };
  }
  
  return { label: 'Processing', variant: 'secondary', icon: RefreshCw, color: 'text-muted-foreground' };
};

export function DomainConnect() {
  const { store, refetchStore } = useStore();
  const { toast } = useToast();
  const subscription = useSubscription(store);
  
  const [inputDomain, setInputDomain] = useState('');
  const [domainConfig, setDomainConfig] = useState<DomainConfig | null>(null);
  const [loading, setLoading] = useState(true);
  const [registering, setRegistering] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [redirectEnabled, setRedirectEnabled] = useState(store?.redirect_to_custom_domain ?? true);
  const [savingRedirect, setSavingRedirect] = useState(false);

  const canUseDomain = subscription.canAccessFeature('customDomain');
  
  // Generated URLs
  const subdomain = store?.subdomain || store?.slug || '';
  const platformUrl = subdomain ? `https://${subdomain}.${PLATFORM_DOMAIN}` : '';
  const previewUrl = store ? `${window.location.origin}/store/${store.slug}` : '';

  // Build DNS records based on domain type and Cloudflare response
  const buildDnsRecords = useCallback((
    domain: string,
    ownershipVerification?: { name: string; value: string },
    sslValidationRecords?: Array<{ txt_name: string; txt_value: string }>
  ): DnsRecord[] => {
    const records: DnsRecord[] = [];
    const domainType = getDomainType(domain);
    
    // Get the subdomain part for display (e.g., "www" from "www.merchant.com")
    const parts = domain.split('.');
    const subdomain = parts.length > 2 ? parts[0] : (parts[0] === 'www' ? 'www' : null);
    
    // Primary routing record
    if (domainType === 'apex') {
      // For apex domains (merchant.com), they need CNAME flattening or ALIAS
      // Most registrars don't support CNAME at root, so we recommend www + redirect
      records.push({
        type: 'CNAME',
        name: 'www',
        value: FALLBACK_ORIGIN,
        purpose: 'routing',
        required: true,
        proxyOff: true,
      });
      
      // Suggest redirect from apex to www
      records.push({
        type: 'CNAME',
        name: '@',
        value: FALLBACK_ORIGIN,
        purpose: 'routing',
        required: false,
        proxyOff: true,
      });
    } else {
      // For subdomains (www.merchant.com or shop.merchant.com)
      records.push({
        type: 'CNAME',
        name: subdomain || '@',
        value: FALLBACK_ORIGIN,
        purpose: 'routing',
        required: true,
        proxyOff: true,
      });
    }

    // Ownership verification TXT (from Cloudflare)
    if (ownershipVerification?.name && ownershipVerification?.value) {
      // Extract just the subdomain part for display
      let txtName = ownershipVerification.name;
      if (txtName.endsWith(`.${domain}`)) {
        txtName = txtName.replace(`.${domain}`, '');
      } else if (txtName.endsWith('.')) {
        txtName = txtName.slice(0, -1);
      }
      
      records.push({
        type: 'TXT',
        name: txtName,
        value: ownershipVerification.value,
        purpose: 'ownership_verification',
        required: true,
      });
    }

    // SSL validation TXT records (from Cloudflare DCV)
    if (sslValidationRecords && sslValidationRecords.length > 0) {
      sslValidationRecords.forEach((record) => {
        let txtName = record.txt_name;
        if (txtName.endsWith(`.${domain}`)) {
          txtName = txtName.replace(`.${domain}`, '');
        } else if (txtName.endsWith('.')) {
          txtName = txtName.slice(0, -1);
        }
        
        records.push({
          type: 'TXT',
          name: txtName,
          value: record.txt_value,
          purpose: 'ssl_validation',
          required: true,
        });
      });
    }

    return records;
  }, []);

  // Fetch fresh status from Cloudflare API
  const fetchCloudflareStatus = useCallback(async (storeId: string): Promise<DomainConfig | null> => {
    try {
      const { data, error } = await supabase.functions.invoke('manage-custom-hostname', {
        body: { action: 'get', storeId },
      });

      // Handle case where hostname was cleaned up (not found in Cloudflare)
      if (data?.notFound || data?.cleaned) {
        console.log('Domain not found in Cloudflare, cleaned up stale record');
        return null;
      }

      if (error || !data?.success) {
        console.error('Failed to fetch Cloudflare status:', error || data?.error);
        return null;
      }

      const records = buildDnsRecords(
        data.hostname,
        data.ownership_verification,
        data.ssl?.validation_records
      );

      return {
        domain: data.hostname,
        hostnameId: data.hostnameId,
        status: data.status,
        sslStatus: data.ssl?.status || 'pending_validation',
        isActive: data.isActive,
        verifiedAt: data.isActive ? new Date().toISOString() : null,
        dnsRecords: records,
        verificationErrors: data.verification_errors || [],
        sslValidationErrors: data.ssl?.validation_errors?.map((e: any) => e.message) || [],
      };
    } catch (err) {
      console.error('Error fetching Cloudflare status:', err);
      return null;
    }
  }, [buildDnsRecords]);

  // Load existing domain configuration
  useEffect(() => {
    const loadConfig = async () => {
      if (!store?.id) {
        setLoading(false);
        return;
      }
      
      try {
        // First check if domain exists in database
        const { data, error } = await supabase
          .from('store_domains')
          .select('*')
          .eq('store_id', store.id)
          .single();

        if (data && !error) {
          setInputDomain(data.domain);
          
          // Always fetch fresh data from Cloudflare to get TXT records
          const freshConfig = await fetchCloudflareStatus(store.id);
          
          if (freshConfig) {
            setDomainConfig(freshConfig);
          } else {
            // Fallback to database data if Cloudflare fetch fails
            const ownershipVerification = data.verification_txt_name && data.verification_txt_value
              ? { name: data.verification_txt_name, value: data.verification_txt_value }
              : undefined;
            
            setDomainConfig({
              domain: data.domain,
              hostnameId: data.cloudflare_hostname_id || '',
              status: (data.status as CloudflareHostnameStatus) || 'pending',
              sslStatus: (data.ssl_status as CloudflareSslStatus) || 'pending_validation',
              isActive: data.status === 'verified' && data.ssl_provisioned,
              verifiedAt: data.verified_at,
              dnsRecords: buildDnsRecords(data.domain, ownershipVerification),
              verificationErrors: [],
              sslValidationErrors: [],
            });
          }
        }
      } catch (err) {
        // No domain configured
      } finally {
        setLoading(false);
      }
    };

    loadConfig();
  }, [store?.id, buildDnsRecords, fetchCloudflareStatus]);

  // Sync redirect state
  useEffect(() => {
    if (store?.redirect_to_custom_domain !== undefined) {
      setRedirectEnabled(store.redirect_to_custom_domain);
    }
  }, [store?.redirect_to_custom_domain]);

  const copyToClipboard = (text: string, label?: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: label ? `${label} copied!` : 'Copied!' });
  };

  // Validate domain format
  const validateDomain = (domain: string): { valid: boolean; error?: string } => {
    const cleaned = domain.toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, '').trim();
    
    if (!cleaned) {
      return { valid: false, error: 'Please enter a domain' };
    }
    
    // Basic domain regex
    const domainRegex = /^([a-z0-9]([a-z0-9-]*[a-z0-9])?\.)+[a-z]{2,}$/;
    if (!domainRegex.test(cleaned)) {
      return { valid: false, error: 'Invalid domain format' };
    }
    
    // Don't allow platform domains
    if (cleaned.endsWith(`.${PLATFORM_DOMAIN}`) || cleaned === PLATFORM_DOMAIN) {
      return { valid: false, error: 'Cannot use platform domain' };
    }
    
    return { valid: true };
  };

  // Register domain with Cloudflare SaaS
  const handleRegisterDomain = async () => {
    const validation = validateDomain(inputDomain);
    if (!validation.valid) {
      toast({ title: validation.error, variant: 'destructive' });
      return;
    }
    
    if (!store?.id) return;
    
    setRegistering(true);
    
    try {
      const cleanDomain = inputDomain.toLowerCase().replace(/^https?:\/\//, '').replace(/\/.*$/, '').trim();
      
      const { data, error } = await supabase.functions.invoke('manage-custom-hostname', {
        body: {
          action: 'create',
          hostname: cleanDomain,
          storeId: store.id,
        },
      });

      if (error) throw error;

      if (data.success) {
        const records = buildDnsRecords(
          data.hostname,
          data.ownership_verification,
          data.ssl?.validation_records || data.verification_records
        );
        
        const config: DomainConfig = {
          domain: data.hostname,
          hostnameId: data.hostnameId,
          status: data.status || 'pending',
          sslStatus: data.ssl?.status || 'pending_validation',
          isActive: data.status === 'active' && data.ssl?.status === 'active',
          verifiedAt: null,
          dnsRecords: records,
          verificationErrors: data.verification_errors || [],
          sslValidationErrors: data.ssl?.validation_errors?.map((e: any) => e.message) || [],
        };
        
        setDomainConfig(config);
        refetchStore();
        
        toast({ 
          title: 'Domain registered with Cloudflare!', 
          description: 'Configure the DNS records shown below at your registrar.',
        });
      } else {
        throw new Error(data.error || 'Failed to register domain');
      }
    } catch (error: any) {
      console.error('Register domain error:', error);
      toast({ 
        title: 'Failed to register domain', 
        description: error.message,
        variant: 'destructive',
      });
    } finally {
      setRegistering(false);
    }
  };

  // Refresh status from Cloudflare
  const handleRefreshStatus = async () => {
    if (!store?.id || !domainConfig) return;
    
    setRefreshing(true);
    
    try {
      const { data, error } = await supabase.functions.invoke('manage-custom-hostname', {
        body: {
          action: 'get',
          storeId: store.id,
        },
      });

      if (error) throw error;

      if (data.success) {
        const records = buildDnsRecords(
          data.hostname,
          data.ownership_verification,
          data.ssl?.validation_records
        );
        
        const config: DomainConfig = {
          domain: data.hostname,
          hostnameId: data.hostnameId,
          status: data.status,
          sslStatus: data.ssl?.status || 'pending_validation',
          isActive: data.isActive,
          verifiedAt: data.isActive ? new Date().toISOString() : null,
          dnsRecords: records,
          verificationErrors: data.verification_errors || [],
          sslValidationErrors: data.ssl?.validation_errors?.map((e: any) => e.message) || [],
        };
        
        setDomainConfig(config);
        
        if (data.isActive) {
          refetchStore();
          toast({ 
            title: '🎉 Domain is live!', 
            description: `Your store is now accessible at https://${data.hostname}`,
          });
        } else {
          toast({ 
            title: 'Status updated', 
            description: `Hostname: ${data.status}, SSL: ${data.ssl?.status || 'pending'}`,
          });
        }
      }
    } catch (error: any) {
      console.error('Refresh status error:', error);
      toast({ 
        title: 'Failed to refresh', 
        description: error.message,
        variant: 'destructive',
      });
    } finally {
      setRefreshing(false);
    }
  };

  // Remove domain
  const handleRemoveDomain = async () => {
    if (!store?.id) return;
    
    setDeleting(true);
    
    try {
      const { error } = await supabase.functions.invoke('manage-custom-hostname', {
        body: {
          action: 'delete',
          storeId: store.id,
        },
      });

      if (error) throw error;
      
      setDomainConfig(null);
      setInputDomain('');
      refetchStore();
      
      toast({ title: 'Domain removed' });
    } catch (error: any) {
      console.error('Remove domain error:', error);
      toast({ title: 'Failed to remove domain', variant: 'destructive' });
    } finally {
      setDeleting(false);
    }
  };

  // Toggle redirect
  const handleRedirectToggle = async (enabled: boolean) => {
    if (!store?.id) return;
    
    setSavingRedirect(true);
    try {
      await supabase
        .from('stores')
        .update({ redirect_to_custom_domain: enabled })
        .eq('id', store.id);
      
      setRedirectEnabled(enabled);
      refetchStore();
      
      toast({ 
        title: enabled ? 'Redirect enabled' : 'Redirect disabled',
      });
    } catch (error) {
      toast({ title: 'Failed to update', variant: 'destructive' });
    } finally {
      setSavingRedirect(false);
    }
  };

  const features = [
    { icon: Globe, label: 'Custom Domain', description: 'Your own branded URL' },
    { icon: Shield, label: 'Free SSL', description: 'Auto-provisioned HTTPS' },
    { icon: Zap, label: 'Global CDN', description: 'Cloudflare-powered' },
    { icon: Link, label: 'SEO Boost', description: 'Better rankings' },
  ];

  const statusDisplay = domainConfig ? getStatusDisplay(domainConfig.status, domainConfig.sslStatus) : null;

  // Upgrade prompt for non-eligible plans
  if (!canUseDomain) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold">Custom Domain</h2>
          <p className="text-muted-foreground">Connect your own domain to your store</p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {features.map((feature, i) => (
            <Card key={i} className="bg-muted/30 border-0">
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-xl bg-muted flex items-center justify-center">
                    <feature.icon className="h-6 w-6 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="font-semibold">{feature.label}</p>
                    <p className="text-xs text-muted-foreground">{feature.description}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card className="border-2 border-dashed relative overflow-hidden">
          <div className="absolute inset-0 bg-background/80 backdrop-blur-sm z-10 flex items-center justify-center">
            <div className="text-center p-6">
              <div className="h-16 w-16 rounded-full bg-muted flex items-center justify-center mx-auto mb-4">
                <Lock className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-semibold mb-2">Unlock Custom Domains</h3>
              <p className="text-muted-foreground text-sm mb-4 max-w-sm">
                Upgrade to Grow plan to connect your own domain
              </p>
            </div>
          </div>
          <CardContent className="py-20 opacity-50">
            <div className="max-w-md mx-auto space-y-4">
              <Label>Your Custom Domain</Label>
              <Input placeholder="www.yourdomain.com" disabled />
              <Button disabled className="w-full">Connect Domain</Button>
            </div>
          </CardContent>
        </Card>

        <UpgradePrompt 
          feature="Custom Domain" 
          requiredPlan="grow" 
          currentPlan={subscription.plan}
        />
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Globe className="h-6 w-6 text-primary" />
            Custom Domain
          </h2>
          <p className="text-muted-foreground">Connect your domain via Cloudflare for SaaS</p>
        </div>
        <Badge variant="default" className="w-fit gap-1.5">
          <Sparkles className="h-3 w-3" />
          Available
        </Badge>
      </div>

      {/* Feature Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {features.map((feature, i) => (
          <Card key={i} className="bg-muted/30 border-0">
            <CardContent className="pt-6">
              <div className="flex items-center gap-3">
                <div className="h-12 w-12 rounded-xl bg-muted flex items-center justify-center">
                  <feature.icon className="h-6 w-6 text-muted-foreground" />
                </div>
                <div>
                  <p className="font-semibold">{feature.label}</p>
                  <p className="text-xs text-muted-foreground">{feature.description}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Current URLs Card */}
      <Card className="bg-gradient-to-r from-primary/5 to-primary/10 border-primary/20">
        <CardContent className="py-4 space-y-4">
          {/* Platform subdomain */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center">
                <Globe className="h-5 w-5 text-primary" />
              </div>
              <div>
                <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Platform URL</p>
                <p className="font-mono text-sm font-semibold">{platformUrl}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="sm" onClick={() => copyToClipboard(platformUrl, 'Platform URL')}>
                <Copy className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm" onClick={() => window.open(previewUrl, '_blank')}>
                <ExternalLink className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Custom domain if active */}
          {domainConfig?.isActive && (
            <>
              <Separator />
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-full bg-green-500/20 flex items-center justify-center">
                    <CheckCircle2 className="h-5 w-5 text-green-500" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Custom Domain (Live)</p>
                    <p className="font-mono text-sm font-semibold text-green-600">https://{domainConfig.domain}</p>
                  </div>
                </div>
                <Badge variant="default" className="bg-green-500 text-white">
                  <CheckCircle2 className="h-3 w-3 mr-1" />
                  SSL Active
                </Badge>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Domain Connection Card */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Server className="h-5 w-5 text-muted-foreground" />
            Connect Your Domain
          </CardTitle>
          <CardDescription>
            Enter any domain you own. We'll register it with Cloudflare and provide DNS instructions.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Domain Input - only show if no domain configured */}
          {!domainConfig && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="domain">Your Domain</Label>
                <Input 
                  id="domain"
                  placeholder="www.yourdomain.com or yourdomain.com"
                  value={inputDomain}
                  onChange={(e) => setInputDomain(e.target.value)}
                  className="h-12 text-lg font-mono"
                />
                <p className="text-xs text-muted-foreground">
                  <Info className="h-3 w-3 inline mr-1" />
                  For best results, use <strong>www.yourdomain.com</strong>. We'll guide you through apex domain setup.
                </p>
              </div>

              <Button 
                onClick={handleRegisterDomain} 
                disabled={registering || !inputDomain.trim()} 
                className="w-full h-12"
                size="lg"
              >
                {registering ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Registering with Cloudflare...
                  </>
                ) : (
                  <>
                    Connect Domain
                    <ArrowRight className="h-4 w-4 ml-2" />
                  </>
                )}
              </Button>
            </div>
          )}

          {/* Domain Status & DNS Records */}
          {domainConfig && (
            <>
              {/* Status Header */}
              <div className="flex items-start justify-between gap-4 p-4 rounded-lg bg-muted/50">
                <div className="flex items-start gap-3">
                  <div className={`h-10 w-10 rounded-full flex items-center justify-center ${
                    domainConfig.isActive ? 'bg-green-500/20' : 'bg-amber-500/20'
                  }`}>
                    {statusDisplay && (
                      <statusDisplay.icon className={`h-5 w-5 ${statusDisplay.color}`} />
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold">{domainConfig.domain}</h3>
                      {statusDisplay && (
                        <Badge variant={statusDisplay.variant}>{statusDisplay.label}</Badge>
                      )}
                    </div>
                    <p className="text-sm text-muted-foreground mt-1">
                      Hostname: {domainConfig.status} • SSL: {domainConfig.sslStatus}
                    </p>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleRefreshStatus}
                    disabled={refreshing}
                  >
                    {refreshing ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <RefreshCw className="h-4 w-4" />
                    )}
                    <span className="ml-2 hidden sm:inline">Refresh</span>
                  </Button>
                  
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="ghost" size="sm" className="text-destructive hover:text-destructive">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Remove Domain?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This will disconnect {domainConfig.domain} from your store. You can reconnect it later.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={handleRemoveDomain} disabled={deleting}>
                          {deleting ? 'Removing...' : 'Remove'}
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>

              {/* Errors Display */}
              {(domainConfig.verificationErrors.length > 0 || domainConfig.sslValidationErrors.length > 0) && (
                <div className="p-4 rounded-lg bg-destructive/10 border border-destructive/20">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="h-4 w-4 text-destructive shrink-0 mt-0.5" />
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-destructive">Verification Issues</p>
                      {domainConfig.verificationErrors.map((err, i) => (
                        <p key={`v-${i}`} className="text-sm text-destructive/80">{err}</p>
                      ))}
                      {domainConfig.sslValidationErrors.map((err, i) => (
                        <p key={`s-${i}`} className="text-sm text-destructive/80">{err}</p>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* DNS Records - show if not yet active */}
              {!domainConfig.isActive && domainConfig.dnsRecords.length > 0 && (
                <div className="space-y-4">
                  <Separator />
                  
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium">Required DNS Records</h4>
                      <p className="text-sm text-muted-foreground">
                        Add these records at your domain registrar (GoDaddy, Namecheap, Cloudflare, etc.)
                      </p>
                    </div>
                  </div>

                  {/* How it works info */}
                  <div className="p-4 rounded-lg bg-blue-500/10 border border-blue-500/20">
                    <h5 className="font-medium text-sm flex items-center gap-2 mb-2">
                      <Info className="h-4 w-4 text-blue-500" />
                      How it works
                    </h5>
                    <ol className="text-sm text-muted-foreground space-y-1 list-decimal list-inside">
                      <li>Add the DNS records below at your domain registrar</li>
                      <li>Wait 2-10 minutes for DNS propagation (can take up to 48h)</li>
                      <li>Click "Refresh" to check verification status</li>
                      <li>Once verified, SSL is automatically issued and your store goes live!</li>
                    </ol>
                  </div>

                  {/* DNS Records Table */}
                  <div className="space-y-3">
                    {domainConfig.dnsRecords.filter(r => r.required).map((record, index) => (
                      <div key={index} className="rounded-lg border p-4 bg-card">
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-2 flex-wrap">
                            <Badge variant="outline" className="font-mono">{record.type}</Badge>
                            <Badge variant={record.required ? 'destructive' : 'secondary'} className="text-xs">
                              {record.required ? 'Required' : 'Optional'}
                            </Badge>
                            <span className="text-xs text-muted-foreground capitalize">
                              {record.purpose.replace(/_/g, ' ')}
                            </span>
                          </div>
                          {record.proxyOff && (
                            <Badge variant="outline" className="text-xs text-amber-600 border-amber-300">
                              Proxy OFF
                            </Badge>
                          )}
                        </div>
                        
                        <div className="grid sm:grid-cols-2 gap-3">
                          <div className="rounded-lg border bg-muted/30 p-3">
                            <div className="flex items-center justify-between gap-2 mb-2">
                              <span className="text-xs font-medium text-muted-foreground uppercase">Name / Host</span>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => copyToClipboard(record.name, 'Name')}
                                className="h-6 px-2"
                              >
                                <Copy className="h-3 w-3" />
                              </Button>
                            </div>
                            <code className="text-sm font-mono break-all">{record.name}</code>
                            {record.name === '@' && (
                              <p className="text-xs text-muted-foreground mt-1">Use @ or leave blank</p>
                            )}
                          </div>

                          <div className="rounded-lg border bg-muted/30 p-3">
                            <div className="flex items-center justify-between gap-2 mb-2">
                              <span className="text-xs font-medium text-muted-foreground uppercase">
                                {record.type === 'CNAME' ? 'Target' : 'Value'}
                              </span>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => copyToClipboard(record.value, 'Value')}
                                className="h-6 px-2"
                              >
                                <Copy className="h-3 w-3" />
                              </Button>
                            </div>
                            <code className="text-sm font-mono break-all">{record.value}</code>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Apex domain note */}
                  {isApexDomain(domainConfig.domain) && (
                    <div className="p-4 rounded-lg bg-amber-500/10 border border-amber-500/20">
                      <div className="flex items-start gap-2">
                        <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                        <div>
                          <p className="text-sm font-medium text-amber-700 dark:text-amber-300">
                            Apex Domain Setup
                          </p>
                          <p className="text-sm text-amber-600 dark:text-amber-400 mt-1">
                            Most registrars don't support CNAME at root. Options:
                          </p>
                          <ul className="text-sm text-amber-600 dark:text-amber-400 mt-1 list-disc list-inside space-y-1">
                            <li>Use www.{domainConfig.domain} instead (recommended)</li>
                            <li>Use a registrar with CNAME flattening (Cloudflare, Route53)</li>
                            <li>Set up redirect from apex to www at your registrar</li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Cloudflare DNS warning */}
                  <div className="p-4 rounded-lg bg-orange-500/10 border border-orange-500/20">
                    <div className="flex items-start gap-2">
                      <AlertCircle className="h-4 w-4 text-orange-500 shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-orange-700 dark:text-orange-300">
                          Using Cloudflare DNS?
                        </p>
                        <p className="text-sm text-orange-600 dark:text-orange-400 mt-1">
                          Set proxy status to <strong>"DNS only"</strong> (grey cloud) for all records during setup. You can enable proxying after verification completes.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Success state - domain is live */}
              {domainConfig.isActive && (
                <>
                  <Separator />
                  
                  <div className="p-6 rounded-lg bg-green-500/10 border border-green-500/20 text-center">
                    <CheckCircle2 className="h-12 w-12 text-green-500 mx-auto mb-3" />
                    <h3 className="text-lg font-semibold text-green-700 dark:text-green-300">
                      Your store is live!
                    </h3>
                    <p className="text-sm text-green-600 dark:text-green-400 mt-1">
                      Visitors can now access your store at:
                    </p>
                    <a 
                      href={`https://${domainConfig.domain}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 mt-2 text-green-600 hover:underline font-mono"
                    >
                      https://{domainConfig.domain}
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  </div>

                  {/* Redirect toggle */}
                  <div className="flex items-center justify-between p-4 rounded-lg border">
                    <div className="space-y-1">
                      <p className="font-medium">Auto-redirect to custom domain</p>
                      <p className="text-sm text-muted-foreground">
                        Redirect visitors from {subdomain}.{PLATFORM_DOMAIN} to your custom domain
                      </p>
                    </div>
                    <Switch
                      checked={redirectEnabled}
                      onCheckedChange={handleRedirectToggle}
                      disabled={savingRedirect}
                    />
                  </div>

                  {/* Verification test */}
                  <div className="p-4 rounded-lg bg-muted/30 border">
                    <h4 className="font-medium mb-2 flex items-center gap-2">
                      <Shield className="h-4 w-4 text-muted-foreground" />
                      Verify Your Setup
                    </h4>
                    <p className="text-sm text-muted-foreground mb-3">
                      Run this command in your terminal to verify the connection:
                    </p>
                    <div className="flex items-center gap-2">
                      <code className="flex-1 p-3 rounded bg-background border font-mono text-sm">
                        curl -I https://{domainConfig.domain}
                      </code>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => copyToClipboard(`curl -I https://${domainConfig.domain}`, 'Command')}
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                    </div>
                    <p className="text-xs text-muted-foreground mt-2">
                      Look for <code>server: cloudflare</code> and <code>HTTP/2 200</code> in the response.
                    </p>
                  </div>
                </>
              )}
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
