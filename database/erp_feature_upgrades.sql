-- =========================================================================
-- SNACKLOOP ERP - UPGRADE ATOMIC STOCK, KARTU STOK, PO SUPPLIER & CICILAN
-- =========================================================================

-- 1. ATOMIC STOCK DELTA RPC (Mencegah Last-Write-Wins race condition multi-device)
CREATE OR REPLACE FUNCTION adjust_master_stock(
    p_master_id BIGINT,
    p_delta INT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_new_stock INT;
BEGIN
    UPDATE master
    SET stock_qty = GREATEST(0, COALESCE(stock_qty, 0) + COALESCE(p_delta, 0))
    WHERE id = p_master_id
    RETURNING stock_qty INTO v_new_stock;

    IF NOT FOUND THEN
        RETURN jsonb_build_object('success', false, 'message', 'Produk master tidak ditemukan');
    END IF;

    RETURN jsonb_build_object('success', true, 'id', p_master_id, 'stock_qty', v_new_stock);
END;
$$;

CREATE OR REPLACE FUNCTION adjust_repack_stock(
    p_repack_id TEXT,
    p_delta INT
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    v_new_stock INT;
BEGIN
    UPDATE repack
    SET remaining_qty = GREATEST(0, COALESCE(remaining_qty, 0) + COALESCE(p_delta, 0))
    WHERE id = p_repack_id
    RETURNING remaining_qty INTO v_new_stock;

    IF NOT FOUND THEN
        RETURN jsonb_build_object('success', false, 'message', 'Batch repack tidak ditemukan');
    END IF;

    RETURN jsonb_build_object('success', true, 'id', p_repack_id, 'remaining_qty', v_new_stock);
END;
$$;

GRANT EXECUTE ON FUNCTION adjust_master_stock(BIGINT, INT) TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION adjust_repack_stock(TEXT, INT) TO anon, authenticated, service_role;

-- 2. KARTU STOK & STOK OPNAME (stock_movements)
CREATE TABLE IF NOT EXISTS stock_movements (
    id BIGSERIAL PRIMARY KEY,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    date TEXT NOT NULL,
    master_id BIGINT,
    item_name TEXT NOT NULL,
    movement_type TEXT NOT NULL,
    delta_qty INT NOT NULL,
    after_qty INT NOT NULL DEFAULT 0,
    ref_no TEXT DEFAULT '-',
    notes TEXT DEFAULT '-',
    operator TEXT DEFAULT 'system'
);

CREATE INDEX IF NOT EXISTS idx_stock_movements_master_id ON stock_movements (master_id, id DESC);

-- 3. MULTI-BATCH & FEFO MASTER (master_batches)
CREATE TABLE IF NOT EXISTS master_batches (
    id BIGSERIAL PRIMARY KEY,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    master_id BIGINT NOT NULL,
    batch_code TEXT NOT NULL,
    expiry_date DATE,
    initial_qty INT NOT NULL DEFAULT 0,
    remaining_qty INT NOT NULL DEFAULT 0,
    buy_price NUMERIC DEFAULT 0,
    notes TEXT DEFAULT '-'
);

CREATE INDEX IF NOT EXISTS idx_master_batches_fefo ON master_batches (master_id, expiry_date ASC NULLS LAST);

-- 4. PEMBELIAN / RESTOCK SUPPLIER & HUTANG AGEN (purchase_orders)
CREATE TABLE IF NOT EXISTS purchase_orders (
    id BIGSERIAL PRIMARY KEY,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    po_number TEXT NOT NULL,
    date TEXT NOT NULL,
    agent_name TEXT NOT NULL,
    master_id BIGINT,
    item_name TEXT NOT NULL,
    qty INT NOT NULL CHECK (qty > 0),
    buy_price NUMERIC NOT NULL DEFAULT 0 CHECK (buy_price >= 0),
    total_cost NUMERIC NOT NULL DEFAULT 0 CHECK (total_cost >= 0),
    status TEXT NOT NULL DEFAULT 'Lunas',
    due_date DATE,
    expiry_date DATE,
    notes TEXT DEFAULT '-'
);

CREATE INDEX IF NOT EXISTS idx_purchase_orders_date ON purchase_orders (date DESC, id DESC);

-- 5. CICILAN / PEMBAYARAN PARSIAL INVOICE (invoices.paid_amount & invoice_payments)
ALTER TABLE invoices ADD COLUMN IF NOT EXISTS paid_amount NUMERIC DEFAULT 0;

CREATE TABLE IF NOT EXISTS invoice_payments (
    id BIGSERIAL PRIMARY KEY,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    invoice_id BIGINT,
    invoice_number TEXT NOT NULL,
    customer_name TEXT NOT NULL,
    date TEXT NOT NULL,
    amount NUMERIC NOT NULL CHECK (amount > 0),
    method TEXT DEFAULT 'Transfer',
    notes TEXT DEFAULT '-',
    operator TEXT DEFAULT 'system'
);

CREATE INDEX IF NOT EXISTS idx_invoice_payments_inv ON invoice_payments (invoice_number, id DESC);

-- 6. RLS & REALTIME PUBLICATION (Operasional tetap kompatibel dengan hybrid anon session)
ALTER TABLE stock_movements ENABLE ROW LEVEL SECURITY;
ALTER TABLE master_batches ENABLE ROW LEVEL SECURITY;
ALTER TABLE purchase_orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoice_payments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow stock_movements all" ON stock_movements;
CREATE POLICY "Allow stock_movements all" ON stock_movements FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow master_batches all" ON master_batches;
CREATE POLICY "Allow master_batches all" ON master_batches FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow purchase_orders all" ON purchase_orders;
CREATE POLICY "Allow purchase_orders all" ON purchase_orders FOR ALL USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Allow invoice_payments all" ON invoice_payments;
CREATE POLICY "Allow invoice_payments all" ON invoice_payments FOR ALL USING (true) WITH CHECK (true);

DO $$
BEGIN
    ALTER PUBLICATION supabase_realtime ADD TABLE stock_movements, master_batches, purchase_orders, invoice_payments, expenses, agents, jastip_orders;
EXCEPTION WHEN duplicate_object OR undefined_object THEN
    NULL;
END $$;
