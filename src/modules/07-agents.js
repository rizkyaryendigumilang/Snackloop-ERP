// ======================= 4. MANAJEMEN AGENT POOL ======================= //
function renderAgents() {
    const tbody = document.getElementById('agent-table-body');
    if(!tbody) return;
    const isSuperAdmin = currentRole === 'super_admin';
    const rows = agentData.map((ag) => {
        const action = isSuperAdmin ? `<button onclick="confirmDeleteAgent(${ag.id})" class="bg-rose-600 hover:bg-rose-700 text-white px-2.5 py-1.5 rounded-lg text-xs font-bold"><i class="fa-solid fa-trash mr-1"></i> Hapus</button>` : '-';
        const safeName = escapeHtml(ag.name || '');
        return `
            <tr class="hover:bg-slate-50/50">
                <td class="p-3 border border-inherit font-mono opacity-60">#${ag.id}</td>
                <td class="p-3 border border-inherit font-semibold">${safeName}</td>
                <td class="p-3 border border-inherit text-center">${action}</td>
            </tr>`;
    }).join('');
    tbody.innerHTML = rows;
    updateAgentDropdowns();
    renderAgentPerformanceOverview();
}

function renderAgentPerformanceOverview() {
    const container = document.getElementById('agent-performance-container');
    if(!container) return;

    if(!agentData || agentData.length === 0) {
        container.innerHTML = `<div class="col-span-full p-6 text-center opacity-60 text-xs theme-card rounded-xl border">Belum ada agen/supplier yang terdaftar. Tambahkan agen baru di atas.</div>`;
        return;
    }

    // Hitung performa pasokan per agen dari seluruh data transaksi
    const statsMap = {};
    agentData.forEach(ag => {
        statsMap[ag.name] = {
            id: ag.id,
            name: ag.name,
            totalSoldQty: 0,
            totalRevenue: 0,
            totalModal: 0,
            transactionCount: 0,
            topItems: {}
        };
    });

    getAllTransactions().forEach(t => {
        if(t.source && statsMap[t.source]) {
            const ag = statsMap[t.source];
            ag.totalSoldQty += (t.qty || 0);
            ag.totalRevenue += (t.totalSell || 0);
            ag.totalModal += (t.totalModal || 0);
            ag.transactionCount += 1;
            ag.topItems[t.itemName] = (ag.topItems[t.itemName] || 0) + (t.qty || 0);
        }
    });

    const cards = agentData.map(ag => {
        const stat = statsMap[ag.name];
        let bestItem = '-';
        let maxItemQty = 0;
        for(let itm in stat.topItems) {
            if(stat.topItems[itm] > maxItemQty) {
                maxItemQty = stat.topItems[itm];
                bestItem = `${itm} (${maxItemQty}x)`;
            }
        }

        const estProfit = stat.totalRevenue - stat.totalModal;
        const safeAgName = escapeHtml(ag.name || '');
        const safeBestItem = escapeHtml(bestItem || '-');
        const waMsg = encodeURIComponent(`Halo ${ag.name}, kami dari SnackLoop ingin menanyakan ketersediaan stok snack untuk repeat order. Terima kasih!`).replace(/'/g, "%27");

        return `
            <div class="theme-card rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
                <div class="flex justify-between items-start">
                    <div class="flex items-center gap-2">
                        <i class="fa-solid fa-truck-ramp-box text-slate-400 text-sm"></i>
                        <div>
                            <h4 class="font-bold text-xs text-slate-900 dark:text-slate-100">${safeAgName}</h4>
                            <span class="text-[10px] opacity-60">ID Agen: #${ag.id}</span>
                        </div>
                    </div>
                    <span class="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        ${stat.transactionCount} penjualan
                    </span>
                </div>
                <div class="grid grid-cols-2 gap-2 text-[11px] pt-1 border-t border-inherit">
                    <div>
                        <span class="opacity-60 block text-[10px]">Total Terjual</span>
                        <span class="font-bold text-slate-900 dark:text-slate-100 tabular-nums">${stat.totalSoldQty.toLocaleString()} pcs</span>
                    </div>
                    <div>
                        <span class="opacity-60 block text-[10px]">Omzet Pasokan</span>
                        <span class="font-bold text-slate-900 dark:text-slate-100 tabular-nums">Rp ${stat.totalRevenue.toLocaleString()}</span>
                    </div>
                </div>
                <div class="text-[11px] opacity-75 truncate">
                    <span class="opacity-60 text-[10px] block">Snack Terlaris:</span>
                    <span class="font-semibold text-slate-800 dark:text-slate-200 truncate block">${safeBestItem}</span>
                </div>
                <div class="pt-2 border-t border-inherit flex justify-between items-center gap-2">
                    <span class="text-[10px] text-slate-500 tabular-nums">Estimasi Margin: Rp ${estProfit.toLocaleString()}</span>
                    <button type="button" onclick="window.open('https://wa.me/?text=${waMsg}', '_blank')" class="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-white dark:bg-white dark:text-slate-900 text-[10px] font-semibold flex items-center gap-1.5 transition-colors">
                        <i class="fa-brands fa-whatsapp text-emerald-500"></i> Kontak
                    </button>
                </div>
            </div>`;
    }).join('');

    container.innerHTML = cards;
}

function confirmDeleteAgent(id) {
    if(currentRole === 'view') return showNotification("Akses Ditolak", "Akun view tidak diizinkan.", "error");
    showConfirmModal("Konfirmasi Hapus", "Apakah Anda yakin ingin menghapus agen ini dari pool?", async () => {
        const idx = agentData.findIndex(a => a.id === id);
        if(idx !== -1) agentData.splice(idx, 1);
        saveCacheToLocal();
        renderAgents();
        updateAgentDropdowns();
        showNotification("Sukses", "Data berhasil dihapus", "success");

        dispatchMutation({
            type: 'DELETE_AGENT',
            payload: { id }
        }, async () => {
            const { error } = await supabaseClient.from('agents').delete().eq('id', id);
            if(error) throw error;
        });
    });
}

function updateAgentDropdowns() {
    const selects = ['m-source', 't-source', 'edit-m-source', 'po-agent'];
    selects.forEach(selId => {
        const el = document.getElementById(selId);
        if(el) {
            const currentVal = el.value;
            let options = `<option value="" disabled selected> Pilih Agen </option>`;
            if(selId === 't-source') {
                options += `<option value="Repack">Gudang Repack</option>`;
            }
            options += agentData.map(ag => `<option value="${escapeHtml(ag.name)}">${escapeHtml(ag.name)}</option>`).join('');
            el.innerHTML = options;
            el.value = currentVal;
        }
    });
    populatePurchaseProductDropdown();
    renderPurchaseOrders();
}

document.getElementById('agent-form')?.addEventListener('submit', async function(e) {
    e.preventDefault();
    if(currentRole === 'view') return showNotification("Akses Ditolak", "Akun view tidak diizinkan.", "error");
    const name = document.getElementById('ag-name').value.trim();
    if(!name) return;

    const tempAgent = { id: Date.now(), name };
    agentData.push(tempAgent);
    saveCacheToLocal();
    renderAgents();
    updateAgentDropdowns();
    this.reset();
    showNotification("Sukses", "Agen baru berhasil ditambahkan!", "success");

    dispatchMutation({
        type: 'INSERT_AGENT',
        payload: { name }
    }, async () => {
        const { data, error } = await supabaseClient.from('agents').insert([{ name }]).select();
        if(error) throw error;
        if(data && data.length > 0) {
            tempAgent.id = data[0].id;
            saveCacheToLocal();
            renderAgents();
        }
    });
});

// ======================= PEMBELIAN SUPPLIER (PO) & HUTANG AGEN ======================= //
function populatePurchaseProductDropdown() {
    const sel = document.getElementById('po-product');
    if (!sel || typeof masterData === 'undefined') return;
    const prev = sel.value;
    sel.innerHTML = `<option value="" disabled selected>Pilih Produk Master</option>` +
        (masterData || []).map(m => `<option value="${m.id}">${escapeHtml(m.name)} (${escapeHtml(m.source || '-')}) • Stok: ${m.stock_qty ?? 0}</option>`).join('');
    if (prev) sel.value = prev;
}

function onPurchaseProductChange() {
    const sel = document.getElementById('po-product');
    const buyInp = document.getElementById('po-buy');
    const agSel = document.getElementById('po-agent');
    if (!sel || typeof masterData === 'undefined') return;
    const m = masterData.find(x => Number(x.id) === Number(sel.value));
    if (!m) return;
    if (buyInp && currentRole === 'super_admin' && Number(m.buy) > 0) {
        buyInp.value = Number(m.buy).toLocaleString('id-ID');
    }
    if (agSel && m.source) agSel.value = m.source;
}

function renderPurchaseOrders() {
    const tbody = document.getElementById('po-table-body');
    const debtEl = document.getElementById('po-total-debt');
    const list = typeof purchaseOrderData !== 'undefined' && Array.isArray(purchaseOrderData) ? purchaseOrderData : [];
    const totalDebt = list.filter(po => po.status !== 'Lunas').reduce((s, po) => s + (Number(po.total_cost) || 0), 0);
    if (debtEl) debtEl.innerText = 'Rp ' + totalDebt.toLocaleString('id-ID');
    if (!tbody) return;

    if (list.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7" class="p-4 text-center opacity-60">Belum ada catatan pembelian / restock dari agen.</td></tr>`;
        return;
    }

    const canEdit = typeof canManageMasterProducts === 'function' ? canManageMasterProducts() : (currentRole === 'super_admin' || currentRole === 'admin_gudang');
    const isSuperAdmin = currentRole === 'super_admin';
    tbody.innerHTML = list.map(po => {
        const isPaid = po.status === 'Lunas';
        const statusBadge = isPaid
            ? `<span class="badge-soft-good text-[10px]">Lunas</span>`
            : `<span class="badge-soft-bad text-[10px]">Tempo Agen${po.due_date ? ' • JT ' + escapeHtml(po.due_date) : ''}</span>`;
        const costText = isSuperAdmin ? `Rp ${(Number(po.total_cost) || 0).toLocaleString('id-ID')}` : `<span class="opacity-40 italic">-</span>`;
        const payBtn = (!isPaid && canEdit)
            ? `<button onclick="markPurchaseOrderPaid('${po.id}')" class="bg-emerald-600 hover:bg-emerald-700 text-white px-2 py-1 rounded text-[11px] font-bold mr-1">Lunasi</button>` : '';
        const delBtn = isSuperAdmin
            ? `<button onclick="confirmDeletePurchaseOrder('${po.id}')" class="bg-rose-600 hover:bg-rose-700 text-white px-2 py-1 rounded text-[11px] font-bold"><i class="fa-solid fa-trash"></i></button>` : '';
        return `
            <tr class="hover:bg-slate-50/50">
                <td class="p-2.5 border border-inherit font-mono text-[11px] font-bold text-indigo-500">${escapeHtml(po.po_number)}<span class="block text-[10px] opacity-60">${escapeHtml(po.date)}</span></td>
                <td class="p-2.5 border border-inherit font-semibold">${escapeHtml(po.agent_name)}</td>
                <td class="p-2.5 border border-inherit">${escapeHtml(po.item_name)}</td>
                <td class="p-2.5 border border-inherit text-center font-mono font-bold text-emerald-600">+${po.qty}</td>
                <td class="p-2.5 border border-inherit font-mono font-semibold">${costText}</td>
                <td class="p-2.5 border border-inherit">${statusBadge}</td>
                <td class="p-2.5 border border-inherit text-center">${payBtn}${delBtn || (payBtn ? '' : '-')}</td>
            </tr>`;
    }).join('');
}

async function markPurchaseOrderPaid(poId) {
    if (typeof canManageMasterProducts === 'function' ? !canManageMasterProducts() : currentRole === 'view') {
        return showNotification("Akses Ditolak", "Tidak diizinkan mengubah status hutang agen.", "error");
    }
    const po = (purchaseOrderData || []).find(p => String(p.id) === String(poId));
    if (!po) return;
    po.status = 'Lunas';
    saveCacheToLocal();
    renderPurchaseOrders();
    logAuditActivity('PO_PAID', po.po_number, `Melunasi hutang pembelian ke ${po.agent_name} sebesar Rp ${(Number(po.total_cost) || 0).toLocaleString('id-ID')}`);
    showNotification("Sukses", `PO ${po.po_number} ditandai Lunas!`, "success");
    dispatchMutation(
        { type: 'UPDATE_PURCHASE_ORDER', payload: { data: { id: po.id, status: 'Lunas' } } },
        async () => {
            if (!String(po.id).startsWith('po_')) {
                await supabaseClient.from('purchase_orders').update({ status: 'Lunas' }).eq('id', po.id);
            }
        }
    );
}

function confirmDeletePurchaseOrder(poId) {
    if (currentRole !== 'super_admin') return showNotification("Akses Ditolak", "Hanya Super Admin.", "error");
    showConfirmModal("Hapus Catatan PO", "Hapus riwayat PO ini? (Stok Master saat ini tidak dikurangi otomatis.)", async () => {
        const idx = purchaseOrderData.findIndex(p => String(p.id) === String(poId));
        if (idx !== -1) purchaseOrderData.splice(idx, 1);
        saveCacheToLocal();
        renderPurchaseOrders();
        showNotification("Sukses", "Catatan PO dihapus.", "success");
        dispatchMutation(
            { type: 'DELETE_PURCHASE_ORDER', payload: { id: poId } },
            async () => {
                if (!String(poId).startsWith('po_')) await supabaseClient.from('purchase_orders').delete().eq('id', poId);
            }
        );
    });
}

document.getElementById('po-form')?.addEventListener('submit', async function(e) {
    e.preventDefault();
    const canEdit = typeof canManageMasterProducts === 'function' ? canManageMasterProducts() : (currentRole === 'super_admin' || currentRole === 'admin_gudang');
    if (!canEdit) return showNotification("Akses Ditolak", "Hanya Owner atau Admin Gudang yang diizinkan mencatat restock PO.", "error");

    const date = document.getElementById('po-date')?.value || getLocalDateStr();
    const agentName = document.getElementById('po-agent')?.value || '';
    const masterId = Number(document.getElementById('po-product')?.value);
    const qty = Math.max(1, parseInt(document.getElementById('po-qty')?.value, 10) || 0);
    const buyPrice = typeof getCleanNumber === 'function' ? getCleanNumber('po-buy') : 0;
    const status = document.getElementById('po-status')?.value || 'Lunas';
    const dueDate = status !== 'Lunas' ? (document.getElementById('po-due-date')?.value || null) : null;
    const expiryDate = document.getElementById('po-expiry')?.value || null;
    const notes = document.getElementById('po-notes')?.value.trim() || '-';

    const mItem = masterData.find(m => Number(m.id) === masterId);
    if (!agentName || !mItem || qty <= 0) {
        return showNotification("Validasi Gagal", "Pilih agen, produk, dan qty beli yang valid.", "warning");
    }

    const effBuy = buyPrice > 0 ? buyPrice : (Number(mItem.buy) || 0);
    const poNumber = `PO-${date.replace(/-/g, '')}-${String(Date.now()).slice(-4)}`;
    const newPo = {
        id: 'po_' + Date.now(),
        po_number: poNumber,
        date,
        agent_name: agentName,
        master_id: mItem.id,
        item_name: mItem.name,
        qty,
        buy_price: effBuy,
        total_cost: effBuy * qty,
        status,
        due_date: dueDate,
        expiry_date: expiryDate,
        notes
    };

    purchaseOrderData.unshift(newPo);
    mItem.stock_qty = (Number(mItem.stock_qty) || 0) + qty;
    if (currentRole === 'super_admin' && effBuy > 0) mItem.buy = effBuy;

    if (typeof addMasterBatch === 'function') {
        addMasterBatch({ masterId: mItem.id, expiryDate, qty, buyPrice: effBuy, batchCode: poNumber, notes });
    }
    if (typeof recordStockMovement === 'function') {
        recordStockMovement({
            masterId: mItem.id, itemName: mItem.name, deltaQty: qty, afterQty: mItem.stock_qty,
            type: 'RESTOCK_IN', refNo: poNumber, notes: `Dari ${agentName} (${status})`
        });
    }

    saveCacheToLocal();
    renderPurchaseOrders();
    if (typeof renderMaster === 'function') renderMaster();
    if (typeof renderDropdowns === 'function') renderDropdowns();
    this.reset();
    if (document.getElementById('po-date')) document.getElementById('po-date').value = getLocalDateStr();
    logAuditActivity('PO_CREATE', poNumber, `Restock ${qty}x ${mItem.name} dari ${agentName} (${status})`);
    showNotification("Sukses", `Restock ${qty} pcs ${mItem.name} berhasil masuk ke stok!`, "success");

    const cloudPo = {
        po_number: newPo.po_number, date, agent_name: agentName, master_id: mItem.id,
        item_name: mItem.name, qty, buy_price: effBuy, total_cost: newPo.total_cost,
        status, due_date: dueDate, expiry_date: expiryDate, notes
    };
    dispatchMutation({ type: 'INSERT_PURCHASE_ORDER', payload: { data: cloudPo } }, async () => {
        try {
            const { data } = await supabaseClient.from('purchase_orders').insert([cloudPo]).select();
            if (data && data[0]) { newPo.id = data[0].id; saveCacheToLocal(); }
        } catch (err) {}
    });
    dispatchMutation(
        { type: 'UPDATE_MASTER', payload: { id: mItem.id, updates: { stock_qty: mItem.stock_qty }, deltaQty: qty } },
        async () => {
            if (typeof syncMasterStockDeltaCloud === 'function') {
                await syncMasterStockDeltaCloud(mItem.id, qty, mItem.stock_qty);
            } else {
                await supabaseClient.from('master').update({ stock_qty: mItem.stock_qty }).eq('id', mItem.id);
            }
        }
    );
});

if (typeof window !== 'undefined') {
    window.populatePurchaseProductDropdown = populatePurchaseProductDropdown;
    window.onPurchaseProductChange = onPurchaseProductChange;
    window.renderPurchaseOrders = renderPurchaseOrders;
    window.markPurchaseOrderPaid = markPurchaseOrderPaid;
    window.confirmDeletePurchaseOrder = confirmDeletePurchaseOrder;
}
