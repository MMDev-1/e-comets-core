'use client';

// Demo data setup page - replaced Supabase Edge Function calls with Laravel API
import { useState } from 'react';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Database, Users, ShoppingBag, Package, CheckCircle2, AlertTriangle, Loader2 } from 'lucide-react';

interface SetupResult {
  success: boolean;
  message: string;
}

export default function DemoDataSetup() {
  const [results, setResults] = useState<Record<string, SetupResult>>({});
  const [loading, setLoading] = useState<Record<string, boolean>>({});

  const runAction = async (key: string, endpoint: string) => {
    setLoading(prev => ({ ...prev, [key]: true }));
    try {
      const data = await api.post<SetupResult>(endpoint);
      setResults(prev => ({ ...prev, [key]: { success: true, message: data.message ?? 'Done' } }));
    } catch (e) {
      setResults(prev => ({ ...prev, [key]: { success: false, message: (e as Error).message } }));
    } finally {
      setLoading(prev => ({ ...prev, [key]: false }));
    }
  };

  const actions = [
    { key: 'users', label: 'Create Demo Users', icon: Users, endpoint: '/admin/demo/create-users', description: 'Creates demo merchant and admin accounts.' },
    { key: 'stores', label: 'Seed Demo Stores', icon: ShoppingBag, endpoint: '/admin/demo/seed-stores', description: 'Creates sample stores with themes.' },
    { key: 'products', label: 'Seed Demo Products', icon: Package, endpoint: '/admin/demo/seed-products', description: 'Populates stores with sample products.' },
  ];

  return (
    <div className="p-8 max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Database className="w-6 h-6" /> Demo Data Setup
        </h1>
        <p className="text-muted-foreground mt-1">Seed the database with demo data for testing.</p>
      </div>

      <Alert>
        <AlertTriangle className="w-4 h-4" />
        <AlertDescription>
          This will create demo data in the database. Run in development environments only.
        </AlertDescription>
      </Alert>

      <div className="grid gap-4">
        {actions.map(({ key, label, icon: Icon, endpoint, description }) => (
          <Card key={key}>
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center gap-2">
                <Icon className="w-4 h-4" /> {label}
              </CardTitle>
              <CardDescription>{description}</CardDescription>
            </CardHeader>
            <CardContent className="flex items-center justify-between">
              {results[key] && (
                <Badge variant={results[key].success ? 'default' : 'destructive'}>
                  {results[key].success ? <CheckCircle2 className="w-3 h-3 mr-1 inline" /> : <AlertTriangle className="w-3 h-3 mr-1 inline" />}
                  {results[key].message}
                </Badge>
              )}
              <Button size="sm" onClick={() => runAction(key, endpoint)} disabled={loading[key]} className="ml-auto">
                {loading[key] && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                Run
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
