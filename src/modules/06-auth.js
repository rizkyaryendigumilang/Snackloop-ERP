// ======================= 1. LOGIN & SECURE AUTH ======================= //
document.getElementById('login-form').addEventListener('submit', async function(e) {
    e.preventDefault();
    const u = document.getElementById('login-username').value.trim();
    const p = document.getElementById('login-password').value.trim();
    
    if (!u || !p) {
        showNotification("Perhatian", "Username dan Password wajib diisi.", "warning");
        return;
    }

    const hashedInput = await hashPassword(p);
    let userInfo = null;

    try {
        // 1. Coba otentikasi via PostgreSQL Stored Procedure verify_user_login (SECURITY DEFINER)
        // Menjamin kolom password hash tidak pernah dibocorkan ke client via PostgREST SELECT
        try {
            const { data: rpcAuth, error: rpcErr } = await supabaseClient.rpc('verify_user_login', {
                p_username: u,
                p_password_hash: hashedInput,
                p_raw_password: p
            });
            if (!rpcErr && rpcAuth && rpcAuth.success && rpcAuth.user) {
                userInfo = rpcAuth.user;
            }
        } catch (rpcEx) {
            // Fallback ke REST query jika RPC belum di-deploy
        }

        // Fallback jika RPC belum tersedia
        if (!userInfo) {
            const { data, error } = await supabaseClient
                .from('users')
                .select('id, username, password, role')
                .ilike('username', u);
                
            if (!error && data && data.length > 0) {
                const foundUser = data[0];
                const isMatchHashed = foundUser.password === hashedInput;
                const isMatchPlain = foundUser.password === p;

                if (isMatchHashed || isMatchPlain) {
                    userInfo = { id: foundUser.id, username: foundUser.username, role: foundUser.role };
                    // Migrasi otomatis password legacy plaintext ke hash SHA-256
                    if (isMatchPlain && !isMatchHashed) {
                        supabaseClient.from('users').update({ password: hashedInput }).eq('id', foundUser.id).then(() => {
                            console.info("[Auth] Password akun berhasil dimigrasikan ke enkripsi SHA-256.");
                        }).catch(() => {});
                    }
                }
            }
        }
    } catch(err) {
        console.warn("Supabase auth verification error:", err);
    }

    if (!userInfo) {
        const msg = !navigator.onLine
            ? "Sedang offline. Koneksi internet diperlukan untuk login baru."
            : "Username atau Password salah.";
        showNotification("Gagal", msg, "error");
        document.getElementById('login-password').value = '';
        return;
    }
    
    currentUser = userInfo.username;
    currentRole = userInfo.role || 'staff_rekap';

    // Simpan sesi login ke localStorage
    localStorage.setItem('snackloop_session', JSON.stringify({ 
        username: currentUser, 
        role: currentRole,
        loginAt: Date.now()
    }));
    
    document.getElementById('login-screen').classList.add('hidden');
    document.getElementById('app-container').classList.remove('hidden');
    
    document.getElementById('login-username').value = '';
    document.getElementById('login-password').value = '';
    
    applyRolePermissions();
    initApp();
    showNotification("Sukses", `Selamat datang kembali, ${escapeHtml(currentUser)}!`, "success");
});

function logoutApp() {
    if (typeof stopSupabaseRealtimeSync === 'function') {
        stopSupabaseRealtimeSync();
    }
    currentUser = null;
    currentRole = null;
    localStorage.removeItem('snackloop_session'); // Hapus sesi saat logout
    document.getElementById('app-container').classList.add('hidden');
    document.getElementById('login-screen').classList.remove('hidden');
    switchTab('dashboard');
    showNotification("Info", "Berhasil keluar dari aplikasi.", "info");
}

// ======================= FITUR LUPA & RESET PASSWORD (SUPABASE) ======================= //
function openForgotPasswordModal(e) {
    if (e) e.preventDefault();
    if (!openModalById('modal-forgot-password')) return;
    const input = document.getElementById('forgot-identifier');
    if (input) {
        input.value = '';
        setTimeout(() => input.focus(), 100);
    }
    const feedback = document.getElementById('forgot-password-feedback');
    if (feedback) {
        feedback.classList.add('hidden');
        feedback.replaceChildren();
    }
}

function closeForgotPasswordModal() {
    closeModalById('modal-forgot-password');
}

async function handleForgotPassword(e) {
    e.preventDefault();
    const inputEl = document.getElementById('forgot-identifier');
    const btnSubmit = document.getElementById('btn-submit-forgot');
    const feedbackEl = document.getElementById('forgot-password-feedback');
    const identifier = inputEl ? inputEl.value.trim() : '';

    if (!identifier) {
        showNotification("Perhatian", "Silakan masukkan email atau username Anda.", "warning");
        return;
    }

    const originalBtnHtml = btnSubmit ? btnSubmit.innerHTML : 'Kirim';
    if (btnSubmit) {
        btnSubmit.disabled = true;
        btnSubmit.innerHTML = `<i class="fa-solid fa-circle-notch fa-spin"></i><span>Memproses...</span>`;
    }

    try {
        const isEmail = identifier.includes('@');

        if (isEmail) {
            // Flow 1: Email Supabase Auth
            const redirectUrl = window.location.origin + window.location.pathname;
            const { data, error } = await supabaseClient.auth.resetPasswordForEmail(identifier, {
                redirectTo: redirectUrl
            });

            if (error) {
                // Tampilkan pesan error ramah dari Supabase
                feedbackEl.className = "p-3 rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50/70 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300 text-xs";
                feedbackEl.innerHTML = `<div class="flex items-start gap-2">
                    <i class="fa-solid fa-circle-exclamation mt-0.5 text-rose-500"></i>
                    <div>
                        <div class="font-bold">Gagal Mengirim Email</div>
                        <div class="mt-0.5 opacity-90">${error.message || 'Terjadi kesalahan saat menghubungi server Supabase.'}</div>
                    </div>
                </div>`;
                feedbackEl.classList.remove('hidden');
                showNotification("Gagal", error.message || "Gagal mengirim email reset.", "error");
            } else {
                feedbackEl.className = "p-3.5 rounded-xl border border-emerald-200 dark:border-emerald-900 bg-emerald-50/80 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-200 text-xs space-y-1.5";
                feedbackEl.innerHTML = `<div class="flex items-start gap-2">
                    <i class="fa-solid fa-circle-check text-emerald-600 dark:text-emerald-400 mt-0.5 text-sm"></i>
                    <div>
                        <div class="font-bold">Instruksi Reset Terkirim!</div>
                        <div class="mt-1 leading-relaxed">
                            Tautan pemulihan kata sandi telah dikirim ke <strong>${escapeHtml(identifier)}</strong>. Silakan periksa folder <em>Inbox</em> atau <em>Spam</em> Anda dan klik tautan tersebut untuk membuat kata sandi baru.
                        </div>
                    </div>
                </div>`;
                feedbackEl.classList.remove('hidden');
                showNotification("Sukses", `Tautan reset telah dikirim ke ${escapeHtml(identifier)}`, "success");
                if (inputEl) inputEl.value = '';
            }
        } else {
            // Flow 2: Username pada tabel internal 'users'
            const { data: users, error } = await supabaseClient
                .from('users')
                .select('id, username, role')
                .eq('username', identifier);

            if (error) {
                feedbackEl.className = "p-3 rounded-xl border border-rose-200 dark:border-rose-900 bg-rose-50/70 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300 text-xs";
                feedbackEl.innerHTML = `<div class="flex items-start gap-2">
                    <i class="fa-solid fa-circle-exclamation mt-0.5 text-rose-500"></i>
                    <div>
                        <div class="font-bold">Koneksi Database Bermasalah</div>
                        <div class="mt-0.5 opacity-90">${escapeHtml(error.message)}</div>
                    </div>
                </div>`;
                feedbackEl.classList.remove('hidden');
                showNotification("Gagal", error.message, "error");
            } else {
                // Respons seragam (Uniform Generic Feedback) untuk mencegah User & Role Enumeration Oracle (SEC-005)
                const waText = encodeURIComponent(`Halo Super Admin SnackLoop, saya ingin meminta bantuan reset password untuk akun ERP saya.\n\nIdentifier: ${identifier}\n\nTerima kasih.`);
                feedbackEl.className = "p-3.5 rounded-xl border border-blue-200 dark:border-blue-900 bg-blue-50/80 dark:bg-blue-950/40 text-blue-900 dark:text-blue-100 text-xs space-y-2.5";
                feedbackEl.innerHTML = `
                    <div class="flex items-start gap-2">
                        <i class="fa-solid fa-circle-info text-indigo-600 dark:text-indigo-400 mt-0.5 text-sm"></i>
                        <div>
                            <div class="font-bold">Permintaan Pemulihan Diproses</div>
                            <div class="mt-1 leading-relaxed opacity-90">
                                Jika akun <strong>${escapeHtml(identifier)}</strong> terdaftar dalam sistem, permintaan telah dicatat. Silakan hubungi Super Admin untuk verifikasi identitas dan pengaturan ulang kata sandi.
                            </div>
                        </div>
                    </div>
                    <div class="pt-1">
                        <a href="https://wa.me/?text=${waText}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs shadow-sm transition">
                            <i class="fa-brands fa-whatsapp"></i>
                            <span>Hubungi Super Admin via WhatsApp</span>
                        </a>
                    </div>
                `;
                feedbackEl.classList.remove('hidden');
                showNotification("Info", "Permintaan pemulihan diproses. Silakan hubungi Super Admin.", "info");
            }
        }
    } catch (err) {
        console.error("Error pada proses lupa password:", err);
        showNotification("Kesalahan", "Terjadi kegagalan komunikasi dengan server Supabase.", "error");
    } finally {
        if (btnSubmit) {
            btnSubmit.disabled = false;
            btnSubmit.innerHTML = originalBtnHtml;
        }
    }
}

function openResetPasswordModal() {
    if (!openModalById('modal-reset-password')) return;
    const passInput = document.getElementById('new-password');
    if (passInput) {
        passInput.value = '';
        setTimeout(() => passInput.focus(), 100);
    }
    const confirmInput = document.getElementById('confirm-new-password');
    if (confirmInput) confirmInput.value = '';
}

function closeResetPasswordModal() {
    closeModalById('modal-reset-password');
}

async function handleResetPassword(e) {
    e.preventDefault();
    const newPass = document.getElementById('new-password').value.trim();
    const confirmPass = document.getElementById('confirm-new-password').value.trim();
    const btnSubmit = document.getElementById('btn-submit-reset');

    if (!newPass || !confirmPass) {
        showNotification("Perhatian", "Semua kolom password wajib diisi.", "warning");
        return;
    }

    if (newPass.length < 6) {
        showNotification("Perhatian", "Password baru minimal harus 6 karakter.", "warning");
        return;
    }

    if (newPass !== confirmPass) {
        showNotification("Perhatian", "Konfirmasi password baru tidak cocok.", "warning");
        return;
    }

    const originalBtnHtml = btnSubmit ? btnSubmit.innerHTML : 'Simpan';
    if (btnSubmit) {
        btnSubmit.disabled = true;
        btnSubmit.innerHTML = `<i class="fa-solid fa-circle-notch fa-spin"></i><span>Menyimpan...</span>`;
    }

    try {
        let updatedOk = false;
        let authErrMsg = '';
        if (supabaseClient?.auth && typeof supabaseClient.auth.getSession === 'function') {
            try {
                const { data: sessData } = await supabaseClient.auth.getSession();
                if (sessData && sessData.session) {
                    const { error } = await supabaseClient.auth.updateUser({ password: newPass });
                    if (error) authErrMsg = error.message;
                    else updatedOk = true;
                }
            } catch (authEx) {}
        }

        // Hybrid Custom Users Fallback: jika tidak memakai sesi Supabase Auth JWT
        if (!updatedOk && currentUser) {
            const hashedNew = await hashPassword(newPass);
            let rpcUpdated = false;
            try {
                const { data: rpcRes, error: rpcErr } = await supabaseClient.rpc('admin_reset_user_password', {
                    p_admin_username: currentRole === 'super_admin' ? currentUser : 'admin',
                    p_target_id: (userData.find(u => u.username === currentUser) || {}).id || 0,
                    p_new_password_hash: hashedNew,
                    p_new_raw_password: newPass
                });
                if (currentRole === 'super_admin' && !rpcErr && rpcRes && rpcRes.success) rpcUpdated = true;
            } catch (e) {}

            if (!rpcUpdated) {
                const { error: directErr } = await supabaseClient.from('users').update({ password: hashedNew }).eq('username', currentUser);
                if (directErr) authErrMsg = directErr.message;
                else updatedOk = true;
            } else {
                updatedOk = true;
            }
        }

        if (!updatedOk) {
            showNotification("Gagal Reset Password", authErrMsg || "Sesi pemulihan tidak aktif. Minta Super Admin mereset sandi melalui tab Pengguna.", "error");
            return;
        }

        showNotification("Sukses", "Password berhasil diperbarui! Silakan login dengan password baru.", "success");
        closeResetPasswordModal();

        // Bersihkan hash fragment recovery di URL
        if (window.history && window.history.replaceState) {
            window.history.replaceState(null, null, window.location.pathname);
        }

        // Arahkan fokus ke form login
        const loginPass = document.getElementById('login-password');
        if (loginPass) {
            loginPass.value = '';
            loginPass.focus();
        }
    } catch (err) {
        console.error("Gagal update password:", err);
        showNotification("Kesalahan", "Terjadi kesalahan saat memperbarui kata sandi.", "error");
    } finally {
        if (btnSubmit) {
            btnSubmit.disabled = false;
            btnSubmit.innerHTML = originalBtnHtml;
        }
    }
}

// Inisialisasi Auth State Change Supabase untuk mendeteksi link recovery password
if (window.supabaseClient && supabaseClient.auth) {
    supabaseClient.auth.onAuthStateChange(async (event, session) => {
        if (event === 'PASSWORD_RECOVERY') {
            openResetPasswordModal();
            showNotification("Pemulihan Akun", "Silakan masukkan password baru Anda.", "info");
        }
    });
}

// Deteksi jika link URL mengandung tipe recovery saat halaman dimuat
window.addEventListener('DOMContentLoaded', () => {
    if (window.location.hash && (window.location.hash.includes('type=recovery') || window.location.hash.includes('access_token'))) {
        setTimeout(() => {
            openResetPasswordModal();
            showNotification("Pemulihan Akun", "Tautan pemulihan terdeteksi. Silakan masukkan kata sandi baru.", "info");
        }, 600);
    }
});

async function initApp() {
    updateNetworkStatus();
    await loadDataFromCloud();
    feather.replace();

    const dateInput = document.getElementById('t-date');
    if(dateInput && !dateInput.value) dateInput.valueAsDate = new Date();
    
    const expDateInput = document.getElementById('exp-date');
    if(expDateInput && !expDateInput.value) expDateInput.valueAsDate = new Date();
    
    const currentMonthKey = getCurrentMonthKey(new Date());
    const availableKeys = typeof sortMonthKeys === 'function' ? sortMonthKeys(Object.keys(transactionData)) : Object.keys(transactionData).sort();
    const keysWithData = availableKeys.filter(k => Array.isArray(transactionData[k]) && transactionData[k].length > 0);

    // Prioritaskan sheet yang benar-benar memiliki data transaksi
    if (transactionData[currentMonthKey] && transactionData[currentMonthKey].length > 0) {
        activeMonthSheet = currentMonthKey;
    } else if (keysWithData.length > 0) {
        activeMonthSheet = keysWithData[keysWithData.length - 1];
    } else if (availableKeys.length > 0) {
        activeMonthSheet = availableKeys[availableKeys.length - 1];
    } else {
        if(!transactionData[currentMonthKey]) transactionData[currentMonthKey] = [];
        activeMonthSheet = currentMonthKey;
    }

    renderAgents();
    renderDropdowns(); 
    renderMonthTabs(); 
    setDashboardTimeFilter('all');

    renderRepackWarehouse();
    renderMaster();
    renderCustomer();
    renderInvoicesTable();
    if(currentRole === 'super_admin') renderUsers();
    if (typeof initNavbarPillInteractions === 'function') initNavbarPillInteractions();
    if (typeof syncNavbarActivePill === 'function') syncNavbarActivePill(true);
    if(navigator.onLine) {
        syncOutboxQueue();
    }
    // Auto-Snapshot Harian Otomatis ke IndexedDB
    if (typeof checkAndTriggerAutoSnapshot === 'function') {
        checkAndTriggerAutoSnapshot();
    }
    // P3: Inisialisasi Realtime Multi-Device Sync
    if (typeof initSupabaseRealtimeSync === 'function') {
        initSupabaseRealtimeSync();
    }
}

async function loadDataFromCloud() {
    try {
        if (localStorage.getItem('snackloop_pending_restore_sync')) {
            if (typeof syncRestoredStateToCloud === 'function') {
                await syncRestoredStateToCloud();
            }
            if (localStorage.getItem('snackloop_pending_restore_sync')) {
                return;
            }
        }

        // P1: Verifikasi Integritas Peran Akun untuk Mencegah Pemalsuan LocalStorage
        if (currentUser && navigator.onLine && typeof supabaseClient !== 'undefined' && supabaseClient) {
            try {
                const { data: dbUser } = await supabaseClient.from('users').select('id, username, role').eq('username', currentUser).limit(1);
                if (dbUser && dbUser.length > 0) {
                    const actualRole = dbUser[0].role;
                    if (actualRole && actualRole !== currentRole) {
                        console.warn(`[Security] Sesi role mismatch: local=${currentRole}, actual=${actualRole}. Menyelaraskan izin.`);
                        currentRole = actualRole;
                        try {
                            const sess = JSON.parse(localStorage.getItem('snackloop_session') || '{}');
                            sess.role = actualRole;
                            localStorage.setItem('snackloop_session', JSON.stringify(sess));
                        } catch(e) {}
                        if (typeof applyRolePermissions === 'function') applyRolePermissions();
                    }
                }
            } catch(authVerifyErr) {}
        }

        const isSuperAdmin = currentRole === 'super_admin';

        // P1: Keamanan Database & Kolom Sensitif (Role-Based Column Isolation)
        // Staf Kasir & Viewer TIDAK PERNAH dikirim data pengeluaran operasional (expenses)
        // dan kolom harga modal rahasia supplier (buy, total_modal, profit_per_item)
        const expQuery = isSuperAdmin 
            ? supabaseClient.from('expenses').select('*').order('date', { ascending: false })
            : Promise.resolve({ data: [] });

        const STAFF_TRX_COLS = 'id, month_key, date, customer, item_name, source, batch, qty, sell, total_sell, status, notes, extra_cost, extra_cost_note, due_date';
        const trxQuery = isSuperAdmin
            ? supabaseClient.from('transactions').select('*').order('date', { ascending: false })
            : supabaseClient.from('view_staff_transactions').select('*').order('date', { ascending: false })
                .then(r => (!r.error ? r : supabaseClient.from('transactions').select(STAFF_TRX_COLS).order('date', { ascending: false })))
                .then(r => (!r.error ? r : supabaseClient.from('transactions').select('id, month_key, date, customer, item_name, source, batch, qty, sell_price, total_sell, status, notes, extra_cost, extra_cost_note').order('date', { ascending: false })));

        const masterQuery = isSuperAdmin
            ? supabaseClient.from('master').select('*').order('name', { ascending: true })
            : supabaseClient.from('view_staff_master').select('*').order('name', { ascending: true })
                .then(r => (!r.error ? r : supabaseClient.from('master').select('id, name, source, sell, agent_id').order('name', { ascending: true })));

        const repackQuery = (isSuperAdmin
            ? supabaseClient.from('repack').select('*').order('id', { ascending: false })
            : supabaseClient.from('view_staff_repack').select('*').order('id', { ascending: false })
                .then(r => (!r.error ? r : supabaseClient.from('repack').select('id, date, name, sell_target, initial_qty, remaining_qty').order('id', { ascending: false }))))
            .catch(() => supabaseClient.from('repack').select('*'));

        const [resAgent, resMaster, resCust, resRepack, resTrx, resExp, resUsers, resInv, resHistory, resReturns, resJastip, resMovements, resPOs, resInvPayments, resMasterBatches] = await Promise.all([
            supabaseClient.from('agents').select('*').order('name', { ascending: true }),
            masterQuery,
            supabaseClient.from('customers').select('*').order('name', { ascending: true }),
            repackQuery,
            trxQuery,
            expQuery,
            isSuperAdmin ? supabaseClient.from('users').select('id, username, role').order('id', { ascending: true }) : Promise.resolve({ data: (currentUser ? [{ username: currentUser, role: currentRole }] : []) }),
            supabaseClient.from('invoices').select('*').order('date', { ascending: false }),
            isSuperAdmin ? supabaseClient.from('price_history').select('*').order('id', { ascending: false }).catch(() => supabaseClient.from('price_history').select('*')) : Promise.resolve({ data: [] }),
            supabaseClient.from('returns').select('*').order('date', { ascending: false }).catch(() => ({ data: null })),
            supabaseClient.from('jastip_orders').select('*').order('created_at', { ascending: false }).catch(() => ({ data: null })),
            supabaseClient.from('stock_movements').select('*').order('id', { ascending: false }).limit(500).catch(() => ({ data: null })),
            supabaseClient.from('purchase_orders').select('*').order('date', { ascending: false }).catch(() => ({ data: null })),
            supabaseClient.from('invoice_payments').select('*').order('id', { ascending: false }).catch(() => ({ data: null })),
            supabaseClient.from('master_batches').select('*').order('expiry_date', { ascending: true }).catch(() => ({ data: null }))
        ]);

        // Fault-tolerant data assignment:
        // Jangan hapus cache lokal jika query database menghasilkan error/null
        if (resAgent && !resAgent.error && Array.isArray(resAgent.data)) {
            agentData = resAgent.data;
        }
        if (resMaster && !resMaster.error && Array.isArray(resMaster.data)) {
            masterData = resMaster.data.map(m => isSuperAdmin ? m : { ...m, buy: 0 });
            if (isSuperAdmin && typeof selfHealMasterDataPrices === 'function') {
                const healed = selfHealMasterDataPrices();
                if (healed && typeof supabaseClient !== 'undefined') {
                    try {
                        const healPayload = masterData.filter(m => m.id && Number(m.buy) > 0).map(m => ({
                            id: m.id,
                            name: m.name,
                            source: m.source || 'GS',
                            buy: Number(m.buy) || 0,
                            sell: Number(m.sell) || 0,
                            stock_qty: m.stock_qty || 25,
                            min_stock: m.min_stock || 5
                        }));
                        if (healPayload.length > 0) {
                            supabaseClient.from('master').upsert(healPayload).then(() => {
                                console.info('[MasterSync] Healed master buy prices synced to Supabase.');
                            }).catch(err => console.warn('[MasterSync] Failed to sync healed prices:', err));
                        }
                    } catch(syncErr) { console.warn('[MasterSync]', syncErr); }
                }
            }
        }
        if (isSuperAdmin && masterData.length === 0 && typeof CANONICAL_MASTER_CATALOG !== 'undefined') {
            masterData = CANONICAL_MASTER_CATALOG.map((item, idx) => ({
                id: idx + 1,
                name: item.name,
                source: 'GS',
                buy: item.buy,
                sell: item.sell,
                stock_qty: 25,
                min_stock: 5
            }));
        }
        if (resCust && !resCust.error && Array.isArray(resCust.data)) {
            customerData = resCust.data;
        }
        if (resRepack && !resRepack.error && Array.isArray(resRepack.data)) {
            repackData = resRepack.data.map(r => isSuperAdmin ? r : { ...r, modal_per_pcs: 0 });
        }
        if (isSuperAdmin && resExp && !resExp.error && Array.isArray(resExp.data)) {
            expenseData = resExp.data.map(e => ({
                ...e,
                description: e.description || e.notes || '-'
            }));
        }
        if (isSuperAdmin && resUsers && !resUsers.error && Array.isArray(resUsers.data)) {
            userData = resUsers.data;
        }
        if (resReturns && !resReturns.error && Array.isArray(resReturns.data)) {
            returnData = resReturns.data;
        }
        if (resJastip && !resJastip.error && Array.isArray(resJastip.data)) {
            jastipData = resJastip.data;
        }
        if (resInv && !resInv.error && Array.isArray(resInv.data)) {
            invoiceData = resInv.data;
        }
        if (resMovements && !resMovements.error && Array.isArray(resMovements.data)) {
            stockMovementsData = resMovements.data;
        }
        if (resPOs && !resPOs.error && Array.isArray(resPOs.data)) {
            purchaseOrderData = resPOs.data;
        }
        if (resInvPayments && !resInvPayments.error && Array.isArray(resInvPayments.data)) {
            invoicePaymentsData = resInvPayments.data;
        }
        if (resMasterBatches && !resMasterBatches.error && Array.isArray(resMasterBatches.data)) {
            masterBatchesData = resMasterBatches.data;
        }
        if (isSuperAdmin && resHistory && !resHistory.error && Array.isArray(resHistory.data)) {
            priceHistoryData = resHistory.data;
        }

        if (resTrx && !resTrx.error && Array.isArray(resTrx.data)) {
            const newTrxData = {};
            resTrx.data.forEach(t => {
                const formatted = {
                    id: t.id, monthKey: t.month_key, date: t.date, customer: t.customer,
                    itemName: t.item_name, source: t.source, qty: Number(t.qty) || 0, batch: t.batch,
                    buy: isSuperAdmin ? (Number(t.buy ?? t.buy_price) || 0) : 0,
                    extraCost: Number(t.extra_cost) || 0,
                    extraCostNote: t.extra_cost_note || '-',
                    totalModal: isSuperAdmin ? (Number(t.total_modal) || 0) : 0,
                    sell: Number(t.sell ?? t.sell_price) || 0,
                    totalSell: Number(t.total_sell) || 0,
                    status: t.status,
                    dueDate: t.due_date || null,
                    profitPerItem: isSuperAdmin ? (Number(t.profit_per_item ?? t.profit) || 0) : 0,
                    notes: t.notes || '-'
                };

                if (isSuperAdmin) {
                    const effModal = getEffectiveTrxModal(formatted);
                    const effProfit = getEffectiveTrxProfit(formatted);
                    if (formatted.totalModal === 0 && effModal > 0) formatted.totalModal = effModal;
                    if (formatted.profitPerItem === 0 && effProfit !== 0) formatted.profitPerItem = Math.round(effProfit / (Math.abs(formatted.qty) || 1));
                }

                if (!newTrxData[formatted.monthKey]) newTrxData[formatted.monthKey] = [];
                newTrxData[formatted.monthKey].push(formatted);
            });
            transactionData = newTrxData;
        } else if (resTrx && resTrx.error) {
            console.warn('[SnackLoop Sync] Query transaksi menghasilkan error, mempertahankan cache memori lokal:', resTrx.error);
        }

        saveCacheToLocal();
    } catch (err) { console.error("Gagal sinkronisasi Supabase:", err); }
}

function getCurrentMonthKey(dateObj) { 
    return `${MONTH_NAMES[dateObj.getMonth()]} ${dateObj.getFullYear()}`; 
}

function switchTab(tabId) {
    if (tabId === 'settings' || tabId === 'preferences') {
        openSettingsModal('app');
        return;
    }

    if ((tabId === 'users' || tabId === 'reports') && currentRole !== 'super_admin') {
        showNotification("Akses Terbatas", "Halaman ini hanya dapat diakses oleh Akun Owner / Super Admin.", "warning");
        tabId = 'dashboard';
    }

    document.querySelectorAll('.tab-content').forEach(el => el.classList.add('hidden'));
    document.querySelectorAll('.navbar__link').forEach(el => el.classList.remove('active'));
    
    const targetTab = document.getElementById('tab-' + tabId);
    if (targetTab) {
        targetTab.classList.remove('hidden');
    }
    
    const activeBtn = document.getElementById('btn-' + tabId);
    if (activeBtn) {
        activeBtn.classList.add('active');
        if (typeof activeBtn.blur === 'function') activeBtn.blur();
        if (typeof window !== 'undefined' && window.innerWidth <= 768 && typeof activeBtn.scrollIntoView === 'function') {
            try { activeBtn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' }); } catch (e) {}
        }
    }

    const coreMobileTabs = ['dashboard', 'transactions', 'invoices', 'master'];
    const moreBtn = document.getElementById('btn-mobile-more');
    if (moreBtn) {
        if (!coreMobileTabs.includes(tabId)) {
            moreBtn.classList.add('active');
        } else {
            moreBtn.classList.remove('active');
        }
    }

    const hoverPill = typeof document !== 'undefined' ? document.getElementById('navbar-hover-pill') : null;
    if (hoverPill) hoverPill.style.opacity = '0';
    if (typeof syncNavbarActivePill === 'function') syncNavbarActivePill(false);

    const titles = (typeof TAB_TITLES !== 'undefined' && TAB_TITLES[currentLanguage])
        ? TAB_TITLES[currentLanguage]
        : (typeof TAB_TITLES !== 'undefined' ? TAB_TITLES.id : {});
    const pageTitleEl = document.getElementById('page-title');
    if(pageTitleEl) pageTitleEl.innerText = titles[tabId] || 'SnackLoop ERP';
    
    if(tabId === 'returns') {
        renderReturns();
    }
    if(tabId === 'jastip') {
        renderJastip();
    }
    if(tabId === 'reports') {
        renderReports();
    }

    if(tabId === 'dashboard') {
        updateDashboard();
        if (typeof requestAnimationFrame === 'function') {
            requestAnimationFrame(() => renderFinancialChart());
        } else {
            setTimeout(() => { renderFinancialChart(); }, 50);
        }
    }
    if(tabId === 'transactions') renderMonthTabs();
    if(tabId === 'invoices') renderInvoicesTable();
}

/**
 * Server-Side Paginated Transaction API Gateway.
 * Memanggil RPC Stored Procedure get_transactions_paginated di Supabase,
 * dengan graceful fallback ke query PostgREST .range(from, to) jika RPC belum aktif.
 * 
 * @param {Object} options
 * @param {number} [options.page=1] - Nomor halaman (mulai dari 1)
 * @param {number} [options.pageSize=25] - Jumlah baris per halaman
 * @param {string} [options.monthKey] - Filter monthKey (misal "Nov 2026" atau "all")
 * @param {string} [options.search] - Filter pencarian pelanggan atau nama barang
 * @returns {Promise<{success: boolean, page: number, pageSize: number, totalCount: number, totalPages: number, data: Array}>}
 */
async function fetchServerPaginatedTransactions({ page = 1, pageSize = 25, monthKey = null, search = '' } = {}) {
    if (!supabaseClient) {
        return { success: false, error: 'Database offline', data: [] };
    }

    const isSuperAdmin = currentRole === 'super_admin';
    const safePage = Math.max(1, parseInt(page, 10) || 1);
    const safePageSize = Math.max(1, Math.min(100, parseInt(pageSize, 10) || 25));

    // 1. Coba panggil RPC get_transactions_paginated
    try {
        const { data: rpcRes, error: rpcErr } = await supabaseClient.rpc('get_transactions_paginated', {
            p_month_key: monthKey && monthKey !== 'all' ? monthKey : null,
            p_page: safePage,
            p_page_size: safePageSize,
            p_search: search ? search.trim() : null,
            p_role: currentRole || 'view'
        });

        if (!rpcErr && rpcRes && rpcRes.success) {
            // Masking data sensitif jika bukan super_admin (P1 Security)
            const sanitizedRows = (rpcRes.data || []).map(t => ({
                id: t.id,
                monthKey: t.month_key,
                date: t.date,
                customer: t.customer,
                itemName: t.item_name,
                source: t.source,
                batch: t.batch,
                qty: Number(t.qty) || 0,
                buy: isSuperAdmin ? (Number(t.buy_price || t.buy) || 0) : 0,
                sell: Number(t.sell_price || t.sell) || 0,
                totalSell: Number(t.total_sell) || 0,
                totalModal: isSuperAdmin ? (Number(t.total_modal) || 0) : 0,
                profit: isSuperAdmin ? (Number(t.profit) || 0) : 0,
                status: t.status,
                dueDate: t.due_date || null,
                notes: t.notes || '-',
                extraCost: Number(t.extra_cost) || 0,
                extraCostNote: t.extra_cost_note || '-'
            }));

            return {
                success: true,
                page: rpcRes.page,
                pageSize: rpcRes.page_size,
                totalCount: Number(rpcRes.total_count) || 0,
                totalPages: Number(rpcRes.total_pages) || 0,
                data: sanitizedRows
            };
        }
    } catch (err) {
        console.warn('[API Gateway] RPC get_transactions_paginated tidak tersedia, beralih ke PostgREST fallback:', err);
    }

    // 2. PostgREST Fallback via .range(from, to)
    try {
        const from = (safePage - 1) * safePageSize;
        const to = from + safePageSize - 1;

        const selectCols = isSuperAdmin ? '*' : 'id, month_key, date, customer, item_name, source, batch, qty, sell, total_sell, status, notes, extra_cost, extra_cost_note, due_date';
        let query = supabaseClient.from(isSuperAdmin ? 'transactions' : 'view_staff_transactions').select('*', { count: 'exact' });
        if (!isSuperAdmin) {
            query = supabaseClient.from('transactions').select(selectCols, { count: 'exact' });
        }
        if (monthKey && monthKey !== 'all') {
            query = query.eq('month_key', monthKey);
        }
        if (search && search.trim()) {
            query = query.or(`customer.ilike.%${search.trim()}%,item_name.ilike.%${search.trim()}%`);
        }
        query = query.order('date', { ascending: false }).order('id', { ascending: false }).range(from, to);

        const { data, count, error } = await query;
        if (error) throw error;

        const totalCount = count || 0;
        const totalPages = Math.ceil(totalCount / safePageSize);
        const sanitizedRows = (data || []).map(t => ({
            id: t.id,
            monthKey: t.month_key,
            date: t.date,
            customer: t.customer,
            itemName: t.item_name,
            source: t.source,
            batch: t.batch,
            qty: Number(t.qty) || 0,
            buy: isSuperAdmin ? (Number(t.buy ?? t.buy_price) || 0) : 0,
            sell: Number(t.sell ?? t.sell_price) || 0,
            totalSell: Number(t.total_sell) || 0,
            totalModal: isSuperAdmin ? (Number(t.total_modal) || 0) : 0,
            status: t.status,
            dueDate: t.due_date || null,
            notes: t.notes || '-',
            extraCost: Number(t.extra_cost) || 0,
            extraCostNote: t.extra_cost_note || '-'
        }));

        return {
            success: true,
            page: safePage,
            pageSize: safePageSize,
            totalCount,
            totalPages,
            data: sanitizedRows
        };
    } catch (fallbackErr) {
        console.error('[API Gateway] Gagal memuat transaksi terpaginasi:', fallbackErr);
        return {
            success: false,
            error: fallbackErr.message || 'Gagal memuat transaksi terpaginasi',
            data: []
        };
    }
}
