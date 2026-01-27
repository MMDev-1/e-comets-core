import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { 
  Users, 
  Store, 
  ShoppingCart, 
  Shield, 
  CheckCircle2, 
  Loader2,
  Copy,
  ExternalLink,
  AlertCircle,
  Sparkles,
  Play,
  RotateCcw
} from "lucide-react";

interface TestAccount {
  role: string;
  email: string;
  password: string;
  description: string;
  icon: React.ReactNode;
  color: string;
}

interface TestCase {
  id: string;
  title: string;
  steps: string;
  expected: string;
  path: string;
}

const testAccounts: TestAccount[] = [
  {
    role: "Super Admin",
    email: "admin@ecomets.test",
    password: "Admin@Demo2024!",
    description: "Full platform access, AI governance, user management",
    icon: <Shield className="h-5 w-5" />,
    color: "bg-destructive"
  },
  {
    role: "Merchant",
    email: "merchant@ecomets.test",
    password: "Merchant@Demo2024!",
    description: "Store owner with full dashboard access",
    icon: <Store className="h-5 w-5" />,
    color: "bg-primary"
  },
  {
    role: "Staff",
    email: "staff@ecomets.test",
    password: "Staff@Demo2024!",
    description: "Limited store access (orders, products)",
    icon: <Users className="h-5 w-5" />,
    color: "bg-secondary"
  },
  {
    role: "Customer",
    email: "customer@ecomets.test",
    password: "Customer@Demo2024!",
    description: "Storefront shopper with account access",
    icon: <ShoppingCart className="h-5 w-5" />,
    color: "bg-accent"
  }
];

const superAdminTests: TestCase[] = [
  { id: "SA-01", title: "Access Admin Dashboard", steps: "Login → Navigate to /admin", expected: "Full dashboard access", path: "/admin" },
  { id: "SA-02", title: "View All Stores", steps: "Admin → Store Management", expected: "See all merchant stores", path: "/admin/stores" },
  { id: "SA-03", title: "Manage AI Governance", steps: "Admin → AI Governance", expected: "Access prompt templates, logs", path: "/admin/ai" },
  { id: "SA-04", title: "View Platform Analytics", steps: "Admin → Analytics", expected: "Platform-wide metrics", path: "/admin/analytics" },
  { id: "SA-05", title: "User Management", steps: "Admin → Users", expected: "CRUD operations on users", path: "/admin/users" },
  { id: "SA-06", title: "Access Control", steps: "Admin → Access Control", expected: "Manage roles and permissions", path: "/admin/access" },
  { id: "SA-07", title: "Support Chat (Admin Side)", steps: "Admin → Support", expected: "View/respond to merchant tickets", path: "/admin/support" },
  { id: "SA-08", title: "Newsletter Broadcast", steps: "Admin → Newsletter", expected: "Send platform-wide emails", path: "/admin/newsletter" },
  { id: "SA-09", title: "Activity Logs", steps: "Admin → Activity", expected: "View all system activity", path: "/admin/activity" },
];

const merchantTests: TestCase[] = [
  { id: "MO-01", title: "Dashboard Access", steps: "Login → /dashboard", expected: "View store overview", path: "/dashboard" },
  { id: "MO-02", title: "Create Product", steps: "Products → Add New", expected: "Product saved to database", path: "/dashboard/products" },
  { id: "MO-03", title: "AI Content Generation", steps: "Product → AI Assistant", expected: "SEO content generated", path: "/dashboard/products" },
  { id: "MO-04", title: "Manage Categories", steps: "Categories → Add/Edit", expected: "Category hierarchy works", path: "/dashboard/categories" },
  { id: "MO-05", title: "Process Order", steps: "Orders → View → Update Status", expected: "Order status changes, email sent", path: "/dashboard/orders" },
  { id: "MO-06", title: "Customer Management", steps: "Customers → View/Edit", expected: "Customer data accessible", path: "/dashboard/customers" },
  { id: "MO-07", title: "Discount Codes", steps: "Discounts → Create", expected: "Code validates at checkout", path: "/dashboard/discounts" },
  { id: "MO-08", title: "Theme Customization", steps: "Theme → Select/Configure", expected: "Store appearance updates", path: "/dashboard/theme" },
  { id: "MO-09", title: "Page Builder", steps: "Pages → Edit Homepage", expected: "Sections save correctly", path: "/dashboard/pages" },
  { id: "MO-10", title: "Analytics", steps: "Analytics tab", expected: "Charts show store data", path: "/dashboard/analytics" },
  { id: "MO-11", title: "Shipping Methods", steps: "Settings → Shipping", expected: "Methods appear at checkout", path: "/dashboard/shipping" },
  { id: "MO-12", title: "Payment Methods", steps: "Settings → Payments", expected: "Payment options configured", path: "/dashboard/payments" },
  { id: "MO-13", title: "Staff Access", steps: "Settings → Staff", expected: "Invite and manage staff", path: "/dashboard/staff" },
  { id: "MO-14", title: "Domain Connect", steps: "Settings → Domain", expected: "Custom domain setup flow", path: "/dashboard/domain" },
  { id: "MO-15", title: "AI Usage Limits", steps: "Use AI until limit", expected: "Plan gating enforced", path: "/dashboard" },
];

const staffTests = [
  { id: "ST-01", title: "Limited Dashboard", expected: "See assigned store only" },
  { id: "ST-02", title: "View Products", expected: "Read access to products" },
  { id: "ST-03", title: "Process Orders", expected: "Can update order status" },
  { id: "ST-04", title: "Cannot Delete Store", expected: "No delete option visible" },
  { id: "ST-05", title: "No Billing Access", expected: "Hidden or locked" },
  { id: "ST-06", title: "Customer View", expected: "Read-only or limited edit" },
];

const customerTests = [
  { id: "CU-01", title: "Browse Storefront", expected: "Products display correctly" },
  { id: "CU-02", title: "View Product Detail", expected: "Full product info shown" },
  { id: "CU-03", title: "Add to Cart", expected: "Cart updates, drawer opens" },
  { id: "CU-04", title: "Apply Discount", expected: "Discount applied (use DEMO20)" },
  { id: "CU-05", title: "Complete Checkout", expected: "Order created, confirmation shown" },
  { id: "CU-06", title: "Guest Checkout", expected: "Can complete without account" },
  { id: "CU-07", title: "Account Login", expected: "Access order history" },
  { id: "CU-08", title: "Order History", expected: "Past orders visible" },
  { id: "CU-09", title: "Address Book", expected: "CRUD addresses works" },
  { id: "CU-10", title: "Wishlist", expected: "Items saved" },
  { id: "CU-11", title: "Track Order", expected: "Status timeline shows" },
  { id: "CU-12", title: "Newsletter Subscribe", expected: "Subscription saved" },
];

const STORAGE_KEY = "ecomets_test_progress";

export default function DemoDataSetup() {
  const [loading, setLoading] = useState<string | null>(null);
  const [merchantUserId, setMerchantUserId] = useState("");
  const [customerUserId, setCustomerUserId] = useState("");
  const [staffUserId, setStaffUserId] = useState("");
  const [createdStoreId, setCreatedStoreId] = useState("");
  const [usersCreated, setUsersCreated] = useState(false);
  const [userResults, setUserResults] = useState<any[]>([]);
  const [setupComplete, setSetupComplete] = useState({
    store: false,
    customer: false,
    staff: false
  });
  const [runningTests, setRunningTests] = useState(false);

  // Test completion state (persisted to localStorage)
  const [completedTests, setCompletedTests] = useState<Record<string, boolean>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // Persist to localStorage whenever completedTests changes
  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(completedTests));
  }, [completedTests]);

  const toggleTest = (testId: string) => {
    setCompletedTests(prev => ({
      ...prev,
      [testId]: !prev[testId]
    }));
  };

  const resetAllTests = () => {
    setCompletedTests({});
    toast.success("Test progress reset!");
  };

  const allTestIds = [
    ...superAdminTests.map(t => t.id),
    ...merchantTests.map(t => t.id),
    ...staffTests.map(t => t.id),
    ...customerTests.map(t => t.id),
  ];

  const completedCount = allTestIds.filter(id => completedTests[id]).length;
  const totalTests = allTestIds.length;
  const progressPercent = Math.round((completedCount / totalTests) * 100);

  const runAllTests = async (tests: TestCase[]) => {
    setRunningTests(true);
    toast.info(`Starting ${tests.length} tests - windows will open sequentially`);
    
    for (let i = 0; i < tests.length; i++) {
      const test = tests[i];
      window.open(test.path, "_blank");
      toast.info(`Opened ${test.id}: ${test.title}`, { duration: 2000 });
      
      // Wait 2 seconds between each
      if (i < tests.length - 1) {
        await new Promise(resolve => setTimeout(resolve, 2000));
      }
    }
    
    setRunningTests(false);
    toast.success("All test pages opened!");
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard!");
  };

  const handleCreateDemoUsers = async () => {
    setLoading("users");
    try {
      const { data, error } = await supabase.functions.invoke("create-demo-users");
      if (error) throw error;
      
      setUserResults(data.results || []);
      setUsersCreated(true);
      
      const merchantResult = data.results?.find((r: any) => r.email === "merchant@ecomets.test");
      const customerResult = data.results?.find((r: any) => r.email === "customer@ecomets.test");
      const staffResult = data.results?.find((r: any) => r.email === "staff@ecomets.test");
      
      if (merchantResult?.userId) setMerchantUserId(merchantResult.userId);
      if (customerResult?.userId) setCustomerUserId(customerResult.userId);
      if (staffResult?.userId) setStaffUserId(staffResult.userId);
      
      toast.success("Demo users created successfully!");
    } catch (error: any) {
      toast.error(error.message || "Failed to create demo users");
    } finally {
      setLoading(null);
    }
  };

  const handleCreateDemoStore = async () => {
    if (!merchantUserId) {
      toast.error("Please enter the Merchant User ID");
      return;
    }

    setLoading("store");
    try {
      const { data, error } = await supabase.functions.invoke("seed-demo-data", {
        body: { action: "create_demo_store", merchantUserId }
      });

      if (error) throw error;

      setCreatedStoreId(data.store.id);
      setSetupComplete(prev => ({ ...prev, store: true }));
      toast.success(`Demo store created with ${data.stats.products} products!`);
    } catch (error: any) {
      toast.error(error.message || "Failed to create demo store");
    } finally {
      setLoading(null);
    }
  };

  const handleCreateDemoCustomer = async () => {
    if (!createdStoreId || !customerUserId) {
      toast.error("Please create a store first and enter Customer User ID");
      return;
    }

    setLoading("customer");
    try {
      const { data, error } = await supabase.functions.invoke("seed-demo-data", {
        body: { action: "create_demo_customer", storeId: createdStoreId, customerUserId }
      });

      if (error) throw error;

      setSetupComplete(prev => ({ ...prev, customer: true }));
      toast.success(`Demo customer created with ${data.ordersCreated} sample orders!`);
    } catch (error: any) {
      toast.error(error.message || "Failed to create demo customer");
    } finally {
      setLoading(null);
    }
  };

  const handleCreateDemoStaff = async () => {
    if (!createdStoreId || !staffUserId) {
      toast.error("Please create a store first and enter Staff User ID");
      return;
    }

    setLoading("staff");
    try {
      const { data, error } = await supabase.functions.invoke("seed-demo-data", {
        body: { action: "create_demo_staff", storeId: createdStoreId, staffUserId }
      });

      if (error) throw error;

      setSetupComplete(prev => ({ ...prev, staff: true }));
      toast.success("Staff access granted!");
    } catch (error: any) {
      toast.error(error.message || "Failed to grant staff access");
    } finally {
      setLoading(null);
    }
  };

  const TestCheckbox = ({ testId }: { testId: string }) => (
    <Checkbox
      checked={completedTests[testId] || false}
      onCheckedChange={() => toggleTest(testId)}
      className="data-[state=checked]:bg-primary data-[state=checked]:border-primary"
    />
  );

  return (
    <div className="container mx-auto py-8 max-w-6xl">
      <div className="flex items-center justify-between mb-8">
        <div className="flex items-center gap-3">
          <Sparkles className="h-8 w-8 text-primary" />
          <div>
            <h1 className="text-3xl font-bold">Demo Data Setup</h1>
            <p className="text-muted-foreground">Create test accounts and seed demo data for all user roles</p>
          </div>
        </div>
        
        {/* Progress indicator */}
        <div className="text-right">
          <div className="flex items-center gap-3">
            <div className="text-sm text-muted-foreground">
              <span className="font-semibold text-foreground">{completedCount}</span>/{totalTests} tests
            </div>
            <Progress value={progressPercent} className="w-32 h-2" />
            <Button variant="ghost" size="sm" onClick={resetAllTests}>
              <RotateCcw className="h-4 w-4" />
            </Button>
          </div>
          <p className="text-xs text-muted-foreground mt-1">{progressPercent}% complete</p>
        </div>
      </div>

      <Tabs defaultValue="accounts" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="accounts">Test Accounts</TabsTrigger>
          <TabsTrigger value="setup">Data Setup</TabsTrigger>
          <TabsTrigger value="scenarios">Test Scenarios</TabsTrigger>
        </TabsList>

        {/* Test Accounts Tab */}
        <TabsContent value="accounts" className="space-y-6">
          <Card className="border-primary/50 bg-primary/5">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary" />
                One-Click Demo Users Setup
              </CardTitle>
              <CardDescription>
                Automatically create all 4 demo users in Supabase Auth with their roles assigned
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button 
                onClick={handleCreateDemoUsers}
                disabled={loading === "users"}
                size="lg"
                className="w-full"
              >
                {loading === "users" ? (
                  <><Loader2 className="h-4 w-4 animate-spin mr-2" /> Creating Users...</>
                ) : usersCreated ? (
                  <><CheckCircle2 className="h-4 w-4 mr-2" /> Users Created - Click to Recreate</>
                ) : (
                  <><Users className="h-4 w-4 mr-2" /> Create All Demo Users</>
                )}
              </Button>
              
              {userResults.length > 0 && (
                <div className="mt-4 space-y-2">
                  {userResults.map((result: any) => (
                    <div key={result.email} className="flex items-center justify-between text-sm bg-muted/50 rounded px-3 py-2">
                      <span className="font-mono">{result.email}</span>
                      <div className="flex items-center gap-2">
                        <Badge variant={result.status === "created" ? "default" : result.status === "already_exists" ? "secondary" : "destructive"}>
                          {result.status}
                        </Badge>
                        {result.userId && (
                          <Button size="icon" variant="ghost" className="h-6 w-6" onClick={() => copyToClipboard(result.userId)}>
                            <Copy className="h-3 w-3" />
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Separator />

          <Alert>
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Manual Setup (Alternative)</AlertTitle>
            <AlertDescription>
              If you prefer manual setup, create users in{" "}
              <a 
                href="https://supabase.com/dashboard/project/tnduyridyotplezbmvrc/auth/users" 
                target="_blank" 
                rel="noopener noreferrer"
                className="underline font-medium"
              >
                Supabase Auth <ExternalLink className="inline h-3 w-3" />
              </a>
              {" "}and run the role assignment SQL below.
            </AlertDescription>
          </Alert>

          <div className="grid gap-4 md:grid-cols-2">
            {testAccounts.map((account) => (
              <Card key={account.role}>
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${account.color} text-white`}>
                      {account.icon}
                    </div>
                    <div>
                      <CardTitle className="text-lg">{account.role}</CardTitle>
                      <CardDescription className="text-xs">{account.description}</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex items-center justify-between bg-muted/50 rounded-lg px-3 py-2">
                    <div>
                      <p className="text-xs text-muted-foreground">Email</p>
                      <p className="font-mono text-sm">{account.email}</p>
                    </div>
                    <Button size="icon" variant="ghost" onClick={() => copyToClipboard(account.email)}>
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                  <div className="flex items-center justify-between bg-muted/50 rounded-lg px-3 py-2">
                    <div>
                      <p className="text-xs text-muted-foreground">Password</p>
                      <p className="font-mono text-sm">{account.password}</p>
                    </div>
                    <Button size="icon" variant="ghost" onClick={() => copyToClipboard(account.password)}>
                      <Copy className="h-4 w-4" />
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Role Assignment SQL</CardTitle>
              <CardDescription>Run this in the Supabase SQL Editor after creating users</CardDescription>
            </CardHeader>
            <CardContent>
              <pre className="bg-muted p-4 rounded-lg overflow-x-auto text-sm">
{`-- Assign Admin role
INSERT INTO user_roles (user_id, role)
SELECT id, 'admin'::app_role FROM auth.users 
WHERE email = 'admin@ecomets.test';

-- Assign Merchant role
INSERT INTO user_roles (user_id, role)
SELECT id, 'merchant'::app_role FROM auth.users 
WHERE email = 'merchant@ecomets.test';

-- Assign Merchant role to Staff (access controlled via user_store_access)
INSERT INTO user_roles (user_id, role)
SELECT id, 'merchant'::app_role FROM auth.users 
WHERE email = 'staff@ecomets.test';

-- Assign Customer role
INSERT INTO user_roles (user_id, role)
SELECT id, 'customer'::app_role FROM auth.users 
WHERE email = 'customer@ecomets.test';`}
              </pre>
              <Button 
                className="mt-4" 
                variant="outline"
                onClick={() => window.open("https://supabase.com/dashboard/project/tnduyridyotplezbmvrc/sql/new", "_blank")}
              >
                Open SQL Editor <ExternalLink className="ml-2 h-4 w-4" />
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Data Setup Tab */}
        <TabsContent value="setup" className="space-y-6">
          <div className="grid gap-6">
            {/* Step 1: Create Store */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Badge variant="outline" className="text-lg px-3 py-1">1</Badge>
                    <div>
                      <CardTitle>Create Demo Store</CardTitle>
                      <CardDescription>Creates a fully populated fashion store with products, categories, and settings</CardDescription>
                    </div>
                  </div>
                  {setupComplete.store && <CheckCircle2 className="h-6 w-6 text-primary" />}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Merchant User ID</Label>
                  <div className="flex gap-2">
                    <Input 
                      placeholder="Enter the merchant user's UUID from Supabase Auth"
                      value={merchantUserId}
                      onChange={(e) => setMerchantUserId(e.target.value)}
                    />
                    <Button 
                      onClick={handleCreateDemoStore}
                      disabled={loading === "store" || !merchantUserId}
                    >
                      {loading === "store" ? <Loader2 className="h-4 w-4 animate-spin" /> : "Create Store"}
                    </Button>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Find the User ID in Supabase Auth → Users → Click on merchant@ecomets.test → Copy UUID
                  </p>
                </div>

                {createdStoreId && (
                  <Alert className="bg-primary/10 border-primary/20">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                    <AlertTitle className="text-primary">Store Created!</AlertTitle>
                    <AlertDescription className="text-foreground">
                      Store ID: <code className="bg-muted px-2 py-0.5 rounded">{createdStoreId}</code>
                    </AlertDescription>
                  </Alert>
                )}
              </CardContent>
            </Card>

            {/* Step 2: Create Customer */}
            <Card className={!setupComplete.store ? "opacity-50" : ""}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Badge variant="outline" className="text-lg px-3 py-1">2</Badge>
                    <div>
                      <CardTitle>Create Demo Customer</CardTitle>
                      <CardDescription>Creates a customer with addresses and sample orders</CardDescription>
                    </div>
                  </div>
                  {setupComplete.customer && <CheckCircle2 className="h-6 w-6 text-primary" />}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Customer User ID</Label>
                  <div className="flex gap-2">
                    <Input 
                      placeholder="Enter the customer user's UUID from Supabase Auth"
                      value={customerUserId}
                      onChange={(e) => setCustomerUserId(e.target.value)}
                      disabled={!setupComplete.store}
                    />
                    <Button 
                      onClick={handleCreateDemoCustomer}
                      disabled={loading === "customer" || !customerUserId || !setupComplete.store}
                    >
                      {loading === "customer" ? <Loader2 className="h-4 w-4 animate-spin" /> : "Create Customer"}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Step 3: Grant Staff Access */}
            <Card className={!setupComplete.store ? "opacity-50" : ""}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Badge variant="outline" className="text-lg px-3 py-1">3</Badge>
                    <div>
                      <CardTitle>Grant Staff Access</CardTitle>
                      <CardDescription>Gives limited dashboard access to the staff user</CardDescription>
                    </div>
                  </div>
                  {setupComplete.staff && <CheckCircle2 className="h-6 w-6 text-primary" />}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Staff User ID</Label>
                  <div className="flex gap-2">
                    <Input 
                      placeholder="Enter the staff user's UUID from Supabase Auth"
                      value={staffUserId}
                      onChange={(e) => setStaffUserId(e.target.value)}
                      disabled={!setupComplete.store}
                    />
                    <Button 
                      onClick={handleCreateDemoStaff}
                      disabled={loading === "staff" || !staffUserId || !setupComplete.store}
                    >
                      {loading === "staff" ? <Loader2 className="h-4 w-4 animate-spin" /> : "Grant Access"}
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Test Scenarios Tab */}
        <TabsContent value="scenarios" className="space-y-6">
          {/* Super Admin Tests - Detailed */}
          <Card className="border-destructive/30">
            <CardHeader className="bg-destructive/5">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="h-5 w-5 text-destructive" />
                    Super Admin Tests
                  </CardTitle>
                  <CardDescription>
                    Login as <code className="bg-muted px-1 rounded">admin@ecomets.test</code> to execute these tests
                  </CardDescription>
                </div>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => runAllTests(superAdminTests)}
                  disabled={runningTests}
                >
                  {runningTests ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Play className="h-4 w-4 mr-2" />}
                  Run All
                </Button>
              </div>
            </CardHeader>
            <CardContent className="pt-4">
              <div className="space-y-3">
                {superAdminTests.map((test) => (
                  <div key={test.id} className="flex items-start gap-3 p-3 bg-muted/30 rounded-lg hover:bg-muted/50 transition-colors">
                    <TestCheckbox testId={test.id} />
                    <Badge variant="outline" className="mt-0.5 shrink-0">{test.id}</Badge>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className={`font-medium text-sm ${completedTests[test.id] ? 'line-through text-muted-foreground' : ''}`}>
                          {test.title}
                        </h4>
                        <Button 
                          size="sm" 
                          variant="ghost" 
                          className="h-7 px-2 text-xs"
                          onClick={() => window.open(test.path, "_blank")}
                        >
                          <ExternalLink className="h-3 w-3 mr-1" />
                          Open
                        </Button>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        <span className="font-medium">Steps:</span> {test.steps}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        <span className="font-medium">Expected:</span> {test.expected}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Merchant Tests */}
          <Card className="border-primary/30">
            <CardHeader className="bg-primary/5">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Store className="h-5 w-5 text-primary" />
                    Merchant Tests
                  </CardTitle>
                  <CardDescription>
                    Login as <code className="bg-muted px-1 rounded">merchant@ecomets.test</code> to execute these tests
                  </CardDescription>
                </div>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => runAllTests(merchantTests)}
                  disabled={runningTests}
                >
                  {runningTests ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Play className="h-4 w-4 mr-2" />}
                  Run All
                </Button>
              </div>
            </CardHeader>
            <CardContent className="pt-4">
              <div className="space-y-3">
                {merchantTests.map((test) => (
                  <div key={test.id} className="flex items-start gap-3 p-3 bg-muted/30 rounded-lg hover:bg-muted/50 transition-colors">
                    <TestCheckbox testId={test.id} />
                    <Badge variant="outline" className="mt-0.5 shrink-0">{test.id}</Badge>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className={`font-medium text-sm ${completedTests[test.id] ? 'line-through text-muted-foreground' : ''}`}>
                          {test.title}
                        </h4>
                        <Button 
                          size="sm" 
                          variant="ghost" 
                          className="h-7 px-2 text-xs"
                          onClick={() => window.open(test.path, "_blank")}
                        >
                          <ExternalLink className="h-3 w-3 mr-1" />
                          Open
                        </Button>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        <span className="font-medium">Steps:</span> {test.steps}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        <span className="font-medium">Expected:</span> {test.expected}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-6 md:grid-cols-2">
            {/* Staff Tests */}
            <Card className="border-secondary/30">
              <CardHeader className="bg-secondary/5">
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-secondary-foreground" />
                  Staff Tests
                </CardTitle>
                <CardDescription>
                  Login as <code className="bg-muted px-1 rounded">staff@ecomets.test</code>
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-4">
                <div className="space-y-2">
                  {staffTests.map((test) => (
                    <div key={test.id} className="flex items-start gap-2 p-2 bg-muted/30 rounded">
                      <TestCheckbox testId={test.id} />
                      <Badge variant="outline" className="shrink-0 text-xs">{test.id}</Badge>
                      <div className="min-w-0">
                        <p className={`font-medium text-sm ${completedTests[test.id] ? 'line-through text-muted-foreground' : ''}`}>
                          {test.title}
                        </p>
                        <p className="text-xs text-muted-foreground">{test.expected}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Customer Tests */}
            <Card className="border-accent/30">
              <CardHeader className="bg-accent/5">
                <CardTitle className="flex items-center gap-2">
                  <ShoppingCart className="h-5 w-5 text-accent-foreground" />
                  Customer Tests
                </CardTitle>
                <CardDescription>
                  Login as <code className="bg-muted px-1 rounded">customer@ecomets.test</code>
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-4">
                <div className="space-y-2">
                  {customerTests.map((test) => (
                    <div key={test.id} className="flex items-start gap-2 p-2 bg-muted/30 rounded">
                      <TestCheckbox testId={test.id} />
                      <Badge variant="outline" className="shrink-0 text-xs">{test.id}</Badge>
                      <div className="min-w-0">
                        <p className={`font-medium text-sm ${completedTests[test.id] ? 'line-through text-muted-foreground' : ''}`}>
                          {test.title}
                        </p>
                        <p className="text-xs text-muted-foreground">{test.expected}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <Separator />

          {/* Integration Tests */}
          <Card>
            <CardHeader>
              <CardTitle>Integration & Cross-Role Tests</CardTitle>
              <CardDescription>Verify security boundaries and end-to-end flows</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-2">
                  <h4 className="font-medium text-sm flex items-center gap-2">
                    <Shield className="h-4 w-4 text-destructive" />
                    Security Boundaries
                  </h4>
                  <ul className="text-sm text-muted-foreground space-y-1 ml-6">
                    <li>• Customer cannot access /admin routes</li>
                    <li>• Staff cannot access billing/subscription</li>
                    <li>• Merchant cannot see other stores</li>
                    <li>• Plan gating enforced on features</li>
                  </ul>
                </div>
                <div className="space-y-2">
                  <h4 className="font-medium text-sm flex items-center gap-2">
                    <CheckCircle2 className="h-4 w-4 text-primary" />
                    E2E Order Flow
                  </h4>
                  <ul className="text-sm text-muted-foreground space-y-1 ml-6">
                    <li>• Browse → Cart → Checkout → Confirm</li>
                    <li>• Order appears in merchant dashboard</li>
                    <li>• Customer sees order in history</li>
                    <li>• Status updates sync across views</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Quick Demo Script */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Demo Script (5 minutes)</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4 md:grid-cols-3">
                <div className="p-4 border rounded-lg">
                  <h4 className="font-semibold mb-2">1. Admin View (1 min)</h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Platform overview</li>
                    <li>• AI governance panel</li>
                    <li>• Store management</li>
                  </ul>
                </div>
                <div className="p-4 border rounded-lg">
                  <h4 className="font-semibold mb-2">2. Merchant View (2 min)</h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Create product with AI</li>
                    <li>• Order management</li>
                    <li>• Theme customization</li>
                  </ul>
                </div>
                <div className="p-4 border rounded-lg">
                  <h4 className="font-semibold mb-2">3. Customer View (2 min)</h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Browse products</li>
                    <li>• Complete checkout</li>
                    <li>• Order confirmation</li>
                  </ul>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
