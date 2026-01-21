-- Allow admins to delete dependent rows when removing a store

-- Order-related dependents
CREATE POLICY "Admins can delete order items"
ON public.order_items
FOR DELETE
USING (has_role('admin'::app_role, auth.uid()));

CREATE POLICY "Admins can delete order status history"
ON public.order_status_history
FOR DELETE
USING (has_role('admin'::app_role, auth.uid()));

CREATE POLICY "Admins can delete shipping labels"
ON public.shipping_labels
FOR DELETE
USING (has_role('admin'::app_role, auth.uid()));

-- Product-related dependents
CREATE POLICY "Admins can delete product categories"
ON public.product_categories
FOR DELETE
USING (has_role('admin'::app_role, auth.uid()));

CREATE POLICY "Admins can delete product label assignments"
ON public.product_label_assignments
FOR DELETE
USING (has_role('admin'::app_role, auth.uid()));

CREATE POLICY "Admins can delete product variants"
ON public.product_variants
FOR DELETE
USING (has_role('admin'::app_role, auth.uid()));

CREATE POLICY "Admins can delete related products"
ON public.related_products
FOR DELETE
USING (has_role('admin'::app_role, auth.uid()));

CREATE POLICY "Admins can delete inventory movements"
ON public.inventory_movements
FOR DELETE
USING (has_role('admin'::app_role, auth.uid()));

-- Customer-related dependents
CREATE POLICY "Admins can delete customer activities"
ON public.customer_activities
FOR DELETE
USING (has_role('admin'::app_role, auth.uid()));
