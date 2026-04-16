'use client';
import Link from 'next/link';
import { SEOHead } from '@/components/seo/SEOHead';

export default function Documentation() {
  return (
    <div className="min-h-screen bg-[hsl(215,50%,6%)] text-white">
      <SEOHead
        title="E-Comets Documentation | E-Comets ecommerce platform"
        description="Official E-Comets documentation for new users, developers, and business owners. Learn how to use the E-Comets ecommerce platform, a multi-tenant online store builder, with features, pricing, FAQs, and step-by-step guides."
        keywords={[
          'E-Comets ecommerce platform',
          'multi-tenant online store builder',
          'create online store Lebanon',
          'E-Comets features and pricing',
          'E-Comets documentation',
        ]}
        canonicalUrl="https://www.e-comets.com/docs/ecomets-documentation"
        ogType="article"
      />

      <main className="max-w-5xl mx-auto px-6 py-16">
        <header className="mb-12">
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight mb-4">
            E-Comets Documentation
          </h1>
          <p className="text-lg text-white/70 leading-relaxed">
            Welcome to the official E-Comets documentation. This page explains how to build
            and grow a storefront on the <strong>E-Comets ecommerce platform</strong>, a
            <strong> multi-tenant online store builder</strong> designed for businesses and
            developers in the MENA region, including Lebanon.
          </p>
          <p className="text-sm text-white/50 mt-4">
            Keywords: E-Comets ecommerce platform, multi-tenant online store builder, create
            online store Lebanon, E-Comets features and pricing, E-Comets documentation.
          </p>
        </header>

        <nav className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 mb-12">
          <h2 className="text-lg font-semibold mb-4">Contents</h2>
          <ul className="grid sm:grid-cols-2 gap-3 text-sm text-white/70">
            <li><a href="#overview" className="hover:text-white">Introduction and Overview</a></li>
            <li><a href="#features" className="hover:text-white">Features and Modules</a></li>
            <li><a href="#guides" className="hover:text-white">Step-by-step Guides</a></li>
            <li><a href="#limitations" className="hover:text-white">Limitations and Notes</a></li>
            <li><a href="#pricing" className="hover:text-white">Pricing Overview</a></li>
            <li><a href="#faqs" className="hover:text-white">FAQs</a></li>
            <li><a href="#support" className="hover:text-white">Support and Resources</a></li>
            <li><a href="#internal-links" className="hover:text-white">Internal Links</a></li>
          </ul>
        </nav>

        <section id="overview" className="mb-12">
          <h2 className="text-2xl font-semibold mb-4">Introduction and Overview</h2>
          <p className="text-white/70 leading-relaxed mb-4">
            E-Comets is a scalable, multi-tenant SaaS built to launch and manage online
            stores quickly. It supports merchants, teams, and agencies with a unified
            admin workspace, flexible storefront builder, and integrations for payments,
            shipping, and marketing. Whether you want to create a single store or manage
            multiple brands, E-Comets provides a consistent foundation for commerce
            operations.
          </p>
          <p className="text-white/70 leading-relaxed mb-4">
            Business owners can create online stores with ready-to-use templates,
            while developers can extend storefronts, connect APIs, and automate
            workflows. The platform is optimized for regional needs such as local
            payment methods, bilingual content, and taxation preferences.
          </p>
          <div className="rounded-xl border border-white/10 bg-white/[0.02] p-4 text-sm text-white/60">
            [Insert Diagram/ Screenshot here] Platform Architecture and Tenant Model
          </div>
        </section>

        <section id="features" className="mb-12">
          <h2 className="text-2xl font-semibold mb-6">Features and Modules</h2>

          <h3 className="text-lg font-semibold mb-3">Store Builder</h3>
          <ul className="list-disc list-inside text-white/70 mb-6">
            <li>Drag-and-drop storefront sections with responsive layouts.</li>
            <li>Theme customization: fonts, colors, spacing, and components.</li>
            <li>Multi-language and multi-currency support for regional markets.</li>
            <li>Custom domains, SEO-friendly URLs, and redirects.</li>
          </ul>

          <h3 className="text-lg font-semibold mb-3">Product Management</h3>
          <ul className="list-disc list-inside text-white/70 mb-6">
            <li>Unlimited products and variants with SKUs and inventory tracking.</li>
            <li>Bulk import/export via CSV.</li>
            <li>Product categories, tags, and collections.</li>
            <li>Digital and physical product support.</li>
          </ul>

          <h3 className="text-lg font-semibold mb-3">Checkout and Payments</h3>
          <ul className="list-disc list-inside text-white/70 mb-6">
            <li>Optimized checkout with guest and account flows.</li>
            <li>Multiple payment gateways and offline payment options.</li>
            <li>Tax, VAT, and shipping rules by region.</li>
            <li>Abandoned cart recovery and checkout analytics.</li>
          </ul>

          <h3 className="text-lg font-semibold mb-3">Order and Fulfillment</h3>
          <ul className="list-disc list-inside text-white/70 mb-6">
            <li>Centralized order dashboard with status updates.</li>
            <li>Shipping labels, tracking, and fulfillment notes.</li>
            <li>Refunds, returns, and partial fulfillments.</li>
            <li>Customer notifications by email and SMS.</li>
          </ul>

          <h3 className="text-lg font-semibold mb-3">Marketing and SEO</h3>
          <ul className="list-disc list-inside text-white/70 mb-6">
            <li>Promotions: discount codes, bundles, and scheduled sales.</li>
            <li>SEO controls: meta title, description, OG tags, and clean URLs.</li>
            <li>Integrations with analytics and marketing pixels.</li>
            <li>Blog module for content marketing.</li>
          </ul>

          <h3 className="text-lg font-semibold mb-3">Analytics and Reporting</h3>
          <ul className="list-disc list-inside text-white/70 mb-6">
            <li>Sales, conversion, and product performance dashboards.</li>
            <li>Traffic sources and customer insights.</li>
            <li>Exportable reports for finance and operations.</li>
          </ul>

          <h3 className="text-lg font-semibold mb-3">Apps and Integrations</h3>
          <ul className="list-disc list-inside text-white/70 mb-6">
            <li>Marketplace for official apps and partner extensions.</li>
            <li>Webhooks and APIs for custom integrations.</li>
            <li>CRM and email marketing tools.</li>
          </ul>

          <h3 className="text-lg font-semibold mb-3">Security and Compliance</h3>
          <ul className="list-disc list-inside text-white/70">
            <li>Role-based access for teams and agencies.</li>
            <li>Secure payment processing and data encryption.</li>
            <li>Backups, audit logs, and activity tracking.</li>
          </ul>
        </section>

        <section id="guides" className="mb-12">
          <h2 className="text-2xl font-semibold mb-6">Step-by-step Guides</h2>

          <h3 className="text-lg font-semibold mb-3">Create a Store</h3>
          <ol className="list-decimal list-inside text-white/70 mb-6">
            <li>Sign up and verify your account.</li>
            <li>Open the admin dashboard and select <strong>Create Store</strong>.</li>
            <li>Choose a template or start from a blank layout.</li>
            <li>Enter store name, currency, and time zone.</li>
            <li>Set a custom domain or use the default subdomain.</li>
            <li>Publish your storefront.</li>
          </ol>

          <h3 className="text-lg font-semibold mb-3">Add Products</h3>
          <ol className="list-decimal list-inside text-white/70 mb-6">
            <li>Go to <strong>Products</strong> and select <strong>Add Product</strong>.</li>
            <li>Enter title, description, price, and inventory.</li>
            <li>Create variants for size, color, or material.</li>
            <li>Add images and assign categories or collections.</li>
            <li>Save and preview your product page.</li>
          </ol>

          <h3 className="text-lg font-semibold mb-3">Set Up Payments</h3>
          <ol className="list-decimal list-inside text-white/70 mb-6">
            <li>Open <strong>Settings</strong> &gt; <strong>Payments</strong>.</li>
            <li>Connect a payment gateway and complete verification.</li>
            <li>Choose supported payment methods and currencies.</li>
            <li>Enable manual payment options if needed.</li>
            <li>Run a test transaction in sandbox mode.</li>
          </ol>

          <h3 className="text-lg font-semibold mb-3">Manage Orders</h3>
          <ol className="list-decimal list-inside text-white/70 mb-6">
            <li>Navigate to <strong>Orders</strong> in the admin dashboard.</li>
            <li>Filter by status (paid, unfulfilled, shipped).</li>
            <li>Print packing slips and create shipping labels.</li>
            <li>Update order status and send notifications.</li>
            <li>Issue refunds or partial refunds when needed.</li>
          </ol>

          <h3 className="text-lg font-semibold mb-3">Configure SEO</h3>
          <ol className="list-decimal list-inside text-white/70">
            <li>Open <strong>Marketing</strong> &gt; <strong>SEO</strong>.</li>
            <li>Set default meta title and description.</li>
            <li>Customize SEO fields per product and collection.</li>
            <li>Enable sitemap and robots.txt updates.</li>
            <li>Submit your sitemap to search engines.</li>
          </ol>
        </section>

        <section id="limitations" className="mb-12">
          <h2 className="text-2xl font-semibold mb-4">Limitations and Notes</h2>
          <ul className="list-disc list-inside text-white/70">
            <li>Some advanced marketplace apps may require custom development.</li>
            <li>International tax rules vary and may need manual configuration.</li>
            <li>Checkout UI is optimized for speed and may have limited layout control.</li>
            <li>Feature availability can differ by region and payment provider.</li>
            <li>API rate limits apply for high-volume integrations.</li>
          </ul>
        </section>

        <section id="pricing" className="mb-12">
          <h2 className="text-2xl font-semibold mb-4">Pricing Overview</h2>
          <p className="text-white/70 mb-6">
            E-Comets offers flexible pricing for startups, growing brands, and enterprises.
            For the latest rates, contact sales or see the pricing page.
          </p>
          <div className="overflow-x-auto rounded-xl border border-white/10">
            <table className="w-full text-sm">
              <thead className="bg-white/[0.03] text-white/80">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold">Plan</th>
                  <th className="px-4 py-3 text-left font-semibold">Best For</th>
                  <th className="px-4 py-3 text-left font-semibold">Key Includes</th>
                </tr>
              </thead>
              <tbody className="text-white/70">
                <tr className="border-t border-white/10">
                  <td className="px-4 py-3">Starter</td>
                  <td className="px-4 py-3">New stores</td>
                  <td className="px-4 py-3">Core store builder, basic analytics, standard support</td>
                </tr>
                <tr className="border-t border-white/10">
                  <td className="px-4 py-3">Growth</td>
                  <td className="px-4 py-3">Scaling businesses</td>
                  <td className="px-4 py-3">Advanced marketing tools, automation, multiple staff roles</td>
                </tr>
                <tr className="border-t border-white/10">
                  <td className="px-4 py-3">Enterprise</td>
                  <td className="px-4 py-3">Multi-brand operations</td>
                  <td className="px-4 py-3">Custom SLAs, dedicated support, advanced integrations</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-xs text-white/50 mt-4">
            Search intent: E-Comets features and pricing, E-Comets ecommerce platform.
          </p>
        </section>

        <section id="faqs" className="mb-12">
          <h2 className="text-2xl font-semibold mb-6">FAQs</h2>
          <div className="space-y-6 text-white/70">
            <div>
              <h3 className="text-lg font-semibold text-white mb-2">
                Is E-Comets suitable for businesses in Lebanon?
              </h3>
              <p>
                Yes. The platform is designed to help merchants who want to
                <strong> create online store Lebanon</strong> with localized payment options,
                multi-currency support, and bilingual content.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-white mb-2">
                Can developers extend the platform?
              </h3>
              <p>
                Developers can use webhooks and APIs to automate workflows, integrate CRMs,
                and build custom storefront components.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-white mb-2">
                Does E-Comets support multi-store management?
              </h3>
              <p>
                Yes. The multi-tenant architecture allows agencies or groups to manage
                multiple brands from one admin workspace.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-white mb-2">
                How fast can I launch a store?
              </h3>
              <p>
                Most merchants can publish a basic storefront in a few hours, including
                product setup and payments.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold text-white mb-2">
                Do I need to be a developer to use E-Comets?
              </h3>
              <p>
                No. The platform includes a no-code builder, while advanced users can
                extend functionality with integrations.
              </p>
            </div>
          </div>
        </section>

        <section id="support" className="mb-12">
          <h2 className="text-2xl font-semibold mb-4">Support and Resources</h2>
          <ul className="list-disc list-inside text-white/70">
            <li>Email support: support@e-comets.com</li>
            <li>Helpdesk: https://www.e-comets.com/help</li>
            <li>Community: https://community.e-comets.com</li>
            <li>Status page: https://status.e-comets.com</li>
          </ul>
        </section>

        <section id="internal-links" className="mb-12">
          <h2 className="text-2xl font-semibold mb-4">Internal Links</h2>
          <p className="text-white/70 mb-4">
            Suggested internal links to improve navigation and SEO for the E-Comets
            documentation:
          </p>
          <ul className="list-disc list-inside text-white/70">
            <li><Link href="/docs/getting-started">Getting Started</Link></li>
            <li><Link href="/docs/store-builder">Store Builder</Link></li>
            <li><Link href="/docs/payments">Payments and Checkout</Link></li>
            <li><Link href="/docs/marketing-seo">Marketing and SEO</Link></li>
            <li><Link href="/docs/api">API and Webhooks</Link></li>
            <li><Link href="/pricing">Pricing</Link></li>
          </ul>
        </section>
      </main>
    </div>
  );
}
