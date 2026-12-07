-- =========================================================================
-- SNACKLOOP ERP - FULL SCHEMA ALIGNMENT MIGRATION (IDEMPOTENT)
-- =========================================================================
-- Menyelaraskan seluruh kolom tabel Supabase agar 100% cocok dengan payload JS:
-- transactions, invoices, expenses, price_history, dan jastip_orders.
-- Aman dijalankan berulang kali di Supabase SQL Editor.
-- =========================================================================

-- 1. Transactions: dukung kolom buy/sell/profit_per_item, buy_price/sell_price/profit, & due_date
ALTER TABLE transactions ADD COLUMN IF NOT EXISTS buy NUMERIC DEFAULT 0;
ALTER TABLE transactions ADD COLUMN IF NOT EXISTS buy_price NUMERIC DEFAULT 0;
ALTER TABLE transactions ADD COLUMN IF NOT EXISTS sell NUMERIC DEFAULT 0;
ALTER TABLE transactions ADD COLUMN IF NOT EXISTS sell_price NUMERIC DEFAULT 0;
ALTER TABLE transactions ADD COLUMN IF NOT EXISTS profit NUMERIC DEFAULT 0;
ALTER TABLE transactions ADD COLUMN IF NOT EXISTS profit_per_item NUMERIC DEFAULT 0;
ALTER TABLE transactions ADD COLUMN IF NOT EXISTS due_date DATE DEFAULT NULL;

-- 2. Invoices: dukung due_date & notes
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS due_date DATE DEFAULT NULL;
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS notes TEXT DEFAULT NULL;

-- 3. Expenses: dukung kolom description selain category/notes
ALTER TABLE expenses ADD COLUMN IF NOT EXISTS description TEXT DEFAULT NULL;
UPDATE expenses SET description = COALESCE(description, notes) WHERE description IS NULL AND notes IS NOT NULL;

-- 4. Price History: dukung product_name, old_sell, new_sell, changed_by
ALTER TABLE price_history ADD COLUMN IF NOT EXISTS product_name TEXT DEFAULT NULL;
ALTER TABLE price_history ADD COLUMN IF NOT EXISTS old_sell NUMERIC DEFAULT 0;
ALTER TABLE price_history ADD COLUMN IF NOT EXISTS new_sell NUMERIC DEFAULT 0;
ALTER TABLE price_history ADD COLUMN IF NOT EXISTS changed_by TEXT DEFAULT NULL;

-- 5. Jastip Orders: dukung seluruh kolom landed cost kalkulator & catatan resi
ALTER TABLE jastip_orders ADD COLUMN IF NOT EXISTS tax_percent NUMERIC DEFAULT 0;
ALTER TABLE jastip_orders ADD COLUMN IF NOT EXISTS tax_refund_percent NUMERIC DEFAULT 0;
ALTER TABLE jastip_orders ADD COLUMN IF NOT EXISTS operational_cost_per_item NUMERIC DEFAULT 0;
ALTER TABLE jastip_orders ADD COLUMN IF NOT EXISTS logistics_cost_per_item NUMERIC DEFAULT 0;
ALTER TABLE jastip_orders ADD COLUMN IF NOT EXISTS customs_cost_per_item NUMERIC DEFAULT 0;
ALTER TABLE jastip_orders ADD COLUMN IF NOT EXISTS fee_type TEXT DEFAULT 'flat';
ALTER TABLE jastip_orders ADD COLUMN IF NOT EXISTS fee_amount NUMERIC DEFAULT 0;
ALTER TABLE jastip_orders ADD COLUMN IF NOT EXISTS landed_cost_per_item NUMERIC DEFAULT 0;
ALTER TABLE jastip_orders ADD COLUMN IF NOT EXISTS selling_price_per_item NUMERIC DEFAULT 0;
ALTER TABLE jastip_orders ADD COLUMN IF NOT EXISTS shipping_channel TEXT DEFAULT 'hand_carry';
ALTER TABLE jastip_orders ADD COLUMN IF NOT EXISTS is_purchased BOOLEAN DEFAULT false;
ALTER TABLE jastip_orders ADD COLUMN IF NOT EXISTS purchase_receipt_note TEXT DEFAULT NULL;
ALTER TABLE jastip_orders ADD COLUMN IF NOT EXISTS notes TEXT DEFAULT NULL;
