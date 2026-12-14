// ==========================================================================
// SnackLoop ERP - Modular Architecture Bundle
// Assembled from 17 source modules in src/modules/
// ==========================================================================

// --- [MODULE: 01-config.js] ---
// ==========================================================
// KONFIGURASI SUPABASE 
// ==========================================================
const SUPABASE_URL = 'https://wirypusjlaywxlnlpebc.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_hBxnQJOgix-cY8Bt5Tl6wQ_x1AOglpR';
const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

let currentUser = null;
let currentRole = null; 

let agentData = []; 
let masterData = []; 
let customerData = []; 
let repackData = []; 
let transactionData = {}; 
let expenseData = [];
let userData = [
    { id: 1, username: 'admin', role: 'super_admin' }
];
let invoiceData = [];
let priceHistoryData = []; 
let returnData = [];
let auditLogData = [];
let stockMovementsData = [];
let purchaseOrderData = [];
let invoicePaymentsData = [];
let masterBatchesData = [];
let currentAuditActionFilter = 'all';
let currentAuditSearchKeyword = '';
let currentReturnStatusFilter = 'all';
let currentReturnAgentFilter = 'all'; 

let activeMonthSheet = ""; 
let activeTransactionYear = "";
let isTransactionMonthsExpanded = true;
let shouldAnimateTransactionMonths = true;
const lastActiveMonthByYear = {};
let currentTransactionFilter = 'all'; 
let currentDashboardTimeFilter = 'all'; 
let currentRepackCalcResult = null;
let financialChartInstance = null;
let isCompact = false;
let transactionSortField = 'date';
let transactionSortOrder = 'desc';
let isSyncing = false;

// State Pagination & In-Memory Search
let currentTransactionPage = 1;
const rowsPerPage = 25;
let currentSearchKeyword = '';

// State Pagination & Filtering Invoice
let activeInvoiceMonthSheet = '';
let activeInvoiceYear = "";
let isInvoiceMonthsExpanded = true;
let shouldAnimateInvoiceMonths = true;
const lastActiveInvoiceMonthByYear = {};
let currentInvoicePage = 1;
const invoiceRowsPerPage = 25;
let currentInvoiceSearchKeyword = '';

// ==========================================================
// SNACKLOOP ENTERPRISE GLOBAL APPLICATION REGISTRY
// ==========================================================
window.SnackLoop = {
    version: '2.6.0',
    getUser: () => currentUser,
    getRole: () => currentRole,
    hasRole: (role) => currentRole === role,
    isSuperAdmin: () => currentRole === 'super_admin',
    isStaff: () => currentRole === 'staff_rekap',
    isOnline: () => (typeof navigator !== 'undefined' ? navigator.onLine : true),
    getAuditState: () => ({
        filter: currentAuditActionFilter,
        search: currentAuditSearchKeyword
    }),
    getState: () => ({
        agentData,
        masterData,
        customerData,
        repackData,
        transactionData,
        expenseData,
        invoiceData,
        priceHistoryData,
        returnData,
        auditLogData,
        stockMovementsData,
        purchaseOrderData,
        invoicePaymentsData,
        masterBatchesData,
        activeMonthSheet,
        activeTransactionYear,
        activeInvoiceMonthSheet,
        activeInvoiceYear
    }),
    getLocalDateStr: (d) => (typeof getLocalDateStr === 'function' ? getLocalDateStr(d) : new Date().toISOString().slice(0, 10)),
    normalizeWaPhone: (p, fb) => (typeof normalizeWaPhone === 'function' ? normalizeWaPhone(p, fb) : String(p || '').replace(/\D/g, '').replace(/^0/, '62')),
    getClient: () => supabaseClient,
    security: {
        escapeHtml: (str) => (typeof escapeHtml === 'function' ? escapeHtml(str) : String(str || '')),
        hashPassword: (p) => (typeof hashPassword === 'function' ? hashPassword(p) : Promise.resolve(p))
    },
    api: {
        loadDataFromCloud: () => (typeof loadDataFromCloud === 'function' ? loadDataFromCloud() : Promise.resolve()),
        fetchServerPaginatedTransactions: (opts) => (typeof fetchServerPaginatedTransactions === 'function' ? fetchServerPaginatedTransactions(opts) : Promise.resolve({ success: false, data: [] }))
    },
    actions: {
        renderMaster: () => (typeof renderMaster === 'function' && renderMaster()),
        renderReturns: () => (typeof renderReturns === 'function' && renderReturns()),
        renderInvoicesTable: () => (typeof renderInvoicesTable === 'function' && renderInvoicesTable())
    },
    store: {
        getAgents: () => agentData,
        getMaster: () => masterData,
        getCustomers: () => customerData,
        getRepack: () => repackData,
        getTransactions: () => transactionData,
        getExpenses: () => expenseData,
        getInvoices: () => invoiceData,
        getJastip: () => (typeof jastipData !== 'undefined' ? jastipData : []),
        getStockMovements: () => stockMovementsData,
        getPurchaseOrders: () => purchaseOrderData,
        getInvoicePayments: () => invoicePaymentsData,
        getMasterBatches: () => masterBatchesData,
        findProductById: (id) => masterData.find(m => m.id === Number(id)),
        findBatchById: (id) => repackData.find(r => r.id === String(id)),
        updateProductStock: (id, newStock) => {
            const p = masterData.find(m => m.id === Number(id));
            if (p) p.stock_qty = Math.max(0, newStock);
        },
        updateBatchStock: (id, newRemaining) => {
            const b = repackData.find(r => r.id === String(id));
            if (b) b.remaining_qty = Math.max(0, newRemaining);
        }
    }
};


// --- [MODULE: 02-i18n.js] ---
// ======================= SISTEM MULTI-BAHASA (I18N) & TEMA ======================= //
let currentLanguage = localStorage.getItem('snackloop_lang') || 'id';

const I18N = {
    id: {
        // Navigasi Sidebar
        nav_dashboard: "Dashboard",
        nav_transactions: "Buku Transaksi",
        nav_invoices: "Manajemen Invoice",
        nav_returns: "Retur & Klaim Agen",
        nav_jastip: "Jastip",
        nav_reports: "Laporan Bisnis",
        nav_calculator: "Kalkulator Repack",
        nav_master: "Master Produk",
        nav_customers: "Data Pelanggan",
        nav_agents: "Kelola Agen",
        nav_users: "Kelola Pengguna",
        nav_settings: "Pengaturan",
        nav_helpdesk: "Bantuan & Lapor",
        nav_install: "Pasang App",
        nav_logout: "Keluar",
        nav_more: "Lainnya",

        // Header & Actions
        btn_install: "Pasang App",
        tab_preferences: "Preferensi Sistem",
        set_modal_title: "Pengaturan Sistem & Profil Usaha",
        btn_export_excel: "Ekspor Excel",
        btn_refresh_data: "Segarkan Data",
        btn_prev: "Sebelumnya",
        btn_next: "Berikutnya",
        btn_cancel: "Batal",
        btn_close: "Tutup",
        btn_save: "Simpan",
        btn_save_changes: "Simpan Perubahan",
        btn_reset: "Atur Ulang",
        btn_edit: "Edit",
        btn_delete: "Hapus",

        // Login Screen
        login_tagline: "Masuk ke Akun Anda",
        login_btn: "Masuk",
        forgot_password_btn: "Lupa Password?",

        // Dashboard
        dash_overview_title: "Ringkasan Performa Usaha",
        dash_overview_subtitle: "Pilih rentang waktu untuk melihat analisis penjualan",
        filter_today: "Hari Ini",
        filter_7days: "7 Hari",
        filter_30days: "30 Hari",
        filter_all: "Keseluruhan",
        filter_all_label: "Semua",
        dash_financial_title: "Pelacak Keuangan & Beban",
        dash_financial_subtitle: "Pendapatan Bersih",
        stat_revenue: "Pendapatan",
        stat_expense: "Biaya Operasional",
        stat_net_profit: "Laba Bersih Final",
        stat_debt: "Total Tagihan Piutang",
        btn_record_expense: "Catat Biaya Operasional",
        dash_memo_title: "Catatan Cepat & Agenda Owner",
        memo_priority: "Prioritas",
        memo_placeholder: "Tulis catatan tugas kilat...",
        btn_save_memo: "Simpan Catatan",

        // Buku Transaksi
        btn_save_sale: "Simpan Penjualan",
        search_trx_placeholder: "Cari transaksi, pelanggan...",
        lbl_filter: "Filter:",
        opt_paid: "Lunas",
        opt_unpaid: "Belum Lunas",
        th_date: "Tgl",
        th_customer: "Pelanggan",
        th_item: "Barang & Catatan",
        th_qty: "Qty",
        th_extracost: "Biaya Operasional & Catatan",
        th_totalmodal: "Total Modal",
        th_totalsell: "Total Jual",
        th_status: "Status",
        th_profit: "Laba / Item",
        th_daily_profit: "Laba Harian",
        th_action: "Aksi",

        // Modal Pengaturan
        tab_profile: "Profil & Nota",
        tab_backup: "Cadangan Data",
        set_theme_label: "Tema Tampilan (Theme)",
        theme_light: "Mode Terang",
        theme_dark: "Mode Gelap",
        set_lang_label: "Bahasa Aplikasi (Language)",
        set_print_label: "Ukuran Kertas & Format Nota Cetak"
    },
    en: {
        // Navigasi Sidebar
        nav_dashboard: "Dashboard",
        nav_transactions: "Transaction Ledger",
        nav_invoices: "Invoice Management",
        nav_returns: "Returns & Claims",
        nav_jastip: "Jastip",
        nav_reports: "Business Reports",
        nav_calculator: "Repack Calculator",
        nav_master: "Product Master",
        nav_customers: "Customers",
        nav_agents: "Manage Agents",
        nav_users: "Manage Users",
        nav_settings: "Settings",
        nav_helpdesk: "Help & Support",
        nav_install: "Install App",
        nav_logout: "Logout",
        nav_more: "More",

        // Header & Actions
        btn_install: "Install App",
        tab_preferences: "System Preferences",
        set_modal_title: "System Settings & Business Profile",
        btn_export_excel: "Export Excel",
        btn_refresh_data: "Refresh Data",
        btn_prev: "Previous",
        btn_next: "Next",
        btn_cancel: "Cancel",
        btn_close: "Close",
        btn_save: "Save",
        btn_save_changes: "Save Changes",
        btn_reset: "Reset",
        btn_edit: "Edit",
        btn_delete: "Delete",

        // Login Screen
        login_tagline: "Sign in to Your Account",
        login_btn: "Login",
        forgot_password_btn: "Forgot Password?",

        // Dashboard
        dash_overview_title: "Business Performance Overview",
        dash_overview_subtitle: "Select a time range to view sales analysis",
        filter_today: "Today",
        filter_7days: "7 Days",
        filter_30days: "30 Days",
        filter_all: "All Time",
        filter_all_label: "All",
        dash_financial_title: "Financial & Expense Tracker",
        dash_financial_subtitle: "Net Revenue",
        stat_revenue: "Revenue",
        stat_expense: "Operational Expenses",
        stat_net_profit: "Final Net Profit",
        stat_debt: "Total Receivables",
        btn_record_expense: "Record Operational Expense",
        dash_memo_title: "Quick Notes & Owner Agenda",
        memo_priority: "Priority",
        memo_placeholder: "Write quick task memo...",
        btn_save_memo: "Save Memo",

        // Buku Transaksi
        btn_save_sale: "Save Sale",
        search_trx_placeholder: "Search transactions, customer...",
        lbl_filter: "Filter:",
        opt_paid: "Paid",
        opt_unpaid: "Unpaid",
        th_date: "Date",
        th_customer: "Customer",
        th_item: "Item & Notes",
        th_qty: "Qty",
        th_extracost: "Operational Cost & Notes",
        th_totalmodal: "Total Cost",
        th_totalsell: "Total Sales",
        th_status: "Status",
        th_profit: "Profit / Item",
        th_daily_profit: "Daily Profit",
        th_action: "Action",

        // Modal Pengaturan
        tab_profile: "Profile & Receipt",
        tab_backup: "Data Backup",
        set_theme_label: "Display Theme",
        theme_light: "Light Mode",
        theme_dark: "Dark Mode",
        set_lang_label: "Application Language",
        set_print_label: "Paper Size & Print Receipt Format"
    }
};

function applyLanguageDOM() {
    const dict = I18N[currentLanguage] || I18N['id'];
    
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.getAttribute('data-i18n');
        if (dict[key]) el.textContent = dict[key];
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
        const key = el.getAttribute('data-i18n-placeholder');
        if (dict[key]) el.setAttribute('placeholder', dict[key]);
    });

    document.querySelectorAll('[data-i18n-title]').forEach(el => {
        const key = el.getAttribute('data-i18n-title');
        if (dict[key]) el.setAttribute('title', dict[key]);
    });
}

function updateLanguageButtonsUI() {
    const btnId = document.getElementById('lang-btn-id');
    const btnEn = document.getElementById('lang-btn-en');

    const activeClass = "p-2.5 rounded-xl border flex items-center justify-center gap-2 font-bold transition border-indigo-600 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 shadow-sm ring-1 ring-indigo-500/30";
    const inactiveClass = "p-2.5 rounded-xl border flex items-center justify-center gap-2 font-semibold transition border-inherit bg-transparent opacity-75 hover:opacity-100 hover:border-indigo-400";

    if (btnId) btnId.className = currentLanguage === 'id' ? activeClass : inactiveClass;
    if (btnEn) btnEn.className = currentLanguage === 'en' ? activeClass : inactiveClass;
}

const TAB_TITLES = {
    id: {
        dashboard: 'Dashboard Keuangan',
        transactions: 'Buku Transaksi',
        invoices: 'Manajemen Invoice',
        returns: 'Retur & Klaim Agen',
        jastip: 'Jastip & Personal Shopper',
        reports: 'Laporan Bisnis & Analitik',
        calculator: 'Kalkulator & Gudang Repack',
        master: 'Data Master Produk',
        customers: 'Manajemen Pelanggan',
        agents: 'Kelola Agen & Supplier',
        users: 'Kelola Pengguna'
    },
    en: {
        dashboard: 'Financial Dashboard',
        transactions: 'Transaction Ledger',
        invoices: 'Invoice Management',
        returns: 'Returns & Agent Claims',
        jastip: 'Jastip & Personal Shopper',
        reports: 'Business Reports & Analytics',
        calculator: 'Repack Calculator & Warehouse',
        master: 'Product Master Data',
        customers: 'Customer Management',
        agents: 'Agent Pool Management',
        users: 'User Account Management'
    }
};

function setAppLanguage(lang) {
    if (lang !== 'id' && lang !== 'en') return;
    currentLanguage = lang;
    localStorage.setItem('snackloop_lang', lang);
    applyLanguageDOM();
    updateLanguageButtonsUI();

    // Perbarui judul tab yang sedang aktif
    const activeTabLink = document.querySelector('.navbar__link.active');
    if (activeTabLink && activeTabLink.id) {
        const tabKey = activeTabLink.id.replace('btn-', '');
        const titles = TAB_TITLES[currentLanguage] || TAB_TITLES.id;
        const pageTitleEl = document.getElementById('page-title');
        if (pageTitleEl && titles[tabKey]) pageTitleEl.innerText = titles[tabKey];
    }

    if (typeof updateDashboard === 'function') {
        updateDashboard();
    }
    
    showNotification(
        currentLanguage === 'id' ? 'Bahasa Diperbarui' : 'Language Updated',
        currentLanguage === 'id' ? 'Bahasa aplikasi berhasil diubah ke Bahasa Indonesia.' : 'Application language changed to English.',
        'info'
    );
}

function updateThemeButtonsUI() {
    const isDark = document.body.classList.contains('dark-theme');
    const btnLight = document.getElementById('theme-btn-light');
    const btnDark = document.getElementById('theme-btn-dark');

    const activeClass = "p-2.5 rounded-xl border flex items-center justify-center gap-2 font-bold transition border-indigo-600 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 shadow-sm ring-1 ring-indigo-500/30";
    const inactiveClass = "p-2.5 rounded-xl border flex items-center justify-center gap-2 font-semibold transition border-inherit bg-transparent opacity-75 hover:opacity-100 hover:border-indigo-400";

    if (btnLight) btnLight.className = !isDark ? activeClass : inactiveClass;
    if (btnDark) btnDark.className = isDark ? activeClass : inactiveClass;
}

function setAppTheme(theme) {
    const metaTheme = document.querySelector('meta[name="color-scheme"]');
    if (theme === 'dark') {
        document.body.classList.add('dark-theme');
        localStorage.setItem('snackloop_theme', 'dark');
        if (metaTheme) metaTheme.content = 'dark';
    } else {
        document.body.classList.remove('dark-theme');
        localStorage.setItem('snackloop_theme', 'light');
        if (metaTheme) metaTheme.content = 'light';
    }

    const icon = document.getElementById('dark-mode-icon');
    if (icon) {
        icon.innerText = theme === 'dark' ? 'light_mode' : 'dark_mode';
    }

    updateThemeButtonsUI();

    const dashTab = document.getElementById('tab-dashboard');
    if (dashTab && !dashTab.classList.contains('hidden') && typeof renderFinancialChart === 'function') {
        renderFinancialChart();
    }
}


// --- [MODULE: 03-ui-utils.js] ---
// =========================================================================
// KEAMANAN & ENKODING DATA (XSS PROTECTION & CRYPTO HASHING)
// =========================================================================
function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

async function hashPassword(plainText, salt = 'snackloop_sec_salt_2026') {
    if (!plainText) return '';
    if (typeof crypto !== 'undefined' && crypto.subtle) {
        try {
            const enc = new TextEncoder();
            const data = enc.encode(plainText + ':' + salt);
            const hashBuffer = await crypto.subtle.digest('SHA-256', data);
            const hashArray = Array.from(new Uint8Array(hashBuffer));
            return 'sha256$' + hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
        } catch(e) {
            console.warn('[Crypto] subtle digest fallback:', e);
        }
    }
    let hash = 0;
    const str = plainText + ':' + salt;
    for (let i = 0; i < str.length; i++) {
        hash = ((hash << 5) - hash) + str.charCodeAt(i);
        hash |= 0;
    }
    return 'h$' + Math.abs(hash).toString(16);
}

// ======================= SISTEM TOAST NOTIFIKASI MODERN ======================= //
function showNotification(title, message, type = 'success') {
    let container = document.getElementById('toast-container');
    if (!container) {
        container = document.createElement('div');
        container.id = 'toast-container';
        container.className = 'fixed top-5 right-5 z-[9999999] space-y-3 pointer-events-none w-80 max-w-full';
        document.body.appendChild(container);
    }

    let iconClass = 'fa-solid fa-circle-check text-emerald-600 dark:text-emerald-400';
    if (type === 'info') { iconClass = 'fa-solid fa-circle-info text-indigo-600 dark:text-indigo-400'; }
    if (type === 'warning') { iconClass = 'fa-solid fa-triangle-exclamation text-amber-600 dark:text-amber-400'; }
    if (type === 'error') { iconClass = 'fa-solid fa-circle-xmark text-rose-600 dark:text-rose-400'; }

    const toast = document.createElement('div');
    toast.className = `pointer-events-auto theme-card rounded-xl shadow-lg border border-inherit p-3.5 flex items-start justify-between gap-3 transform translate-x-4 opacity-0 transition-[transform,opacity] duration-200 ease-out z-[9999999] w-full`;
    const safeTitle = typeof escapeHtml === 'function' ? escapeHtml(title) : title;
    const safeMsg = typeof escapeHtml === 'function' ? escapeHtml(message) : message;
    toast.innerHTML = `
        <div class="flex items-start gap-2.5">
            <i class="${iconClass} text-base mt-0.5 shrink-0"></i>
            <div>
                <h4 class="text-xs font-bold text-slate-900 dark:text-slate-100">${safeTitle}</h4>
                <p class="text-xs opacity-75 mt-0.5 leading-relaxed">${safeMsg}</p>
            </div>
        </div>
        <button onclick="this.closest('.theme-card')?.remove()" class="opacity-50 hover:opacity-100 text-sm font-bold shrink-0 leading-none p-1">&times;</button>
    `;

    container.appendChild(toast);
    setTimeout(() => { toast.classList.remove('translate-x-4', 'opacity-0'); }, 10);
    setTimeout(() => {
        toast.classList.add('translate-x-4', 'opacity-0');
        setTimeout(() => toast.remove(), 250);
    }, 4000);
}

// ======================= CHRONOLOGICAL MONTH PARSING & SORTING ======================= //
const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
const MONTH_ALIAS_MAP = { may: 4, agt: 7, aug: 7, oct: 9, dec: 11 };

function parseMonthKey(mk) {
    if (!mk || typeof mk !== 'string') return 0;
    const parts = mk.trim().split(/\s+/);
    if (parts.length < 2) return 0;
    const p = parts[0].toLowerCase().slice(0, 3);
    let m = MONTH_NAMES.findIndex(name => name.toLowerCase() === p);
    if (m === -1) m = MONTH_ALIAS_MAP[p] ?? 0;
    const y = parseInt(parts[1], 10) || 2000;
    return y * 12 + m;
}

function sortMonthKeys(keys, asc = true) {
    if (!Array.isArray(keys)) return [];
    if (typeof keys.toSorted === 'function') {
        return keys.toSorted((a, b) => {
            const diff = parseMonthKey(a) - parseMonthKey(b);
            return asc ? diff : -diff;
        });
    }
    return [...keys].sort((a, b) => {
        const diff = parseMonthKey(a) - parseMonthKey(b);
        return asc ? diff : -diff;
    });
}

// ======================= TANGGAL LOKAL & NORMALISASI NOMOR WHATSAPP ======================= //
function getLocalDateStr(dateObj = new Date()) {
    const d = dateObj instanceof Date && !isNaN(dateObj.getTime()) ? dateObj : new Date();
    return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

function normalizeWaPhone(rawPhone, fallback = '') {
    let clean = String(rawPhone || '').replace(/\D/g, '');
    if (clean.startsWith('0')) clean = '62' + clean.slice(1);
    if (!clean && fallback) {
        clean = String(fallback).replace(/\D/g, '');
        if (clean.startsWith('0')) clean = '62' + clean.slice(1);
    }
    return clean;
}

function getAllTransactions() {
    if (typeof transactionData === 'undefined' || !transactionData) return [];
    return Object.values(transactionData).flat().filter(Boolean);
}

function findTransactionById(trxId) {
    const target = String(trxId);
    for (const mk in (typeof transactionData !== 'undefined' ? transactionData : {})) {
        const found = (transactionData[mk] || []).find(t => String(t.id) === target);
        if (found) return found;
    }
    return null;
}

function downloadBlobFile(content, filename, mimeType = 'application/json;charset=utf-8;') {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function applyStateBundle(data) {
    if (!data || typeof data !== 'object') return;
    if (data.transactionData) transactionData = data.transactionData;
    if (data.masterData) masterData = data.masterData;
    if (data.customerData) customerData = data.customerData;
    if (data.agentData) agentData = data.agentData;
    if (data.repackData) repackData = data.repackData;
    if (data.expenseData) expenseData = data.expenseData;
    if (data.invoiceData) invoiceData = data.invoiceData;
    if (Array.isArray(data.priceHistoryData)) priceHistoryData = data.priceHistoryData;
    if (data.returnData) returnData = data.returnData;
    if (data.jastipData && typeof jastipData !== 'undefined') jastipData = data.jastipData;
    if (Array.isArray(data.auditLogData)) auditLogData = data.auditLogData;
    if (Array.isArray(data.stockMovementsData)) stockMovementsData = data.stockMovementsData;
    if (Array.isArray(data.purchaseOrderData)) purchaseOrderData = data.purchaseOrderData;
    if (Array.isArray(data.invoicePaymentsData)) invoicePaymentsData = data.invoicePaymentsData;
    if (Array.isArray(data.masterBatchesData)) masterBatchesData = data.masterBatchesData;
}

function refreshAllViews() {
    if (typeof renderMonthTabs === 'function') renderMonthTabs();
    if (typeof renderMaster === 'function') renderMaster();
    if (typeof renderCustomer === 'function') renderCustomer();
    if (typeof renderAgents === 'function') renderAgents();
    if (typeof renderPurchaseOrders === 'function') renderPurchaseOrders();
    if (typeof renderRepackWarehouse === 'function') renderRepackWarehouse();
    if (typeof renderInvoicesTable === 'function') renderInvoicesTable();
    if (typeof renderReturns === 'function') renderReturns();
    if (typeof renderJastip === 'function') renderJastip();
    if (typeof renderUsers === 'function') renderUsers();
    if (typeof renderDropdowns === 'function') renderDropdowns();
    if (typeof updateDashboard === 'function') updateDashboard();
    if (typeof renderFinancialChart === 'function') renderFinancialChart();
    if (typeof renderTransactionsForActiveSheet === 'function') renderTransactionsForActiveSheet();
}

function getRelativeNavOffset(linkEl, menuEl) {
    let x = 0, y = 0, el = linkEl;
    while (el && el !== menuEl && menuEl.contains(el)) {
        x += el.offsetLeft;
        y += el.offsetTop;
        el = el.offsetParent;
    }
    return { x, y, w: linkEl.offsetWidth, h: linkEl.offsetHeight };
}

function syncNavbarActivePill(immediate = false) {
    if (typeof document === 'undefined') return;
    const menuEl = document.querySelector('.navbar__menu');
    const pill = document.getElementById('navbar-active-pill');
    const activeLink = menuEl ? menuEl.querySelector('.navbar__link.active') : null;
    if (!menuEl || !pill || !activeLink) return;

    const { x, y, w, h } = getRelativeNavOffset(activeLink, menuEl);
    if (w <= 0 || h <= 0) return;

    const shouldSnap = immediate || !menuEl.classList.contains('pill-ready');
    if (shouldSnap) pill.style.transition = 'none';

    pill.style.width = `${w}px`;
    pill.style.height = `${h}px`;
    pill.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    pill.style.opacity = '1';

    if (shouldSnap) {
        void pill.offsetWidth;
        pill.style.transition = '';
        menuEl.classList.add('pill-ready');
    }
}

function initNavbarPillInteractions() {
    if (typeof document === 'undefined') return;
    const menuEl = document.querySelector('.navbar__menu');
    const hoverPill = document.getElementById('navbar-hover-pill');
    if (!menuEl || !hoverPill || menuEl.dataset.pillBound === 'true') return;
    menuEl.dataset.pillBound = 'true';

    menuEl.querySelectorAll('.navbar__link').forEach(link => {
        link.addEventListener('mouseenter', () => {
            const { x, y, w, h } = getRelativeNavOffset(link, menuEl);
            if (w <= 0 || h <= 0) return;
            const wasHidden = hoverPill.style.opacity !== '1';
            if (wasHidden) hoverPill.style.transition = 'none';
            hoverPill.classList.toggle('is-danger', link.classList.contains('navbar__link--logout'));
            hoverPill.style.width = `${w}px`;
            hoverPill.style.height = `${h}px`;
            hoverPill.style.transform = `translate3d(${x}px, ${y}px, 0)`;
            if (wasHidden) {
                void hoverPill.offsetWidth;
                hoverPill.style.transition = '';
            }
            hoverPill.style.opacity = link.classList.contains('active') ? '0' : '1';
        });
    });

    menuEl.addEventListener('mouseleave', () => {
        hoverPill.style.opacity = '0';
    });

    if (typeof window !== 'undefined') {
        window.addEventListener('resize', () => syncNavbarActivePill(true));
        window.addEventListener('keydown', (e) => {
            if (e.key === '[' && !['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target?.tagName) && !e.target?.isContentEditable) {
                e.preventDefault();
                toggleNavbarCollapse();
            }
        });
    }
}

function toggleNavbarCollapse(forceCollapsed) {
    if (typeof document === 'undefined' || !document.body) return false;
    const isCurrentlyCollapsed = document.body.classList.contains('navbar-collapsed');
    const nextCollapsed = typeof forceCollapsed === 'boolean' ? forceCollapsed : !isCurrentlyCollapsed;
    document.body.classList.toggle('navbar-collapsed', nextCollapsed);
    const btn = typeof document.getElementById === 'function' ? document.getElementById('navbar-collapse-btn') : null;
    if (btn) {
        btn.setAttribute('aria-expanded', String(!nextCollapsed));
        btn.title = nextCollapsed ? 'Buka Navigasi [' : 'Lipat Navigasi [';
    }
    try {
        if (typeof localStorage !== 'undefined') {
            localStorage.setItem('snackloop_navbar_collapsed', nextCollapsed ? 'true' : 'false');
        }
    } catch (e) {}
    return nextCollapsed;
}

// Validasi Masa Aktif Sesi Pengguna (Session TTL: Default 7 Hari = 604,800,000 ms)
function validateSessionTTL(sessionData, maxAgeMs = 7 * 24 * 60 * 60 * 1000) {
    if (!sessionData || typeof sessionData !== 'object') return false;
    if (!sessionData.username) return false;
    const loginTs = sessionData.loginAt || sessionData.timestamp || 0;
    if (!loginTs || typeof loginTs !== 'number') return false;
    return (Date.now() - loginTs) <= maxAgeMs;
}

// ======================= PENGGANTI DEFAULT TOOLTIP BROWSER & PERSISTENT SESSION ======================= //
document.addEventListener("DOMContentLoaded", async function() {
    const forms = document.querySelectorAll('form');
    forms.forEach(form => {
        form.addEventListener('invalid', function(e) {
            e.preventDefault();
            const invalidField = form.querySelector(':invalid');
            if (invalidField) {
                const labelEl = form.querySelector(`label[for="${invalidField.id}"]`) || invalidField.previousElementSibling;
                const fieldName = labelEl ? labelEl.textContent.replace('*', '').trim() : 'Kolom ini';
                showNotification("Perhatian", `${fieldName} wajib diisi dengan benar.`, "warning");
                invalidField.focus();
            }
        }, true);
    });

    ['m-buy', 'm-sell', 'c-price', 'c-disc', 'c-fee', 'c-plastic', 'c-sell', 't-sell', 't-extracost', 'exp-amount', 'edit-m-buy', 'edit-m-sell'].forEach(id => {
        setupCurrencyFormatter(id);
    });

    const savedCompact = localStorage.getItem('snackloop_compact') === 'true';
    if (savedCompact) toggleCompactView(true);

    const savedNavCollapsed = localStorage.getItem('snackloop_navbar_collapsed') === 'true';
    if (savedNavCollapsed) toggleNavbarCollapse(true);

    const savedTheme = localStorage.getItem('snackloop_theme');
    const metaTheme = document.querySelector('meta[name="color-scheme"]');
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-theme');
        if (metaTheme) metaTheme.content = 'dark';
    } else {
        document.body.classList.remove('dark-theme');
        if (metaTheme) metaTheme.content = 'light';
    }
    updateThemeButtonsUI();

    const savedLang = localStorage.getItem('snackloop_lang');
    if (savedLang === 'en' || savedLang === 'id') {
        currentLanguage = savedLang;
    }
    applyLanguageDOM();
    updateLanguageButtonsUI();

    loadMemos();
    await loadCacheFromLocal();
    updateNetworkStatus();

    // Cek Sesi Login yang Tersimpan dengan Validasi TTL 7 Hari (Persistent Session Check)
    const savedSession = localStorage.getItem('snackloop_session');
    if (savedSession) {
        try {
            const sessionData = JSON.parse(savedSession);
            if (validateSessionTTL(sessionData)) {
                currentUser = sessionData.username;
                currentRole = sessionData.role;

                document.getElementById('login-screen').classList.add('hidden');
                document.getElementById('app-container').classList.remove('hidden');
                
                applyRolePermissions();
                initApp();
            } else {
                console.info("[Auth] Sesi login telah kedaluwarsa (> 7 hari). Membersihkan sesi lokal demi keamanan.");
                localStorage.removeItem('snackloop_session');
                currentUser = null;
                currentRole = null;
            }
        } catch(e) {
            localStorage.removeItem('snackloop_session');
        }
    }

    // P4: Normalisasi Otomatis Nomor WhatsApp pada Seluruh Input Formulir
    const phoneInputIds = ['cu-phone', 'jastip-cust-phone', 'set-biz-phone', 'wa-modal-phone'];
    phoneInputIds.forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            el.addEventListener('blur', function() {
                if (this.value && typeof normalizeWaPhone === 'function') {
                    this.value = normalizeWaPhone(this.value);
                }
            });
        }
    });

    if (typeof feather !== 'undefined') feather.replace();
    initNavbarPillInteractions();
    syncNavbarActivePill(true);
});

// ======================= SISTEM HAK AKSES PERAN (ROLE-BASED PERMISSIONS) ======================= //
function applyRolePermissions() {
    const isSuperAdmin = currentRole === 'super_admin';
    const isStaffRekap = currentRole === 'staff_rekap';
    const isKasir = currentRole === 'kasir';
    const isAdminGudang = currentRole === 'admin_gudang';
    const isView = currentRole === 'view' || (!isSuperAdmin && !isStaffRekap && !isKasir && !isAdminGudang);

    // 1. Label Pengguna & Badge Peran di Top Header
    const userLabelEl = document.getElementById('current-user-label');
    const userBadgeEl = document.getElementById('user-badge');
    if (userLabelEl) {
        let roleDisplay = 'VIEWER';
        if (isSuperAdmin) roleDisplay = 'OWNER';
        else if (isKasir) roleDisplay = 'KASIR';
        else if (isAdminGudang) roleDisplay = 'ADMIN GUDANG';
        else if (isStaffRekap) roleDisplay = 'STAFF REKAP';
        userLabelEl.innerText = `${currentUser || 'User'} (${roleDisplay})`;
    }
    if (userBadgeEl) {
        userBadgeEl.style.display = 'none';
    }

    // 2. Menu Navigasi Eksklusif Owner (Kelola Akun & Laporan Finansial)
    const navUsers = document.getElementById('nav-item-users');
    if (navUsers) navUsers.style.display = isSuperAdmin ? '' : 'none';

    const navReports = document.getElementById('nav-item-reports');
    if (navReports) navReports.style.display = isSuperAdmin ? '' : 'none';

    const navSettings = document.getElementById('nav-item-settings');
    if (navSettings) navSettings.style.display = '';

    // Menu Gudang vs Kasir
    const navRepack = document.getElementById('nav-item-repack');
    if (navRepack) navRepack.style.display = isKasir ? 'none' : '';

    const navMaster = document.getElementById('nav-item-master');
    if (navMaster) navMaster.style.display = isKasir ? 'none' : '';

    const navAgents = document.getElementById('nav-item-agents');
    if (navAgents) navAgents.style.display = isKasir ? 'none' : '';

    // 3. Form Input Cards
    // Kasir & Staff Rekap: BISA input transaksi & pelanggan
    // Admin Gudang: BISA input master, repack, agen
    // Owner: BISA SEMUA
    // Viewer: TIDAK BISA input
    const formCards = ['form-transaksi-card', 'form-repack-card', 'form-master-card', 'form-customer-card', 'form-agent-card'];
    formCards.forEach(id => {
        const el = document.getElementById(id);
        if (el) {
            if (isView) {
                el.style.display = 'none';
            } else if (isKasir) {
                el.style.display = (id === 'form-transaksi-card' || id === 'form-customer-card') ? 'block' : 'none';
            } else if (isAdminGudang) {
                el.style.display = (id === 'form-master-card' || id === 'form-repack-card' || id === 'form-agent-card') ? 'block' : 'none';
            } else {
                el.style.display = 'block';
            }
        }
    });

    // 4. Tombol & Fitur Biaya Operasional (Hanya Owner)
    const btnExpense = document.querySelector('button[onclick="openExpenseModal()"]');
    if (btnExpense) btnExpense.style.display = isSuperAdmin ? 'inline-flex' : 'none';

    if (typeof requestAnimationFrame === 'function') {
        requestAnimationFrame(() => syncNavbarActivePill(true));
    } else {
        syncNavbarActivePill(true);
    }
}

// ======================= APPLE DESIGN MOTION & HAPTICS ENGINE ======================= //
/**
 * Apple Fluid Interface Mathematics (WWDC 2018 - Designing Fluid Interfaces)
 */
const AppleMotion = {
    // 1. Rubber-banding Formula (Soft Boundaries)
    // f(x, d, c) = (x * d * c) / (d + c * |x|)
    rubberband(overshoot, dimension, constant = 0.55) {
        if (!overshoot || !dimension) return 0;
        return (overshoot * dimension * constant) / (dimension + constant * Math.abs(overshoot));
    },

    // 2. Momentum Projection via Exponential Decay
    // endpoint = (v / 1000) * d / (1 - d)
    projectMomentum(initialVelocity, decelerationRate = 0.998) {
        if (!initialVelocity) return 0;
        return (initialVelocity / 1000) * decelerationRate / (1 - decelerationRate);
    },

    // 3. Apple Spring Simulation Step (Displacement & Velocity)
    springStep(current, target, velocity, dampingRatio = 1.0, responseTime = 0.35, dt = 0.016) {
        const angularFreq = (2 * Math.PI) / Math.max(0.01, responseTime);
        const dampingCoeff = 2 * dampingRatio * angularFreq;
        const springForce = -Math.pow(angularFreq, 2) * (current - target);
        const dampingForce = -dampingCoeff * velocity;
        const acceleration = springForce + dampingForce;

        const nextVelocity = velocity + acceleration * dt;
        const nextPosition = current + nextVelocity * dt;
        return { position: nextPosition, velocity: nextVelocity };
    },

    // 4. Subtle Multimodal Audio-Haptic Feedback (WWDC Designing Audio-Haptic Experiences)
    triggerHaptic(type = 'light') {
        if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
            try {
                if (type === 'light') navigator.vibrate(10);
                else if (type === 'medium') navigator.vibrate(25);
                else if (type === 'success') navigator.vibrate([12, 40, 12]);
                else if (type === 'warning') navigator.vibrate([20, 50, 30]);
                else if (type === 'error') navigator.vibrate([40, 60, 40]);
            } catch (e) {
                // Ignore silent failure on restricted browsers
            }
        }
    }
};

// =========================================================================
// CANONICAL MASTER CATALOG (REFERENSI RESMI GOOGLE SPREADSHEET)
// Sumber: https://docs.google.com/spreadsheets/d/16-y31zsM8Trtn9AhKmnU5sprM2YkfSrt9EwU98w3euY/edit?usp=sharing
// =========================================================================
var CANONICAL_MASTER_CATALOG = [
    ['Le Mineral 600ml', 50000, 65000, ['le minerale 600ml']],
    ['Le Mineal 330ml', 42000, 55000, ['le minerale 330ml', 'le mineral 330ml']],
    ['Le Mineral 1500ml', 52000, 70000, ['le minerale 1500ml']],
    ['Vit Mineral 550ml', 36000, 55000, ['vit 550ml']],
    ['Nextar Brownis', 21000, 23000, ['nextar brownies']],
    ["Slai o'lai Stawberry", 18000, 22000, ['slai olai strawberry', 'slai olai stawberry', "slai o'lai strawberry"]],
    ['Chocolatos', 21000, 25000, ['chocolatos choco']],
    ['Sari Gandum Coklat', 22000, 23000],
    ['Momogi Jagung', 10000, 17000], ['Momogi Keju', 10000, 17000], ['Momogi Coklat', 10000, 17000],
    ['Astor', 18000, 20000], ['Better', 18000, 20000], ['Better Caramel', 18000, 20000],
    ['Coki-Coki', 19000, 20000, ['coki coki', 'choki choki', 'choki-choki', 'choki-choki stick', 'choki - choki stick']],
    ['Superstar', 19000, 22000],
    ['Pocky Mini Size Box', 26022, 27000, ['pocky mini']],
    ['Sari Gandum Peanute', 24273, 25000, ['sari gandum peanut']],
    ['Chocolatos Mix Variant', 23274, 25000],
    ['SPIX Soba Renceng BBQ', 12000, 15000, ['spix soba']],
    ['Oishi Snack Renceng Pop Corn', 20773, 25000, ['oishi pop corn', 'oishi popcorn']],
    ['Garuda Kacang Telur Pack', 20273, 25000, ['garuda kacang telur']],
    ["Slai o'lai Nanas", 19523, 23000, ['slai olai nanas']],
    ['Go! Egg roll', 13023, 17000, ['go egg roll']],
    ['Gery Wafer Roll Coconut', 11733, 15000, ['gery coconut']],
    ['Superco', 10023, 15000],
    ['Nabati AHH Long Staw', 9398, 15000, ['nabati ahh long straw', 'nabati ahh long strawberry', 'nabati ahh long staw']],
    ['Nabati AHH Long Chese', 9000, 15000, ['nabati ahh long cheese', 'nabati ahh long chese']],
    ['Roma Malkist Keju Manis Renceng', 9273, 15000], ['Roma Malkist Original Renceng', 9273, 15000],
    ['Kacang Garuda Roast Renceng Bawang', 9223, 14000], ['Kacang Garuda Roast Renceng Pedas', 9223, 14000],
    ['Momogi Caramel', 8148, 17000], ['Momogi Rendang', 8148, 17000],
    ['Momogi Jagung Pedas', 8148, 17000], ['Momogi Seaweed', 8148, 17000],
    ['Nextar Brownis SP', 18523, 23000],
    ['Momogi Truffle', 9000, 17000], ['Momogi Soto Ayam', 9000, 17000],
    ['Ciki Chuba Balado', 19346, 23000, ['chuba balado']],
    ['Ciki Chuba Keju', 19346, 23000, ['chuba keju']],
    ['SaltCheese', 10505, 15000, ['salt cheese']],
    ['Mie Shorr Ayam Panggang', 18000, 23000, ['mie shorr']],
    ['NoriGo Pedas', 22000, 25000, ['norigo', 'nori renceng']],
    ['Nabati Waffer Coklat', 9000, 15000, ['nabati wafer coklat']],
    ['Dilan Matcha', 22000, 25000], ['Nextar Chocopie', 22000, 25000],
    ['Stick Biscuite Nissin', 9000, 14000, ['stick biscuit nissin']],
    ['Soba Baldo', 9000, 13000, ['soba balado']],
    ['Mie Lidi (25pcs)', 10000, 20000, ['mie lidi']],
    ['Kripik Kaca', 10000, 11000],
    ['Makaroni Pedas Daun Jeruk 175 Grm', 7964, 8000, ['makaroni pedas daun jeruk']],
    ['Makaroni Ulir 175Grm', 8234, 8000, ['makaroni ulir']],
    ['Krupuk Seblak', 6191, 8000], ['Apetito Snack Stik', 18000, 20000],
    ['Basreng Daun Jeruk 175Grm', 6000, 8000, ['basreng daun jeruk']],
    ['Nextar Chocopie Staw', 22000, 25000, ['nextar chocopie straw', 'nextar chocopie strawberry']],
    ['Chupacups', 22000, 25000, ['chupa chups', 'chupacup']],
    ['Fruta Gummy', 11000, 16000], ['Popmie Biasa Kuah', 4375, 5500],
    ['Makaroni Bantet 1Kg', 27788, 35000], ['Seblak Rafael', 19799, 25000],
    ['Arden Blueberry', 22000, 25000], ['Floaty', 10000, 12000],
    ['Good Time', 22000, 25000], ['Caca', 18000, 23000], ['Cannonball', 11000, 20000],
    ['Bonita', 22000, 25000], ['Oreo Softcake', 22000, 25000], ['OMG Snack', 18000, 28000],
    ['Marie Gold', 22000, 25000],
    ['Makaroni Naruto (6pcs)', 10000, 12000, ['makaroni naruto']],
    ['Roti Aoka', 9000, 13000],
    ['Le Mineral 1500ml Agen Mampang', 62000, 70000], ['Le Mineral 600ml Agen Mampang', 52000, 65000],
    ['Cannonball Big Size', 22000, 26000],
    ['Popmie Biasa Kuah Mix 1 Karton 24PCs', 108000, 130000, ['popmie biasa kuah mix', 'popmie 1 karton 24pcs']],
    ['Nice Tissu', 5805, 6500, ['nice tissue']]
].map(([name, buy, sell, aliases]) => (aliases ? { name, buy, sell, aliases } : { name, buy, sell }));

function getCanonicalMasterPrice(name) {
    if (!name) return null;
    const norm = s => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');
    const clean = String(name).trim().toLowerCase();
    const cleanNorm = norm(clean);
    return CANONICAL_MASTER_CATALOG.find(i => i.name.toLowerCase() === clean)
        || CANONICAL_MASTER_CATALOG.find(i => norm(i.name) === cleanNorm)
        || CANONICAL_MASTER_CATALOG.find(i => (i.aliases || []).some(a => a.toLowerCase() === clean || norm(a) === cleanNorm))
        || CANONICAL_MASTER_CATALOG.find(i => { const n = norm(i.name); return cleanNorm.includes(n) || n.includes(cleanNorm); })
        || null;
}

function selfHealMasterDataPrices() {
    if (typeof masterData === 'undefined' || !Array.isArray(masterData)) return false;
    let modified = false;
    masterData.forEach(m => {
        if (!m.buy || Number(m.buy) <= 0) {
            const canonical = getCanonicalMasterPrice(m.name);
            if (canonical && canonical.buy > 0) {
                m.buy = canonical.buy;
                if (!m.sell || Number(m.sell) <= 0) m.sell = canonical.sell;
                modified = true;
            }
        }
    });
    return modified;
}

// =========================================================================
// SMART PROFIT & COST RESOLUTION (FINANCIAL RECOGNITION ENGINE)
// =========================================================================
function getEffectiveTrxModal(t) {
    if (!t) return 0;
    const isNegative = (Number(t.qty) < 0) || Boolean(t.isReturn);
    const qty = Math.abs(Number(t.qty) || 0);
    const extraCost = Math.abs(Number(t.extraCost) || 0);

    // 1. Jika totalModal sudah tercatat valid dan != 0
    const recordedModal = Number(t.totalModal);
    if (!isNaN(recordedModal) && recordedModal !== 0) {
        return isNegative ? -Math.abs(recordedModal) : Math.abs(recordedModal);
    }

    // 2. Tentukan harga beli satuan (unitBuy)
    let unitBuy = Number(t.buy || t.buy_price || 0);

    // 3. Fallback: Lookup ke repackData jika transaksi berasal dari batch Repack
    if (unitBuy <= 0 && t.source === 'Repack' && t.batch && typeof repackData !== 'undefined' && Array.isArray(repackData)) {
        const rItem = repackData.find(r => String(r.id) === String(t.batch));
        if (rItem && Number(rItem.modal_per_pcs) > 0) {
            unitBuy = Number(rItem.modal_per_pcs);
        }
    }

    // 4. Fallback: Lookup ke masterData berdasarkan nama item & sumber
    if (unitBuy <= 0 && t.itemName && typeof masterData !== 'undefined' && Array.isArray(masterData)) {
        const cleanName = String(t.itemName).trim().toLowerCase();
        const mItem = masterData.find(m => m.name && String(m.name).trim().toLowerCase() === cleanName && (!t.source || m.source === t.source))
                   || masterData.find(m => m.name && String(m.name).trim().toLowerCase() === cleanName);
        if (mItem && Number(mItem.buy) > 0) {
            unitBuy = Number(mItem.buy);
        }
    }

    // 5. Fallback ke CANONICAL_MASTER_CATALOG resmi spreadsheet
    if (unitBuy <= 0 && t.itemName) {
        const canonical = getCanonicalMasterPrice(t.itemName);
        if (canonical && canonical.buy > 0) {
            unitBuy = canonical.buy;
        }
    }

    if (unitBuy > 0 || extraCost > 0) {
        const base = (unitBuy * (qty || 1)) + extraCost;
        return isNegative ? -base : base;
    }

    return 0;
}

function getEffectiveTrxUnitProfit(t) {
    if (!t) return 0;
    const qty = Math.abs(Number(t.qty) || 0) || 1;
    const isNegative = (Number(t.qty) < 0) || Boolean(t.isReturn);

    // 1. Jika profitPerItem sudah tercatat valid dan bukan 0
    const recordedProfit = Number(t.profitPerItem);
    if (!isNaN(recordedProfit) && recordedProfit !== 0) {
        return isNegative ? -Math.abs(recordedProfit) : recordedProfit;
    }

    const sellUnit = Number(t.sell || t.sell_price || 0) || (Math.abs(Number(t.totalSell) || 0) / qty);
    let unitBuy = Number(t.buy || t.buy_price || 0);

    if (unitBuy <= 0) {
        if (t.source === 'Repack' && t.batch && typeof repackData !== 'undefined' && Array.isArray(repackData)) {
            const rItem = repackData.find(r => String(r.id) === String(t.batch));
            if (rItem && Number(rItem.modal_per_pcs) > 0) unitBuy = Number(rItem.modal_per_pcs);
        }
    }
    if (unitBuy <= 0 && t.itemName && typeof masterData !== 'undefined' && Array.isArray(masterData)) {
        const cleanName = String(t.itemName).trim().toLowerCase();
        const mItem = masterData.find(m => m.name && String(m.name).trim().toLowerCase() === cleanName && (!t.source || m.source === t.source))
                   || masterData.find(m => m.name && String(m.name).trim().toLowerCase() === cleanName);
        if (mItem && Number(mItem.buy) > 0) unitBuy = Number(mItem.buy);
    }
    if (unitBuy <= 0 && t.itemName) {
        const canonical = getCanonicalMasterPrice(t.itemName);
        if (canonical && canonical.buy > 0) unitBuy = canonical.buy;
    }

    if (sellUnit > 0 && unitBuy > 0) {
        const diff = sellUnit - unitBuy;
        return isNegative ? -diff : diff;
    }

    return 0;
}

function getEffectiveTrxProfit(t) {
    if (!t) return 0;
    const qty = Math.abs(Number(t.qty) || 0) || 1;
    const isNegative = (Number(t.qty) < 0) || Boolean(t.isReturn);
    const extraCost = Math.abs(Number(t.extraCost) || 0);

    // 1. Utamakan invarian akuntansi (Total Jual - Total Modal Efektif yang sudah mencakup extraCost)
    const effModal = getEffectiveTrxModal(t);
    const totalSell = Number(t.totalSell) || ((Number(t.sell || t.sell_price || 0)) * (Number(t.qty) || 1));
    if (effModal !== 0 && totalSell !== 0) {
        return totalSell - effModal;
    }

    // 2. Fallback dari unitProfit bila modal belum tercatat & tak ada di katalog
    const unitProfit = getEffectiveTrxUnitProfit(t);
    if (unitProfit !== 0) {
        const raw = (unitProfit * qty) - extraCost;
        return isNegative ? -Math.abs(raw) : raw;
    }

    // 3. Khusus jasa murni / fee ongkir tanpa modal fisik (source: Jasa / nama mengandung Jasa)
    const isPureService = t.source === 'Jasa' || (t.itemName && /jasa|titip|ongkir|fee|service/i.test(t.itemName));
    if (isPureService && t.status === 'Lunas' && totalSell !== 0) {
        const netRevenue = Math.abs(totalSell) - extraCost;
        return isNegative ? -netRevenue : netRevenue;
    }

    return 0;
}

// =========================================================================
// NUMBER FLOW ROLLING DIGIT ENGINE (DETAILS.SO / BARVIAN ARCHITECTURE)
// Smooth continuous numeric transitions with Apple spring physics & tabular-nums
// =========================================================================
function renderNumberFlow(el, targetVal, options = {}) {
    if (!el) return;

    const prefix = options.prefix !== undefined ? options.prefix : 'Rp ';
    const suffix = options.suffix || '';
    const duration = options.duration || 600;

    // Handle non-numeric text like '*** (Rahasia)'
    if (typeof targetVal === 'string' && isNaN(Number(targetVal))) {
        el.innerText = targetVal;
        delete el._numberFlowCurrent;
        return;
    }

    const num = Math.round(Number(targetVal) || 0);
    const isNegative = num < 0;
    const absNum = Math.abs(num);
    const formattedStr = absNum.toLocaleString('id-ID');
    const fullPrefix = isNegative ? (prefix === 'Rp ' ? '-Rp ' : '-' + prefix) : prefix;
    const fullText = fullPrefix + formattedStr + suffix;

    // Headless / Node vm mock fallback (for test.js compatibility)
    if (typeof el.setAttribute !== 'function' || typeof document === 'undefined' || typeof document.createElement !== 'function' || !el.classList) {
        el.innerText = fullText;
        el._numberFlowCurrent = num;
        return;
    }

    // Set accessibility label
    el.setAttribute('aria-label', fullText);

    // Respect user motion preferences
    const prefersReducedMotion = typeof window !== 'undefined' &&
        window.matchMedia &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) {
        el.innerText = fullText;
        el._numberFlowCurrent = num;
        return;
    }

    // Tokenize characters from right to left (positional ranking)
    const chars = formattedStr.split('');
    const tokens = [];
    let digitRank = 0;
    let symbolRank = 0;

    for (let i = chars.length - 1; i >= 0; i--) {
        const ch = chars[i];
        if (ch >= '0' && ch <= '9') {
            tokens.unshift({
                type: 'digit',
                char: ch,
                digit: parseInt(ch, 10),
                key: 'd_' + digitRank,
                rank: digitRank
            });
            digitRank++;
        } else {
            tokens.unshift({
                type: 'symbol',
                char: ch,
                key: 's_' + symbolRank,
                rank: symbolRank
            });
            symbolRank++;
        }
    }

    // Check if container already has number-flow structure
    let root = el.querySelector('.number-flow-root');
    const isFirstRender = !root;

    if (!root) {
        el.innerHTML = '';
        root = document.createElement('span');
        root.className = 'number-flow-root inline-flex items-baseline select-none';
        root.setAttribute('aria-hidden', 'true');
        el.appendChild(root);
    }

    // Update or create prefix
    let prefixEl = root.querySelector('.number-flow-prefix');
    if (!prefixEl) {
        prefixEl = document.createElement('span');
        prefixEl.className = 'number-flow-prefix inline-block shrink-0';
        root.insertBefore(prefixEl, root.firstChild);
    }
    prefixEl.textContent = fullPrefix;

    // Update or create suffix (if any)
    let suffixEl = root.querySelector('.number-flow-suffix');
    if (suffix) {
        if (!suffixEl) {
            suffixEl = document.createElement('span');
            suffixEl.className = 'number-flow-suffix inline-block shrink-0';
            root.appendChild(suffixEl);
        }
        suffixEl.textContent = suffix;
    } else if (suffixEl) {
        suffixEl.remove();
    }

    // Map existing token elements by key
    const existingMap = new Map();
    root.querySelectorAll('[data-nf-key]').forEach(node => {
        existingMap.set(node.getAttribute('data-nf-key'), node);
    });

    const newElements = [];
    const digitHeightEm = 1.25;

    tokens.forEach((token, idx) => {
        let tokenEl = existingMap.get(token.key);

        if (token.type === 'symbol') {
            if (!tokenEl) {
                tokenEl = document.createElement('span');
                tokenEl.className = 'number-flow-symbol inline-block shrink-0';
                tokenEl.setAttribute('data-nf-key', token.key);
                tokenEl.textContent = token.char;
            } else {
                tokenEl.textContent = token.char;
                existingMap.delete(token.key);
            }
            newElements.push(tokenEl);
        } else {
            // Digit token
            const targetY = - (token.digit * digitHeightEm);
            const delayMs = Math.min(180, (tokens.length - 1 - idx) * 20); // subtle stagger from right

            if (!tokenEl) {
                // Create new digit box & ribbon
                tokenEl = document.createElement('span');
                tokenEl.className = 'number-flow-digit-box inline-block overflow-hidden relative shrink-0';
                tokenEl.setAttribute('data-nf-key', token.key);
                tokenEl.style.height = `${digitHeightEm}em`;
                tokenEl.style.lineHeight = `${digitHeightEm}em`;
                tokenEl.style.width = '1ch';
                tokenEl.style.verticalAlign = 'baseline';

                const ribbon = document.createElement('span');
                ribbon.className = 'number-flow-ribbon flex flex-col will-change-transform';
                // Fluid entrance: start at 0 and roll to target position
                ribbon.style.transform = 'translate3d(0, 0, 0)';
                ribbon.style.transition = `transform ${duration}ms cubic-bezier(0.16, 1, 0.3, 1) ${delayMs}ms`;

                for (let d = 0; d <= 9; d++) {
                    const digitSpan = document.createElement('span');
                    digitSpan.className = 'number-flow-digit inline-block text-center';
                    digitSpan.style.height = `${digitHeightEm}em`;
                    digitSpan.style.lineHeight = `${digitHeightEm}em`;
                    digitSpan.style.width = '1ch';
                    digitSpan.textContent = String(d);
                    ribbon.appendChild(digitSpan);
                }

                tokenEl.appendChild(ribbon);

                // Animate into target position on next frame
                if (typeof requestAnimationFrame === 'function') {
                    requestAnimationFrame(() => {
                        ribbon.style.transform = `translate3d(0, ${targetY}em, 0)`;
                    });
                } else {
                    ribbon.style.transform = `translate3d(0, ${targetY}em, 0)`;
                }
            } else {
                // Existing digit box: update ribbon transform
                const ribbon = tokenEl.querySelector('.number-flow-ribbon');
                if (ribbon) {
                    ribbon.style.transition = `transform ${duration}ms cubic-bezier(0.16, 1, 0.3, 1) ${delayMs}ms`;
                    ribbon.style.transform = `translate3d(0, ${targetY}em, 0)`;
                }
                existingMap.delete(token.key);
            }
            newElements.push(tokenEl);
        }
    });

    // Remove any leftover columns that are no longer part of the number
    existingMap.forEach(orphanEl => {
        orphanEl.style.transition = 'opacity 250ms ease, transform 250ms ease, width 250ms ease';
        orphanEl.style.opacity = '0';
        orphanEl.style.width = '0';
        orphanEl.style.overflow = 'hidden';
        setTimeout(() => orphanEl.remove(), 260);
    });

    // Reorder/insert newElements inside root between prefix and suffix
    const refNode = suffixEl || null;
    newElements.forEach(node => {
        root.insertBefore(node, refNode);
    });

    el._numberFlowCurrent = num;
}

if (typeof window !== 'undefined') {
    window.SnackLoop = window.SnackLoop || {};
    window.SnackLoop.AppleMotion = AppleMotion;
    window.SnackLoop.CANONICAL_MASTER_CATALOG = CANONICAL_MASTER_CATALOG;
    window.SnackLoop.getCanonicalMasterPrice = getCanonicalMasterPrice;
    window.SnackLoop.selfHealMasterDataPrices = selfHealMasterDataPrices;
    window.SnackLoop.getEffectiveTrxModal = getEffectiveTrxModal;
    window.SnackLoop.getEffectiveTrxUnitProfit = getEffectiveTrxUnitProfit;
    window.SnackLoop.getEffectiveTrxProfit = getEffectiveTrxProfit;
    window.SnackLoop.renderNumberFlow = renderNumberFlow;
    window.renderNumberFlow = renderNumberFlow;
    if (typeof validateSessionTTL !== 'undefined') {
        window.SnackLoop.validateSessionTTL = validateSessionTTL;
    }
}


// --- [MODULE: 04-outbox.js] ---
// ======================= MODERN INDEXEDDB STORAGE & AUDIT TRAIL ENGINE ======================= //
const DB_NAME = 'snackloop_erp_db';
const DB_VERSION = 1;
let dbPromise = null;

function getIndexedDB() {
    if (!window.indexedDB) return null;
    if (dbPromise) return dbPromise;

    dbPromise = new Promise((resolve) => {
        try {
            const req = indexedDB.open(DB_NAME, DB_VERSION);
            req.onupgradeneeded = (e) => {
                const db = e.target.result;
                if (!db.objectStoreNames.contains('keyval')) {
                    db.createObjectStore('keyval');
                }
                if (!db.objectStoreNames.contains('audit_logs')) {
                    const auditStore = db.createObjectStore('audit_logs', { keyPath: 'id' });
                    auditStore.createIndex('timestamp', 'timestamp', { unique: false });
                    auditStore.createIndex('action', 'action', { unique: false });
                    auditStore.createIndex('user', 'user', { unique: false });
                }
                if (!db.objectStoreNames.contains('snapshots')) {
                    db.createObjectStore('snapshots', { keyPath: 'date' });
                }
            };
            req.onsuccess = () => resolve(req.result);
            req.onerror = (e) => {
                console.warn("[IndexedDB] Gagal membuka database:", e);
                resolve(null);
            };
        } catch(err) {
            console.warn("[IndexedDB] Exception membuka database:", err);
            resolve(null);
        }
    });

    return dbPromise;
}

async function idbGet(key) {
    const db = await getIndexedDB();
    if (!db) {
        try { return JSON.parse(localStorage.getItem(key)); } catch(e) { return null; }
    }
    return new Promise((resolve) => {
        try {
            const tx = db.transaction('keyval', 'readonly');
            const store = tx.objectStore('keyval');
            const req = store.get(key);
            req.onsuccess = () => resolve(req.result !== undefined ? req.result : null);
            req.onerror = () => resolve(null);
        } catch(e) {
            resolve(null);
        }
    });
}

async function idbSet(key, val) {
    const db = await getIndexedDB();
    if (!db) {
        try { localStorage.setItem(key, JSON.stringify(val)); } catch(e) {}
        return true;
    }
    return new Promise((resolve) => {
        try {
            const tx = db.transaction('keyval', 'readwrite');
            const store = tx.objectStore('keyval');
            store.put(val, key);
            tx.oncomplete = () => resolve(true);
            tx.onerror = () => resolve(false);
        } catch(e) {
            resolve(false);
        }
    });
}

// ----------------- AUDIT TRAIL LOGGING & STORAGE ----------------- //
async function idbAddAuditLog(logEntry) {
    const db = await getIndexedDB();
    if (!db) {
        try {
            const list = JSON.parse(localStorage.getItem('snackloop_audit_logs') || '[]');
            list.unshift(logEntry);
            if (list.length > 200) list.pop();
            localStorage.setItem('snackloop_audit_logs', JSON.stringify(list));
        } catch(e) {}
        return true;
    }
    return new Promise((resolve) => {
        try {
            const tx = db.transaction('audit_logs', 'readwrite');
            const store = tx.objectStore('audit_logs');
            store.put(logEntry);
            tx.oncomplete = () => resolve(true);
            tx.onerror = () => resolve(false);
        } catch(e) {
            resolve(false);
        }
    });
}

async function idbGetAuditLogs(limit = 300) {
    const db = await getIndexedDB();
    if (!db) {
        try { return JSON.parse(localStorage.getItem('snackloop_audit_logs') || '[]'); } catch(e) { return []; }
    }
    return new Promise((resolve) => {
        try {
            const tx = db.transaction('audit_logs', 'readonly');
            const store = tx.objectStore('audit_logs');
            const req = store.openCursor(null, 'prev');
            const logs = [];
            req.onsuccess = (e) => {
                const cursor = e.target.result;
                if (cursor && logs.length < limit) {
                    logs.push(cursor.value);
                    cursor.continue();
                } else {
                    resolve(logs);
                }
            };
            req.onerror = () => resolve([]);
        } catch(e) {
            resolve([]);
        }
    });
}

async function logAuditActivity(action, target, details, prevVal = null, newVal = null) {
    const now = new Date();
    const logItem = {
        id: 'aud_' + Date.now() + '_' + Math.random().toString(36).substring(2, 6),
        timestamp: now.toISOString(),
        displayTime: now.toLocaleString('id-ID', { dateStyle: 'short', timeStyle: 'medium' }),
        user: currentUser || 'system',
        role: currentRole || 'operator',
        action: action,
        target: String(target || '-'),
        details: String(details || ''),
        prevVal: prevVal,
        newVal: newVal
    };

    auditLogData.unshift(logItem);
    if (auditLogData.length > 500) auditLogData.pop();

    await idbAddAuditLog(logItem);

    // Kirim mutasi ke Supabase audit_logs sesuai skema SQL (tanpa id string untuk kolom BIGINT IDENTITY)
    dispatchOutboxMutation('audit_logs', 'insert', {
        timestamp: logItem.timestamp,
        user: logItem.user,
        role: logItem.role,
        action: logItem.action,
        target: logItem.target,
        details: logItem.details
    });

    if (typeof renderAuditLogsTable === 'function') {
        renderAuditLogsTable();
    }
}

// ----------------- SNAPSHOT ENGINE (DISASTER RECOVERY) ----------------- //
async function checkAndCreateDailySnapshot() {
    const today = getLocalDateStr();
    const lastSnapDate = localStorage.getItem('snackloop_last_snapshot_date');
    if (lastSnapDate === today) return;

    await createDailySnapshot(today);
}

async function createDailySnapshot(dateKey = null) {
    const key = dateKey || getLocalDateStr();
    try {
        const jData = typeof jastipData !== 'undefined' ? jastipData : [];
        const snapshotPayload = {
            date: key,
            createdAt: new Date().toISOString(),
            displayDate: new Date().toLocaleString('id-ID', { dateStyle: 'full', timeStyle: 'short' }),
            itemCount: Object.values(transactionData).reduce((acc, curr) => acc + (curr ? curr.length : 0), 0),
            data: { agentData, masterData, customerData, repackData, transactionData, expenseData, invoiceData, priceHistoryData, returnData, userData, jastipData: jData }
        };

        const db = await getIndexedDB();
        if (db) {
            const tx = db.transaction('snapshots', 'readwrite');
            const store = tx.objectStore('snapshots');
            store.put(snapshotPayload);
            tx.oncomplete = () => {
                localStorage.setItem('snackloop_last_snapshot_date', key);
                pruneOldSnapshots(db);
                if (typeof renderSnapshotListUI === 'function') renderSnapshotListUI();
            };
        }
    } catch(e) {
        console.warn("[Snapshot] Warning:", e);
    }
}

async function checkAndTriggerAutoSnapshot() {
    try {
        const today = typeof getLocalDateStr === 'function' ? getLocalDateStr() : new Date().toISOString().slice(0, 10);
        const lastDate = localStorage.getItem('snackloop_last_snapshot_date');
        if (lastDate !== today) {
            await createDailySnapshot(today);
            console.info(`[AutoBackup] Snapshot harian otomatis (${today}) berhasil dicadangkan ke IndexedDB.`);
        }
    } catch(e) {
        console.warn("[AutoBackup] Gagal membuat snapshot otomatis:", e);
    }
}

async function pruneOldSnapshots(db) {
    try {
        const tx = db.transaction('snapshots', 'readwrite');
        const store = tx.objectStore('snapshots');
        const req = store.getAllKeys();
        req.onsuccess = () => {
            const keys = req.result || [];
            if (keys.length > 7) {
                keys.sort();
                const toDelete = keys.slice(0, keys.length - 7);
                toDelete.forEach(k => store.delete(k));
            }
        };
    } catch(e) {}
}

async function listDailySnapshots() {
    const db = await getIndexedDB();
    if (!db) return [];
    return new Promise((resolve) => {
        try {
            const tx = db.transaction('snapshots', 'readonly');
            const store = tx.objectStore('snapshots');
            const req = store.getAll();
            req.onsuccess = () => {
                const list = req.result || [];
                list.sort((a, b) => (b.date > a.date ? 1 : -1));
                resolve(list);
            };
            req.onerror = () => resolve([]);
        } catch(e) {
            resolve([]);
        }
    });
}

async function restoreDailySnapshot(dateKey) {
    if (currentRole !== 'super_admin') {
        return showNotification("Akses Ditolak", "Hanya Super Admin / Owner yang dapat memulihkan snapshot.", "error");
    }
    showConfirmModal("Konfirmasi Pemulihan Database", `Pulihkan seluruh database sistem ke snapshot tanggal ${dateKey}? Perubahan setelah tanggal ini akan ditimpa.`, async () => {
        const db = await getIndexedDB();
        if (!db) return showNotification("Gagal", "Database IndexedDB tidak tersedia.", "error");

        const tx = db.transaction('snapshots', 'readonly');
        const store = tx.objectStore('snapshots');
        const req = store.get(dateKey);

        req.onsuccess = async () => {
            const snap = req.result;
            if (!snap || !snap.data) {
                return showNotification("Gagal", "Data snapshot tidak ditemukan.", "error");
            }

            applyStateBundle(snap.data);

            await saveCacheToLocal(true);
            localStorage.setItem('snackloop_pending_restore_sync', String(Date.now()));
            syncRestoredStateToCloud();
            refreshAllViews();

            logAuditActivity('DATA_RESTORE', `Snapshot ${dateKey}`, `Memulihkan database dari snapshot otomatis tanggal ${dateKey}`);
            showNotification("Berhasil", `Sistem berhasil dipulihkan ke kondisi snapshot ${dateKey}!`, "success");
        };
    });
}

async function syncRestoredStateToCloud() {
    if (!navigator.onLine || typeof supabaseClient === 'undefined' || !supabaseClient) return;
    try {
        const tasks = [];
        if (Array.isArray(agentData) && agentData.length > 0) {
            tasks.push(supabaseClient.from('agents').upsert(agentData.map(a => ({ id: a.id, name: a.name }))));
        }
        if (Array.isArray(masterData) && masterData.length > 0) {
            tasks.push(supabaseClient.from('master').upsert(masterData.map(m => ({
                id: m.id, name: m.name, source: m.source, buy: m.buy, sell: m.sell
            }))));
        }
        if (Array.isArray(customerData) && customerData.length > 0) {
            tasks.push(supabaseClient.from('customers').upsert(customerData.map(c => ({
                id: c.id, name: c.name, phone: c.phone
            }))));
        }
        if (Array.isArray(repackData) && repackData.length > 0) {
            tasks.push(supabaseClient.from('repack').upsert(repackData));
        }
        if (Array.isArray(expenseData) && expenseData.length > 0) {
            tasks.push(supabaseClient.from('expenses').upsert(expenseData.map(e => ({
                id: e.id, date: e.date, description: e.description, amount: e.amount
            }))));
        }
        if (Array.isArray(invoiceData) && invoiceData.length > 0) {
            tasks.push(supabaseClient.from('invoices').upsert(invoiceData));
        }
        if (Array.isArray(returnData) && returnData.length > 0) {
            tasks.push(supabaseClient.from('returns').upsert(returnData));
        }
        if (typeof jastipData !== 'undefined' && Array.isArray(jastipData) && jastipData.length > 0) {
            tasks.push(supabaseClient.from('jastip_orders').upsert(jastipData.map(({ profitPerItem, ...rest }) => rest)));
        }
        const flatTrx = getAllTransactions().map(t => ({
            id: t.id,
            month_key: t.monthKey || getCurrentMonthKey(new Date((t.date || getLocalDateStr()) + 'T00:00:00')),
            date: t.date,
            customer: t.customer,
            item_name: t.itemName || t.item || '',
            source: t.source,
            qty: t.qty,
            batch: t.batch || '-',
            buy: t.buy,
            buy_price: t.buy,
            extra_cost: t.extraCost || 0,
            extra_cost_note: t.extraCostNote || '-',
            total_modal: t.totalModal,
            sell: t.sell,
            sell_price: t.sell,
            total_sell: t.totalSell,
            status: t.status,
            profit: (Number(t.profitPerItem) || 0) * (Number(t.qty) || 1),
            profit_per_item: t.profitPerItem,
            notes: t.notes || '-',
            ...(t.dueDate ? { due_date: t.dueDate } : {})
        }));
        if (flatTrx.length > 0) {
            tasks.push(supabaseClient.from('transactions').upsert(flatTrx));
        }
        await Promise.allSettled(tasks);
        localStorage.removeItem('snackloop_pending_restore_sync');
    } catch (err) {
        console.warn("[RestoreSync] Gagal menyinkronkan pemulihan ke cloud:", err);
    }
}

// ----------------- LOCAL / INDEXEDDB CACHING (OPTIMIZED & DEBOUNCED) ----------------- //
let _saveCacheTimer = null;
let _pendingSavePromise = null;

function saveCacheToLocal(immediate = false) {
    if (immediate) {
        if (_saveCacheTimer) {
            clearTimeout(_saveCacheTimer);
            _saveCacheTimer = null;
        }
        return _executeSaveCache(true);
    }

    if (!_saveCacheTimer) {
        _pendingSavePromise = new Promise(resolve => {
            _saveCacheTimer = setTimeout(() => {
                _saveCacheTimer = null;
                resolve(_executeSaveCache(false));
            }, 120);
        });
    }
    return _pendingSavePromise;
}

function _executeSaveCache(forceSync = false) {
    const isSuperAdmin = currentRole === 'super_admin';
    const jData = typeof jastipData !== 'undefined' ? jastipData : [];

    // P1: Proteksi Keamanan Cache Lokal untuk Role Non-Admin
    // Mencegah harga modal, laba bersih, dan biaya operasional tersimpan di storage klien non-admin
    const safeExpData = isSuperAdmin ? expenseData : [];
    let safeTrxData = transactionData;
    let safeMasterData = masterData;
    let safeRepackData = repackData;

    if (!isSuperAdmin) {
        safeTrxData = {};
        for (const k in transactionData) {
            safeTrxData[k] = (transactionData[k] || []).map(t => ({
                ...t,
                buy: 0,
                totalModal: 0,
                profitPerItem: 0
            }));
        }
        safeMasterData = (masterData || []).map(m => ({ ...m, buy: 0 }));
        safeRepackData = (repackData || []).map(r => ({ ...r, modal_per_pcs: 0 }));
    }

    const cacheObj = { 
        agentData, 
        masterData: safeMasterData, 
        customerData, 
        repackData: safeRepackData, 
        transactionData: safeTrxData, 
        expenseData: safeExpData, 
        invoiceData, 
        priceHistoryData: isSuperAdmin ? priceHistoryData : [], 
        returnData, 
        userData: isSuperAdmin ? userData : (currentUser ? [{ username: currentUser, role: currentRole }] : []), 
        jastipData: jData,
        stockMovementsData: typeof stockMovementsData !== 'undefined' ? stockMovementsData : [],
        purchaseOrderData: typeof purchaseOrderData !== 'undefined' ? purchaseOrderData : [],
        invoicePaymentsData: typeof invoicePaymentsData !== 'undefined' ? invoicePaymentsData : [],
        masterBatchesData: typeof masterBatchesData !== 'undefined' ? masterBatchesData : []
    };

    // 1. Asinkron ke IndexedDB (Kapasitas Besar & Non-Blocking)
    const p = idbSet('snackloop_cache_v2', cacheObj).catch(err => {
        console.warn("[Storage] idbSet warn:", err);
    });

    // 2. Mirror ringan ke localStorage menggunakan idle callback agar tidak menjeda UI thread
    // Jika forceSync === true (saat event beforeunload), tulis sinkron seketika agar cache tidak terputus
    const saveToLocalStorage = () => {
        try {
            const jsonStr = JSON.stringify(cacheObj);
            if (jsonStr.length < 2500000) {
                localStorage.setItem('snackloop_cache', jsonStr);
            } else {
                localStorage.removeItem('snackloop_cache');
                localStorage.setItem('snackloop_storage_mode', 'indexeddb');
            }
        } catch(e) {
            localStorage.removeItem('snackloop_cache');
        }
    };

    if (forceSync) {
        saveToLocalStorage();
    } else if (typeof window !== 'undefined' && 'requestIdleCallback' in window) {
        window.requestIdleCallback(saveToLocalStorage, { timeout: 1000 });
    } else {
        setTimeout(saveToLocalStorage, 0);
    }

    try {
        localStorage.setItem('snackloop_last_sync_timestamp', new Date().toISOString());
        if (typeof renderAutoSyncStatusUI === 'function' && typeof document !== 'undefined' && document.getElementById('auto-sync-status-container')) {
            renderAutoSyncStatusUI();
        }
    } catch(e) {}

    return p;
}

// Flush data instan jika user menutup atau me-refresh browser
if (typeof window !== 'undefined') {
    window.addEventListener('beforeunload', () => {
        saveCacheToLocal(true);
    });
}

async function loadCacheFromLocal() {
    let data = null;

    // 1. Baca dari IndexedDB
    try {
        data = await idbGet('snackloop_cache_v2');
    } catch(e) {
        data = null;
    }

    // 2. Migrasi otomatis dari localStorage jika di IndexedDB belum ada
    if (!data) {
        try {
            const cached = localStorage.getItem('snackloop_cache');
            if (cached) {
                data = JSON.parse(cached);
                if (data) {
                    await idbSet('snackloop_cache_v2', data);
                    console.info("[Storage] Migrasi otomatis cache localStorage -> IndexedDB berhasil.");
                }
            }
        } catch(e) {}
    }

    if (data) {
        const isSuperAdmin = currentRole === 'super_admin';
        if (typeof jastipData !== 'undefined' && data.jastipData) {
            jastipData = data.jastipData;
        }
        agentData = data.agentData || [];
        masterData = (data.masterData || []).map(m => isSuperAdmin ? m : { ...m, buy: 0 });
        if (isSuperAdmin && typeof selfHealMasterDataPrices === 'function') {
            selfHealMasterDataPrices();
        }
        customerData = data.customerData || [];
        repackData = (data.repackData || []).map(r => isSuperAdmin ? r : { ...r, modal_per_pcs: 0 });
        
        transactionData = data.transactionData || {};
        if (isSuperAdmin) {
            for (const k in transactionData) {
                if (Array.isArray(transactionData[k])) {
                    transactionData[k].forEach(t => {
                        const effModal = getEffectiveTrxModal(t);
                        const effProfit = getEffectiveTrxProfit(t);
                        const effUnitProfit = getEffectiveTrxUnitProfit(t);
                        if ((!t.totalModal || Number(t.totalModal) === 0) && effModal > 0) {
                            t.totalModal = effModal;
                        }
                        if ((!t.profitPerItem || Number(t.profitPerItem) === 0) && effUnitProfit !== 0) {
                            t.profitPerItem = effUnitProfit;
                        }
                    });
                }
            }
        } else {
            for (const k in transactionData) {
                transactionData[k] = (transactionData[k] || []).map(t => ({
                    ...t,
                    buy: 0,
                    totalModal: 0,
                    profitPerItem: 0
                }));
            }
        }
        expenseData = isSuperAdmin ? (data.expenseData || []) : [];
        invoiceData = data.invoiceData || [];
        priceHistoryData = isSuperAdmin ? (data.priceHistoryData || []) : [];
        returnData = data.returnData || [];
        if (Array.isArray(data.stockMovementsData) && typeof stockMovementsData !== 'undefined') stockMovementsData = data.stockMovementsData;
        if (Array.isArray(data.purchaseOrderData) && typeof purchaseOrderData !== 'undefined') purchaseOrderData = data.purchaseOrderData;
        if (Array.isArray(data.invoicePaymentsData) && typeof invoicePaymentsData !== 'undefined') invoicePaymentsData = data.invoicePaymentsData;
        if (Array.isArray(data.masterBatchesData) && typeof masterBatchesData !== 'undefined') masterBatchesData = data.masterBatchesData;
        userData = isSuperAdmin ? (data.userData && data.userData.length > 0 ? data.userData : [
            { id: 1, username: 'admin', role: 'super_admin' }
        ]) : (currentUser ? [{ username: currentUser, role: currentRole }] : []);
    } else {
        userData = [
            { id: 1, username: 'admin', role: 'super_admin' }
        ];
    }

    // Muat riwayat audit logs
    try {
        const logs = await idbGetAuditLogs(300);
        if (logs && Array.isArray(logs) && logs.length > 0) {
            auditLogData = logs;
        }
    } catch(e) {}

    // Jalankan auto snapshot harian di background
    setTimeout(checkAndCreateDailySnapshot, 3000);

    return data;
}

// ======================= OFFLINE OUTBOX & BATCHED SYNC ENGINE ======================= //
const OUTBOX_KEY = 'snackloop_outbox';
const BATCH_CHUNK_SIZE = 50; // Kapasitas optimal bulk request PostgREST / Supabase
let _outboxMemoryQueue = null;
let _outboxSaveTimer = null;

function getOutbox() {
    if (Array.isArray(_outboxMemoryQueue)) {
        return _outboxMemoryQueue;
    }
    try {
        _outboxMemoryQueue = JSON.parse(localStorage.getItem(OUTBOX_KEY) || '[]');
        if (!Array.isArray(_outboxMemoryQueue)) _outboxMemoryQueue = [];
        return _outboxMemoryQueue;
    } catch(e) {
        _outboxMemoryQueue = [];
        return _outboxMemoryQueue;
    }
}

function saveOutbox(queue) {
    _outboxMemoryQueue = Array.isArray(queue) ? queue : [];
    if (_outboxSaveTimer) clearTimeout(_outboxSaveTimer);
    const persistFn = () => {
        try {
            localStorage.setItem(OUTBOX_KEY, JSON.stringify(_outboxMemoryQueue));
        } catch(e) {
            console.warn("Gagal menyimpan outbox ke localStorage:", e);
        }
    };
    if (typeof window !== 'undefined' && typeof window.requestIdleCallback === 'function') {
        _outboxSaveTimer = setTimeout(() => {
            window.requestIdleCallback(persistFn, { timeout: 800 });
        }, 50);
    } else {
        _outboxSaveTimer = setTimeout(persistFn, 50);
    }
    updateNetworkStatus();
}

function addToOutbox(item) {
    const queue = getOutbox();
    const queuedItem = {
        ...item,
        queueId: 'q_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
        createdAt: new Date().toISOString()
    };
    queue.push(queuedItem);
    saveOutbox(queue);
    return queuedItem;
}

function updateNetworkStatus() {
    const badgeEl = document.getElementById('sync-status-badge');
    if (!badgeEl) return;

    const outbox = getOutbox();
    const count = outbox.length;
    const online = navigator.onLine;
    const container = document.getElementById('sync-status-container');

    if (isSyncing) {
        badgeEl.className = "w-8 h-8 md:w-9 md:h-9 rounded-xl border flex items-center justify-center bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/40 dark:text-indigo-400 dark:border-indigo-800 shadow-sm cursor-pointer";
        badgeEl.innerHTML = `<i class="fa-solid fa-arrows-rotate fa-spin text-xs text-indigo-500"></i><span id="sync-status-text" class="hidden">Syncing</span>`;
        if (container) container.setAttribute('title', `Menyinkronkan ${count} data ke database cloud...`);
    } else if (!online) {
        badgeEl.className = "w-8 h-8 md:w-9 md:h-9 rounded-xl border flex items-center justify-center bg-slate-100 text-slate-700 border-slate-300 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700 shadow-sm cursor-pointer";
        badgeEl.innerHTML = `<span class="w-2 h-2 rounded-full bg-slate-500"></span><span id="sync-status-text" class="hidden">Offline</span>`;
        if (container) container.setAttribute('title', `Status: Offline (${count} data tersimpan lokal)`);
    } else if (count > 0) {
        badgeEl.className = "relative w-8 h-8 md:w-9 md:h-9 rounded-xl border flex items-center justify-center bg-amber-50 text-amber-700 border-amber-300 dark:bg-amber-950/40 dark:text-amber-400 dark:border-amber-800 shadow-sm cursor-pointer hover:bg-amber-100 transition-colors";
        badgeEl.innerHTML = `<span class="w-2 h-2 rounded-full bg-amber-500"></span><span class="absolute -top-1 -right-1 bg-amber-600 text-white rounded-full text-[9px] w-4 h-4 flex items-center justify-center font-bold">${count}</span><span id="sync-status-text" class="hidden">Pending</span>`;
        if (container) container.setAttribute('title', `Ada ${count} data tertunda sinkronisasi. Klik untuk kirim.`);
    } else {
        if (typeof _isRealtimeSubscribed !== 'undefined' && _isRealtimeSubscribed) {
            badgeEl.className = "w-8 h-8 md:w-9 md:h-9 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-center bg-slate-50 dark:bg-slate-900/60 text-emerald-600 dark:text-emerald-400 shadow-xs cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors";
            badgeEl.innerHTML = `<span class="w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-emerald-500/20"></span><span id="sync-status-text" class="hidden">Live</span>`;
            if (container) container.setAttribute('title', "Status: Online (Realtime Sync Multi-Device Aktif)");
        } else {
            badgeEl.className = "w-8 h-8 md:w-9 md:h-9 rounded-xl border flex items-center justify-center bg-slate-50 text-emerald-700 border-slate-200 dark:bg-slate-900 dark:text-emerald-400 dark:border-slate-800 shadow-sm cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors";
            badgeEl.innerHTML = `<span class="w-2 h-2 rounded-full bg-emerald-600"></span><span id="sync-status-text" class="hidden">Online</span>`;
            if (container) container.setAttribute('title', "Status: Online - Terhubung dengan Database");
        }
    }
}

function handleSyncBadgeClick() {
    const count = getOutbox().length;
    if (!navigator.onLine) {
        showNotification("Mode Offline", count > 0 ? `Ada ${count} data tersimpan lokal di perangkat ini. Otomatis terunggah saat ada sinyal internet.` : "Aplikasi sedang offline. Data lokal aman tersimpan.", "warning");
        return;
    }
    if (count > 0) {
        showNotification("Sinkronisasi", `Memproses ${count} data yang tertunda ke cloud (Batching Mode)...`, "info");
        syncOutboxQueue();
    } else {
        showNotification("Menyinkronkan", "Memperbarui data terbaru dari database cloud...", "info");
        if (typeof refreshTransactionsFromCloud === 'function') {
            refreshTransactionsFromCloud();
        } else if (typeof loadDataFromCloud === 'function') {
            loadDataFromCloud().then(() => {
                showNotification("Sukses", "Data cloud berhasil disinkronkan ke perangkat ini.", "success");
            });
        }
    }
}

// ----------------- EKSEKUTOR ATOMIK SATUAN (FALLBACK TAHAN BANTING) ----------------- //
const JASTIP_CORE_COLS = ['id', 'customer_name', 'customer_phone', 'customer_address', 'delivery_courier', 'tracking_number', 'currency', 'item_name', 'item_variant', 'item_qty', 'price_valas', 'catalog_rate', 'real_rate', 'total_selling_price', 'dp_amount', 'dp_status', 'remaining_payment', 'is_booked_to_finance', 'purchase_receipt_image', 'expiry_date_note', 'status', 'total_net_profit', 'order_date', 'created_at'];

async function insertExpenseToCloud(row) {
    const res = await supabaseClient.from('expenses').insert([row]).select();
    if (!res.error) return res;
    // Fallback jika tabel expenses cloud memakai skema (category, notes) tanpa description
    return supabaseClient.from('expenses').insert([{
        date: row.date,
        category: row.category || 'Operasional',
        amount: row.amount,
        notes: row.description || row.notes || '-'
    }]).select();
}

async function upsertJastipToCloud(row) {
    const { profitPerItem, ...clean } = row || {};
    const res = await supabaseClient.from('jastip_orders').upsert([clean]);
    if (!res.error) return res;
    // Fallback jika kolom lanjutan jastip belum dimigrasikan di Supabase
    const core = {};
    JASTIP_CORE_COLS.forEach(k => { if (clean[k] !== undefined) core[k] = clean[k]; });
    return supabaseClient.from('jastip_orders').upsert([core]);
}

async function syncInvoicePayloadToCloud(inv) {
    if (!inv) return;
    const isUpdateOp = inv.isNew === false || inv.isUpdate === true;
    if (isUpdateOp) {
        const upObj = {
            total_amount: inv.total_amount,
            status: inv.status,
            ...(inv.due_date ? { due_date: inv.due_date } : {})
        };
        const matchCol = (inv.id && !String(inv.id).startsWith('inv_')) ? 'id' : 'invoice_number';
        const matchVal = matchCol === 'id' ? inv.id : inv.invoice_number;
        let { error } = await supabaseClient.from('invoices').update(upObj).eq(matchCol, matchVal);
        if (error && upObj.due_date) {
            ({ error } = await supabaseClient.from('invoices').update({ total_amount: inv.total_amount, status: inv.status }).eq(matchCol, matchVal));
        }
        if (error) throw error;
    } else {
        const cleanRow = {
            invoice_number: inv.invoice_number,
            date: inv.date,
            customer_name: inv.customer_name,
            total_amount: inv.total_amount,
            status: inv.status,
            ...(inv.due_date ? { due_date: inv.due_date } : {}),
            ...(inv.notes ? { notes: inv.notes } : {})
        };
        let { data, error } = await supabaseClient.from('invoices').insert([cleanRow]).select();
        if (error) {
            ({ data, error } = await supabaseClient.from('invoices').insert([{
                invoice_number: inv.invoice_number,
                date: inv.date,
                customer_name: inv.customer_name,
                total_amount: inv.total_amount,
                status: inv.status
            }]).select());
        }
        if (error) throw error;
        if (data && data.length > 0 && Array.isArray(invoiceData)) {
            const localInv = invoiceData.find(i => i.invoice_number === inv.invoice_number);
            if (localInv) {
                localInv.id = data[0].id;
                saveCacheToLocal();
            }
        }
    }
}

async function syncMasterStockDeltaCloud(id, deltaQty, fallbackStockQty) {
    if (!id || typeof supabaseClient === 'undefined' || !supabaseClient) return;
    const delta = Number(deltaQty);
    if (Number.isFinite(delta) && delta !== 0 && typeof supabaseClient.rpc === 'function') {
        try {
            const { data: res, error } = await supabaseClient.rpc('adjust_master_stock', { p_master_id: Number(id), p_delta: Math.trunc(delta) });
            if (!error && res && res.success) return res;
        } catch (e) {}
    }
    if (fallbackStockQty !== undefined && fallbackStockQty !== null) {
        return supabaseClient.from('master').update({ stock_qty: fallbackStockQty }).eq('id', id);
    }
}

async function syncRepackStockDeltaCloud(id, deltaQty, fallbackRemainingQty) {
    if (!id || typeof supabaseClient === 'undefined' || !supabaseClient) return;
    const delta = Number(deltaQty);
    if (Number.isFinite(delta) && delta !== 0 && typeof supabaseClient.rpc === 'function') {
        try {
            const { data: res, error } = await supabaseClient.rpc('adjust_repack_stock', { p_repack_id: String(id), p_delta: Math.trunc(delta) });
            if (!error && res && res.success) return res;
        } catch (e) {}
    }
    if (fallbackRemainingQty !== undefined && fallbackRemainingQty !== null) {
        return supabaseClient.from('repack').update({ remaining_qty: fallbackRemainingQty }).eq('id', id);
    }
}

async function syncDailyInvoiceCloud(invSync) {
    if (!invSync || !invSync.inv || typeof supabaseClient === 'undefined' || !supabaseClient) return;
    const invObj = invSync.inv;
    const matchCol = (invObj.id && !String(invObj.id).startsWith('inv_')) ? 'id' : 'invoice_number';
    const matchVal = matchCol === 'id' ? invObj.id : invObj.invoice_number;
    if (invSync.action === 'delete') {
        await supabaseClient.from('invoices').delete().eq(matchCol, matchVal);
    } else {
        await supabaseClient.from('invoices').update({
            total_amount: invObj.total_amount,
            status: invObj.status
        }).eq(matchCol, matchVal);
    }
}

const OUTBOX_SIMPLE_ROUTES = {
    INSERT_EXPENSE: { table: 'expenses', op: 'insert' },
    INSERT_CUSTOMER: { table: 'customers', op: 'insert' },
    DELETE_CUSTOMER: { table: 'customers', op: 'delete' },
    INSERT_AGENT: { table: 'agents', op: 'insert' },
    DELETE_AGENT: { table: 'agents', op: 'delete' },
    INSERT_REPACK: { table: 'repack', op: 'insert' },
    DELETE_REPACK: { table: 'repack', op: 'delete' },
    INSERT_MASTER: { table: 'master', op: 'insert' },
    DELETE_MASTER: { table: 'master', op: 'delete' },
    DELETE_INVOICE: { table: 'invoices', op: 'delete' },
    UPSERT_JASTIP: { table: 'jastip_orders', op: 'upsert' },
    DELETE_JASTIP: { table: 'jastip_orders', op: 'delete', softFail: true },
    INSERT_RETURN: { table: 'returns', op: 'insert', unwrapData: true },
    UPDATE_RETURN: { table: 'returns', op: 'update', unwrapData: true },
    DELETE_RETURN: { table: 'returns', op: 'delete', unwrapData: true },
    INSERT_STOCK_MOVEMENT: { table: 'stock_movements', op: 'insert', unwrapData: true, softFail: true },
    INSERT_PURCHASE_ORDER: { table: 'purchase_orders', op: 'insert', unwrapData: true, softFail: true },
    UPDATE_PURCHASE_ORDER: { table: 'purchase_orders', op: 'update', unwrapData: true, softFail: true },
    DELETE_PURCHASE_ORDER: { table: 'purchase_orders', op: 'delete', softFail: true },
    INSERT_INVOICE_PAYMENT: { table: 'invoice_payments', op: 'insert', unwrapData: true, softFail: true },
    INSERT_MASTER_BATCH: { table: 'master_batches', op: 'insert', unwrapData: true, softFail: true },
    UPDATE_MASTER_BATCH: { table: 'master_batches', op: 'update', unwrapData: true, softFail: true },
    INSERT_AUDIT_LOG: { table: 'audit_logs', op: 'insert', unwrapData: true, softFail: true }
};

async function syncSingleOutboxItem(item) {
    const route = OUTBOX_SIMPLE_ROUTES[item.type];
    if (route) {
        const data = (route.unwrapData && item.payload && item.payload.data) ? item.payload.data : item.payload;
        try {
            let res;
            if (route.table === 'expenses' && route.op === 'insert') res = await insertExpenseToCloud(data);
            else if (route.table === 'jastip_orders' && route.op === 'upsert') res = await upsertJastipToCloud(data);
            else if (route.op === 'insert') res = await supabaseClient.from(route.table).insert([data]);
            else if (route.op === 'upsert') res = await supabaseClient.from(route.table).upsert([data]);
            else if (route.op === 'update') res = await supabaseClient.from(route.table).update(data).eq('id', data.id);
            else if (route.op === 'delete') {
                const delId = data.id || item.payload.id;
                if (typeof delId === 'string' && /^(inv_|trx_|exp_)/.test(delId)) return;
                res = await supabaseClient.from(route.table).delete().eq('id', delId);
            }
            if (res && res.error && !route.softFail) throw res.error;
        } catch (err) {
            if (!route.softFail) throw err;
        }
        return;
    }

    if (item.type === 'INSERT_TRANSACTION') {
        const trxRow = item.payload && (item.payload.transaction || item.payload);
        const invPayload = item.payload && item.payload.invoice;
        const repackUp = item.payload && item.payload.repackUpdate;
        const masterUp = item.payload && item.payload.masterUpdate;

        let rpcSuccess = false;
        if (trxRow) {
            try {
                const { data: rpcRes, error: rpcErr } = await supabaseClient.rpc('create_sale_transaction_atomic', {
                    p_trx: trxRow,
                    p_inv: invPayload || null,
                    p_repack_batch_id: repackUp ? repackUp.batchId : null,
                    p_repack_deduct_qty: repackUp ? (repackUp.deductQty || 0) : 0
                });
                if (!rpcErr && rpcRes && rpcRes.success) {
                    rpcSuccess = true;
                    if (masterUp && masterUp.id) {
                        await syncMasterStockDeltaCloud(masterUp.id, masterUp.deltaQty, masterUp.newStockQty);
                    }
                    const newTrxId = rpcRes.trx_id || rpcRes.new_trx_id;
                    if (newTrxId) {
                        reconcileOfflineTransactionIds([{ id: newTrxId, ...trxRow }]);
                    }
                    if (rpcRes.inv_id && invPayload?.invoice_number && Array.isArray(invoiceData)) {
                        const localInv = invoiceData.find(i => i.invoice_number === invPayload.invoice_number);
                        if (localInv) { localInv.id = rpcRes.inv_id; saveCacheToLocal(); }
                    }
                }
            } catch(e) {}
        }

        if (!rpcSuccess) {
            // Fallback REST path jika RPC belum aktif di Supabase
            if (repackUp) {
                await syncRepackStockDeltaCloud(repackUp.batchId, -(Number(repackUp.deductQty) || 0), repackUp.newRemainingQty);
            }
            if (masterUp && masterUp.id) {
                await syncMasterStockDeltaCloud(masterUp.id, masterUp.deltaQty, masterUp.newStockQty);
            }
            if (trxRow) {
                const { data: insertedTrx, error: trxErr } = await supabaseClient.from('transactions').insert([trxRow]).select();
                if (trxErr) throw trxErr;
                if (insertedTrx && insertedTrx.length > 0) {
                    reconcileOfflineTransactionIds(insertedTrx);
                }
            }
            if (invPayload) {
                await syncInvoicePayloadToCloud(invPayload);
            }
        }
    } else if (item.type === 'INSERT_BULK_TRANSACTIONS') {
        const masterUps = item.payload && Array.isArray(item.payload.masterUpdates) ? item.payload.masterUpdates : [];
        if (masterUps.length > 0) {
            await Promise.all(masterUps.map(u => syncMasterStockDeltaCloud(u.id, u.deltaQty, u.newStockQty)));
        }
        const rows = item.payload && Array.isArray(item.payload.transactions) ? item.payload.transactions : [];
        if (rows.length > 0) {
            const { data: insertedTrx, error: trxErr } = await supabaseClient.from('transactions').insert(rows).select();
            if (trxErr) throw trxErr;
            if (insertedTrx && insertedTrx.length > 0) {
                reconcileOfflineTransactionIds(insertedTrx);
            }
        }
        if (item.payload && item.payload.invoice) {
            await syncInvoicePayloadToCloud(item.payload.invoice);
        }
    } else if (item.type === 'CONSOLIDATE_DAILY_INVOICES') {
        const idsToDelete = (item.payload && Array.isArray(item.payload.idsToDelete))
            ? item.payload.idsToDelete.filter(id => !String(id).startsWith('inv_'))
            : [];
        if (idsToDelete.length > 0) {
            await supabaseClient.from('invoices').delete().in('id', idsToDelete);
        }
        const updates = (item.payload && Array.isArray(item.payload.masterInvUpdates)) ? item.payload.masterInvUpdates : [];
        const validUpdates = updates.filter(up => up && up.id && !String(up.id).startsWith('inv_'));
        if (validUpdates.length > 0) {
            await Promise.allSettled(validUpdates.map(up => 
                supabaseClient.from('invoices').update({
                    total_amount: up.total_amount,
                    status: up.status
                }).eq('id', up.id)
            ));
        }
    } else if (item.type === 'DELETE_TRANSACTION') {
        if (item.payload.source === 'Repack' && item.payload.batch) {
            const rItem = repackData.find(r => r.id === item.payload.batch);
            if (rItem) {
                await supabaseClient.from('repack')
                    .update({ remaining_qty: rItem.remaining_qty })
                    .eq('id', item.payload.batch);
            }
        }
        if (item.payload.masterRestore && item.payload.masterRestore.id) {
            await syncMasterStockDeltaCloud(item.payload.masterRestore.id, item.payload.masterRestore.deltaQty, item.payload.masterRestore.stock_qty);
        }
        if (item.payload.id && !String(item.payload.id).startsWith('trx_')) {
            const { error } = await supabaseClient.from('transactions').delete().eq('id', item.payload.id);
            if (error) throw error;
        }
        await syncDailyInvoiceCloud(item.payload.invSync);
    } else if (item.type === 'UPDATE_TRANSACTION_STATUS') {
        if (item.payload.id && !String(item.payload.id).startsWith('trx_')) {
            const upFields = { status: item.payload.status };
            if (item.payload.totalModal !== undefined) upFields.total_modal = item.payload.totalModal;
            if (item.payload.profitPerItem !== undefined) {
                upFields.profit_per_item = item.payload.profitPerItem;
            }
            if (item.payload.profit !== undefined) {
                upFields.profit = item.payload.profit;
            }
            let { error } = await supabaseClient.from('transactions').update(upFields).eq('id', item.payload.id);
            if (error) {
                ({ error } = await supabaseClient.from('transactions').update({ status: item.payload.status }).eq('id', item.payload.id));
            }
            if (error) throw error;
        }
        await syncDailyInvoiceCloud(item.payload.invSync);
    } else if (item.type === 'UPDATE_TRANSACTION') {
        if (item.payload && item.payload.id) {
            const { id: trxId, invSync, invSyncNew, repackStockPatch, masterStockPatch, ...updateData } = item.payload;
            if (!String(trxId).startsWith('trx_')) {
                const { error } = await supabaseClient.from('transactions')
                    .update(updateData)
                    .eq('id', trxId);
                if (error) throw error;
            }
            if (repackStockPatch) await syncRepackStockDeltaCloud(repackStockPatch.id, repackStockPatch.deltaQty, repackStockPatch.remaining_qty);
            if (masterStockPatch) await syncMasterStockDeltaCloud(masterStockPatch.id, masterStockPatch.deltaQty, masterStockPatch.stock_qty);
            await syncDailyInvoiceCloud(invSync);
            if (invSyncNew) await syncDailyInvoiceCloud(invSyncNew);
        }
    } else if (item.type === 'DELETE_MONTH_SHEET') {
        if (item.payload && item.payload.month_key) {
            const { error } = await supabaseClient.from('transactions').delete().eq('month_key', item.payload.month_key);
            if (error) throw error;
        }
    } else if (item.type === 'DELETE_JASTIP_FINANCE_TRX') {
        const cloudIds = (item.payload && Array.isArray(item.payload.cloudIds)) ? item.payload.cloudIds : [];
        if (cloudIds.length > 0) {
            await supabaseClient.from('transactions').delete().in('id', cloudIds);
        } else if (item.payload && item.payload.jastipId) {
            await supabaseClient.from('transactions').delete().eq('source', 'Jastip').ilike('item_name', `%[${item.payload.jastipId}]%`);
        }
    } else if (item.type === 'UPDATE_MASTER') {
        const { error } = await supabaseClient.from('master').update(item.payload.updates).eq('id', item.payload.id);
        if (error) throw error;
        if (item.payload.history) {
            await supabaseClient.from('price_history').insert([item.payload.history]);
        }
    } else if (item.type === 'UPDATE_INVOICE_PAYMENT') {
        const { invId, invoiceNumber, status, paidAmount, paymentRecord, customerName, date } = item.payload || {};
        if (paymentRecord) {
            try { await supabaseClient.from('invoice_payments').insert([paymentRecord]); } catch (e) {}
        }
        const matchCol = (invId && !String(invId).startsWith('inv_')) ? 'id' : 'invoice_number';
        const matchVal = matchCol === 'id' ? invId : invoiceNumber;
        if (matchVal) {
            const { error } = await supabaseClient.from('invoices').update({ status, paid_amount: paidAmount }).eq(matchCol, matchVal);
            if (error) {
                await supabaseClient.from('invoices').update({ status }).eq(matchCol, matchVal);
            }
        }
        if (status === 'Lunas' && customerName) {
            let trxQuery = supabaseClient.from('transactions').update({ status: 'Lunas' }).eq('customer', customerName);
            if (date) trxQuery = trxQuery.eq('date', date);
            await trxQuery;
        }
    } else if (item.type === 'UPDATE_INVOICE_PAID') {
        if (item.payload.invId && !String(item.payload.invId).startsWith('inv_')) {
            await supabaseClient.from('invoices').update({ status: 'Lunas' }).eq('id', item.payload.invId);
        } else if (item.payload.customerName && item.payload.date) {
            await supabaseClient.from('invoices').update({ status: 'Lunas' }).eq('customer_name', item.payload.customerName).eq('date', item.payload.date);
        }
        if (item.payload.customerName) {
            let trxQuery = supabaseClient.from('transactions').update({ status: 'Lunas' }).eq('customer', item.payload.customerName);
            if (item.payload.date) trxQuery = trxQuery.eq('date', item.payload.date);
            await trxQuery;
        }
    } else if (item.table && item.action) {
        if (item.action === 'insert') {
            const { error } = await supabaseClient.from(item.table).insert([item.payload]);
            if (error) throw error;
        } else if (item.action === 'update') {
            const { error } = await supabaseClient.from(item.table).update(item.payload).eq('id', item.payload.id);
            if (error) throw error;
        } else if (item.action === 'delete') {
            const { error } = await supabaseClient.from(item.table).delete().eq('id', item.payload.id);
            if (error) throw error;
        }
    }
}

// ----------------- REKONSILIASI ID TRANSAKSI OFFLINE KE CLOUD ----------------- //
function reconcileOfflineTransactionIds(insertedList) {
    if (!Array.isArray(insertedList) || insertedList.length === 0) return;
    let modified = false;
    insertedList.forEach(cloudRow => {
        for (let mk in transactionData) {
            const list = transactionData[mk];
            const localTrx = list.find(t => 
                typeof t.id === 'string' && t.id.startsWith('trx_') &&
                t.date === cloudRow.date &&
                t.customer === cloudRow.customer &&
                t.itemName === cloudRow.item_name
            );
            if (localTrx) {
                localTrx.id = cloudRow.id;
                modified = true;
            }
        }
    });
    if (modified) {
        saveCacheToLocal();
        if (typeof renderTransactionsForActiveSheet === 'function') {
            renderTransactionsForActiveSheet();
        }
    }
}

// ----------------- BATCHING MUTATION ENGINE (50x LEBIH CEPAT DI KONEKSI MOBILE) ----------------- //
async function syncBatchedItems(type, batchItems) {
    if (batchItems.length === 1) {
        await syncSingleOutboxItem(batchItems[0]);
        return;
    }

    if (type === 'INSERT_TRANSACTION') {
        // 1. Batch Repack & Master Stock Updates (akumulasi delta atomik per ID)
        const repackMap = new Map();
        const masterMap = new Map();
        batchItems.forEach(it => {
            if (it.payload && it.payload.repackUpdate) {
                const ru = it.payload.repackUpdate;
                const prev = repackMap.get(ru.batchId) || { qty: ru.newRemainingQty, delta: 0 };
                repackMap.set(ru.batchId, {
                    qty: ru.newRemainingQty,
                    delta: prev.delta - (Number(ru.deductQty) || 0)
                });
            }
            if (it.payload && it.payload.masterUpdate && it.payload.masterUpdate.id) {
                const mu = it.payload.masterUpdate;
                const prev = masterMap.get(mu.id) || { qty: mu.newStockQty, delta: 0 };
                masterMap.set(mu.id, {
                    qty: mu.newStockQty,
                    delta: prev.delta + (Number(mu.deltaQty) || 0)
                });
            }
        });
        if (repackMap.size > 0) {
            await Promise.all(
                Array.from(repackMap.entries()).map(([batchId, info]) =>
                    syncRepackStockDeltaCloud(batchId, info.delta, info.qty)
                )
            );
        }
        if (masterMap.size > 0) {
            await Promise.all(
                Array.from(masterMap.entries()).map(([mId, info]) =>
                    syncMasterStockDeltaCloud(mId, info.delta, info.qty)
                )
            );
        }

        // 2. Bulk Insert Transactions (1 HTTP POST)
        const trxRows = batchItems.map(it => it.payload && (it.payload.transaction || it.payload)).filter(Boolean);
        if (trxRows.length > 0) {
            const { data: insertedTrx, error: trxErr } = await supabaseClient.from('transactions').insert(trxRows).select();
            if (trxErr) throw trxErr;
            if (insertedTrx && insertedTrx.length > 0) {
                reconcileOfflineTransactionIds(insertedTrx);
            }
        }

        // 3. Sinkronisasi Invoices (pisah insert baru vs update existing)
        const invPayloads = batchItems.map(it => it.payload && it.payload.invoice).filter(Boolean);
        for (const inv of invPayloads) {
            await syncInvoicePayloadToCloud(inv);
        }
    } else if (OUTBOX_SIMPLE_ROUTES[type] && OUTBOX_SIMPLE_ROUTES[type].op !== 'update' && OUTBOX_SIMPLE_ROUTES[type].table !== 'expenses' && OUTBOX_SIMPLE_ROUTES[type].table !== 'jastip_orders') {
        const route = OUTBOX_SIMPLE_ROUTES[type];
        if (route.op === 'insert' || route.op === 'upsert') {
            const rows = batchItems.map(it => (route.unwrapData && it.payload && it.payload.data) ? it.payload.data : it.payload).filter(Boolean);
            const { error } = route.op === 'upsert'
                ? await supabaseClient.from(route.table).upsert(rows)
                : await supabaseClient.from(route.table).insert(rows);
            if (error && !route.softFail) throw error;
        } else if (route.op === 'delete') {
            const ids = batchItems.map(it => it.payload.id || (it.payload.data && it.payload.data.id)).filter(id => id && !(typeof id === 'string' && /^(inv_|trx_|exp_)/.test(id)));
            if (ids.length > 0) {
                const { error } = await supabaseClient.from(route.table).delete().in('id', ids);
                if (error && !route.softFail) throw error;
            }
        }
    } else if (type === 'DELETE_TRANSACTION') {
        // Kembalikan stok repack & master jika ada
        const masterRestoreMap = new Map();
        for (const it of batchItems) {
            if (it.payload && it.payload.source === 'Repack' && it.payload.batch) {
                const rItem = repackData.find(r => r.id === it.payload.batch);
                if (rItem) {
                    await supabaseClient.from('repack').update({ remaining_qty: rItem.remaining_qty }).eq('id', it.payload.batch).catch(() => {});
                }
            }
            if (it.payload && it.payload.masterRestore && it.payload.masterRestore.id) {
                masterRestoreMap.set(it.payload.masterRestore.id, it.payload.masterRestore.stock_qty);
            }
        }
        if (masterRestoreMap.size > 0) {
            await Promise.all(Array.from(masterRestoreMap.entries()).map(([id, qty]) =>
                supabaseClient.from('master').update({ stock_qty: qty }).eq('id', id)
            ));
        }
        const ids = batchItems.map(it => it.payload.id).filter(id => id && !String(id).startsWith('trx_'));
        if (ids.length > 0) {
            const { error } = await supabaseClient.from('transactions').delete().in('id', ids);
            if (error) throw error;
        }
        for (const it of batchItems) {
            if (it.payload && it.payload.invSync) await syncDailyInvoiceCloud(it.payload.invSync);
        }
    } else {
        // Tipe lain yang disparate / non-batchable (misal UPDATE_MASTER, UPDATE_INVOICE_PAID, UPDATE_RETURN)
        for (const it of batchItems) {
            await syncSingleOutboxItem(it);
        }
    }
}

async function syncOutboxQueue() {
    if (!navigator.onLine || isSyncing) return;

    // Multi-Tab Web Locks API Guard: Mencegah tab ganda mengeksekusi sinkronisasi paralel
    if (typeof navigator !== 'undefined' && navigator.locks && typeof navigator.locks.request === 'function') {
        return navigator.locks.request('snackloop_outbox_sync_lock', { ifAvailable: true }, async (lock) => {
            if (!lock) {
                return false;
            }
            return await _doSyncOutboxQueue();
        });
    }
    return await _doSyncOutboxQueue();
}

async function _doSyncOutboxQueue() {
    if (!navigator.onLine || isSyncing) return;
    const queue = getOutbox();
    if (queue.length === 0) {
        updateNetworkStatus();
        return;
    }

    isSyncing = true;
    updateNetworkStatus();

    let syncedCount = 0;
    const remainingQueue = [];
    let currentIndex = 0;

    while (currentIndex < queue.length) {
        if (!navigator.onLine) {
            for (let k = currentIndex; k < queue.length; k++) remainingQueue.push(queue[k]);
            break;
        }

        const currentType = queue[currentIndex].type;
        const batchItems = [];
        while (
            currentIndex < queue.length &&
            queue[currentIndex].type === currentType &&
            batchItems.length < BATCH_CHUNK_SIZE
        ) {
            batchItems.push(queue[currentIndex]);
            currentIndex++;
        }

        try {
            await syncBatchedItems(currentType, batchItems);
            syncedCount += batchItems.length;
        } catch (batchErr) {
            console.warn(`[OutboxBatch] Batch sinkronisasi tipe ${currentType} (${batchItems.length} item) gagal, mengaktifkan fallback item-by-item:`, batchErr);
            // Resilient Fallback: Proses item satu per satu agar data yang valid tetap terkirim
            for (const item of batchItems) {
                if (!navigator.onLine) {
                    remainingQueue.push(item);
                    continue;
                }
                try {
                    await syncSingleOutboxItem(item);
                    syncedCount++;
                } catch (singleErr) {
                    console.error("[OutboxBatch] Item gagal disinkronkan:", item, singleErr);
                    remainingQueue.push(item);
                }
            }
        }
    }

    saveOutbox(remainingQueue);
    isSyncing = false;
    updateNetworkStatus();

    if (syncedCount > 0) {
        showNotification("Sinkronisasi Selesai", `${syncedCount} data offline berhasil diunggah ke cloud (Batching Mode)!`, "success");
    }
}

async function dispatchMutation(item, asyncOnlineCall) {
    if (navigator.onLine) {
        try {
            await asyncOnlineCall();
        } catch (err) {
            console.warn("Operasi online gagal, menyimpan ke antrean outbox:", err);
            addToOutbox(item);
        }
    } else {
        addToOutbox(item);
    }
}

function dispatchOutboxMutation(table, action, payload) {
    let mutationType = null;
    if (table === 'returns') {
        if (action === 'insert') mutationType = 'INSERT_RETURN';
        else if (action === 'update') mutationType = 'UPDATE_RETURN';
        else if (action === 'delete') mutationType = 'DELETE_RETURN';
    } else if (table === 'expenses') {
        if (action === 'insert') mutationType = 'INSERT_EXPENSE';
    } else if (table === 'transactions') {
        if (action === 'insert') mutationType = 'INSERT_TRANSACTION';
    } else if (table === 'audit_logs') {
        if (action === 'insert') mutationType = 'INSERT_AUDIT_LOG';
    }

    const item = {
        id: 'outbox_' + Date.now() + '_' + Math.random().toString(36).substring(2, 7),
        type: mutationType || `GENERIC_${table.toUpperCase()}_${action.toUpperCase()}`,
        payload: payload,
        table: table,
        action: action,
        timestamp: new Date().toISOString()
    };

    return dispatchMutation(item, async () => {
        if (typeof supabaseClient === 'undefined' || !supabaseClient) {
            throw new Error('Supabase client unavailable');
        }
        if (action === 'insert') {
            const res = table === 'expenses'
                ? await insertExpenseToCloud(payload)
                : await supabaseClient.from(table).insert(Array.isArray(payload) ? payload : [payload]);
            if (res.error) throw res.error;
        } else if (action === 'update') {
            const { error } = await supabaseClient.from(table).update(payload).eq('id', payload.id);
            if (error) throw error;
        } else if (action === 'delete') {
            const { error } = await supabaseClient.from(table).delete().eq('id', payload.id);
            if (error) throw error;
        }
    });
}

// =========================================================================
// PAGE VISIBILITY API & SMART POWER SAVER ENGINE (HEMAT BATERAI KASIR)
// =========================================================================
let isAppVisible = typeof document !== 'undefined' ? !document.hidden : true;
let syncIntervalId = null;
let currentSyncIntervalMs = 30000;
let wakeLockSentinel = null;
let isEcoModeActive = false;

function setSyncInterval(ms) {
    if (syncIntervalId) clearInterval(syncIntervalId);
    currentSyncIntervalMs = ms;
    if (isAppVisible) {
        syncIntervalId = setInterval(() => {
            if (navigator.onLine && getOutbox().length > 0 && !isSyncing && isAppVisible) {
                syncOutboxQueue();
            }
        }, currentSyncIntervalMs);
    }
}

function pauseBackgroundTimers() {
    if (syncIntervalId) {
        clearInterval(syncIntervalId);
        syncIntervalId = null;
    }
    releaseScreenWakeLock();
    console.info("[PowerSaver] Tab diminimalkan / latar belakang. Interval & CPU dijeda.");
}

function resumeBackgroundTimers() {
    if (!syncIntervalId) {
        setSyncInterval(isEcoModeActive ? 60000 : 30000);
    }
    requestScreenWakeLock();
    console.info("[PowerSaver] Tab aktif kembali. Sinkronisasi dipulihkan.");
    if (navigator.onLine && getOutbox().length > 0 && !isSyncing) {
        syncOutboxQueue();
    }
}

async function requestScreenWakeLock() {
    if (typeof navigator !== 'undefined' && 'wakeLock' in navigator && isAppVisible) {
        try {
            if (!wakeLockSentinel) {
                wakeLockSentinel = await navigator.wakeLock.request('screen');
                wakeLockSentinel.addEventListener('release', () => {
                    wakeLockSentinel = null;
                });
                console.info("[PowerSaver] Screen Wake Lock aktif (Layar kasir tetap menyala saat kasir aktif).");
            }
        } catch (err) {
            console.debug("[PowerSaver] Wake Lock notice:", err.message);
        }
    }
}

async function releaseScreenWakeLock() {
    if (wakeLockSentinel) {
        try {
            await wakeLockSentinel.release();
        } catch(e) {}
        wakeLockSentinel = null;
    }
}

function applyEcoMode(enable) {
    isEcoModeActive = enable;
    if (typeof document !== 'undefined') {
        if (enable) {
            document.documentElement.classList.add('eco-mode');
            setSyncInterval(60000);
            console.info("[PowerSaver] Mode Hemat Baterai (Eco Mode) diaktifkan.");
        } else {
            document.documentElement.classList.remove('eco-mode');
            setSyncInterval(30000);
            console.info("[PowerSaver] Mode Hemat Baterai dinonaktifkan.");
        }
    }
}

async function initBatteryMonitoring() {
    if (typeof navigator !== 'undefined' && 'getBattery' in navigator) {
        try {
            const battery = await navigator.getBattery();
            const checkBattery = () => {
                if (battery.level <= 0.20 && !battery.charging) {
                    applyEcoMode(true);
                } else if (battery.charging || battery.level > 0.30) {
                    if (isEcoModeActive) applyEcoMode(false);
                }
            };
            checkBattery();
            battery.addEventListener('levelchange', checkBattery);
            battery.addEventListener('chargingchange', checkBattery);
        } catch (e) {
            console.debug("[PowerSaver] Battery status API not available or restricted.");
        }
    }
}

function initPageVisibilityAndPowerSaver() {
    setSyncInterval(30000);

    if (typeof document !== 'undefined') {
        document.addEventListener('visibilitychange', () => {
            if (document.hidden) {
                isAppVisible = false;
                pauseBackgroundTimers();
            } else {
                isAppVisible = true;
                resumeBackgroundTimers();
            }
        });
    }

    if (typeof window !== 'undefined') {
        window.addEventListener('focus', () => {
            if (!isAppVisible) {
                isAppVisible = true;
                resumeBackgroundTimers();
            }
        });

        window.addEventListener('online', () => {
            updateNetworkStatus();
            showNotification("Terhubung", "Koneksi internet terhubung kembali. Memulai sinkronisasi data...", "info");
            syncOutboxQueue();
        });

        window.addEventListener('offline', () => {
            updateNetworkStatus();
            showNotification("Terputus", "Koneksi terputus. SnackLoop beralih ke mode penyimpanan lokal.", "warning");
        });
    }

    initBatteryMonitoring();
}

// Inisialisasi otomatis jika di lingkungan browser
if (typeof window !== 'undefined') {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initPageVisibilityAndPowerSaver);
    } else {
        initPageVisibilityAndPowerSaver();
    }
}

// ======================= AUDIT TRAIL UI & EXPORT HANDLERS ======================= //
function renderAuditLogsTable() {
    const tbody = document.getElementById('audit-logs-table-body');
    const badgeEl = document.getElementById('audit-log-count-badge');
    if (!tbody) return;

    let filtered = auditLogData || [];

    // Filter Aksi
    if (currentAuditActionFilter && currentAuditActionFilter !== 'all') {
        filtered = filtered.filter(l => (l.action || '').startsWith(currentAuditActionFilter));
    }

    // Filter Search Keyword
    if (currentAuditSearchKeyword) {
        const kw = currentAuditSearchKeyword.toLowerCase();
        filtered = filtered.filter(l => 
            (l.user || '').toLowerCase().includes(kw) ||
            (l.target || '').toLowerCase().includes(kw) ||
            (l.details || '').toLowerCase().includes(kw) ||
            (l.action || '').toLowerCase().includes(kw)
        );
    }

    if (badgeEl) {
        badgeEl.innerText = `${filtered.length} Catatan`;
    }

    if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" class="p-8 text-center opacity-60">Tidak ada riwayat aktivitas yang sesuai.</td></tr>`;
        return;
    }

    tbody.innerHTML = filtered.slice(0, 150).map(log => {
        let actionBadge = `<span class="px-2 py-0.5 rounded text-[10px] font-medium border theme-input">${log.action}</span>`;
        if (log.action.includes('CREATE')) {
            actionBadge = `<span class="px-2 py-0.5 rounded text-[10px] font-medium border border-emerald-200 dark:border-emerald-900 bg-emerald-50/60 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300">Buat Data</span>`;
        } else if (log.action.includes('DELETE')) {
            actionBadge = `<span class="px-2 py-0.5 rounded text-[10px] font-medium border border-rose-200 dark:border-rose-900 bg-rose-50/60 dark:bg-rose-950/30 text-rose-700 dark:text-rose-300">Hapus Data</span>`;
        } else if (log.action.includes('STATUS')) {
            actionBadge = `<span class="px-2 py-0.5 rounded text-[10px] font-medium border border-amber-200 dark:border-amber-900 bg-amber-50/60 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300">Ubah Status</span>`;
        } else if (log.action.includes('PAID')) {
            actionBadge = `<span class="px-2 py-0.5 rounded text-[10px] font-medium border border-indigo-200 dark:border-indigo-900 bg-indigo-50/60 dark:bg-indigo-950/30 text-indigo-700 dark:text-indigo-300">Pelunasan</span>`;
        } else if (log.action.includes('PRICE')) {
            actionBadge = `<span class="px-2 py-0.5 rounded text-[10px] font-medium border border-blue-200 dark:border-blue-900 bg-blue-50/60 dark:bg-blue-950/30 text-blue-700 dark:text-blue-300">Ubah Harga</span>`;
        } else if (log.action.includes('RESTORE') || log.action.includes('BACKUP')) {
            actionBadge = `<span class="px-2 py-0.5 rounded text-[10px] font-medium border theme-input text-slate-700 dark:text-slate-300">Cadangan</span>`;
        }

        const roleBadge = log.role === 'super_admin' ? 'Owner' : (log.role === 'staff_rekap' ? 'Kasir' : (log.role || ''));
        const safeUser = escapeHtml(log.user || '-');
        const safeTarget = escapeHtml(log.target || '-');
        const safeDetails = escapeHtml(log.details || '-');
        const safeTime = escapeHtml(log.displayTime || log.timestamp || '-');

        return `
            <tr class="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 border-b border-inherit">
                <td class="p-3 border border-inherit tabular-nums whitespace-nowrap text-slate-600 dark:text-slate-300 text-[11px]">${safeTime}</td>
                <td class="p-3 border border-inherit whitespace-nowrap font-medium">
                    <span>${safeUser}</span>
                    <span class="text-[10px] opacity-60 block">(${escapeHtml(roleBadge)})</span>
                </td>
                <td class="p-3 border border-inherit whitespace-nowrap">${actionBadge}</td>
                <td class="p-3 border border-inherit font-mono font-semibold">${safeTarget}</td>
                <td class="p-3 border border-inherit text-slate-700 dark:text-slate-300">${safeDetails}</td>
            </tr>
        `;
    }).join('');
}

function onAuditSearch(e) {
    currentAuditSearchKeyword = (e.target.value || '').trim();
    renderAuditLogsTable();
}

function onAuditActionFilterChange(val) {
    currentAuditActionFilter = val || 'all';
    renderAuditLogsTable();
}

async function refreshAuditLogs() {
    showNotification("Memuat Ulang", "Menyegarkan catatan log audit...", "info");
    const logs = await idbGetAuditLogs(300);
    if (logs) auditLogData = logs;
    renderAuditLogsTable();
}

function exportAuditLogsCSV() {
    if (!auditLogData || auditLogData.length === 0) {
        return showNotification("Info", "Belum ada catatan log aktivitas untuk diekspor.", "info");
    }

    const headers = ["Waktu", "Operator", "Peran", "Aksi", "Target", "Rincian"];
    const rows = auditLogData.map(l => [
        `"${(l.displayTime || l.timestamp || '').replace(/"/g, '""')}"`,
        `"${(l.user || '').replace(/"/g, '""')}"`,
        `"${(l.role || '').replace(/"/g, '""')}"`,
        `"${(l.action || '').replace(/"/g, '""')}"`,
        `"${(l.target || '').replace(/"/g, '""')}"`,
        `"${(l.details || '').replace(/"/g, '""')}"`
    ]);

    const csvContent = "\uFEFF" + [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    downloadBlobFile(csvContent, `SnackLoop_AuditLogs_${getLocalDateStr()}.csv`, 'text/csv;charset=utf-8;');
    showNotification("Sukses", "File rekap Audit Log (CSV) berhasil diunduh.", "success");
}

function exportAuditLogsJSON() {
    if (!auditLogData || auditLogData.length === 0) {
        return showNotification("Info", "Belum ada catatan log aktivitas untuk diekspor.", "info");
    }
    downloadBlobFile(JSON.stringify(auditLogData, null, 2), `SnackLoop_AuditLogs_${getLocalDateStr()}.json`);
    showNotification("Sukses", "File JSON Audit Log berhasil diunduh.", "success");
}

// ----------------- STORAGE HEALTH & SNAPSHOT UI ----------------- //
async function renderStorageHealthUI() {
    const statUsageEl = document.getElementById('storage-stat-usage');
    const statOutboxEl = document.getElementById('storage-stat-outbox');
    const statAuditEl = document.getElementById('storage-stat-audit');
    const badgeEl = document.getElementById('storage-engine-badge');

    if (!statUsageEl && !badgeEl) return;

    const hasIDB = !!window.indexedDB;
    if (badgeEl) {
        badgeEl.className = hasIDB 
            ? "px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"
            : "px-2 py-0.5 rounded text-[10px] font-semibold bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300 border border-amber-200 dark:border-amber-800";
        badgeEl.innerText = hasIDB ? "IndexedDB Aktif" : "LocalStorage Mode";
    }

    if (statOutboxEl) {
        const outboxCount = getOutbox().length;
        statOutboxEl.innerText = `${outboxCount} pending`;
    }

    if (statAuditEl) {
        statAuditEl.innerText = `${auditLogData.length} log`;
    }

    if (statUsageEl) {
        if (navigator.storage && navigator.storage.estimate) {
            try {
                const est = await navigator.storage.estimate();
                const mb = ((est.usage || 0) / (1024 * 1024)).toFixed(2);
                statUsageEl.innerText = `${mb} MB`;
            } catch(e) {
                statUsageEl.innerText = `< 5 MB`;
            }
        } else {
            statUsageEl.innerText = `Normal`;
        }
    }
}

async function renderSnapshotListUI() {
    const container = document.getElementById('snapshot-history-list');
    if (!container) return;

    const snapshots = await listDailySnapshots();
    if (snapshots.length === 0) {
        container.innerHTML = `<div class="p-2.5 rounded-lg border theme-input text-center text-[11px] opacity-60">Belum ada snapshot harian tersimpan. Tekan "Ambil Sekarang" untuk mencadangkan.</div>`;
        return;
    }

    container.innerHTML = snapshots.map(s => {
        const safeDate = escapeHtml(s.date || '');
        const safeDisplay = escapeHtml(s.displayDate || s.createdAt || '-');
        const encodedDate = encodeURIComponent(s.date || '').replace(/'/g, "%27");
        return `
        <div class="p-2.5 rounded-lg border theme-input flex items-center justify-between gap-2">
            <div>
                <strong class="font-mono text-xs block text-slate-800 dark:text-slate-200">${safeDate}</strong>
                <span class="text-[10px] opacity-60">${safeDisplay} | ${s.itemCount || 0} transaksi</span>
            </div>
            <button type="button" onclick="restoreDailySnapshot(decodeURIComponent('${encodedDate}'))" class="px-2.5 py-1 rounded text-[11px] font-semibold border border-amber-300 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 hover:bg-amber-100 transition" title="Pulihkan data ke snapshot ini">
                <i class="fa-solid fa-rotate-left mr-1"></i> Pulihkan
            </button>
        </div>
    `;}).join('');
}

async function triggerManualSnapshot() {
    const today = getLocalDateStr();
    showNotification("Memproses Snapshot", "Mencadangkan snapshot lokal ke IndexedDB...", "info");
    await createDailySnapshot(today);
    await renderSnapshotListUI();
    showNotification("Sukses", `Snapshot tanggal ${today} berhasil disimpan!`, "success");
}

// =========================================================================
// P3: SUPABASE REALTIME MULTI-DEVICE SYNC ENGINE
// =========================================================================
let _realtimeChannel = null;
let _realtimeUIRefreshTimer = null;
let _isRealtimeSubscribed = false;

function scheduleRealtimeUIRefresh(options = {}) {
    if (_realtimeUIRefreshTimer) clearTimeout(_realtimeUIRefreshTimer);
    _realtimeUIRefreshTimer = setTimeout(() => {
        _realtimeUIRefreshTimer = null;
        if (options.transactions && typeof renderTransactionsForActiveSheet === 'function') {
            renderTransactionsForActiveSheet();
        }
        if (options.dashboard && typeof updateDashboard === 'function') {
            updateDashboard();
        }
        if (options.months && typeof renderMonthTabs === 'function') {
            renderMonthTabs();
        }
        if (options.invoices && typeof renderInvoicesTable === 'function') {
            renderInvoicesTable();
        }
        if (options.master && typeof renderMaster === 'function') {
            renderMaster();
        }
        if (options.dropdowns && typeof renderDropdowns === 'function') {
            renderDropdowns();
        }
        if (options.repack && typeof renderRepackWarehouse === 'function') {
            renderRepackWarehouse();
        }
        if (options.customers && typeof renderCustomer === 'function') {
            renderCustomer();
        }
        if (options.returns && typeof renderReturnList === 'function') {
            renderReturnList();
        }
        if (options.agents && typeof renderAgents === 'function') {
            renderAgents();
        }
        if (options.agents && typeof renderPurchaseOrders === 'function') {
            renderPurchaseOrders();
        }
        if (options.jastip && typeof renderJastip === 'function') {
            renderJastip();
        }
    }, 160);
}

function initSupabaseRealtimeSync() {
    if (typeof supabaseClient === 'undefined' || !supabaseClient || typeof supabaseClient.channel !== 'function') {
        return;
    }

    if (_realtimeChannel) {
        try { supabaseClient.removeChannel(_realtimeChannel); } catch(e) {}
        _realtimeChannel = null;
    }

    try {
        _realtimeChannel = supabaseClient.channel('snackloop-realtime-sync')
            // 1. Perubahan Produk Master (Harga Jual / Stok / Nama)
            .on('postgres_changes', { event: '*', schema: 'public', table: 'master' }, (payload) => {
                _handleRealtimeMaster(payload);
            })
            // 2. Transaksi Penjualan Baru / Update Status Lunas
            .on('postgres_changes', { event: '*', schema: 'public', table: 'transactions' }, (payload) => {
                _handleRealtimeTransactions(payload);
            })
            // 3. Faktur / Invoice Pelunasan Tempo
            .on('postgres_changes', { event: '*', schema: 'public', table: 'invoices' }, (payload) => {
                _handleRealtimeInvoices(payload);
            })
            // 4. Stok Repack Kemasan
            .on('postgres_changes', { event: '*', schema: 'public', table: 'repack' }, (payload) => {
                _handleRealtimeRepack(payload);
            })
            // 5. Data Pelanggan / Toko Mitra
            .on('postgres_changes', { event: '*', schema: 'public', table: 'customers' }, (payload) => {
                _handleRealtimeCustomers(payload);
            })
            // 6. Retur Barang
            .on('postgres_changes', { event: '*', schema: 'public', table: 'returns' }, (payload) => {
                _handleRealtimeReturns(payload);
            })
            // 7. Beban Operasional, Agen, Jastip, Purchase Order & Cicilan Invoice
            .on('postgres_changes', { event: '*', schema: 'public', table: 'expenses' }, (payload) => {
                if (currentRole === 'super_admin' && typeof expenseData !== 'undefined') _handleRealtimeGenericList(expenseData, payload, { dashboard: true });
            })
            .on('postgres_changes', { event: '*', schema: 'public', table: 'agents' }, (payload) => {
                if (typeof agentData !== 'undefined') _handleRealtimeGenericList(agentData, payload, { dropdowns: true, agents: true });
            })
            .on('postgres_changes', { event: '*', schema: 'public', table: 'jastip_orders' }, (payload) => {
                if (typeof jastipData !== 'undefined') _handleRealtimeGenericList(jastipData, payload, { jastip: true, dashboard: true });
            })
            .on('postgres_changes', { event: '*', schema: 'public', table: 'purchase_orders' }, (payload) => {
                if (typeof purchaseOrderData !== 'undefined') _handleRealtimeGenericList(purchaseOrderData, payload, { agents: true });
            })
            .on('postgres_changes', { event: '*', schema: 'public', table: 'invoice_payments' }, (payload) => {
                if (typeof invoicePaymentsData !== 'undefined') _handleRealtimeGenericList(invoicePaymentsData, payload, { invoices: true, dashboard: true });
            })
            .subscribe((status) => {
                if (status === 'SUBSCRIBED') {
                    _isRealtimeSubscribed = true;
                    console.info("[Realtime] Multi-device Live Sync berhasil terhubung.");
                    _updateRealtimeStatusBadge(true);
                } else if (status === 'CLOSED' || status === 'CHANNEL_ERROR') {
                    _isRealtimeSubscribed = false;
                    _updateRealtimeStatusBadge(false);
                }
            });
    } catch(err) {
        console.warn("[Realtime] Gagal inisialisasi Realtime channel:", err);
    }
}

function stopSupabaseRealtimeSync() {
    if (_realtimeChannel && typeof supabaseClient !== 'undefined' && supabaseClient) {
        try {
            supabaseClient.removeChannel(_realtimeChannel);
        } catch(e) {}
    }
    _realtimeChannel = null;
    _isRealtimeSubscribed = false;
    _updateRealtimeStatusBadge(false);
}

function _updateRealtimeStatusBadge(isActive) {
    const badgeEl = document.getElementById('sync-status-badge');
    const container = document.getElementById('sync-status-container');
    const count = typeof getOutbox === 'function' ? getOutbox().length : 0;
    
    if (count > 0 || !navigator.onLine) {
        return;
    }

    if (isActive && badgeEl) {
        badgeEl.className = "w-8 h-8 md:w-9 md:h-9 rounded-xl border border-slate-200 dark:border-slate-800 flex items-center justify-center bg-slate-50 dark:bg-slate-900/60 text-emerald-600 dark:text-emerald-400 shadow-xs cursor-pointer hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors";
        badgeEl.innerHTML = `<span class="w-2.5 h-2.5 rounded-full bg-emerald-500 ring-2 ring-emerald-500/20"></span><span id="sync-status-text" class="hidden">Live</span>`;
        if (container) container.setAttribute('title', "Status: Online (Realtime Sync Multi-Device Aktif)");
    }
}

function _handleRealtimeMaster(payload) {
    const isSuperAdmin = currentRole === 'super_admin';
    if (payload.eventType === 'INSERT') {
        const item = payload.new;
        if (!masterData.some(m => String(m.id) === String(item.id))) {
            masterData.push(isSuperAdmin ? item : { ...item, buy: 0 });
            masterData.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
            saveCacheToLocal();
            scheduleRealtimeUIRefresh({ master: true, dropdowns: true });
        }
    } else if (payload.eventType === 'UPDATE') {
        const item = payload.new;
        const idx = masterData.findIndex(m => String(m.id) === String(item.id));
        if (idx !== -1) {
            const oldBuy = masterData[idx].buy || 0;
            masterData[idx] = isSuperAdmin ? item : { ...item, buy: oldBuy };
            saveCacheToLocal();
            scheduleRealtimeUIRefresh({ master: true, dropdowns: true });
        }
    } else if (payload.eventType === 'DELETE') {
        masterData = masterData.filter(m => String(m.id) !== String(payload.old.id));
        saveCacheToLocal();
        scheduleRealtimeUIRefresh({ master: true, dropdowns: true });
    }
}

function _handleRealtimeTransactions(payload) {
    const isSuperAdmin = currentRole === 'super_admin';
    if (payload.eventType === 'INSERT') {
        const t = payload.new;
        const formatted = {
            id: t.id,
            monthKey: t.month_key,
            date: t.date,
            customer: t.customer,
            itemName: t.item_name,
            source: t.source,
            qty: Number(t.qty) || 0,
            batch: t.batch,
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

        if (!transactionData[formatted.monthKey]) {
            transactionData[formatted.monthKey] = [];
        }

        const exists = transactionData[formatted.monthKey].some(item => String(item.id) === String(formatted.id));
        if (!exists) {
            transactionData[formatted.monthKey].unshift(formatted);
            saveCacheToLocal();
            scheduleRealtimeUIRefresh({ transactions: true, dashboard: true, months: true });
        }
    } else if (payload.eventType === 'UPDATE') {
        const t = payload.new;
        let found = false;
        for (const mKey in transactionData) {
            const list = transactionData[mKey] || [];
            const idx = list.findIndex(item => String(item.id) === String(t.id));
            if (idx !== -1) {
                const oldBuy = list[idx].buy || 0;
                const oldModal = list[idx].totalModal || 0;
                const oldProfit = list[idx].profitPerItem || 0;

                const updatedItem = {
                    ...list[idx],
                    date: t.date,
                    customer: t.customer,
                    itemName: t.item_name,
                    source: t.source,
                    qty: Number(t.qty) || 0,
                    batch: t.batch,
                    buy: isSuperAdmin ? (Number(t.buy ?? t.buy_price) || oldBuy) : oldBuy,
                    extraCost: Number(t.extra_cost) || 0,
                    extraCostNote: t.extra_cost_note || '-',
                    totalModal: isSuperAdmin ? (Number(t.total_modal) || oldModal) : oldModal,
                    sell: Number(t.sell ?? t.sell_price) || 0,
                    totalSell: Number(t.total_sell) || 0,
                    status: t.status,
                    dueDate: t.due_date !== undefined ? (t.due_date || null) : (list[idx].dueDate || null),
                    profitPerItem: isSuperAdmin ? (Number(t.profit_per_item ?? t.profit) || oldProfit) : oldProfit,
                    notes: t.notes || '-'
                };

                if (isSuperAdmin) {
                    const effModal = getEffectiveTrxModal(updatedItem);
                    const effProfit = getEffectiveTrxProfit(updatedItem);
                    if (updatedItem.totalModal === 0 && effModal > 0) updatedItem.totalModal = effModal;
                    if (updatedItem.profitPerItem === 0 && effProfit !== 0) updatedItem.profitPerItem = Math.round(effProfit / (Math.abs(updatedItem.qty) || 1));
                }

                list[idx] = updatedItem;
                found = true;
                break;
            }
        }
        if (found) {
            saveCacheToLocal();
            scheduleRealtimeUIRefresh({ transactions: true, dashboard: true });
        }
    } else if (payload.eventType === 'DELETE') {
        const delId = String(payload.old.id);
        let changed = false;
        for (const mKey in transactionData) {
            const prevLen = transactionData[mKey].length;
            transactionData[mKey] = transactionData[mKey].filter(item => String(item.id) !== delId);
            if (transactionData[mKey].length !== prevLen) changed = true;
        }
        if (changed) {
            saveCacheToLocal();
            scheduleRealtimeUIRefresh({ transactions: true, dashboard: true });
        }
    }
}

function _handleRealtimeInvoices(payload) {
    if (payload.eventType === 'INSERT') {
        const inv = payload.new;
        if (!invoiceData.some(i => String(i.id) === String(inv.id) || i.invoice_number === inv.invoice_number)) {
            invoiceData.unshift(inv);
            saveCacheToLocal();
            scheduleRealtimeUIRefresh({ invoices: true, dashboard: true });
        }
    } else if (payload.eventType === 'UPDATE') {
        const inv = payload.new;
        const idx = invoiceData.findIndex(i => String(i.id) === String(inv.id) || i.invoice_number === inv.invoice_number);
        if (idx !== -1) {
            invoiceData[idx] = { ...invoiceData[idx], ...inv };
            saveCacheToLocal();
            scheduleRealtimeUIRefresh({ invoices: true, dashboard: true });
        }
    } else if (payload.eventType === 'DELETE') {
        invoiceData = invoiceData.filter(i => String(i.id) !== String(payload.old.id));
        saveCacheToLocal();
        scheduleRealtimeUIRefresh({ invoices: true, dashboard: true });
    }
}

function _handleRealtimeRepack(payload) {
    const isSuperAdmin = currentRole === 'super_admin';
    if (payload.eventType === 'INSERT') {
        const r = payload.new;
        if (!repackData.some(item => String(item.id) === String(r.id))) {
            repackData.unshift(isSuperAdmin ? r : { ...r, modal_per_pcs: 0 });
            saveCacheToLocal();
            scheduleRealtimeUIRefresh({ repack: true, dropdowns: true });
        }
    } else if (payload.eventType === 'UPDATE') {
        const r = payload.new;
        const idx = repackData.findIndex(item => String(item.id) === String(r.id));
        if (idx !== -1) {
            const oldModal = repackData[idx].modal_per_pcs || 0;
            repackData[idx] = isSuperAdmin ? r : { ...r, modal_per_pcs: oldModal };
            saveCacheToLocal();
            scheduleRealtimeUIRefresh({ repack: true, dropdowns: true });
        }
    } else if (payload.eventType === 'DELETE') {
        repackData = repackData.filter(item => String(item.id) !== String(payload.old.id));
        saveCacheToLocal();
        scheduleRealtimeUIRefresh({ repack: true, dropdowns: true });
    }
}

function _handleRealtimeCustomers(payload) {
    if (payload.eventType === 'INSERT') {
        const c = payload.new;
        if (!customerData.some(item => String(item.id) === String(c.id))) {
            customerData.push(c);
            customerData.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
            saveCacheToLocal();
            scheduleRealtimeUIRefresh({ customers: true, dropdowns: true });
        }
    } else if (payload.eventType === 'UPDATE') {
        const c = payload.new;
        const idx = customerData.findIndex(item => String(item.id) === String(c.id));
        if (idx !== -1) {
            customerData[idx] = c;
            saveCacheToLocal();
            scheduleRealtimeUIRefresh({ customers: true, dropdowns: true });
        }
    } else if (payload.eventType === 'DELETE') {
        customerData = customerData.filter(item => String(item.id) !== String(payload.old.id));
        saveCacheToLocal();
        scheduleRealtimeUIRefresh({ customers: true, dropdowns: true });
    }
}

function _handleRealtimeReturns(payload) {
    if (payload.eventType === 'INSERT') {
        const r = payload.new;
        if (!returnData.some(item => String(item.id) === String(r.id))) {
            returnData.unshift(r);
            saveCacheToLocal();
            scheduleRealtimeUIRefresh({ returns: true });
        }
    } else if (payload.eventType === 'UPDATE') {
        const r = payload.new;
        const idx = returnData.findIndex(item => String(item.id) === String(r.id));
        if (idx !== -1) {
            returnData[idx] = r;
            saveCacheToLocal();
            scheduleRealtimeUIRefresh({ returns: true });
        }
    } else if (payload.eventType === 'DELETE') {
        returnData = returnData.filter(item => String(item.id) !== String(payload.old.id));
        saveCacheToLocal();
        scheduleRealtimeUIRefresh({ returns: true });
    }
}

function _handleRealtimeGenericList(listRef, payload, refreshOpts) {
    if (!Array.isArray(listRef)) return;
    if (payload.eventType === 'INSERT') {
        const item = payload.new;
        if (!listRef.some(x => String(x.id) === String(item.id))) {
            listRef.unshift(item);
            saveCacheToLocal();
            scheduleRealtimeUIRefresh(refreshOpts);
        }
    } else if (payload.eventType === 'UPDATE') {
        const item = payload.new;
        const idx = listRef.findIndex(x => String(x.id) === String(item.id));
        if (idx !== -1) {
            listRef[idx] = { ...listRef[idx], ...item };
            saveCacheToLocal();
            scheduleRealtimeUIRefresh(refreshOpts);
        }
    } else if (payload.eventType === 'DELETE') {
        const idx = listRef.findIndex(x => String(x.id) === String(payload.old.id));
        if (idx !== -1) {
            listRef.splice(idx, 1);
            saveCacheToLocal();
            scheduleRealtimeUIRefresh(refreshOpts);
        }
    }
}


// --- [MODULE: 05-modals.js] ---
// ======================= MODAL KONFIRMASI KUSTOM & HELPER MODAL ======================= //
function openModalById(id) {
    const el = document.getElementById(id);
    if (!el) return null;
    const card = el.querySelector('.theme-card') || el.firstElementChild;
    if (card) {
        card.style.transform = '';
        card.style.opacity = '';
        card.style.transition = '';
    }
    if (typeof attachModalSwipeDismiss === 'function') {
        attachModalSwipeDismiss(el);
    }
    el.classList.remove('hidden');
    el.classList.add('flex');
    if (el.style.display === 'none') el.style.display = 'flex';
    return el;
}

function closeModalById(id) {
    const el = document.getElementById(id);
    if (!el) return false;
    el.classList.remove('flex');
    el.classList.add('hidden');
    if (el.style.display === 'flex') el.style.display = 'none';
    return true;
}

function showConfirmModal(title, message, onConfirmCallback) {
    const modal = document.getElementById('custom-confirm-modal');
    const titleEl = document.getElementById('confirm-title');
    const msgEl = document.getElementById('confirm-message');
    const btnYes = document.getElementById('confirm-btn-yes');
    const btnCancel = document.getElementById('confirm-btn-cancel');
    const btnClose = document.getElementById('confirm-btn-close');

    if(!modal) {
        if(confirm(message)) onConfirmCallback();
        return;
    }

    titleEl.innerText = title;
    msgEl.innerText = message;
    
    modal.classList.remove('hidden');
    modal.classList.add('flex');

    const newBtnYes = btnYes.cloneNode(true);
    const newBtnCancel = btnCancel.cloneNode(true);
    const newBtnClose = btnClose ? btnClose.cloneNode(true) : null;
    
    btnYes.parentNode.replaceChild(newBtnYes, btnYes);
    btnCancel.parentNode.replaceChild(newBtnCancel, btnCancel);
    if(btnClose && newBtnClose) {
        btnClose.parentNode.replaceChild(newBtnClose, btnClose);
        newBtnClose.addEventListener('click', () => {
            modal.classList.remove('flex');
            modal.classList.add('hidden');
        });
    }

    newBtnYes.addEventListener('click', () => {
        modal.classList.remove('flex');
        modal.classList.add('hidden');
        onConfirmCallback();
    });

    newBtnCancel.addEventListener('click', () => {
        modal.classList.remove('flex');
        modal.classList.add('hidden');
    });
}

// ======================= MODAL PROMPT KUSTOM (BERBASIS KALENDER BULAN & HAPUS SHEET) ======================= //
function createNewMonthSheet() {
    if(currentRole === 'view') return showNotification("Akses Ditolak", "Akun view tidak diizinkan.", "error");

    const modal = document.getElementById('custom-prompt-modal');
    const inputField = document.getElementById('calendar-month-input');
    const btnOk = document.getElementById('custom-prompt-btn-ok');

    const now = new Date();
    const year = activeTransactionYear || now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    if(inputField) inputField.value = `${year}-${month}`;

    modal.classList.remove('hidden');
    modal.classList.add('flex');
    if(inputField) inputField.focus();

    const newBtnOk = btnOk.cloneNode(true);
    btnOk.parentNode.replaceChild(newBtnOk, btnOk);

    newBtnOk.addEventListener('click', () => {
        const val = inputField.value; 
        if(val) {
            const [y, m] = val.split('-');
            const formattedMonthKey = `${MONTH_NAMES[parseInt(m, 10) - 1]} ${y}`;
            activeTransactionYear = y;
            isTransactionMonthsExpanded = true;
            shouldAnimateTransactionMonths = true;
            if (typeof lastActiveMonthByYear === 'object') lastActiveMonthByYear[y] = formattedMonthKey; 

            if(!transactionData[formattedMonthKey]) { 
                transactionData[formattedMonthKey] = []; 
                activeMonthSheet = formattedMonthKey; 
                if (typeof saveCacheToLocal === 'function') saveCacheToLocal();
                renderMonthTabs(); 
                showNotification("Sukses", `Sheet arsip ${formattedMonthKey} berhasil dibuat!`, "success");
            } else { 
                showNotification('Info', 'Sheet arsip periode tersebut sudah ada.', 'info'); 
                activeMonthSheet = formattedMonthKey; 
                renderMonthTabs(); 
            }
        }
        closeCustomPromptModal();
    });
}

function closeCustomPromptModal() {
    closeModalById('custom-prompt-modal');
}

function confirmDeleteMonthSheet(monthKey) {
    if(currentRole !== 'super_admin') return showNotification("Akses Ditolak", "Hanya Super Admin yang diizinkan.", "error");
    
    const keys = Object.keys(transactionData);
    if(keys.length <= 1) {
        return showNotification("Peringatan", "Tidak dapat menghapus satu-satunya sheet yang tersisa.", "warning");
    }

    showConfirmModal("Konfirmasi Hapus Sheet", `Apakah Anda yakin ingin menghapus seluruh arsip sheet bulan "${monthKey}" beserta data transaksinya secara permanen?`, async () => {
        const deletedCount = (transactionData[monthKey] || []).length;
        delete transactionData[monthKey];
        if (typeof saveCacheToLocal === 'function') saveCacheToLocal();

        const remainingKeys = typeof sortMonthKeys === 'function' ? sortMonthKeys(Object.keys(transactionData)) : Object.keys(transactionData).sort();
        activeMonthSheet = remainingKeys[remainingKeys.length - 1];

        renderMonthTabs();
        if (typeof renderInvoicesTable === 'function') renderInvoicesTable();
        updateDashboard();
        renderFinancialChart();

        if (typeof logAuditActivity === 'function') {
            logAuditActivity('TRANSACTION_DELETE', monthKey, `Menghapus sheet arsip bulan ${monthKey} (${deletedCount} transaksi)`);
        }
        showNotification("Sukses", `Sheet arsip ${monthKey} berhasil dihapus dari sistem.`, "success");

        if (typeof dispatchMutation === 'function') {
            dispatchMutation({
                type: 'DELETE_MONTH_SHEET',
                payload: { month_key: monthKey }
            }, async () => {
                const { error } = await supabaseClient.from('transactions').delete().eq('month_key', monthKey);
                if (error) throw error;
            });
        }
    });
}

function setupCurrencyFormatter(id) {
    const input = document.getElementById(id);
    if (!input) return;
    
    input.addEventListener('input', function(e) {
        let value = this.value.replace(/[^0-9]/g, '');
        if (value) {
            this.value = parseInt(value, 10).toLocaleString('id-ID');
        } else {
            this.value = '';
        }
    });
}

function getCleanNumber(id) {
    const el = document.getElementById(id);
    if (!el || !el.value) return 0;
    return parseInt(el.value.replace(/\./g, ''), 10) || 0;
}

function toggleCompactView(forceState = null) {
    isCompact = forceState !== null ? forceState : !isCompact;
    const tables = document.querySelectorAll('table');
    const statusText = document.getElementById('compact-status');
    const btn = document.getElementById('toggle-compact-btn');
    
    tables.forEach(table => {
        if (isCompact) table.classList.add('compact-mode');
        else table.classList.remove('compact-mode');
    });

    if (statusText) {
        statusText.textContent = isCompact ? (typeof currentLanguage !== 'undefined' && currentLanguage === 'en' ? 'ON' : 'Aktif') : (typeof currentLanguage !== 'undefined' && currentLanguage === 'en' ? 'OFF' : 'Nonaktif');
        statusText.className = isCompact ? 'text-emerald-500 font-bold' : 'opacity-50';
    }
    if (btn) {
        if (isCompact) {
            btn.classList.add('border-emerald-500/50', 'bg-emerald-50/50', 'dark:bg-emerald-950/20');
        } else {
            btn.classList.remove('border-emerald-500/50', 'bg-emerald-50/50', 'dark:bg-emerald-950/20');
        }
    }
    localStorage.setItem('snackloop_compact', isCompact);
}

function toggleDarkMode() {
    const isDark = document.body.classList.contains('dark-theme');
    setAppTheme(isDark ? 'light' : 'dark');
}


// =========================================================================
// ERGONOMI KASIR & AKSESIBILITAS DIALOG (ESC, BACKDROP CLICK, SHORTCUT CTRL+K)
// =========================================================================
function openShortcutsGuideModal() {
    openModalById('modal-shortcuts-guide');
}

function closeShortcutsGuideModal() {
    closeModalById('modal-shortcuts-guide');
}

function closeTopmostModal() {
    const openModals = document.querySelectorAll('.fixed:not(.hidden)[id*="modal"], .fixed:not(.hidden)[id*="custom-"]');
    if (openModals.length > 0) {
        const topmost = openModals[openModals.length - 1];
        return closeModalById(topmost.id);
    }
    return false;
}

function focusActiveSearchInput() {
    const activeTab = document.querySelector('.tab-content:not(.hidden)');
    if (activeTab) {
        const input = activeTab.querySelector('input[type="search"], input[id*="search"], input[placeholder*="Cari"], input[placeholder*="cari"]');
        if (input) {
            input.focus();
            if (input.select) input.select();
            return;
        }
    }
    const fallbackSearch = document.getElementById('quick-search') || document.querySelector('input[id*="search"]');
    if (fallbackSearch) {
        fallbackSearch.focus();
        if (fallbackSearch.select) fallbackSearch.select();
    }
}

// Global Keyboard Listener: [Esc] to Close, [Ctrl+K] / [/] to Quick Search, [?] / [F1] for Guide
document.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        const closed = closeTopmostModal();
        if (closed) e.preventDefault();
        return;
    }

    const isEditing = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName) || document.activeElement?.isContentEditable;
    
    // F1 or [?] to open shortcuts guide modal
    if ((e.key === 'F1' || (e.key === '?' && !isEditing)) && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        openShortcutsGuideModal();
        return;
    }

    if ((e.ctrlKey && e.key.toLowerCase() === 'k') || (e.key === '/' && !isEditing)) {
        e.preventDefault();
        focusActiveSearchInput();
    }
});

// Global Backdrop Click to Close Modal
document.addEventListener('click', function(e) {
    if (!e.target || !e.target.classList) return;
    if (e.target.classList.contains('fixed') && (e.target.id?.startsWith('modal-') || e.target.id?.includes('-modal')) && !e.target.classList.contains('hidden')) {
        closeTopmostModal();
    }
});

// ======================= APPLE FLUID MODAL SHEET GESTURES ======================= //
function attachModalSwipeDismiss(modal) {
    if (!modal || modal._hasAppleGesture) return;
    modal._hasAppleGesture = true;

    const card = modal.querySelector('.theme-card') || modal.querySelector('[class*="bg-"]') || modal.firstElementChild;
    if (!card) return;

    let startY = 0;
    let currentY = 0;
    let startTime = 0;
    let isDragging = false;

    // Optional drag handle insertion for mobile viewports if absent
    if (!card.querySelector('.apple-sheet-handle') && !card.classList.contains('no-sheet-handle')) {
        const handle = document.createElement('div');
        handle.className = 'apple-sheet-handle block sm:hidden';
        card.insertBefore(handle, card.firstChild);
    }

    const onTouchStart = (e) => {
        if (!e.touches || e.touches.length !== 1) return;
        const touchTarget = e.target;
        if (touchTarget && ['INPUT', 'TEXTAREA', 'SELECT', 'BUTTON'].includes(touchTarget.tagName)) return;

        const scrollParent = touchTarget.closest ? touchTarget.closest('.overflow-y-auto, .overflow-auto') : null;
        if (scrollParent && scrollParent.scrollTop > 0) return;

        startY = e.touches[0].clientY;
        currentY = startY;
        startTime = Date.now();
        isDragging = true;
        card.style.transition = 'none';
        card.style.willChange = 'transform, opacity';
    };

    const onTouchMove = (e) => {
        if (!isDragging) return;
        currentY = e.touches[0].clientY;
        const deltaY = currentY - startY;

        if (deltaY > 0) {
            const opacity = Math.max(0.2, 1 - (deltaY / (card.clientHeight || 400)) * 0.8);
            card.style.transform = `translate3d(0, ${deltaY}px, 0)`;
            card.style.opacity = `${opacity}`;
            if (e.cancelable) e.preventDefault();
        } else if (deltaY < 0) {
            const motion = window.SnackLoop && window.SnackLoop.AppleMotion;
            const rb = motion && typeof motion.rubberband === 'function' 
                ? motion.rubberband(deltaY, card.clientHeight || 400, 0.55) 
                : deltaY * 0.3;
            card.style.transform = `translate3d(0, ${rb}px, 0)`;
        }
    };

    const onTouchEnd = () => {
        if (!isDragging) return;
        isDragging = false;
        card.style.willChange = 'auto';

        const deltaY = currentY - startY;
        const dt = Math.max(1, Date.now() - startTime);
        const velocity = (deltaY / dt) * 1000;

        const motion = window.SnackLoop && window.SnackLoop.AppleMotion;
        const projected = motion && typeof motion.projectMomentum === 'function' 
            ? motion.projectMomentum(velocity, 0.998) 
            : velocity * 0.3;
        const cardHeight = card.clientHeight || 400;

        const shouldDismiss = (deltaY > cardHeight * 0.25) || (velocity > 500) || ((deltaY + projected) > cardHeight * 0.5);

        if (shouldDismiss && deltaY > 20) {
            card.style.transition = 'transform 0.22s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.2s ease-out';
            card.style.transform = 'translate3d(0, 100%, 0)';
            card.style.opacity = '0';

            if (motion && typeof motion.triggerHaptic === 'function') {
                motion.triggerHaptic('light');
            }

            setTimeout(() => {
                closeModalById(modal.id);
                card.style.transform = '';
                card.style.opacity = '';
                card.style.transition = '';
            }, 230);
        } else {
            card.style.transition = 'transform 0.35s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.25s ease-out';
            card.style.transform = 'translate3d(0, 0, 0)';
            card.style.opacity = '1';
            setTimeout(() => {
                card.style.transition = '';
            }, 360);
        }
    };

    card.addEventListener('touchstart', onTouchStart, { passive: false });
    card.addEventListener('touchmove', onTouchMove, { passive: false });
    card.addEventListener('touchend', onTouchEnd, { passive: true });
    card.addEventListener('touchcancel', onTouchEnd, { passive: true });
}

function initAppleModalGestures() {
    if (typeof document === 'undefined') return;
    const modals = document.querySelectorAll('.fixed[id*="modal"], .fixed[id*="custom-"]');
    modals.forEach(m => attachModalSwipeDismiss(m));
}

if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initAppleModalGestures);
    } else {
        initAppleModalGestures();
    }
}

function openMobileMenuSheet() {
    const userRole = (typeof currentRole !== 'undefined' ? currentRole : null) || (typeof localStorage !== 'undefined' ? localStorage.getItem('user_role') : '') || '';
    const usersBtn = document.getElementById('mobile-more-users');
    if (usersBtn) {
        usersBtn.style.display = (userRole === 'super_admin' || userRole === 'admin') ? 'flex' : 'none';
    }
    const reportsBtn = document.getElementById('mobile-more-reports');
    if (reportsBtn) {
        reportsBtn.style.display = (userRole === 'super_admin') ? 'flex' : 'none';
    }
    openModalById('modal-mobile-menu');
}

function closeMobileMenuSheet() {
    closeModalById('modal-mobile-menu');
}

// =========================================================================
// INTEGRATED CAMERA BARCODE SCANNER (HTML5 / WEBCAM / MOBILE)
// =========================================================================
let scannerMediaStream = null;
let scannerAnimationFrame = null;
let currentScannerTarget = 'pos'; // 'pos' | 'master' | 'edit-master'
let currentScannerFacingMode = 'environment';
let isScannerTorchOn = false;

function playScanBeep() {
    try {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) return;
        const ctx = new AudioContextClass();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(880, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(1760, ctx.currentTime + 0.1);
        gain.gain.setValueAtTime(0.2, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.12);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 0.12);
    } catch(e) {}
}

async function openBarcodeScannerModal(targetContext = 'pos') {
    currentScannerTarget = targetContext;
    if (!openModalById('modal-barcode-scanner')) return;

    const statusEl = document.getElementById('scanner-status-text');
    const manualInput = document.getElementById('scanner-manual-code');
    if (manualInput) manualInput.value = '';

    if (statusEl) statusEl.innerText = "Mengakses kamera perangkat...";
    await startScannerCamera();
}

async function startScannerCamera() {
    const videoEl = document.getElementById('scanner-video');
    const statusEl = document.getElementById('scanner-status-text');
    if (!videoEl) return;

    stopScannerMediaStream();

    try {
        if (!('BarcodeDetector' in window)) {
            if (statusEl) statusEl.innerText = "Pemindai kamera otomatis belum didukung di browser ini (Safari/iOS). Ketik kode barcode di bawah:";
            document.getElementById('scanner-manual-code')?.focus();
            return;
        }
        if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            if (statusEl) statusEl.innerText = "Kamera tidak didukung oleh browser ini. Gunakan input manual di bawah.";
            return;
        }

        const constraints = {
            video: {
                facingMode: { ideal: currentScannerFacingMode },
                width: { ideal: 1280 },
                height: { ideal: 720 }
            },
            audio: false
        };

        const stream = await navigator.mediaDevices.getUserMedia(constraints);
        scannerMediaStream = stream;
        videoEl.srcObject = stream;
        await videoEl.play();

        if (statusEl) statusEl.innerText = "Arahkan kamera ke barcode produk...";
        startBarcodeDetectionLoop();
    } catch (err) {
        console.warn("[BarcodeScanner] Gagal mengakses kamera:", err);
        if (statusEl) {
            statusEl.innerText = "Izin kamera ditolak atau tidak tersedia. Masukkan barcode secara manual:";
        }
    }
}

function stopScannerMediaStream() {
    if (scannerAnimationFrame) {
        cancelAnimationFrame(scannerAnimationFrame);
        scannerAnimationFrame = null;
    }
    if (scannerMediaStream) {
        scannerMediaStream.getTracks().forEach(track => {
            try { track.stop(); } catch(e) {}
        });
        scannerMediaStream = null;
    }
    const videoEl = document.getElementById('scanner-video');
    if (videoEl) videoEl.srcObject = null;
    isScannerTorchOn = false;
}

function closeBarcodeScannerModal() {
    stopScannerMediaStream();
    closeModalById('modal-barcode-scanner');
}

async function switchScannerCamera() {
    currentScannerFacingMode = currentScannerFacingMode === 'environment' ? 'user' : 'environment';
    await startScannerCamera();
}

async function toggleScannerTorch() {
    if (!scannerMediaStream) return;
    const track = scannerMediaStream.getVideoTracks()[0];
    if (!track) return;
    try {
        const capabilities = track.getCapabilities ? track.getCapabilities() : {};
        if (capabilities.torch) {
            isScannerTorchOn = !isScannerTorchOn;
            await track.applyConstraints({ advanced: [{ torch: isScannerTorchOn }] });
        } else {
            showNotification("Info", "Lampu flash (torch) tidak didukung pada kamera ini.", "info");
        }
    } catch(e) {
        console.warn("Torch error:", e);
    }
}

function handleBarcodeDetected(code) {
    if (!code) return;
    playScanBeep();
    if (typeof AppleMotion !== 'undefined' && AppleMotion.triggerHaptic) {
        AppleMotion.triggerHaptic('success');
    }

    const trimmed = String(code).trim();
    if (typeof logAuditActivity === 'function') {
        logAuditActivity('BARCODE_SCAN', trimmed, `Scan barcode [${trimmed}] pada konteks ${currentScannerTarget}`);
    }

    if (currentScannerTarget === 'pos') {
        const foundMaster = masterData.find(m => (m.barcode && String(m.barcode).trim() === trimmed) || String(m.id) === trimmed);
        const foundRepack = !foundMaster ? repackData.find(r => String(r.id).toLowerCase() === trimmed.toLowerCase()) : null;

        if (foundMaster) {
            const productSelect = document.getElementById('t-product');
            const sourceSelect = document.getElementById('t-source');
            if (sourceSelect) {
                sourceSelect.value = foundMaster.source;
                if (typeof onSourceChange === 'function') onSourceChange();
            }
            if (productSelect) {
                productSelect.value = `MASTER|${foundMaster.id}`;
                if (typeof fillProductData === 'function') fillProductData();
            }
            showNotification("Barcode Terdeteksi", `Produk ditemukan: ${foundMaster.name}`, "success");
            closeBarcodeScannerModal();
        } else if (foundRepack) {
            const productSelect = document.getElementById('t-product');
            const sourceSelect = document.getElementById('t-source');
            if (sourceSelect) {
                sourceSelect.value = "Repack";
                if (typeof onSourceChange === 'function') onSourceChange();
            }
            if (productSelect) {
                productSelect.value = `REPACK|${foundRepack.id}`;
                if (typeof fillProductData === 'function') fillProductData();
            }
            showNotification("Barcode Terdeteksi", `Produk repack: ${foundRepack.name}`, "success");
            closeBarcodeScannerModal();
        } else {
            showNotification("Perhatian", `Barcode "${trimmed}" belum terdaftar pada Master Produk.`, "warning");
        }
    } else if (currentScannerTarget === 'master') {
        const input = document.getElementById('m-barcode');
        if (input) input.value = trimmed;
        showNotification("Sukses", `Barcode "${trimmed}" dimasukkan!`, "success");
        closeBarcodeScannerModal();
    } else if (currentScannerTarget === 'edit-master') {
        const input = document.getElementById('edit-m-barcode');
        if (input) input.value = trimmed;
        showNotification("Sukses", `Barcode "${trimmed}" dimasukkan!`, "success");
        closeBarcodeScannerModal();
    }
}

function submitManualBarcode() {
    const input = document.getElementById('scanner-manual-code');
    const val = input ? input.value.trim() : '';
    if (!val) {
        showNotification("Perhatian", "Silakan ketik kode barcode terlebih dahulu.", "warning");
        return;
    }
    handleBarcodeDetected(val);
}

function startBarcodeDetectionLoop() {
    const videoEl = document.getElementById('scanner-video');
    if (!videoEl) return;

    if ('BarcodeDetector' in window) {
        const barcodeDetector = new window.BarcodeDetector({
            formats: ['ean_13', 'ean_8', 'code_128', 'code_39', 'qr_code', 'upc_a', 'upc_e']
        });

        let isDetecting = false;
        const checkFrame = async () => {
            if (!scannerMediaStream) return;
            if (!isDetecting && videoEl.readyState === videoEl.HAVE_ENOUGH_DATA) {
                isDetecting = true;
                try {
                    const barcodes = await barcodeDetector.detect(videoEl);
                    if (barcodes && barcodes.length > 0) {
                        const rawValue = barcodes[0].rawValue;
                        handleBarcodeDetected(rawValue);
                        return;
                    }
                } catch(e) {}
                isDetecting = false;
            }
            scannerAnimationFrame = requestAnimationFrame(checkFrame);
        };
        scannerAnimationFrame = requestAnimationFrame(checkFrame);
    } else {
        const statusEl = document.getElementById('scanner-status-text');
        if (statusEl) {
            statusEl.innerHTML = `<span>Arahkan kamera ke barcode atau masukkan kode manual jika kamera tidak mendeteksi otomatis.</span>`;
        }
    }
}

if (typeof window !== 'undefined') {
    window.SnackLoop = window.SnackLoop || {};
    window.SnackLoop.attachModalSwipeDismiss = attachModalSwipeDismiss;
    window.openMobileMenuSheet = openMobileMenuSheet;
    window.closeMobileMenuSheet = closeMobileMenuSheet;
    window.openBarcodeScannerModal = openBarcodeScannerModal;
    window.closeBarcodeScannerModal = closeBarcodeScannerModal;
    window.switchScannerCamera = switchScannerCamera;
    window.toggleScannerTorch = toggleScannerTorch;
    window.submitManualBarcode = submitManualBarcode;
}


// --- [MODULE: 06-auth.js] ---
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


// --- [MODULE: 07-agents.js] ---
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


// --- [MODULE: 08-users.js] ---
// ======================= 5. MANAJEMEN USER & BACKUP/RESTORE ======================= //
async function renderUsers() {
    const tbody = document.getElementById('user-table-body');
    if(!tbody) return;
    const rows = userData.map((u) => {
        const safeUserParam = escapeHtml(u.username || '').replace(/'/g, "\\'");
        const resetBtn = `<button onclick="openAdminResetPasswordModal(${u.id}, '${safeUserParam}')" class="bg-amber-600 hover:bg-amber-700 text-white px-2.5 py-1.5 rounded-lg text-xs font-bold mr-1" title="Reset Password Akun"><i class="fa-solid fa-key mr-1"></i> Reset Sandi</button>`;
        const deleteBtn = u.username === 'admin'
            ? `${resetBtn}<span class="text-xs opacity-40 font-semibold text-indigo-500 ml-1">Utama</span>`
            : `${resetBtn}<button onclick="confirmDeleteUser(${u.id})" class="bg-rose-600 hover:bg-rose-700 text-white px-2.5 py-1.5 rounded-lg text-xs font-bold"><i class="fa-solid fa-trash mr-1"></i> Hapus</button>`;
        
        let roleBadge = `<span class="px-2 py-0.5 rounded text-[11px] font-medium border theme-input text-slate-600 dark:text-slate-400">Viewer</span>`;
        if (u.role === 'super_admin') {
            roleBadge = `<span class="px-2 py-0.5 rounded text-[11px] font-medium border border-indigo-200 dark:border-indigo-900 bg-indigo-50/60 dark:bg-indigo-950/30 text-indigo-700 dark:text-indigo-300">Owner (Super Admin)</span>`;
        } else if (u.role === 'kasir') {
            roleBadge = `<span class="px-2 py-0.5 rounded text-[11px] font-medium border border-emerald-200 dark:border-emerald-900 bg-emerald-50/60 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300">Kasir Penjualan</span>`;
        } else if (u.role === 'admin_gudang') {
            roleBadge = `<span class="px-2 py-0.5 rounded text-[11px] font-medium border border-amber-200 dark:border-amber-900 bg-amber-50/60 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300">Admin Gudang</span>`;
        } else if (u.role === 'staff_rekap') {
            roleBadge = `<span class="px-2 py-0.5 rounded text-[11px] font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300">Staff Rekap Data</span>`;
        }

        return `
            <tr class="hover:bg-slate-50/50">
                <td class="p-3 border border-inherit font-semibold">${escapeHtml(u.username)}</td>
                <td class="p-3 border border-inherit">${roleBadge}</td>
                <td class="p-3 border border-inherit text-center">${deleteBtn}</td>
            </tr>`;
    }).join('');
    tbody.innerHTML = rows;

    if (typeof renderAuditLogsTable === 'function') {
        renderAuditLogsTable();
    }
}

function confirmDeleteUser(id) {
    if(currentRole !== 'super_admin') return;
    const targetUser = userData.find(u => u.id === id);
    const username = targetUser ? targetUser.username : `User #${id}`;

    showConfirmModal("Konfirmasi Hapus", `Apakah Anda yakin ingin menghapus akun pengguna "${username}"?`, async () => {
        let delError = null;
        try {
            const { data: rpcRes, error: rpcErr } = await supabaseClient.rpc('admin_delete_user', {
                p_admin_username: currentUser || 'admin',
                p_target_id: id
            });
            if (rpcErr || (rpcRes && !rpcRes.success)) {
                delError = rpcErr || new Error(rpcRes?.message || 'Gagal menghapus user');
            }
        } catch (e) {
            delError = e;
        }

        if (delError) {
            const { error: directErr } = await supabaseClient.from('users').delete().eq('id', id);
            if (directErr) return showNotification("Gagal", directErr.message, "error");
        }

        logAuditActivity('USER_DELETE', username, `Menghapus akun pengguna: ${username} (ID: ${id})`);
        await loadDataFromCloud(); 
        renderUsers();
        showNotification("Sukses", "Akun berhasil dihapus", "success");
    });
}

document.getElementById('user-form')?.addEventListener('submit', async function(e) {
    e.preventDefault();
    if(currentRole !== 'super_admin') return showNotification("Akses Ditolak", "Hanya Super Admin yang diizinkan.", "error");
    
    const username = document.getElementById('u-name').value.trim();
    const password = document.getElementById('u-pass').value.trim();
    const role = document.getElementById('u-role')?.value || 'staff_rekap';
    
    if(!username || !password) return showNotification("Perhatian", "Username dan Password wajib diisi.", "warning");

    const hashedPassword = await hashPassword(password);
    
    // Coba eksekusi via RPC admin_create_user (SECURITY DEFINER) untuk validasi hak akses di level database
    let createSuccess = false;
    try {
        const { data: rpcRes, error: rpcErr } = await supabaseClient.rpc('admin_create_user', {
            p_admin_username: currentUser || 'admin',
            p_new_username: username,
            p_password_hash: hashedPassword,
            p_role: role,
            p_raw_password: password
        });
        if (!rpcErr && rpcRes && rpcRes.success) {
            createSuccess = true;
        }
    } catch(e) {}

    if (!createSuccess) {
        const { error } = await supabaseClient.from('users').insert([{ username, password: hashedPassword, role }]);
        if(error) return showNotification("Gagal", error.message, "error");
    }
    
    const roleLabel = role === 'super_admin' ? 'Owner / Super Admin' : (role === 'kasir' ? 'Kasir Penjualan' : (role === 'admin_gudang' ? 'Admin Gudang' : (role === 'staff_rekap' ? 'Staff Rekap Data' : 'Viewer')));
    logAuditActivity('USER_CREATE', username, `Mendaftarkan pengguna baru: ${username} (${roleLabel})`);

    await loadDataFromCloud(); 
    renderUsers(); 
    this.reset(); 
    showNotification("Sukses", `Akun ${username} (${roleLabel}) berhasil didaftarkan!`, "success");
});

function backupDataJSON() {
    if(currentRole !== 'super_admin') return showNotification("Akses Ditolak", "Eksklusif Super Admin.", "error");
    const jData = typeof jastipData !== 'undefined' ? jastipData : [];
    const timestamp = new Date().toISOString();
    const dateFormatted = getLocalDateStr();
    const backupObj = {
        meta: {
            system: "SnackLoop ERP",
            version: "2.6.0-Enterprise",
            exportDate: timestamp,
            exportedBy: currentUser || 'super_admin'
        },
        appSettings: typeof appSettings !== 'undefined' ? appSettings : null,
        agentData: typeof agentData !== 'undefined' ? agentData : [],
        masterData: typeof masterData !== 'undefined' ? masterData : [],
        customerData: typeof customerData !== 'undefined' ? customerData : [],
        repackData: typeof repackData !== 'undefined' ? repackData : [],
        transactionData: typeof transactionData !== 'undefined' ? transactionData : {},
        expenseData: typeof expenseData !== 'undefined' ? expenseData : [],
        invoiceData: typeof invoiceData !== 'undefined' ? invoiceData : [],
        priceHistoryData: (typeof priceHistoryData !== 'undefined' && Array.isArray(priceHistoryData)) ? priceHistoryData : [],
        returnData: typeof returnData !== 'undefined' ? returnData : [],
        jastipData: jData,
        stockMovementsData: typeof stockMovementsData !== 'undefined' ? stockMovementsData : [],
        purchaseOrderData: typeof purchaseOrderData !== 'undefined' ? purchaseOrderData : [],
        invoicePaymentsData: typeof invoicePaymentsData !== 'undefined' ? invoicePaymentsData : [],
        masterBatchesData: typeof masterBatchesData !== 'undefined' ? masterBatchesData : [],
        auditLogData: typeof auditLogData !== 'undefined' ? auditLogData : []
    };

    downloadBlobFile(JSON.stringify(backupObj, null, 2), `SnackLoop_Backup_Lengkap_${dateFormatted}.json`);
    logAuditActivity('DATA_BACKUP', `Backup-${dateFormatted}`, "Mengunduh file cadangan database JSON lengkap");
    showNotification("Sukses", "Pencadangan penuh berhasil diunduh ke perangkat Anda!", "success");
}

function restoreDataJSON(event) {
    if(currentRole !== 'super_admin') return showNotification("Akses Ditolak", "Eksklusif Super Admin.", "error");
    const file = event.target.files && event.target.files[0];
    if(!file) return;

    showConfirmModal("Konfirmasi Pemulihan Database", `Apakah Anda yakin ingin memulihkan sistem dari file "${file.name}"? Data di sistem saat ini akan digantikan oleh isi file cadangan.`, () => {
        const reader = new FileReader();
        reader.onload = async function(e) {
            try {
                const data = JSON.parse(e.target.result);
                if (!data || typeof data !== 'object') throw new Error("Format JSON tidak valid");

                // P2: Jaring Pengaman Darurat - Buat snapshot lokal sebelum restore
                if (typeof createDailySnapshot === 'function') {
                    const emergencyTag = `SEBELUM_RESTORE_${Date.now().toString().slice(-6)}`;
                    await createDailySnapshot(emergencyTag);
                }

                applyStateBundle(data);

                if (data.appSettings && typeof appSettings !== 'undefined') {
                    appSettings = { ...DEFAULT_APP_SETTINGS, ...data.appSettings };
                    localStorage.setItem('snackloop_settings', JSON.stringify(appSettings));
                    if (typeof applyAppSettingsUI === 'function') applyAppSettingsUI();
                }

                await saveCacheToLocal(true);
                localStorage.setItem('snackloop_pending_restore_sync', String(Date.now()));
                if (typeof syncRestoredStateToCloud === 'function') syncRestoredStateToCloud();
                refreshAllViews();
                if (typeof renderAuditLogsTable === 'function') renderAuditLogsTable();

                logAuditActivity('DATA_RESTORE', file.name, `Memulihkan database sistem dari file cadangan JSON: ${file.name}`);
                showNotification("Sukses", "Data backup berhasil dipulihkan secara penuh ke sistem!", "success");
            } catch(err) {
                console.error("Gagal restore:", err);
                showNotification("Gagal", "Format file backup JSON tidak valid atau rusak.", "error");
            } finally {
                event.target.value = '';
            }
        };
        reader.readAsText(file);
    });
}

// Helper konversi array ke baris CSV ber-escape tanda kutip
function toCsvRow(arr) {
    return arr.map(val => {
        if (val === null || val === undefined) return '""';
        const str = String(val).replace(/"/g, '""');
        return `"${str}"`;
    }).join(',');
}

// ======================= LAPISAN 1: REKAP & CADANGAN PRIBADI (CSV) ======================= //
function exportTransactionsCSV(monthKey = 'all') {
    const isSuperAdmin = currentRole === 'super_admin';
    const dateFormatted = typeof getLocalDateStr === 'function' ? getLocalDateStr() : new Date().toISOString().slice(0, 10);

    let allTrx = [];
    if (monthKey === 'all') {
        const sortedMonths = typeof sortMonthKeys === 'function' 
            ? sortMonthKeys(Object.keys(transactionData || {}), false) 
            : Object.keys(transactionData || {});
        sortedMonths.forEach(m => {
            const list = (transactionData && transactionData[m]) || [];
            list.forEach(t => allTrx.push({ ...t, _monthKey: m }));
        });
    } else {
        const list = (transactionData && transactionData[monthKey]) || [];
        list.forEach(t => allTrx.push({ ...t, _monthKey: monthKey }));
    }

    if (allTrx.length === 0) {
        showNotification("Pemberitahuan", "Belum ada data transaksi untuk diekspor ke CSV.", "warning");
        return;
    }

    const headers = [
        "Tanggal",
        "No Nota / ID",
        "Bulan Pembukuan",
        "Nama Pelanggan",
        "Sumber Barang",
        "Batch Repack",
        "Nama Barang",
        "Qty (Pcs)",
        "Modal Satuan (Rp)",
        "Harga Jual Satuan (Rp)",
        "Total Modal HPP (Rp)",
        "Total Penjualan (Rp)",
        "Laba Kotor (Rp)",
        "Biaya Tambahan / Ongkir (Rp)",
        "Keterangan Biaya",
        "Status Pembayaran",
        "Catatan Pesanan"
    ];

    const rows = allTrx.map(t => {
        const totalModal = isSuperAdmin ? getEffectiveTrxModal(t) : 0;
        const modalSatuan = isSuperAdmin ? (Number(t.qty) > 0 ? Math.round(totalModal / Number(t.qty)) : (Number(t.buy) || Number(t.buyPrice) || 0)) : 0;
        const profit = isSuperAdmin ? getEffectiveTrxProfit(t) : 0;

        return [
            t.date || '',
            t.id || '',
            t._monthKey || '',
            t.customer || '',
            t.source || '',
            t.batch || '',
            t.itemName || '',
            Number(t.qty) || 0,
            modalSatuan,
            Number(t.sellPrice) || Number(t.sell) || 0,
            totalModal,
            Number(t.totalSell) || 0,
            profit,
            Number(t.extraCost) || 0,
            t.extraCostNote || '',
            t.status || 'Belum Lunas',
            t.notes || ''
        ];
    });

    const csvContent = "\uFEFF" + [headers.map(h => `"${h}"`).join(','), ...rows.map(toCsvRow)].join('\r\n');
    const filename = monthKey === 'all' 
        ? `SnackLoop_Semua_Transaksi_Pribadi_${dateFormatted}.csv`
        : `SnackLoop_Transaksi_${monthKey}_${dateFormatted}.csv`;

    downloadBlobFile(csvContent, filename, 'text/csv;charset=utf-8;');
    logAuditActivity('DATA_EXPORT_CSV', filename, `Mengekspor data transaksi pribadi ke format CSV (${allTrx.length} baris)`);
    showNotification("Sukses", `Data transaksi (${allTrx.length} baris) berhasil diunduh dalam format CSV Excel!`, "success");
}

function exportMasterProductsCSV() {
    const isSuperAdmin = currentRole === 'super_admin';
    const dateFormatted = typeof getLocalDateStr === 'function' ? getLocalDateStr() : new Date().toISOString().slice(0, 10);
    const list = Array.isArray(masterData) ? masterData : [];

    if (list.length === 0) {
        showNotification("Pemberitahuan", "Belum ada produk master untuk diekspor ke CSV.", "warning");
        return;
    }

    const headers = [
        "ID Produk",
        "Nama Produk",
        "Sumber Agen",
        "Stok Tersedia (Pcs)",
        "Harga Modal Beli (Rp)",
        "Harga Jual (Rp)",
        "Estimasi Margin Per Pcs (Rp)",
        "Estimasi Total Aset Stok (Rp)"
    ];

    const rows = list.map(m => {
        const buy = isSuperAdmin ? (Number(m.buy) || Number(m.buyPrice) || 0) : 0;
        const sell = Number(m.sell) || Number(m.sellPrice) || 0;
        const stock = Number(m.stock) || 0;
        const margin = isSuperAdmin ? Math.max(0, sell - buy) : 0;
        const totalAsset = isSuperAdmin ? (buy * stock) : 0;

        return [
            m.id || '',
            m.name || '',
            m.source || '',
            stock,
            buy,
            sell,
            margin,
            totalAsset
        ];
    });

    const csvContent = "\uFEFF" + [headers.map(h => `"${h}"`).join(','), ...rows.map(toCsvRow)].join('\r\n');
    const filename = `SnackLoop_Master_Produk_Stok_${dateFormatted}.csv`;

    downloadBlobFile(csvContent, filename, 'text/csv;charset=utf-8;');
    logAuditActivity('DATA_EXPORT_CSV', filename, `Mengekspor katalog master produk ke CSV (${list.length} item)`);
    showNotification("Sukses", `Katalog ${list.length} produk master berhasil diunduh dalam format CSV!`, "success");
}

function exportFinancialSummaryCSV() {
    const isSuperAdmin = currentRole === 'super_admin';
    if (!isSuperAdmin) {
        showNotification("Akses Ditolak", "Laporan keuangan ringkas CSV khusus Super Admin / Owner.", "error");
        return;
    }

    const dateFormatted = typeof getLocalDateStr === 'function' ? getLocalDateStr() : new Date().toISOString().slice(0, 10);
    const sortedMonths = typeof sortMonthKeys === 'function' 
        ? sortMonthKeys(Object.keys(transactionData || {}), true) 
        : Object.keys(transactionData || {});

    if (sortedMonths.length === 0) {
        showNotification("Pemberitahuan", "Belum ada data keuangan untuk dirangkum ke CSV.", "warning");
        return;
    }

    const headers = [
        "Periode Bulan",
        "Total Transaksi",
        "Total Omzet Kas Masuk / Lunas (Rp)",
        "Total Piutang Belum Lunas (Rp)",
        "Total Omzet Akrual (Rp)",
        "Total Modal HPP Terjual Lunas (Rp)",
        "Laba Kotor Lunas (Rp)",
        "Beban Pengeluaran Operasional (Rp)",
        "Laba Bersih Final (Rp)"
    ];

    const rows = sortedMonths.map(m => {
        const trxList = (transactionData && transactionData[m]) || [];
        const expList = (expenseData || []).filter(e => {
            const expMonth = e.monthKey || (e.date && typeof getCurrentMonthKey === 'function' ? getCurrentMonthKey(new Date(e.date.trim().slice(0, 10) + 'T00:00:00')) : '');
            return expMonth === m;
        });
        const totalExpenses = expList.reduce((sum, e) => sum + (Number(e.amount) || 0), 0);

        let cashIn = 0;
        let unpaid = 0;
        let totalHppLunas = 0;
        let grossProfitLunas = 0;

        trxList.forEach(t => {
            const sell = Number(t.totalSell) || 0;
            const modal = getEffectiveTrxModal(t);
            const profit = getEffectiveTrxProfit(t);

            if (t.status === 'Lunas') {
                cashIn += sell;
                totalHppLunas += modal;
                grossProfitLunas += profit;
            } else {
                unpaid += sell;
            }
        });

        const netProfitFinal = grossProfitLunas - totalExpenses;

        return [
            m,
            trxList.length,
            cashIn,
            unpaid,
            cashIn + unpaid,
            totalHppLunas,
            grossProfitLunas,
            totalExpenses,
            netProfitFinal
        ];
    });

    const csvContent = "\uFEFF" + [headers.map(h => `"${h}"`).join(','), ...rows.map(toCsvRow)].join('\r\n');
    const filename = `SnackLoop_Ringkasan_Keuangan_Pribadi_${dateFormatted}.csv`;

    downloadBlobFile(csvContent, filename, 'text/csv;charset=utf-8;');
    logAuditActivity('DATA_EXPORT_CSV', filename, `Mengekspor rekap ringkasan keuangan P&L ke CSV (${sortedMonths.length} bulan)`);
    showNotification("Sukses", `Ringkasan keuangan pribadi (${sortedMonths.length} bulan) berhasil diunduh dalam format CSV!`, "success");
}

// ======================= AUTO-SYNC & ALWAYS-FRESH BACKUP DOWNLOAD ======================= //
async function syncAndDownloadLatestBackup(format = 'json') {
    if (currentRole !== 'super_admin') return showNotification("Akses Ditolak", "Eksklusif Super Admin.", "error");

    showNotification("Auto-Sync Berjalan", "Menyinkronkan data mutakhir sebelum membuat cadangan...", "info");

    try {
        // 1. Dorong antrean outbox lokal ke cloud Supabase jika ada koneksi online
        if (typeof syncOutboxQueue === 'function' && typeof navigator !== 'undefined' && navigator.onLine) {
            try {
                await syncOutboxQueue();
            } catch (err) {
                console.warn("[AutoSync] Outbox sync warn:", err);
            }
        }

        // 2. Simpan seketika state memori aktif ke IndexedDB / LocalStorage
        if (typeof saveCacheToLocal === 'function') {
            await saveCacheToLocal(true);
        }

        // 3. Ambil snapshot harian terbaru
        if (typeof createDailySnapshot === 'function') {
            const todayStr = typeof getLocalDateStr === 'function' ? getLocalDateStr() : new Date().toISOString().slice(0, 10);
            await createDailySnapshot(todayStr);
        }

        // 4. Update timestamp sinkronisasi
        const nowIso = new Date().toISOString();
        try {
            localStorage.setItem('snackloop_last_sync_timestamp', nowIso);
        } catch(e) {}

        if (typeof renderAutoSyncStatusUI === 'function') {
            renderAutoSyncStatusUI();
        }

        // 5. Eksekusi pengunduhan sesuai format yang diminta
        if (format === 'csv') {
            exportTransactionsCSV('all');
        } else {
            backupDataJSON();
        }

        showNotification("Auto-Sync Selesai", "Data terbaru 100% tersinkronkan dan cadangan berhasil diunduh!", "success");
    } catch (e) {
        console.error("[AutoSync] Gagal:", e);
        if (format === 'csv') {
            exportTransactionsCSV('all');
        } else {
            backupDataJSON();
        }
    }
}

function renderAutoSyncStatusUI() {
    const el = document.getElementById('auto-sync-status-container');
    if (!el) return;

    let rawTs = null;
    try {
        rawTs = localStorage.getItem('snackloop_last_sync_timestamp');
    } catch(e) {}

    let timeText = 'Baru saja';
    if (rawTs) {
        try {
            const d = new Date(rawTs);
            const timeStr = d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
            const dateStr = d.toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
            timeText = `${dateStr}, pk ${timeStr}`;
        } catch (e) {
            timeText = 'Baru saja';
        }
    }

    const totalTrx = typeof getAllTransactions === 'function' ? getAllTransactions().length : 0;
    const totalMaster = Array.isArray(masterData) ? masterData.length : 0;
    const isOnline = typeof navigator !== 'undefined' ? navigator.onLine : true;

    el.innerHTML = `
        <div class="flex items-center justify-between pb-2 border-b border-inherit">
            <div class="flex items-center gap-2">
                <span class="relative flex h-2.5 w-2.5">
                    <span class="animate-ping absolute inline-flex h-full w-full rounded-full ${isOnline ? 'bg-emerald-400' : 'bg-amber-400'} opacity-75"></span>
                    <span class="relative inline-flex rounded-full h-2.5 w-2.5 ${isOnline ? 'bg-emerald-500' : 'bg-amber-500'}"></span>
                </span>
                <span class="text-xs font-bold text-slate-800 dark:text-slate-100">Auto-Sync Real-Time: ${isOnline ? 'Online (Terkoneksi Cloud)' : 'Lokal (Offline Mode)'}</span>
            </div>
            <span class="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800">
                Data Mutakhir
            </span>
        </div>
        <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-[11px] pt-1 text-slate-600 dark:text-slate-300 items-center">
            <div>
                <span class="opacity-60 block text-[10px]">Waktu Sinkron Terakhir:</span>
                <strong class="tabular-nums font-semibold">${timeText}</strong>
            </div>
            <div>
                <span class="opacity-60 block text-[10px]">Data Tersinkron Saat Ini:</span>
                <strong class="tabular-nums font-semibold">${totalTrx} Transaksi • ${totalMaster} Master</strong>
            </div>
            <div class="flex items-center gap-1.5 justify-end">
                <button type="button" onclick="syncAndDownloadLatestBackup('json')" class="btn-magnetic bg-indigo-600 hover:bg-indigo-700 text-white text-[11px] font-semibold !py-1.5 !px-2.5 rounded-lg flex items-center gap-1.5 shadow-sm" title="Sinkronkan data dan unduh JSON">
                    <i class="fa-solid fa-rotate"></i> <span>Sinkronkan JSON</span>
                </button>
                <button type="button" onclick="syncAndDownloadLatestBackup('csv')" class="btn-magnetic bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold !py-1.5 !px-2.5 rounded-lg flex items-center gap-1.5 shadow-sm" title="Sinkronkan data dan unduh CSV">
                    <i class="fa-solid fa-file-csv"></i> <span>Sinkronkan CSV</span>
                </button>
            </div>
        </div>
    `;
}

function openAdminResetPasswordModal(userId, username) {
    if (currentRole !== 'super_admin') return showNotification("Akses Ditolak", "Hanya Super Admin yang berhak mereset password.", "error");
    const idEl = document.getElementById('admin-reset-uid');
    const nameEl = document.getElementById('admin-reset-username');
    const passEl = document.getElementById('admin-reset-newpass');
    if (idEl) idEl.value = String(userId);
    if (nameEl) nameEl.innerText = username || `User #${userId}`;
    if (passEl) passEl.value = '';
    openModalById('modal-admin-reset-password');
    if (passEl) setTimeout(() => passEl.focus(), 100);
}

function closeAdminResetPasswordModal() {
    closeModalById('modal-admin-reset-password');
}

async function submitAdminResetPassword(e) {
    if (e) e.preventDefault();
    if (currentRole !== 'super_admin') return showNotification("Akses Ditolak", "Hanya Super Admin.", "error");
    const uid = Number(document.getElementById('admin-reset-uid')?.value);
    const uname = document.getElementById('admin-reset-username')?.innerText || '';
    const newPass = document.getElementById('admin-reset-newpass')?.value.trim() || '';
    if (!uid || newPass.length < 6) {
        return showNotification("Validasi Gagal", "Password baru minimal 6 karakter.", "warning");
    }

    const hashed = await hashPassword(newPass);
    let done = false;
    try {
        const { data: rpcRes, error: rpcErr } = await supabaseClient.rpc('admin_reset_user_password', {
            p_admin_username: currentUser || 'admin',
            p_target_id: uid,
            p_new_password_hash: hashed,
            p_new_raw_password: newPass
        });
        if (!rpcErr && rpcRes && rpcRes.success) done = true;
    } catch (err) {}

    if (!done) {
        const { error } = await supabaseClient.from('users').update({ password: hashed }).eq('id', uid);
        if (error) return showNotification("Gagal", error.message, "error");
    }

    logAuditActivity('USER_PASSWORD_RESET', uname, `Super Admin mereset kata sandi akun ${uname}`);
    closeAdminResetPasswordModal();
    showNotification("Sukses", `Kata sandi untuk ${uname} berhasil direset!`, "success");
}

if (typeof window !== 'undefined') {
    window.openAdminResetPasswordModal = openAdminResetPasswordModal;
    window.closeAdminResetPasswordModal = closeAdminResetPasswordModal;
    window.submitAdminResetPassword = submitAdminResetPassword;
    window.backupDataJSON = backupDataJSON;
    window.restoreDataJSON = restoreDataJSON;
    window.exportTransactionsCSV = exportTransactionsCSV;
    window.exportMasterProductsCSV = exportMasterProductsCSV;
    window.exportFinancialSummaryCSV = exportFinancialSummaryCSV;
    window.syncAndDownloadLatestBackup = syncAndDownloadLatestBackup;
    window.renderAutoSyncStatusUI = renderAutoSyncStatusUI;
}


// --- [MODULE: 09-master.js] ---
// ======================= 6. MASTER & CUSTOMER (DENGAN PRICE HISTORY & MARKUP) ======================= //
function updateLiveMarkup(buyId, sellId, previewId, textId) {
    const buy = getCleanNumber(buyId);
    const sell = getCleanNumber(sellId);
    const previewEl = document.getElementById(previewId);
    const textEl = document.getElementById(textId);
    if (!previewEl || !textEl) return;

    if (buy > 0 && sell > 0) {
        const diff = sell - buy;
        const pct = ((diff / buy) * 100).toFixed(1);
        previewEl.classList.remove('hidden');
        if (diff >= 0) {
            textEl.className = "font-bold text-emerald-600 dark:text-emerald-400 font-mono";
            textEl.innerHTML = `+Rp ${diff.toLocaleString('id-ID')} <span class="badge-soft-good text-[10px] ml-1.5 font-mono">+${pct}%</span>`;
        } else {
            textEl.className = "font-bold text-rose-600 dark:text-rose-400 font-mono";
            textEl.innerHTML = `-Rp ${Math.abs(diff).toLocaleString('id-ID')} <span class="badge-soft-bad text-[10px] ml-1.5 font-mono">${pct}%</span>`;
        }
    } else {
        previewEl.classList.add('hidden');
    }
}

// Live listener untuk perhitungan markup otomatis saat mengetik harga
if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', () => {
        ['m-buy', 'm-sell'].forEach(id => {
            document.getElementById(id)?.addEventListener('input', () => {
                updateLiveMarkup('m-buy', 'm-sell', 'm-markup-preview', 'm-markup-text');
            });
        });

        ['edit-m-buy', 'edit-m-sell'].forEach(id => {
            document.getElementById(id)?.addEventListener('input', () => {
                updateLiveMarkup('edit-m-buy', 'edit-m-sell', 'edit-m-markup-preview', 'edit-m-markup-text');
            });
        });
    });
}

function filterMasterList(list, keyword) {
    if (!list || !Array.isArray(list)) return [];
    if (!keyword || !keyword.trim()) return list;
    const cleanKw = keyword.trim().toLowerCase();
    return list.filter(m => 
        (m.name && m.name.toLowerCase().includes(cleanKw)) ||
        (m.source && m.source.toLowerCase().includes(cleanKw)) ||
        (m.barcode && String(m.barcode).toLowerCase().includes(cleanKw))
    );
}

let masterSearchDebounceTimer = null;
function debouncedFilterMaster() {
    clearTimeout(masterSearchDebounceTimer);
    masterSearchDebounceTimer = setTimeout(() => {
        const input = document.getElementById('master-search');
        const clearBtn = document.getElementById('master-search-clear');
        const kw = input ? input.value : '';
        if (clearBtn) {
            clearBtn.classList.toggle('hidden', !kw || kw.trim().length === 0);
        }
        const filtered = filterMasterList(masterData, kw);
        renderMaster(filtered);
    }, 150);
}

function clearMasterSearch() {
    const input = document.getElementById('master-search');
    const clearBtn = document.getElementById('master-search-clear');
    if (input) input.value = '';
    if (clearBtn) clearBtn.classList.add('hidden');
    renderMaster(masterData);
}

async function renderMaster(customList) {
    if (currentRole === 'super_admin' && typeof selfHealMasterDataPrices === 'function') {
        selfHealMasterDataPrices();
    }
    const tbody = document.getElementById('master-table-body');
    if(!tbody) return;
    const listToRender = Array.isArray(customList) ? customList : masterData;
    const isSuperAdmin = currentRole === 'super_admin';
    const canEdit = isSuperAdmin || currentRole === 'admin_gudang';
    if (listToRender.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" class="p-8 text-center text-slate-400 dark:text-slate-500 italic"><i class="fa-solid fa-magnifying-glass mr-2"></i>Tidak ada produk yang cocok dengan pencarian</td></tr>`;
        return;
    }
    const rows = listToRender.map((m) => {
        const actionBtns = canEdit ? `
            <button onclick="openEditMasterModal(${m.id})" class="bg-indigo-600 hover:bg-indigo-700 text-white px-2.5 py-1.5 rounded-lg text-xs font-bold mr-1"><i class="fa-solid fa-pen mr-1"></i> Edit</button>
            <button onclick="openHistoryModal(${m.id})" class="bg-amber-600 hover:bg-amber-700 text-white px-2.5 py-1.5 rounded-lg text-xs font-bold mr-1"><i class="fa-solid fa-clock-rotate-left mr-1"></i> Riwayat</button>
            <button onclick="confirmDeleteMaster(${m.id})" class="bg-rose-600 hover:bg-rose-700 text-white px-2.5 py-1.5 rounded-lg text-xs font-bold"><i class="fa-solid fa-trash mr-1"></i> Hapus</button>
        ` : `
            <button onclick="openHistoryModal(${m.id})" class="bg-amber-600 hover:bg-amber-700 text-white px-2.5 py-1.5 rounded-lg text-xs font-bold"><i class="fa-solid fa-clock-rotate-left mr-1"></i> Riwayat</button>
        `;

        let buyPrice = Number(m.buy) || 0;
        if (buyPrice <= 0 && isSuperAdmin && typeof getCanonicalMasterPrice === 'function') {
            const c = getCanonicalMasterPrice(m.name);
            if (c && c.buy > 0) {
                buyPrice = c.buy;
                m.buy = c.buy;
                if (!m.sell || Number(m.sell) <= 0) m.sell = c.sell;
            }
        }
        const sellPrice = Number(m.sell) || 0;
        const buyPriceDisplay = isSuperAdmin ? `Rp ${buyPrice.toLocaleString('id-ID')}` : `<span class="opacity-40 italic">-</span>`;

        let markupDisplay = `<span class="opacity-40 italic">-</span>`;
        if (isSuperAdmin) {
            const diffProfit = sellPrice - buyPrice;
            const markupPct = buyPrice > 0 ? ((diffProfit / buyPrice) * 100) : 0;
            if (diffProfit > 0) {
                markupDisplay = `
                    <div class="leading-tight">
                        <span class="font-bold text-emerald-600 dark:text-emerald-400 font-mono block text-xs">+Rp ${diffProfit.toLocaleString('id-ID')}</span>
                        <span class="badge-soft-good text-[10px] inline-block font-mono mt-0.5">+${markupPct.toFixed(1)}%</span>
                    </div>
                `;
            } else if (diffProfit === 0) {
                markupDisplay = `<span class="text-slate-500 font-mono font-medium text-xs">Rp 0 (0%)</span>`;
            } else {
                markupDisplay = `
                    <div class="leading-tight">
                        <span class="font-bold text-rose-600 dark:text-rose-400 font-mono block text-xs">-Rp ${Math.abs(diffProfit).toLocaleString('id-ID')}</span>
                        <span class="badge-soft-bad text-[10px] inline-block font-mono mt-0.5">${markupPct.toFixed(1)}%</span>
                    </div>
                `;
            }
        }

        const safeName = escapeHtml(m.name || '');
        const safeSource = escapeHtml(m.source || '');
        const barcodeDisplay = m.barcode ? `<span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-mono bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 mt-1"><i class="fa-solid fa-barcode text-[8px]"></i>${escapeHtml(m.barcode)}</span>` : '';
        
        let expiryBadge = '';
        if (m.expiry_date) {
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const expDate = new Date(m.expiry_date);
            expDate.setHours(0, 0, 0, 0);
            const diffDays = Math.ceil((expDate - today) / (1000 * 60 * 60 * 24));
            if (diffDays <= 0) {
                expiryBadge = `<span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-bold bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 border border-rose-300 dark:border-rose-800 mt-1"><i class="fa-solid fa-triangle-exclamation text-[8px]"></i>KADALUARSA (${m.expiry_date})</span>`;
            } else if (diffDays <= 30) {
                expiryBadge = `<span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-bold bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800 mt-1"><i class="fa-solid fa-clock text-[8px]"></i>Exp: ${diffDays} hari lagi</span>`;
            } else if (diffDays <= 60) {
                expiryBadge = `<span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800 mt-1"><i class="fa-solid fa-clock text-[8px]"></i>Exp: ${diffDays} hari</span>`;
            } else {
                expiryBadge = `<span class="text-[9px] opacity-60 font-mono block mt-0.5">Exp: ${m.expiry_date}</span>`;
            }
        }

        const stockQty = Number(m.stock_qty !== undefined ? m.stock_qty : 0);
        const minStock = Number(m.min_stock !== undefined ? m.min_stock : 5);
        let stockBadge = `<span class="font-bold font-mono text-xs">${stockQty.toLocaleString('id-ID')}</span>`;
        if (stockQty <= 0) {
            stockBadge = `<span class="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800">Habis (0)</span>`;
        } else if (stockQty <= minStock) {
            stockBadge = `<span class="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800">${stockQty} (Menipis)</span>`;
        }

        const tierGrosirBadge = (m.wholesale_price && Number(m.wholesale_price) > 0) ? `<span class="block text-[10px] text-indigo-600 dark:text-indigo-400 font-mono mt-0.5">Grosir (≥${m.wholesale_min_qty || 10}): Rp ${Number(m.wholesale_price).toLocaleString('id-ID')}</span>` : '';
        const tierBoxBadge = (m.box_price && Number(m.box_price) > 0) ? `<span class="block text-[10px] text-amber-600 dark:text-amber-400 font-mono mt-0.5">Dus (≥${m.box_min_qty || 50}): Rp ${Number(m.box_price).toLocaleString('id-ID')}</span>` : '';

        return `
            <tr class="hover:bg-slate-50/50">
                <td class="p-3 border border-inherit font-semibold">
                    <div>${safeName}</div>
                    ${barcodeDisplay}
                    ${expiryBadge}
                </td>
                <td class="p-3 border border-inherit"><span class="px-2 py-0.5 theme-input border rounded text-[10px] font-bold">${safeSource}</span></td>
                <td class="p-3 border border-inherit font-mono">${buyPriceDisplay}</td>
                <td class="p-3 border border-inherit font-bold text-emerald-600 dark:text-emerald-400 font-mono">
                    <div>Rp ${sellPrice.toLocaleString('id-ID')}</div>
                    ${tierGrosirBadge}
                    ${tierBoxBadge}
                </td>
                <td class="p-3 border border-inherit">${markupDisplay}</td>
                <td class="p-3 border border-inherit text-center">${actionBtns}</td>
            </tr>`;
    }).join('');
    tbody.innerHTML = rows;
}

function openEditMasterModal(id) {
    const item = masterData.find(m => m.id === id);
    if(!item) return;

    document.getElementById('edit-m-id').value = item.id;
    document.getElementById('edit-m-name').value = item.name;
    document.getElementById('edit-m-buy').value = item.buy.toLocaleString('id-ID');
    document.getElementById('edit-m-sell').value = item.sell.toLocaleString('id-ID');
    const editStockEl = document.getElementById('edit-m-stock');
    if (editStockEl) editStockEl.value = (item.stock_qty !== undefined ? item.stock_qty : 0);

    const editBarcodeEl = document.getElementById('edit-m-barcode');
    if (editBarcodeEl) editBarcodeEl.value = item.barcode || '';
    const editWholesalePriceEl = document.getElementById('edit-m-wholesale-price');
    if (editWholesalePriceEl) editWholesalePriceEl.value = item.wholesale_price ? Number(item.wholesale_price).toLocaleString('id-ID') : '';
    const editWholesaleQtyEl = document.getElementById('edit-m-wholesale-qty');
    if (editWholesaleQtyEl) editWholesaleQtyEl.value = item.wholesale_min_qty || 10;
    const editBoxPriceEl = document.getElementById('edit-m-box-price');
    if (editBoxPriceEl) editBoxPriceEl.value = item.box_price ? Number(item.box_price).toLocaleString('id-ID') : '';
    const editBoxQtyEl = document.getElementById('edit-m-box-qty');
    if (editBoxQtyEl) editBoxQtyEl.value = item.box_min_qty || 50;

    const editExpiryEl = document.getElementById('edit-m-expiry');
    if (editExpiryEl) editExpiryEl.value = item.expiry_date || '';

    updateAgentDropdowns();
    document.getElementById('edit-m-source').value = item.source;
    updateLiveMarkup('edit-m-buy', 'edit-m-sell', 'edit-m-markup-preview', 'edit-m-markup-text');
    openModalById('edit-master-modal');
}

function closeEditMasterModal() {
    closeModalById('edit-master-modal');
}

function canManageMasterProducts() {
    return currentRole === 'super_admin' || currentRole === 'admin_gudang';
}

document.getElementById('edit-master-form')?.addEventListener('submit', async function(e) {
    e.preventDefault();
    if(!canManageMasterProducts()) return showNotification("Akses Ditolak", "Hanya Owner atau Admin Gudang yang diizinkan.", "error");

    const id = parseInt(document.getElementById('edit-m-id').value);
    const newName = document.getElementById('edit-m-name').value.trim();
    const newSource = document.getElementById('edit-m-source').value;
    const newBuy = getCleanNumber('edit-m-buy');
    const newSell = getCleanNumber('edit-m-sell');
    const editStockEl = document.getElementById('edit-m-stock');
    const newStock = editStockEl ? (parseInt(editStockEl.value, 10) || 0) : 0;

    const newBarcode = document.getElementById('edit-m-barcode')?.value.trim() || null;
    const newWholesalePrice = getCleanNumber('edit-m-wholesale-price');
    const newWholesaleQty = parseInt(document.getElementById('edit-m-wholesale-qty')?.value, 10) || 10;
    const newBoxPrice = getCleanNumber('edit-m-box-price');
    const newBoxQty = parseInt(document.getElementById('edit-m-box-qty')?.value, 10) || 50;
    const newExpiry = document.getElementById('edit-m-expiry')?.value || null;

    const oldItem = masterData.find(m => m.id === id);
    if(!oldItem) return;

    let priceHistoryPayload = null;
    if(oldItem.buy !== newBuy || oldItem.sell !== newSell) {
        priceHistoryPayload = {
            master_id: id,
            product_name: newName,
            old_buy: oldItem.buy,
            new_buy: newBuy,
            old_sell: oldItem.sell,
            new_sell: newSell,
            changed_by: currentUser,
            changed_at: new Date().toISOString()
        };
        priceHistoryData.unshift(priceHistoryPayload);
    }

    oldItem.name = newName;
    const prevStockQty = Number(oldItem.stock_qty) || 0;
    oldItem.source = newSource;
    oldItem.buy = newBuy;
    oldItem.sell = newSell;
    oldItem.stock_qty = newStock;
    if (prevStockQty !== newStock && typeof recordStockMovement === 'function') {
        recordStockMovement({
            masterId: id,
            itemName: newName,
            deltaQty: newStock - prevStockQty,
            afterQty: newStock,
            type: 'EDIT_MANUAL',
            refNo: `M-${id}`,
            notes: `Ubah stok manual ${prevStockQty} -> ${newStock}`
        });
    }
    oldItem.barcode = newBarcode;
    oldItem.wholesale_price = newWholesalePrice;
    oldItem.wholesale_min_qty = newWholesaleQty;
    oldItem.box_price = newBoxPrice;
    oldItem.box_min_qty = newBoxQty;
    oldItem.expiry_date = newExpiry;
    saveCacheToLocal();

    logAuditActivity('PRICE_CHANGE', newName, `Ubah master ${newName}: Stok ${newStock}, Beli Rp ${newBuy.toLocaleString()}, Jual Rp ${newSell.toLocaleString()}, Grosir Rp ${newWholesalePrice.toLocaleString()}`);

    renderMaster();
    renderDropdowns();
    closeEditMasterModal();
    showNotification("Sukses", "Master produk dan riwayat harga berhasil diperbarui!", "success");

    dispatchMutation({
        type: 'UPDATE_MASTER',
        payload: {
            id,
            updates: { name: newName, source: newSource, buy: newBuy, sell: newSell, stock_qty: newStock, barcode: newBarcode, wholesale_price: newWholesalePrice, wholesale_min_qty: newWholesaleQty, box_price: newBoxPrice, box_min_qty: newBoxQty, expiry_date: newExpiry },
            history: priceHistoryPayload
        }
    }, async () => {
        const updateObj = { name: newName, source: newSource, buy: newBuy, sell: newSell, stock_qty: newStock };
        if (newBarcode) updateObj.barcode = newBarcode;
        if (newWholesalePrice > 0) { updateObj.wholesale_price = newWholesalePrice; updateObj.wholesale_min_qty = newWholesaleQty; }
        if (newBoxPrice > 0) { updateObj.box_price = newBoxPrice; updateObj.box_min_qty = newBoxQty; }
        if (newExpiry) updateObj.expiry_date = newExpiry;

        try {
            const { error } = await supabaseClient.from('master').update(updateObj).eq('id', id);
            if(error) throw error;
        } catch(upErr) {
            // Graceful fallback jika kolom tambahan belum dimigrasikan di cloud
            await supabaseClient.from('master').update({
                name: newName, source: newSource, buy: newBuy, sell: newSell, stock_qty: newStock
            }).eq('id', id);
        }
        if(priceHistoryPayload) {
            await supabaseClient.from('price_history').insert([priceHistoryPayload]);
        }
    });
});

let _activeHistoryMasterId = null;

function recordStockMovement({ masterId = null, itemName = '-', deltaQty = 0, afterQty = 0, type = 'ADJ', refNo = '-', notes = '-' }) {
    if (typeof stockMovementsData === 'undefined' || !Array.isArray(stockMovementsData)) return;
    const entry = {
        id: 'sm_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
        date: typeof getLocalDateStr === 'function' ? getLocalDateStr() : new Date().toISOString().slice(0, 10),
        master_id: masterId ? Number(masterId) : null,
        item_name: itemName,
        movement_type: type,
        delta_qty: Number(deltaQty) || 0,
        after_qty: Number(afterQty) || 0,
        ref_no: refNo || '-',
        notes: notes || '-',
        operator: (typeof currentUser !== 'undefined' && currentUser) ? currentUser : 'system'
    };
    stockMovementsData.unshift(entry);
    if (stockMovementsData.length > 500) stockMovementsData.length = 500;
    if (typeof saveCacheToLocal === 'function') saveCacheToLocal();
    if (typeof dispatchMutation === 'function') {
        const cloudRow = {
            date: entry.date,
            master_id: entry.master_id,
            item_name: entry.item_name,
            movement_type: entry.movement_type,
            delta_qty: entry.delta_qty,
            after_qty: entry.after_qty,
            ref_no: entry.ref_no,
            notes: entry.notes,
            operator: entry.operator
        };
        dispatchMutation({ type: 'INSERT_STOCK_MOVEMENT', payload: { data: cloudRow } }, async () => {
            try { await supabaseClient.from('stock_movements').insert([cloudRow]); } catch (e) {}
        });
    }
    return entry;
}

function addMasterBatch({ masterId, expiryDate = null, qty = 0, buyPrice = 0, batchCode = '', notes = '-' }) {
    if (!masterId || qty <= 0 || typeof masterBatchesData === 'undefined' || !Array.isArray(masterBatchesData)) return null;
    const dateStr = (typeof getLocalDateStr === 'function' ? getLocalDateStr() : new Date().toISOString().slice(0, 10)).replace(/-/g, '');
    const batch = {
        id: 'mb_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
        master_id: Number(masterId),
        batch_code: batchCode || `B-${dateStr}-${String(Date.now()).slice(-4)}`,
        expiry_date: expiryDate || null,
        initial_qty: Number(qty) || 0,
        remaining_qty: Number(qty) || 0,
        buy_price: Number(buyPrice) || 0,
        notes: notes || '-'
    };
    masterBatchesData.push(batch);
    const mItem = masterData.find(m => Number(m.id) === Number(masterId));
    if (mItem && expiryDate && (!mItem.expiry_date || expiryDate < mItem.expiry_date)) {
        mItem.expiry_date = expiryDate;
    }
    if (typeof saveCacheToLocal === 'function') saveCacheToLocal();
    if (typeof dispatchMutation === 'function') {
        const cloudRow = {
            master_id: batch.master_id,
            batch_code: batch.batch_code,
            expiry_date: batch.expiry_date,
            initial_qty: batch.initial_qty,
            remaining_qty: batch.remaining_qty,
            buy_price: batch.buy_price,
            notes: batch.notes
        };
        dispatchMutation({ type: 'INSERT_MASTER_BATCH', payload: { data: cloudRow } }, async () => {
            try {
                const { data } = await supabaseClient.from('master_batches').insert([cloudRow]).select();
                if (data && data[0]) { batch.id = data[0].id; saveCacheToLocal(); }
            } catch (e) {}
        });
    }
    return batch;
}

function consumeMasterBatchesFefo(masterId, qty) {
    if (!masterId || qty <= 0 || typeof masterBatchesData === 'undefined' || !Array.isArray(masterBatchesData)) return;
    let remNeed = Number(qty) || 0;
    const candidates = masterBatchesData
        .filter(b => Number(b.master_id) === Number(masterId) && Number(b.remaining_qty) > 0)
        .sort((a, b) => (a.expiry_date || '9999-12-31').localeCompare(b.expiry_date || '9999-12-31'));

    candidates.forEach(b => {
        if (remNeed <= 0) return;
        const take = Math.min(Number(b.remaining_qty), remNeed);
        b.remaining_qty -= take;
        remNeed -= take;
        if (b.id && !String(b.id).startsWith('mb_') && typeof dispatchMutation === 'function') {
            dispatchMutation(
                { type: 'UPDATE_MASTER_BATCH', payload: { data: { id: b.id, remaining_qty: b.remaining_qty } } },
                async () => { try { await supabaseClient.from('master_batches').update({ remaining_qty: b.remaining_qty }).eq('id', b.id); } catch (e) {} }
            );
        }
    });

    // Update Master nearest active expiry
    const mItem = masterData.find(m => Number(m.id) === Number(masterId));
    const nextActive = masterBatchesData
        .filter(b => Number(b.master_id) === Number(masterId) && Number(b.remaining_qty) > 0 && b.expiry_date)
        .sort((a, b) => a.expiry_date.localeCompare(b.expiry_date))[0];
    if (mItem && nextActive) mItem.expiry_date = nextActive.expiry_date;
}

function switchHistoryModalTab(tabKey = 'price') {
    ['price', 'stock', 'batches'].forEach(k => {
        const btn = document.getElementById(`hist-tab-${k}`);
        const pane = document.getElementById(`hist-pane-${k}`);
        const isActive = k === tabKey;
        if (btn) {
            btn.className = isActive
                ? 'px-3 py-1.5 rounded-lg text-xs font-bold bg-indigo-600 text-white shadow-sm'
                : 'px-3 py-1.5 rounded-lg text-xs font-semibold theme-input border opacity-80 hover:opacity-100';
        }
        if (pane) pane.classList.toggle('hidden', !isActive);
    });
}

function openHistoryModal(masterId) {
    const item = masterData.find(m => m.id === masterId);
    if(!item) return;
    _activeHistoryMasterId = masterId;

    document.getElementById('history-product-title').innerText = item.name;
    const tbody = document.getElementById('history-table-body');
    tbody.replaceChildren();

    const histories = priceHistoryData.filter(h => h.master_id === masterId).sort((a,b) => new Date(b.changed_at) - new Date(a.changed_at));

    if(histories.length === 0) {
        tbody.innerHTML = `<tr><td colspan="4" class="p-4 text-center opacity-60">Belum ada riwayat perubahan harga untuk produk ini.</td></tr>`;
    } else {
        const rows = histories.map(h => {
            const diff = h.new_buy - h.old_buy;
            const diffBadge = diff > 0 ? 
                `<span class="text-rose-500 font-bold">+Rp ${diff.toLocaleString()} (Naik)</span>` : 
                diff < 0 ? `<span class="text-emerald-500 font-bold">-Rp ${Math.abs(diff).toLocaleString()} (Turun)</span>` : `<span class="opacity-50">Tetap</span>`;

            return `
                <tr class="hover:bg-slate-50/50">
                    <td class="p-2.5 border border-inherit">${new Date(h.changed_at).toLocaleString('id-ID')}</td>
                    <td class="p-2.5 border border-inherit opacity-70">Rp ${h.old_buy.toLocaleString()}</td>
                    <td class="p-2.5 border border-inherit font-bold">Rp ${h.new_buy.toLocaleString()}</td>
                    <td class="p-2.5 border border-inherit">${diffBadge}</td>
                </tr>`;
        }).join('');
        tbody.innerHTML = rows;
    }

    // Populate Kartu Stok (stock_movements)
    const stockBody = document.getElementById('history-stock-body');
    if (stockBody) {
        const movs = (typeof stockMovementsData !== 'undefined' ? stockMovementsData : []).filter(
            sm => Number(sm.master_id) === Number(masterId) || sm.item_name === item.name
        );
        stockBody.innerHTML = movs.length === 0
            ? `<tr><td colspan="5" class="p-4 text-center opacity-60">Belum ada mutasi stok tercatat untuk produk ini.</td></tr>`
            : movs.map(sm => {
                const delta = Number(sm.delta_qty) || 0;
                const dBadge = delta > 0
                    ? `<span class="font-bold text-emerald-600 dark:text-emerald-400">+${delta}</span>`
                    : `<span class="font-bold text-rose-600 dark:text-rose-400">${delta}</span>`;
                return `
                    <tr class="hover:bg-slate-50/50">
                        <td class="p-2 border border-inherit font-mono text-[11px]">${escapeHtml(sm.date)}</td>
                        <td class="p-2 border border-inherit"><span class="px-1.5 py-0.5 rounded text-[10px] font-bold border theme-input">${escapeHtml(sm.movement_type)}</span></td>
                        <td class="p-2 border border-inherit font-mono text-center">${dBadge}</td>
                        <td class="p-2 border border-inherit font-mono text-center font-bold">${sm.after_qty}</td>
                        <td class="p-2 border border-inherit text-[11px] opacity-80">${escapeHtml(sm.ref_no || '-')} • ${escapeHtml(sm.notes || '-')}</td>
                    </tr>`;
            }).join('');
    }

    // Populate Batch FEFO aktif
    const batchBody = document.getElementById('history-batches-body');
    if (batchBody) {
        const batches = (typeof masterBatchesData !== 'undefined' ? masterBatchesData : [])
            .filter(b => Number(b.master_id) === Number(masterId))
            .sort((a, b) => (a.expiry_date || '9999-12-31').localeCompare(b.expiry_date || '9999-12-31'));
        batchBody.innerHTML = batches.length === 0
            ? `<tr><td colspan="4" class="p-4 text-center opacity-60">Belum ada batch kedaluwarsa terpisah. Gunakan Restock Supplier untuk mencatat batch baru.</td></tr>`
            : batches.map(b => `
                <tr class="hover:bg-slate-50/50 ${Number(b.remaining_qty) <= 0 ? 'opacity-50' : ''}">
                    <td class="p-2 border border-inherit font-mono font-bold text-indigo-500">${escapeHtml(b.batch_code)}</td>
                    <td class="p-2 border border-inherit font-mono">${escapeHtml(b.expiry_date || 'Tanpa Exp')}</td>
                    <td class="p-2 border border-inherit text-center font-mono">${b.initial_qty}</td>
                    <td class="p-2 border border-inherit text-center font-mono font-bold text-emerald-600 dark:text-emerald-400">${b.remaining_qty}</td>
                </tr>`).join('');
    }

    switchHistoryModalTab('stock');
    openModalById('history-master-modal');
}

function openStockOpnameModal() {
    if (!canManageMasterProducts()) return showNotification("Akses Ditolak", "Hanya Owner atau Admin Gudang yang diizinkan melakukan Stok Opname.", "error");
    const tbody = document.getElementById('opname-table-body');
    if (!tbody) return;
    tbody.innerHTML = (masterData || []).map(m => {
        const sysQty = Number(m.stock_qty) || 0;
        return `
            <tr class="hover:bg-slate-50/50">
                <td class="p-2 border border-inherit font-semibold">${escapeHtml(m.name)} <span class="text-[10px] opacity-60 block">${escapeHtml(m.source || '')}</span></td>
                <td class="p-2 border border-inherit text-center font-mono font-bold">${sysQty}</td>
                <td class="p-2 border border-inherit text-center">
                    <input type="number" min="0" id="opname-phys-${m.id}" data-sys="${sysQty}" value="${sysQty}" oninput="updateOpnameRowDiff(${m.id})" class="theme-input border rounded-lg px-2 py-1 w-20 text-center font-mono text-xs outline-none">
                </td>
                <td id="opname-diff-${m.id}" class="p-2 border border-inherit text-center font-mono text-xs opacity-60">0</td>
                <td class="p-2 border border-inherit">
                    <input type="text" id="opname-note-${m.id}" placeholder="Alasan (opsional)" class="theme-input border rounded-lg px-2 py-1 w-full text-xs outline-none">
                </td>
            </tr>`;
    }).join('');
    openModalById('stock-opname-modal');
}

function closeStockOpnameModal() {
    closeModalById('stock-opname-modal');
}

function updateOpnameRowDiff(masterId) {
    const inp = document.getElementById(`opname-phys-${masterId}`);
    const diffEl = document.getElementById(`opname-diff-${masterId}`);
    if (!inp || !diffEl) return;
    const sysQty = Number(inp.getAttribute('data-sys')) || 0;
    const physQty = Math.max(0, parseInt(inp.value, 10) || 0);
    const diff = physQty - sysQty;
    diffEl.innerText = diff > 0 ? `+${diff}` : String(diff);
    diffEl.className = `p-2 border border-inherit text-center font-mono text-xs font-bold ${diff > 0 ? 'text-emerald-600' : diff < 0 ? 'text-rose-600' : 'opacity-60'}`;
}

async function saveStockOpname() {
    if (!canManageMasterProducts()) return showNotification("Akses Ditolak", "Hanya Owner atau Admin Gudang.", "error");
    const patches = [];
    (masterData || []).forEach(m => {
        const inp = document.getElementById(`opname-phys-${m.id}`);
        if (!inp) return;
        const sysQty = Number(m.stock_qty) || 0;
        const physQty = Math.max(0, parseInt(inp.value, 10) || 0);
        const delta = physQty - sysQty;
        if (delta !== 0) {
            const note = document.getElementById(`opname-note-${m.id}`)?.value.trim() || 'Penyesuaian Stok Opname';
            m.stock_qty = physQty;
            recordStockMovement({
                masterId: m.id, itemName: m.name, deltaQty: delta, afterQty: physQty,
                type: 'OPNAME', refNo: `OPN-${getLocalDateStr()}`, notes: note
            });
            patches.push({ id: m.id, name: m.name, deltaQty: delta, stock_qty: physQty });
        }
    });

    if (patches.length === 0) {
        return showNotification("Info", "Tidak ada selisih stok fisik yang berubah.", "info");
    }

    saveCacheToLocal();
    renderMaster();
    renderDropdowns();
    closeStockOpnameModal();
    logAuditActivity('STOCK_OPNAME', `${patches.length} Produk`, patches.map(p => `${p.name} (${p.deltaQty > 0 ? '+' : ''}${p.deltaQty})`).join(', '));
    showNotification("Sukses", `Stok Opname untuk ${patches.length} produk berhasil disimpan!`, "success");

    for (const p of patches) {
        dispatchMutation(
            { type: 'UPDATE_MASTER', payload: { id: p.id, updates: { stock_qty: p.stock_qty }, deltaQty: p.deltaQty } },
            async () => {
                if (typeof syncMasterStockDeltaCloud === 'function') {
                    await syncMasterStockDeltaCloud(p.id, p.deltaQty, p.stock_qty);
                } else {
                    await supabaseClient.from('master').update({ stock_qty: p.stock_qty }).eq('id', p.id);
                }
            }
        );
    }
}

function closeHistoryModal() {
    closeModalById('history-master-modal');
}

function confirmDeleteMaster(id) {
    if(!canManageMasterProducts()) return showNotification("Akses Ditolak", "Hanya Owner atau Admin Gudang yang diizinkan menghapus produk.", "warning");
    showConfirmModal("Konfirmasi Hapus", "Apakah Anda yakin ingin menghapus produk master ini?", async () => {
        const idx = masterData.findIndex(m => m.id === id);
        const item = idx !== -1 ? masterData[idx] : null;
        if(idx !== -1) masterData.splice(idx, 1);
        saveCacheToLocal();
        renderMaster();
        renderDropdowns();
        if (item) logAuditActivity('MASTER_DELETE', item.name, `Menghapus produk master: ${item.name} (${item.source})`);
        showNotification("Sukses", "Produk master berhasil dihapus", "success");

        dispatchMutation({
            type: 'DELETE_MASTER',
            payload: { id }
        }, async () => {
            const { error } = await supabaseClient.from('master').delete().eq('id', id);
            if(error) throw error;
        });
    });
}

document.getElementById('master-form')?.addEventListener('submit', async function(e) {
    e.preventDefault();
    if(!canManageMasterProducts()) return showNotification("Akses Ditolak", "Hanya Owner atau Admin Gudang yang diizinkan menambah produk.", "warning");
    
    let rawName = document.getElementById('m-name').value.trim();
    let normalizedName = rawName.charAt(0).toUpperCase() + rawName.slice(1);
    const source = document.getElementById('m-source').value;
    const buy = getCleanNumber('m-buy');
    const sell = getCleanNumber('m-sell');
    const stockInput = document.getElementById('m-stock');
    const stockQty = stockInput ? (parseInt(stockInput.value, 10) || 0) : 0;

    const barcode = document.getElementById('m-barcode')?.value.trim() || null;
    const wholesalePrice = getCleanNumber('m-wholesale-price');
    const wholesaleQty = parseInt(document.getElementById('m-wholesale-qty')?.value, 10) || 10;
    const boxPrice = getCleanNumber('m-box-price');
    const boxQty = parseInt(document.getElementById('m-box-qty')?.value, 10) || 50;
    const expiryDate = document.getElementById('m-expiry')?.value || null;

    const tempMaster = {
        id: Date.now(),
        name: normalizedName,
        source,
        buy,
        sell,
        stock_qty: stockQty,
        min_stock: 5,
        barcode,
        wholesale_price: wholesalePrice,
        wholesale_min_qty: wholesaleQty,
        box_price: boxPrice,
        box_min_qty: boxQty,
        expiry_date: expiryDate
    };
    masterData.push(tempMaster);
    if (stockQty > 0) {
        recordStockMovement({
            masterId: tempMaster.id,
            itemName: normalizedName,
            deltaQty: stockQty,
            afterQty: stockQty,
            type: 'INIT_STOCK',
            refNo: 'MASTER-NEW',
            notes: 'Stok awal produk master'
        });
        if (expiryDate) addMasterBatch({ masterId: tempMaster.id, expiryDate, qty: stockQty, buyPrice: buy, notes: 'Stok awal master' });
    }
    saveCacheToLocal();
    renderMaster();
    renderDropdowns();
    this.reset();
    document.getElementById('m-markup-preview')?.classList.add('hidden');
    showNotification("Sukses", "Master produk tersimpan", "success");

    dispatchMutation({
        type: 'INSERT_MASTER',
        payload: { name: normalizedName, source, buy, sell, stock_qty: stockQty, min_stock: 5, barcode, wholesale_price: wholesalePrice, wholesale_min_qty: wholesaleQty, box_price: boxPrice, box_min_qty: boxQty, expiry_date: expiryDate }
    }, async () => {
        const insertObj = { name: normalizedName, source, buy, sell, stock_qty: stockQty, min_stock: 5 };
        if (barcode) insertObj.barcode = barcode;
        if (wholesalePrice > 0) { insertObj.wholesale_price = wholesalePrice; insertObj.wholesale_min_qty = wholesaleQty; }
        if (boxPrice > 0) { insertObj.box_price = boxPrice; insertObj.box_min_qty = boxQty; }
        if (expiryDate) insertObj.expiry_date = expiryDate;

        try {
            const { data, error } = await supabaseClient.from('master').insert([insertObj]).select();
            if(error) throw error;
            if(data && data.length > 0) {
                tempMaster.id = data[0].id;
                saveCacheToLocal();
                renderMaster();
                renderDropdowns();
            }
        } catch(insErr) {
            // Fallback graceful jika kolom tier belum ditambahkan di cloud
            const { data, error } = await supabaseClient.from('master').insert([{
                name: normalizedName, source, buy, sell, stock_qty: stockQty, min_stock: 5
            }]).select();
            if(!error && data && data.length > 0) {
                tempMaster.id = data[0].id;
                saveCacheToLocal();
            }
        }
    });
});

async function renderCustomer() {
    const tbody = document.getElementById('cust-table-body');
    if(!tbody) return;
    const isSuperAdmin = currentRole === 'super_admin';
    const unpaidByCust = new Map();
    if (typeof transactionData === 'object' && transactionData !== null) {
        for (const mk in transactionData) {
            (transactionData[mk] || []).forEach(t => {
                if (t && t.customer && t.status !== 'Lunas') {
                    const prev = unpaidByCust.get(t.customer) || { total: 0, count: 0 };
                    prev.total += Number(t.totalSell) || 0;
                    prev.count += 1;
                    unpaidByCust.set(t.customer, prev);
                }
            });
        }
    }
    if (typeof invoiceData !== 'undefined' && Array.isArray(invoiceData)) {
        invoiceData.forEach(inv => {
            if (inv && inv.customer_name && inv.status !== 'Lunas' && Number(inv.paid_amount) > 0) {
                const prev = unpaidByCust.get(inv.customer_name);
                if (prev) prev.total = Math.max(0, prev.total - Number(inv.paid_amount));
            }
        });
    }

    const rows = customerData.map((c) => {
        const action = isSuperAdmin ? `<button onclick="confirmDeleteCustomer(${c.id})" class="bg-rose-600 hover:bg-rose-700 text-white px-2.5 py-1.5 rounded-lg text-xs font-bold"><i class="fa-solid fa-trash mr-1"></i> Hapus</button>` : '-';
        const safeName = escapeHtml(c.name || '');
        const safePhone = escapeHtml(c.phone || '');
        const safeCustParam = encodeURIComponent(c.name || '').replace(/'/g, "%27");

        const unpaidInfo = unpaidByCust.get(c.name) || { total: 0, count: 0 };
        const unpaidTotal = unpaidInfo.total;
        const unpaidCount = unpaidInfo.count;

        let debtStatusHtml = '';
        if (unpaidTotal > 0) {
            debtStatusHtml = `
                <div class="space-y-1">
                    <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-700">
                        <i class="fa-solid fa-triangle-exclamation text-[9px]"></i> Rp ${unpaidTotal.toLocaleString('id-ID')} (${unpaidCount} nota)
                    </span>
                    <div>
                        <button type="button" onclick="sendCustomerDebtReminder('${safeCustParam}')" class="btn-apple-press inline-flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm transition" title="Kirim Pengingat Tagihan via WhatsApp">
                            <i class="fa-brands fa-whatsapp text-xs"></i> <span>Ingatkan WA</span>
                        </button>
                    </div>
                </div>
            `;
        } else {
            debtStatusHtml = `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800"><i class="fa-solid fa-circle-check text-[9px]"></i> Lunas</span>`;
        }

        return `
            <tr class="hover:bg-slate-50/50">
                <td class="p-3 border border-inherit font-semibold">${safeName}</td>
                <td class="p-3 border border-inherit text-emerald-500 font-bold font-mono">+${safePhone}</td>
                <td class="p-3 border border-inherit">${debtStatusHtml}</td>
                <td class="p-3 border border-inherit text-center">${action}</td>
            </tr>`;
    }).join('');
    tbody.innerHTML = rows;
}

function sendCustomerDebtReminder(custParam) {
    let custName = custParam;
    try {
        custName = decodeURIComponent(custParam);
    } catch(e) {}
    const trimmedTarget = String(custName || '').trim().toLowerCase();
    const cust = customerData.find(c => (c.name || '').trim().toLowerCase() === trimmedTarget);
    if (!cust || !cust.phone) {
        showNotification("Peringatan", "Data nomor telepon pelanggan tidak ditemukan.", "warning");
        return;
    }

    const canonicalCustName = cust.name || custName;
    const unpaidList = [];
    let totalUnpaid = 0;
    if (typeof transactionData === 'object' && transactionData !== null) {
        Object.values(transactionData).flat().forEach(t => {
            if (t && String(t.customer || '').trim().toLowerCase() === trimmedTarget && t.status !== 'Lunas') {
                unpaidList.push(t);
                totalUnpaid += Number(t.totalSell) || 0;
            }
        });
    }

    if (unpaidList.length === 0) {
        showNotification("Informasi", `Pelanggan ${canonicalCustName} tidak memiliki tagihan aktif.`, "info");
        return;
    }

    const bizName = appSettings.businessName || 'SnackLoop ERP';
    const bankAccount = appSettings.bankAccount || '-';

    let msg = `Halo Kak *${canonicalCustName}*,\n\n`;
    msg += `Kami dari *${bizName}* ingin menginformasikan rincian nota/pesanan yang masih belum lunas sbb:\n\n`;

    unpaidList.forEach((t, i) => {
        const itemInfo = `${t.itemName} (${t.qty} pcs)`;
        const dueInfo = t.dueDate ? ` [Jatuh Tempo: ${t.dueDate}]` : '';
        msg += `${i + 1}. ${t.date} - ${itemInfo} : *Rp ${(Number(t.totalSell) || 0).toLocaleString('id-ID')}*${dueInfo}\n`;
    });

    msg += `\n*TOTAL TAGIHAN: Rp ${totalUnpaid.toLocaleString('id-ID')}*\n\n`;
    if (bankAccount && bankAccount !== '-') {
        msg += `Pembayaran dapat ditransfer ke:\n`;
        msg += `*${bankAccount}*\n\n`;
    }
    msg += `Mohon konfirmasi jika sudah melakukan pembayaran/transfer. Terima kasih banyak atas kerjasamanya! 🙏`;

    const cleanPhone = normalizeWaPhone(cust.phone, appSettings?.whatsappPhone || '628123456789');
    const waUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}`;
    window.open(waUrl, '_blank');
}

function confirmDeleteCustomer(id) {
    if(currentRole === 'view') return showNotification("Peringatan", "Akun Viewer hanya dapat melihat data dan tidak diizinkan menghapus pelanggan.", "warning");
    showConfirmModal("Konfirmasi Hapus", "Apakah Anda yakin ingin menghapus pelanggan ini?", async () => {
        const idx = customerData.findIndex(c => c.id === id);
        if(idx !== -1) customerData.splice(idx, 1);
        saveCacheToLocal();
        renderCustomer();
        renderDropdowns();
        showNotification("Sukses", "Data pelanggan berhasil dihapus", "success");

        dispatchMutation({
            type: 'DELETE_CUSTOMER',
            payload: { id }
        }, async () => {
            const { error } = await supabaseClient.from('customers').delete().eq('id', id);
            if(error) throw error;
        });
    });
}

document.getElementById('cust-form')?.addEventListener('submit', async function(e) {
    e.preventDefault();
    if(currentRole === 'view') return showNotification("Peringatan", "Akun Viewer hanya dapat melihat data dan tidak diizinkan menambah pelanggan.", "warning");
    
    let rawCust = document.getElementById('cu-name').value.trim();
    let normCust = rawCust.charAt(0).toUpperCase() + rawCust.slice(1);
    let rawPhone = normalizeWaPhone(document.getElementById('cu-phone').value);

    const tempCust = { id: Date.now(), name: normCust, phone: rawPhone };
    customerData.push(tempCust);
    saveCacheToLocal();
    renderCustomer();
    renderDropdowns();
    this.reset();
    showNotification("Sukses", "Pelanggan tersimpan", "success");

    dispatchMutation({
        type: 'INSERT_CUSTOMER',
        payload: { name: normCust, phone: rawPhone }
    }, async () => {
        const { data, error } = await supabaseClient.from('customers').insert([{ name: normCust, phone: rawPhone }]).select();
        if(error) throw error;
        if(data && data.length > 0) {
            tempCust.id = data[0].id;
            saveCacheToLocal();
            renderCustomer();
            renderDropdowns();
        }
    });
});


// --- [MODULE: 10-repack.js] ---
// ======================= 7. REPACK WAREHOUSE ======================= //
function calculateRepack() {
    const name = document.getElementById('c-name').value || 'Produk Repack';
    const price = getCleanNumber('c-price');
    const disc = getCleanNumber('c-disc');
    const fee = getCleanNumber('c-fee');
    const qty = Math.max(1, parseInt(document.getElementById('c-qty').value, 10) || 1);
    const plastic = getCleanNumber('c-plastic');
    const sellTarget = getCleanNumber('c-sell');

    const buyPerItem = (price - disc + fee) / qty;
    const finalModal = Math.ceil(buyPerItem + plastic);
    const estProfit = (sellTarget - finalModal) * qty;

    document.getElementById('calc-res').classList.remove('hidden');
    const isSuperAdmin = currentRole === 'super_admin';
    if (isSuperAdmin) {
        document.getElementById('res-final').innerHTML = `HPP / Modal: <b>Rp ${finalModal.toLocaleString()}</b> /pcs`;
        document.getElementById('res-profit').innerHTML = `Potensi Keuntungan Batch: <b>Rp ${estProfit.toLocaleString()}</b>`;
        document.getElementById('res-profit').style.display = 'block';
    } else {
        document.getElementById('res-final').innerHTML = `Target Output Kemasan: <b>${qty} Pcs</b>`;
        document.getElementById('res-profit').style.display = 'none';
    }

    const cleanDate = (typeof getLocalDateStr === 'function' ? getLocalDateStr() : new Date().toISOString().slice(0, 10)).replace(/-/g, '');
    const randEntropy = Math.random().toString(36).substring(2, 5).toUpperCase();
    const expiryEl = document.getElementById('c-expiry');
    const expiryDate = expiryEl ? (expiryEl.value || null) : null;
    currentRepackCalcResult = {
        id: `RPK-${cleanDate}-${Date.now().toString().slice(-4)}${randEntropy}`,
        date: getLocalDateStr(),
        name, modal_per_pcs: finalModal, sell_target: sellTarget, initial_qty: qty, remaining_qty: qty,
        expiry_date: expiryDate
    };
    if (currentRole === 'super_admin' || currentRole === 'staff_rekap') {
        document.getElementById('btn-save-repack').classList.remove('hidden');
    }
    showNotification("Sukses", "Perhitungan batch repack berhasil!", "success");
}

async function saveToRepackWarehouse() {
    if(!currentRepackCalcResult || currentRole === 'view') return showNotification("Akses Ditolak", "Akun view tidak diizinkan.", "error");
    const itemToSave = { ...currentRepackCalcResult };
    repackData.push(itemToSave);
    saveCacheToLocal();
    renderRepackWarehouse();
    onSourceChange();
    logAuditActivity('REPACK_CREATE', itemToSave.id, `Membuat batch repack ${itemToSave.id}: ${itemToSave.name} (${itemToSave.initial_qty} pcs)`);
    showNotification("Sukses", "Batch masuk ke Gudang Repack", "success");

    currentRepackCalcResult = null;
    document.getElementById('btn-save-repack').classList.add('hidden');
    document.getElementById('calc-res').classList.add('hidden');
    ['c-name', 'c-price', 'c-disc', 'c-fee', 'c-qty', 'c-plastic', 'c-sell', 'c-expiry'].forEach(id => {
        const el = document.getElementById(id);
        if (el) el.value = '';
    });

    dispatchMutation({
        type: 'INSERT_REPACK',
        payload: itemToSave
    }, async () => {
        const { error } = await supabaseClient.from('repack').insert([itemToSave]);
        if(error) throw error;
    });
}

function renderRepackWarehouse() {
    const tbody = document.getElementById('repack-table-body');
    if(!tbody) return;
    const isSuperAdmin = currentRole === 'super_admin';
    const rows = repackData.map((r) => {
        const outOfStock = r.remaining_qty <= 0;
        const bgClass = outOfStock ? 'opacity-50' : 'hover:bg-slate-50/50';
        const badge = outOfStock ? `<span class="bg-rose-500/20 text-rose-500 px-2 rounded font-bold">HABIS</span>` : `<span class="font-bold text-lg text-emerald-500">${r.remaining_qty}</span>`;
        const action = isSuperAdmin ? `<button onclick="confirmDeleteRepackBatch('${r.id}')" class="bg-rose-600 hover:bg-rose-700 text-white px-2.5 py-1.5 rounded-lg text-xs font-bold"><i class="fa-solid fa-trash mr-1"></i> Hapus</button>` : '-';
        const modalDisplay = isSuperAdmin ? `Rp ${r.modal_per_pcs.toLocaleString()}` : `<span class="opacity-40 italic">-</span>`;

        const safeId = escapeHtml(r.id || '');
        const safeDate = escapeHtml(r.date || '');
        const safeName = escapeHtml(r.name || '');

        let expiryBadge = '';
        if (r.expiry_date) {
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const expDate = new Date(r.expiry_date);
            expDate.setHours(0, 0, 0, 0);
            const diffDays = Math.ceil((expDate - today) / (1000 * 60 * 60 * 24));
            if (diffDays <= 0) {
                expiryBadge = `<span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-bold bg-rose-100 dark:bg-rose-950 text-rose-700 dark:text-rose-300 border border-rose-300 dark:border-rose-800 mt-1"><i class="fa-solid fa-triangle-exclamation text-[8px]"></i>KADALUARSA (${escapeHtml(r.expiry_date)})</span>`;
            } else if (diffDays <= 30) {
                expiryBadge = `<span class="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-700 mt-1"><i class="fa-solid fa-clock text-[8px]"></i>Exp: ${diffDays} hari (${escapeHtml(r.expiry_date)})</span>`;
            } else {
                expiryBadge = `<span class="text-[9px] opacity-60 font-mono block mt-0.5">Exp: ${escapeHtml(r.expiry_date)}</span>`;
            }
        }

        return `
            <tr class="${bgClass}">
                <td class="p-3 border border-inherit font-mono text-indigo-500 font-bold">${safeId} <br><span class="text-[9px] opacity-60">${safeDate}</span></td>
                <td class="p-3 border border-inherit font-semibold">${safeName} ${expiryBadge}</td>
                <td class="p-3 border border-inherit opacity-70">${modalDisplay}</td>
                <td class="p-3 border border-inherit font-bold text-emerald-500">Rp ${r.sell_target.toLocaleString()}</td>
                <td class="p-3 border border-inherit text-center">${r.initial_qty}</td>
                <td class="p-3 border border-inherit text-center">${badge}</td>
                <td class="p-3 border border-inherit text-center">${action}</td>
            </tr>`;
    }).join('');
    tbody.innerHTML = rows;
}

function confirmDeleteRepackBatch(batchId) {
    if(currentRole !== 'super_admin') return showNotification("Akses Ditolak", "Hanya Owner / Super Admin yang diizinkan menghapus batch.", "error");
    showConfirmModal("Konfirmasi Hapus", "Apakah Anda yakin ingin menghapus Batch Repack ini secara permanen?", async () => {
        const idx = repackData.findIndex(r => r.id === batchId);
        const item = idx !== -1 ? repackData[idx] : null;
        if(idx !== -1) repackData.splice(idx, 1);
        saveCacheToLocal();
        renderRepackWarehouse();
        onSourceChange();
        logAuditActivity('REPACK_DELETE', batchId, `Menghapus batch repack ${batchId} (${item?.name || ''})`);
        showNotification("Sukses", "Batch Repack berhasil dihapus", "success");

        dispatchMutation({
            type: 'DELETE_REPACK',
            payload: { id: batchId }
        }, async () => {
            const { error } = await supabaseClient.from('repack').delete().eq('id', batchId);
            if(error) throw error;
        });
    });
}


// --- [MODULE: 11-transactions.js] ---
// =========================================================================
// GENERATOR NOMOR INVOICE ANTI-TABRAKAN (HIGH-ENTROPY COLLISION-FREE)
// =========================================================================
function generateInvoiceNumber(dateStr) {
    const cleanDate = (dateStr || getLocalDateStr()).replace(/-/g, '');
    const timestampPart = Date.now().toString().slice(-4);
    const entropyHex = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `INV-${cleanDate}-${timestampPart}${entropyHex}`;
}

// ======================= 8. KASIR & TRANSAKSI ======================= //
function renderDropdowns() {
    const tCust = document.getElementById('t-customer');
    if(tCust) {
        let opts = `<option value="" disabled selected>Pilih Pelanggan</option>`;
        opts += customerData.map(c => `<option value="${escapeHtml(c.name)}">${escapeHtml(c.name)}</option>`).join('');
        tCust.innerHTML = opts;
    }
    updateAgentDropdowns();
}

function onSourceChange() {
    const src = document.getElementById('t-source').value;
    const prodSel = document.getElementById('t-product');
    document.getElementById('t-batch').value = ""; document.getElementById('t-buy').value = ''; document.getElementById('t-sell').value = ''; document.getElementById('t-qty').max = ""; document.getElementById('t-qty').value = "1";

    if(!src) {
        prodSel.innerHTML = `<option value="" disabled selected>Pilih Produk</option>`;
        return;
    }
    if(src === 'Repack') {
        const inStock = repackData.filter(r => r.remaining_qty > 0);
        if(inStock.length === 0) {
            prodSel.innerHTML = `<option value="" disabled selected>Gudang Repack Kosong</option>`;
        } else {
            let opts = `<option value="" disabled selected>Pilih Produk</option>`;
            opts += inStock.map(r => `<option value="REPACK|${escapeHtml(r.id)}">[Sisa: ${r.remaining_qty}] ${escapeHtml(r.name)}</option>`).join('');
            prodSel.innerHTML = opts;
        }
    } else {
        const filtered = masterData.filter(m => m.source === src);
        const isSuperAdmin = currentRole === 'super_admin';
        let opts = `<option value="" disabled selected>Pilih Produk</option>`;
        opts += filtered.map(m => {
            const modalLabel = isSuperAdmin ? ` (Modal: Rp${m.buy.toLocaleString()})` : '';
            const stockQty = m.stock_qty !== undefined ? m.stock_qty : null;
            const stockLabel = stockQty !== null ? `[Sisa: ${stockQty}] ` : '';
            return `<option value="MASTER|${m.id}">${stockLabel}${escapeHtml(m.name)}${modalLabel}</option>`;
        }).join('');
        prodSel.innerHTML = opts;
    }
}

function calculateTierPrice(item, qty) {
    if (!item) return { unitPrice: 0, tier: 'normal', savingsPerPcs: 0, label: 'Eceran' };
    const normalPrice = Number(item.sell) || 0;
    const boxPrice = Number(item.box_price) || 0;
    const boxQty = Number(item.box_min_qty) || 50;
    const wholesalePrice = Number(item.wholesale_price) || 0;
    const wholesaleQty = Number(item.wholesale_min_qty) || 10;

    if (boxPrice > 0 && qty >= boxQty) {
        return {
            unitPrice: boxPrice,
            tier: 'box',
            savingsPerPcs: Math.max(0, normalPrice - boxPrice),
            label: `Harga Dus (≥${boxQty} pcs)`
        };
    } else if (wholesalePrice > 0 && qty >= wholesaleQty) {
        return {
            unitPrice: wholesalePrice,
            tier: 'wholesale',
            savingsPerPcs: Math.max(0, normalPrice - wholesalePrice),
            label: `Harga Grosir (≥${wholesaleQty} pcs)`
        };
    }
    return {
        unitPrice: normalPrice,
        tier: 'normal',
        savingsPerPcs: 0,
        label: 'Harga Eceran'
    };
}

function updateTierPricingOnPos() {
    const val = document.getElementById('t-product')?.value;
    const qty = parseInt(document.getElementById('t-qty')?.value, 10) || 1;
    const sellInput = document.getElementById('t-sell');
    const badgeEl = document.getElementById('t-tier-badge');
    if (!val || !sellInput) return;

    const parts = val.split('|');
    const type = parts[0];
    const id = parts[1];

    if (type === 'MASTER') {
        const item = masterData.find(m => m.id === parseInt(id));
        if (item) {
            const tierInfo = calculateTierPrice(item, qty);
            sellInput.value = tierInfo.unitPrice.toLocaleString('id-ID');
            if (badgeEl) {
                if (tierInfo.tier === 'box') {
                    badgeEl.className = "mt-1 text-[11px] font-bold text-amber-600 dark:text-amber-400 flex items-center gap-1.5";
                    badgeEl.innerHTML = `<i class="fa-solid fa-box"></i><span>${tierInfo.label}</span> <span class="bg-amber-100 dark:bg-amber-950/60 px-1.5 py-0.5 rounded text-[10px]">Hemat Rp ${(tierInfo.savingsPerPcs * qty).toLocaleString('id-ID')}</span>`;
                    badgeEl.classList.remove('hidden');
                } else if (tierInfo.tier === 'wholesale') {
                    badgeEl.className = "mt-1 text-[11px] font-bold text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5";
                    badgeEl.innerHTML = `<i class="fa-solid fa-tags"></i><span>${tierInfo.label}</span> <span class="bg-indigo-100 dark:bg-indigo-950/60 px-1.5 py-0.5 rounded text-[10px]">Hemat Rp ${(tierInfo.savingsPerPcs * qty).toLocaleString('id-ID')}</span>`;
                    badgeEl.classList.remove('hidden');
                } else {
                    badgeEl.classList.add('hidden');
                    badgeEl.replaceChildren();
                }
            }
        }
    } else {
        if (badgeEl) {
            badgeEl.classList.add('hidden');
            badgeEl.replaceChildren();
        }
    }
    if (typeof updateCashierBillDisplay === 'function') updateCashierBillDisplay();
    if (typeof calculateChangeDue === 'function') calculateChangeDue();
}

function fillProductData() {
    const val = document.getElementById('t-product').value;
    if(!val) return;
    const parts = val.split('|'); const type = parts[0]; const id = parts[1];
    const isSuperAdmin = currentRole === 'super_admin';

    let expDateStr = null;
    if(type === 'REPACK') {
        const item = repackData.find(r => r.id === id);
        const buyInput = document.getElementById('t-buy');
        buyInput.dataset.realValue = item.modal_per_pcs;
        buyInput.value = isSuperAdmin ? item.modal_per_pcs.toLocaleString('id-ID') : '*** (Tersimpan)';
        document.getElementById('t-sell').value = item.sell_target.toLocaleString('id-ID');
        document.getElementById('t-batch').value = item.id;
        document.getElementById('t-qty').max = item.remaining_qty;
        expDateStr = item.expiry_date || null;
    } else {
        const item = masterData.find(m => m.id === parseInt(id));
        const buyInput = document.getElementById('t-buy');
        buyInput.dataset.realValue = item.buy;
        buyInput.value = isSuperAdmin ? item.buy.toLocaleString('id-ID') : '*** (Tersimpan)';
        document.getElementById('t-sell').value = item.sell.toLocaleString('id-ID');
        document.getElementById('t-batch').value = "Reguler";
        if (item.stock_qty !== undefined) {
            document.getElementById('t-qty').max = Math.max(0, item.stock_qty);
        } else {
            document.getElementById('t-qty').removeAttribute('max');
        }
        expDateStr = item.expiry_date || null;
    }

    const fefoBox = document.getElementById('t-fefo-alert');
    if (fefoBox) {
        if (expDateStr) {
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const expDate = new Date(expDateStr);
            expDate.setHours(0, 0, 0, 0);
            const diffDays = Math.ceil((expDate - today) / (1000 * 60 * 60 * 24));
            if (diffDays <= 0) {
                fefoBox.className = "md:col-span-4 p-2.5 rounded-xl border bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs flex items-center gap-2";
                fefoBox.innerHTML = `<i class="fa-solid fa-triangle-exclamation text-rose-500 text-sm shrink-0"></i> <div><strong>PERINGATAN KADALUARSA:</strong> Produk ini SUDAH KADALUARSA (${expDateStr}). Periksa kondisi fisik sebelum transaksi dilanjutkan!</div>`;
                fefoBox.classList.remove('hidden');
            } else if (diffDays <= 45) {
                fefoBox.className = "md:col-span-4 p-2.5 rounded-xl border bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800 text-amber-800 dark:text-amber-300 text-xs flex items-center gap-2";
                fefoBox.innerHTML = `<i class="fa-solid fa-hourglass-half text-amber-500 text-sm shrink-0"></i> <div><strong>REKOMENDASI FEFO (First-Expired First-Out):</strong> Stok ini mendekati kadaluarsa (${diffDays} hari lagi - ${expDateStr}). Prioritaskan batch ini untuk dijual lebih dahulu.</div>`;
                fefoBox.classList.remove('hidden');
            } else {
                fefoBox.classList.add('hidden');
            }
        } else {
            fefoBox.classList.add('hidden');
        }
    }

    updateTierPricingOnPos();
    if (typeof calculateChangeDue === 'function') calculateChangeDue();
}

// ======================= POS CASH TENDERED & CHANGE CALCULATOR ======================= //
function getCashierCurrentTotal() {
    const qty = parseInt(document.getElementById('t-qty')?.value, 10) || 1;
    const sell = getCleanNumber('t-sell') || 0;
    const extra = getCleanNumber('t-extracost') || 0;
    return (qty * sell) + extra;
}

function toggleCashCalculatorVisibility() {
    const status = document.getElementById('t-status')?.value;
    const box = document.getElementById('t-cash-calculator-box');
    const tempoBox = document.getElementById('t-tempo-box');

    if (box) {
        if (status === 'Lunas') {
            box.classList.remove('hidden');
            updateCashierBillDisplay();
            calculateChangeDue();
        } else {
            box.classList.add('hidden');
        }
    }

    if (tempoBox) {
        if (status === 'Tempo') {
            tempoBox.classList.remove('hidden');
            const dueDateInput = document.getElementById('t-due-date');
            if (dueDateInput && !dueDateInput.value) {
                const nextWeek = new Date();
                nextWeek.setDate(nextWeek.getDate() + 7);
                dueDateInput.value = nextWeek.toISOString().split('T')[0];
            }
        } else {
            tempoBox.classList.add('hidden');
        }
    }
}

function updateCashierBillDisplay() {
    const total = getCashierCurrentTotal();
    const billEl = document.getElementById('t-cash-total-bill');
    if (billEl) billEl.innerText = "Rp " + total.toLocaleString('id-ID');
}

function calculateChangeDue() {
    const total = getCashierCurrentTotal();
    updateCashierBillDisplay();
    const tendered = getCleanNumber('t-cash-tendered');
    const change = tendered - total;
    const changeEl = document.getElementById('t-cash-change');
    if (!changeEl) return;

    if (tendered === 0) {
        changeEl.innerText = "Rp 0";
        changeEl.className = "text-base font-bold font-mono opacity-70";
    } else if (change >= 0) {
        changeEl.innerText = "Rp " + change.toLocaleString('id-ID');
        changeEl.className = "text-base font-bold font-mono text-emerald-600 dark:text-emerald-400";
    } else {
        changeEl.innerText = "-Rp " + Math.abs(change).toLocaleString('id-ID') + " (Kurang)";
        changeEl.className = "text-base font-bold font-mono text-rose-600 dark:text-rose-400";
    }
}

function setCashTenderedExact() {
    const total = getCashierCurrentTotal();
    const input = document.getElementById('t-cash-tendered');
    if (input) {
        input.value = total > 0 ? total.toLocaleString('id-ID') : '';
        calculateChangeDue();
    }
}

function setCashTendered(nominal) {
    const input = document.getElementById('t-cash-tendered');
    if (input) {
        input.value = Number(nominal).toLocaleString('id-ID');
        calculateChangeDue();
    }
}

function addCashTendered(delta) {
    const current = getCleanNumber('t-cash-tendered');
    const input = document.getElementById('t-cash-tendered');
    if (input) {
        input.value = (current + delta).toLocaleString('id-ID');
        calculateChangeDue();
    }
}

if (typeof document !== 'undefined') {
    ['t-qty', 't-sell', 't-extracost'].forEach(id => {
        document.getElementById(id)?.addEventListener('input', () => {
            if (id === 't-qty' && typeof updateTierPricingOnPos === 'function') {
                updateTierPricingOnPos();
            }
            if (typeof calculateChangeDue === 'function') calculateChangeDue();
        });
    });
}

let isSubmittingTrx = false;

document.getElementById('trx-form')?.addEventListener('submit', async function(e) {
    e.preventDefault();
    if(currentRole === 'view') return showNotification("Peringatan", "Akun View tidak diizinkan mencatat transaksi.", "warning");
    if(isSubmittingTrx) return;
    
    const date = document.getElementById('t-date').value;
    const customer = document.getElementById('t-customer').value;
    const source = document.getElementById('t-source').value;
    const pVal = document.getElementById('t-product').value;
    let qty = parseInt(document.getElementById('t-qty').value) || 1;
    
    const buyInput = document.getElementById('t-buy');
    const buy = (buyInput && buyInput.dataset.realValue) ? parseFloat(buyInput.dataset.realValue) : getCleanNumber('t-buy');
    const extraCost = getCleanNumber('t-extracost');
    const extraCostNote = document.getElementById('t-extracostnote').value.trim() || '-';
    const sell = getCleanNumber('t-sell');
    const status = document.getElementById('t-status').value;
    
    let rawNotes = document.getElementById('t-notes').value.trim() || '-';
    if (currentRole === 'staff_rekap') {
        const kasirTag = `[Kasir: ${currentUser || 'Staf'}]`;
        rawNotes = (rawNotes !== '-' ? `${rawNotes} ${kasirTag}` : kasirTag);
    }
    const notes = rawNotes;
    
    let itemName = ""; let batchId = document.getElementById('t-batch').value || 'Reguler';
    let repackUpdateInfo = null;
    let masterUpdateInfo = null;

    if(source === 'Repack') {
        const rItem = repackData.find(r => r.id === batchId);
        if(!rItem) return showNotification("Peringatan", "Pilih batch produk Repack dengan benar.", "warning");
        if(rItem.remaining_qty <= 0 || qty > rItem.remaining_qty) {
            return showNotification("Peringatan", `Stok batch ${rItem.name} tidak mencukupi (Tersisa: ${Math.max(0, rItem.remaining_qty)} pcs).`, "warning");
        }
        itemName = rItem.name;
        // Optimistic pengurangan stok repack di memori
        rItem.remaining_qty -= qty;
        repackUpdateInfo = { batchId: batchId, deductQty: qty, newRemainingQty: rItem.remaining_qty };
    } else {
        if(!pVal) return showNotification("Peringatan", "Pilih produk master terlebih dahulu.", "warning");
        const mId = parseInt(pVal.split('|')[1]);
        const mItem = masterData.find(m => m.id === mId);
        if(!mItem) return showNotification("Peringatan", "Produk master tidak ditemukan.", "warning");
        if(mItem.stock_qty !== undefined && (mItem.stock_qty <= 0 || qty > mItem.stock_qty)) {
            return showNotification("Peringatan", `Stok produk ${mItem.name} tidak mencukupi (Tersisa: ${Math.max(0, mItem.stock_qty)} pcs).`, "warning");
        }
        itemName = mItem.name;
        // Optimistic pengurangan stok master + FEFO batch
        if(mItem.stock_qty !== undefined) {
            mItem.stock_qty = Math.max(0, mItem.stock_qty - qty);
            masterUpdateInfo = { id: mItem.id, deltaQty: -qty, newStockQty: mItem.stock_qty, itemName: mItem.name };
        }
        if (typeof consumeMasterBatchesFefo === 'function') consumeMasterBatchesFefo(mItem.id, qty);
    }

    // Lock submission & tampilkan feedback visual
    isSubmittingTrx = true;
    const submitBtn = this.querySelector('button[type="submit"]');
    const origBtnHtml = submitBtn ? submitBtn.innerHTML : '';
    if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.classList.add('opacity-75', 'cursor-not-allowed');
    }

    const unlockSubmit = () => {
        setTimeout(() => {
            isSubmittingTrx = false;
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.classList.remove('opacity-75', 'cursor-not-allowed');
                submitBtn.innerHTML = origBtnHtml;
            }
        }, 500);
    };

    try {
        let actualBuy = buy;
        if (!actualBuy || actualBuy <= 0) {
            if (source === 'Repack' && batchId) {
                const r = repackData.find(r => String(r.id) === String(batchId));
                if (r && Number(r.modal_per_pcs) > 0) actualBuy = Number(r.modal_per_pcs);
            } else if (pVal) {
                const mId = parseInt(pVal.split('|')[1]);
                const m = masterData.find(m => m.id === mId);
                if (m && Number(m.buy) > 0) actualBuy = Number(m.buy);
            }
        }
        const totalModalComputed = (actualBuy * qty) + extraCost;
        const totalSellComputed = sell * qty;
        const netProfitItem = (totalSellComputed - totalModalComputed) / qty;

        const parsedDateObj = date ? new Date(date + 'T00:00:00') : new Date();
        const monthKey = (!isNaN(parsedDateObj.getTime())) ? getCurrentMonthKey(parsedDateObj) : (activeMonthSheet || getCurrentMonthKey(new Date()));
        const tempTrxId = 'trx_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
        // Cek atau buat 1 invoice per pelanggan per tanggal
        let existingInv = invoiceData.find(i => i.customer_name === customer && i.date === date);
        let invNumber;
        let isNewInvoice = false;
        let targetInv = null;

        const dueDate = (status === 'Tempo') ? (document.getElementById('t-due-date')?.value || null) : null;

        if (existingInv) {
            invNumber = existingInv.invoice_number;
            existingInv.total_amount = (Number(existingInv.total_amount) || 0) + totalSellComputed;
            if (status === 'Belum Lunas') existingInv.status = 'Belum Lunas';
            else if (status === 'Tempo' && existingInv.status !== 'Belum Lunas') existingInv.status = 'Tempo';
            if (dueDate) existingInv.due_date = dueDate;
            targetInv = existingInv;
        } else {
            invNumber = generateInvoiceNumber(date);
            isNewInvoice = true;
            targetInv = {
                id: 'inv_' + Date.now(),
                invoice_number: invNumber,
                date: date,
                customer_name: customer,
                total_amount: totalSellComputed,
                status: status,
                due_date: dueDate,
                notes: notes
            };
            invoiceData.unshift(targetInv);
        }

        const cashTendered = status === 'Lunas' ? getCleanNumber('t-cash-tendered') : 0;
        const changeDue = (cashTendered > 0 && cashTendered >= totalSellComputed) ? (cashTendered - totalSellComputed) : 0;

        const newTrxData = {
            id: tempTrxId,
            monthKey: monthKey,
            date: date,
            customer: customer,
            itemName: itemName,
            source: source,
            qty: qty,
            batch: batchId,
            buy: actualBuy,
            extraCost: extraCost,
            extraCostNote: extraCostNote,
            totalModal: totalModalComputed,
            sell: sell,
            totalSell: totalSellComputed,
            status: status,
            dueDate: dueDate,
            cashTendered: cashTendered,
            changeDue: changeDue,
            profitPerItem: netProfitItem,
            notes: notes ? `${notes} (Invoice: ${invNumber})` : `Invoice: ${invNumber}`
        };

        // 1. Optimistic in-memory update
        if(!transactionData[monthKey]) transactionData[monthKey] = [];
        transactionData[monthKey].push(newTrxData);
        if (masterUpdateInfo && typeof recordStockMovement === 'function') {
            recordStockMovement({
                masterId: masterUpdateInfo.id,
                itemName,
                deltaQty: masterUpdateInfo.deltaQty,
                afterQty: masterUpdateInfo.newStockQty,
                type: 'SALE',
                refNo: invNumber,
                notes: `Penjualan ke ${customer}`
            });
        }
        saveCacheToLocal();

        // 2. Render UI instan
        activeMonthSheet = monthKey;
        renderMonthTabs(); 
        updateDashboard(); 
        renderRepackWarehouse();
        if (typeof renderMaster === 'function') renderMaster();
        if (typeof renderCustomer === 'function') renderCustomer();
        renderFinancialChart();
        renderInvoicesTable();
        renderTransactionsForActiveSheet();
        
        // 3. Reset form
        this.reset(); 
        const statusEl = document.getElementById('t-status');
        if (statusEl) statusEl.value = 'Belum Lunas';
        const tenderEl = document.getElementById('t-cash-tendered');
        if (tenderEl) tenderEl.value = '';
        const dueDateInput = document.getElementById('t-due-date');
        if (dueDateInput) dueDateInput.value = '';
        document.getElementById('t-fefo-alert')?.classList.add('hidden');
        if (typeof toggleCashCalculatorVisibility === 'function') toggleCashCalculatorVisibility();
        document.getElementById('t-date').valueAsDate = new Date();
        document.getElementById('t-product').innerHTML = `<option value="" disabled selected>Pilih Sumber Dulu</option>`;

        // 4. Background dispatch / Outbox queue
        const dbTrxPayload = {
            month_key: monthKey, date, customer, item_name: itemName, source, qty, batch: batchId,
            buy: actualBuy, buy_price: actualBuy, extra_cost: extraCost, extra_cost_note: extraCostNote, total_modal: totalModalComputed, 
            sell, sell_price: sell, total_sell: totalSellComputed, status, profit: (netProfitItem * qty), profit_per_item: netProfitItem, notes: newTrxData.notes,
            due_date: dueDate
        };
        const dbInvPayload = {
            id: targetInv ? targetInv.id : undefined,
            invoice_number: invNumber,
            date: date,
            customer_name: customer,
            total_amount: targetInv ? targetInv.total_amount : totalSellComputed,
            status: targetInv ? targetInv.status : status,
            due_date: dueDate,
            notes: notes,
            isNew: isNewInvoice
        };

        dispatchMutation({
            type: 'INSERT_TRANSACTION',
            payload: {
                transaction: dbTrxPayload,
                invoice: dbInvPayload,
                repackUpdate: repackUpdateInfo,
                masterUpdate: masterUpdateInfo,
                tempTrxId: tempTrxId
            }
        }, async () => {
            let atomicSuccess = false;
            if (isNewInvoice) {
                try {
                    // Coba eksekusi Stored Procedure Atomik (ACID) jika tersedia di database Supabase
                    const { data: rpcRes, error: rpcErr } = await supabaseClient.rpc('create_sale_transaction_atomic', {
                        p_trx: dbTrxPayload,
                        p_inv: dbInvPayload,
                        p_repack_batch_id: repackUpdateInfo ? repackUpdateInfo.batchId : null,
                        p_repack_deduct_qty: repackUpdateInfo ? qty : 0
                    });
                    if (!rpcErr && rpcRes && rpcRes.trx_id) {
                        newTrxData.id = rpcRes.trx_id;
                        if (rpcRes.inv_id && targetInv) targetInv.id = rpcRes.inv_id;
                        if (masterUpdateInfo) {
                            if (typeof syncMasterStockDeltaCloud === 'function') await syncMasterStockDeltaCloud(masterUpdateInfo.id, masterUpdateInfo.deltaQty, masterUpdateInfo.newStockQty);
                            else await supabaseClient.from('master').update({ stock_qty: masterUpdateInfo.newStockQty }).eq('id', masterUpdateInfo.id);
                        }
                        atomicSuccess = true;
                    }
                } catch(e) {
                    atomicSuccess = false;
                }
            }

            if (!atomicSuccess) {
                if(repackUpdateInfo) {
                    if (typeof syncRepackStockDeltaCloud === 'function') await syncRepackStockDeltaCloud(repackUpdateInfo.batchId, -(Number(repackUpdateInfo.deductQty) || 0), repackUpdateInfo.newRemainingQty);
                    else await supabaseClient.from('repack').update({ remaining_qty: repackUpdateInfo.newRemainingQty }).eq('id', repackUpdateInfo.batchId);
                }
                if(masterUpdateInfo) {
                    if (typeof syncMasterStockDeltaCloud === 'function') await syncMasterStockDeltaCloud(masterUpdateInfo.id, masterUpdateInfo.deltaQty, masterUpdateInfo.newStockQty);
                    else await supabaseClient.from('master').update({ stock_qty: masterUpdateInfo.newStockQty }).eq('id', masterUpdateInfo.id);
                }
                const { data: trxRes, error: trxErr } = await supabaseClient.from('transactions').insert([dbTrxPayload]).select();
                if(trxErr) throw trxErr;
                if(trxRes && trxRes.length > 0) newTrxData.id = trxRes[0].id;

                if (typeof syncInvoicePayloadToCloud === 'function') {
                    await syncInvoicePayloadToCloud(dbInvPayload);
                }
            }
            saveCacheToLocal();
            renderTransactionsForActiveSheet();
            renderInvoicesTable();
        });

        logAuditActivity('TRANSACTION_CREATE', invNumber, `Transaksi baru: ${qty}x ${itemName} ke ${customer} senilai Rp ${totalSellComputed.toLocaleString()} (${status})`);

        if(navigator.onLine) {
            showNotification("Sukses", "Data penjualan berhasil disimpan!", "success");
        } else {
            showNotification("Mode Offline", "Data tersimpan di perangkat. Otomatis disinkronkan saat online.", "warning");
        }
    } finally {
        unlockSubmit();
    }
});

// =========================================================================
// FITUR DISTRIBUSI AGEN & PENAGIHAN: AGING INVOICES & SMART WHATSAPP TAGIH
// =========================================================================
let currentInvoiceAgingFilter = 'all';

function setInvoiceAgingFilter(filterKey) {
    currentInvoiceAgingFilter = filterKey;
    currentInvoicePage = 1;
    
    // Update visual tombol filter
    const filterButtons = ['all', 'unpaid', '0-7', '8-14', '15-30', 'gt30', 'paid'];
    filterButtons.forEach(btnKey => {
        const btn = document.getElementById(`inv-filter-${btnKey}`);
        if(btn) {
            if(btnKey === filterKey) {
                btn.className = "px-3 py-1.5 rounded-lg border font-semibold transition bg-slate-900 text-white dark:bg-white dark:text-slate-900 shadow-sm";
            } else {
                btn.className = "px-3 py-1.5 rounded-lg border font-semibold transition theme-input hover:bg-slate-100 dark:hover:bg-slate-800 opacity-80";
            }
        }
    });

    renderInvoicesTable();
}

let _cachedTodayMidnightMs = 0;
let _cachedTodayMidnightExpiry = 0;

function _getTodayMidnightMs() {
    const now = Date.now();
    if (now > _cachedTodayMidnightExpiry) {
        const d = new Date(now);
        _cachedTodayMidnightMs = Date.UTC(d.getFullYear(), d.getMonth(), d.getDate());
        _cachedTodayMidnightExpiry = now + 60000;
    }
    return _cachedTodayMidnightMs;
}

function _parseIsoDateUtcMs(dateStr) {
    if (!dateStr || typeof dateStr !== 'string') return 0;
    if (dateStr.length >= 10 && dateStr.charCodeAt(4) === 45 && dateStr.charCodeAt(7) === 45) {
        const y = (dateStr.charCodeAt(0) - 48) * 1000 + (dateStr.charCodeAt(1) - 48) * 100 + (dateStr.charCodeAt(2) - 48) * 10 + (dateStr.charCodeAt(3) - 48);
        const m = (dateStr.charCodeAt(5) - 48) * 10 + (dateStr.charCodeAt(6) - 48);
        const d = (dateStr.charCodeAt(8) - 48) * 10 + (dateStr.charCodeAt(9) - 48);
        return Date.UTC(y, m - 1, d);
    }
    const parsed = Date.parse(dateStr);
    return isNaN(parsed) ? 0 : parsed;
}

function getInvoiceRemainingAmount(inv) {
    if (!inv || inv.status === 'Lunas') return 0;
    const total = Number(inv.total_amount) || 0;
    const paid = Number(inv.paid_amount) || 0;
    return Math.max(0, total - paid);
}

function getInvoiceAgingInfo(inv) {
    if (!inv) return { days: 0, category: 'paid', label: 'Lunas', colorClass: 'text-emerald-500 bg-emerald-500/15 border-emerald-500/30' };
    
    if (inv.status === 'Lunas') {
        return { days: 0, category: 'paid', label: 'Lunas', colorClass: 'text-emerald-500 bg-emerald-500/15 border-emerald-500/30' };
    }

    const todayMs = _getTodayMidnightMs();
    const invDateMs = _parseIsoDateUtcMs(inv.date);
    const diffTime = invDateMs > 0 ? (todayMs - invDateMs) : 0;
    const days = Math.max(0, Math.floor(diffTime / 86400000));

    if (days <= 7) {
        return {
            days,
            category: '0-7',
            label: `${days} Hari (Lancar)`,
            badgeIcon: 'fa-regular fa-circle-check',
            colorClass: 'text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800'
        };
    } else if (days <= 14) {
        return {
            days,
            category: '8-14',
            label: `${days} Hari (Perhatian)`,
            badgeIcon: 'fa-solid fa-clock',
            colorClass: 'text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800'
        };
    } else if (days <= 30) {
        return {
            days,
            category: '15-30',
            label: `${days} Hari (Tempo)`,
            badgeIcon: 'fa-solid fa-triangle-exclamation',
            colorClass: 'text-orange-600 dark:text-orange-400 bg-orange-50 dark:bg-orange-950/40 border-orange-200 dark:border-orange-800 font-semibold'
        };
    } else {
        return {
            days,
            category: 'gt30',
            label: `${days} Hari (Macet)`,
            badgeIcon: 'fa-solid fa-circle-exclamation',
            colorClass: 'text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 border-rose-300 dark:border-rose-800 font-bold'
        };
    }
}

function calculateInvoiceAgingStats() {
    let totalUnpaid = 0;
    let countUnpaid = 0;
    let counts = {
        'all': invoiceData.length,
        'unpaid': 0,
        '0-7': 0,
        '8-14': 0,
        '15-30': 0,
        'gt30': 0,
        'paid': 0
    };
    let amounts = {
        'total': 0,
        '0-7': 0,
        '8-14': 0,
        '15-30': 0,
        'gt30': 0,
        'paid': 0
    };

    invoiceData.forEach(inv => {
        const amt = Number(inv.total_amount) || 0;
        const paidAmt = Number(inv.paid_amount) || 0;
        const remAmt = getInvoiceRemainingAmount(inv);
        if (inv.status === 'Lunas') {
            counts['paid'] += 1;
            amounts['paid'] += amt;
        } else {
            countUnpaid += 1;
            totalUnpaid += remAmt;
            counts['unpaid'] += 1;
            amounts['total'] += remAmt;
            if (paidAmt > 0) amounts['paid'] += Math.min(paidAmt, amt);

            const info = getInvoiceAgingInfo(inv);
            if (counts[info.category] !== undefined) {
                counts[info.category] += 1;
                amounts[info.category] += remAmt;
            }
        }
    });

    return { totalUnpaid, countUnpaid, counts, amounts };
}

function renderInvoiceAgingCards() {
    const container = document.getElementById('invoice-aging-cards-container');
    const { totalUnpaid, countUnpaid, counts, amounts } = calculateInvoiceAgingStats();

    // Update filter badge numbers
    for (let key in counts) {
        const el = document.getElementById(`inv-count-${key}`);
        if (el) el.innerText = counts[key];
    }

    if (!container) return;

    container.innerHTML = `
        <div class="theme-card rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 space-y-1">
            <span class="text-[10px] font-bold uppercase opacity-70 flex items-center gap-1.5 text-indigo-600 dark:text-indigo-400">
                Total Piutang Aktif
            </span>
            <h4 class="text-base sm:text-lg font-bold text-indigo-600 dark:text-indigo-400 tabular-nums">Rp ${totalUnpaid.toLocaleString()}</h4>
            <span class="text-[10px] opacity-60 font-medium">${countUnpaid} Invoice Belum Lunas</span>
        </div>

        <div class="theme-card rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 space-y-1">
            <span class="text-[10px] font-bold uppercase opacity-70 flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                <span class="w-2 h-2 rounded-full bg-emerald-600"></span> 0-7 Hari (Lancar)
            </span>
            <h4 class="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 tabular-nums">Rp ${amounts['0-7'].toLocaleString()}</h4>
            <span class="text-[10px] opacity-60 font-medium">${counts['0-7']} Invoice</span>
        </div>

        <div class="theme-card rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 space-y-1">
            <span class="text-[10px] font-bold uppercase opacity-70 flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                <span class="w-2 h-2 rounded-full bg-amber-500"></span> 8-14 Hari (Perhatian)
            </span>
            <h4 class="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 tabular-nums">Rp ${amounts['8-14'].toLocaleString()}</h4>
            <span class="text-[10px] opacity-60 font-medium">${counts['8-14']} Invoice</span>
        </div>

        <div class="theme-card rounded-xl border border-slate-200 dark:border-slate-800 p-3.5 space-y-1">
            <span class="text-[10px] font-bold uppercase opacity-70 flex items-center gap-1.5 text-slate-700 dark:text-slate-300">
                <span class="w-2 h-2 rounded-full bg-orange-500"></span> 15-30 Hari (Tempo)
            </span>
            <h4 class="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 tabular-nums">Rp ${amounts['15-30'].toLocaleString()}</h4>
            <span class="text-[10px] opacity-60 font-medium">${counts['15-30']} Invoice</span>
        </div>

        <div class="theme-card rounded-xl border border-rose-200 dark:border-rose-950 p-3.5 space-y-1 col-span-2 sm:col-span-1">
            <span class="text-[10px] font-bold uppercase opacity-80 flex items-center gap-1.5 text-rose-600 dark:text-rose-400">
                <span class="w-2 h-2 rounded-full bg-rose-600"></span> > 30 Hari (Macet)
            </span>
            <h4 class="text-base sm:text-lg font-bold text-rose-600 dark:text-rose-400 tabular-nums">Rp ${amounts['gt30'].toLocaleString()}</h4>
            <span class="text-[10px] font-bold text-rose-600 dark:text-rose-400">${counts['gt30']} Invoice Kritis</span>
        </div>
    `;
}

// =========================================================================
// MONTHLY GROUPING & PAGINASI INVOICE (DOM & RENDERING PERFORMANCE)
// =========================================================================
function getInvoiceMonthKey(dateStr) {
    if (!dateStr || typeof dateStr !== 'string') return 'Lainnya';
    const parts = dateStr.split('-');
    if (parts.length >= 2) {
        const mIdx = parseInt(parts[1], 10) - 1;
        if (mIdx >= 0 && mIdx < 12) {
            return `${MONTH_NAMES[mIdx]} ${parts[0]}`;
        }
    }
    return 'Lainnya';
}

function getInvoiceMonthSortVal(mk) {
    if (!mk || mk === 'all' || mk === 'Lainnya') return 0;
    return typeof parseMonthKey === 'function' ? parseMonthKey(mk) : 0;
}

function setInvoiceYear(yr, forceExpand = false) {
    const targetYr = String(yr);
    if (!forceExpand && targetYr === activeInvoiceYear && activeInvoiceMonthSheet !== 'all') {
        isInvoiceMonthsExpanded = !isInvoiceMonthsExpanded;
        shouldAnimateInvoiceMonths = isInvoiceMonthsExpanded;
        renderInvoicesTable();
        return;
    }

    activeInvoiceYear = targetYr;
    isInvoiceMonthsExpanded = true;
    shouldAnimateInvoiceMonths = true;

    const monthCounts = {};
    invoiceData.forEach(inv => {
        const mk = getInvoiceMonthKey(inv.date);
        monthCounts[mk] = (monthCounts[mk] || 0) + 1;
    });
    const distinctMonths = Object.keys(monthCounts).sort((a, b) => getInvoiceMonthSortVal(b) - getInvoiceMonthSortVal(a));
    const yearMonths = distinctMonths.filter(mk => {
        const p = mk.trim().split(/\s+/);
        return (p.length > 1 ? p[p.length - 1] : '') === activeInvoiceYear;
    });
    
    if (yearMonths.length > 0) {
        if (typeof lastActiveInvoiceMonthByYear === 'object' && lastActiveInvoiceMonthByYear[activeInvoiceYear] && yearMonths.includes(lastActiveInvoiceMonthByYear[activeInvoiceYear])) {
            activeInvoiceMonthSheet = lastActiveInvoiceMonthByYear[activeInvoiceYear];
        } else {
            activeInvoiceMonthSheet = yearMonths[0];
        }
    }
    currentInvoicePage = 1;
    renderInvoicesTable();
}

function selectInvoiceMonthSheet(mk) {
    activeInvoiceMonthSheet = mk;
    shouldAnimateInvoiceMonths = false;
    if (mk !== 'all') {
        const p = mk.trim().split(/\s+/);
        const yr = p.length > 1 ? p[p.length - 1] : '';
        if (yr) {
            activeInvoiceYear = yr;
            isInvoiceMonthsExpanded = true;
            if (typeof lastActiveInvoiceMonthByYear === 'object') {
                lastActiveInvoiceMonthByYear[yr] = mk;
            }
        }
    }
    currentInvoicePage = 1;
    renderInvoicesTable();
}

function buildYearSelectorHtml(years, activeYear, isExpanded, onClickFnName, isAllActive = false) {
    let selectorHtml = '';
    if (years.length <= 1) {
        const isYrActive = !isAllActive && isExpanded;
        selectorHtml = `
            <button type="button" onclick="${onClickFnName}('${activeYear}')"
                aria-expanded="${isExpanded}"
                class="year-selector-btn inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold shrink-0 cursor-pointer select-none ${isYrActive ? 'bg-indigo-500/10 dark:bg-indigo-500/20 text-indigo-700 dark:text-indigo-300 border-indigo-500/30 shadow-xs' : 'bg-slate-100 dark:bg-slate-800/80 border-slate-200/80 dark:border-slate-700/60 text-slate-800 dark:text-slate-100 shadow-xs'}"
                title="Klik untuk buka/tutup daftar bulan Tahun ${activeYear}">
                <i class="fa-solid fa-calendar-days text-indigo-500"></i>
                <span>Tahun ${activeYear}</span>
            </button>`;
    } else if (years.length <= 4) {
        selectorHtml = `
            <div class="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/60 shadow-xs shrink-0">
                ${years.map(yr => {
                    const isYrSelected = yr === activeYear && !isAllActive;
                    return `
                        <button type="button" onclick="${onClickFnName}('${yr}')"
                            aria-expanded="${isYrSelected && isExpanded}"
                            class="year-selector-btn px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 ${isYrSelected ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/80 dark:hover:bg-slate-700/80'}"
                            title="Klik untuk melihat/melipat Tahun ${yr}">
                            <i class="fa-solid fa-calendar-days ${isYrSelected ? 'text-white' : 'text-indigo-500'} text-[11px]"></i>
                            <span>Tahun ${yr}</span>
                        </button>`;
                }).join('')}
            </div>`;
    } else {
        selectorHtml = `
            <div class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-slate-100 dark:bg-slate-800/80 border border-slate-200/80 dark:border-slate-700/60 shadow-xs shrink-0">
                <i class="fa-solid fa-calendar-days text-indigo-500 text-xs pl-1"></i>
                <select onchange="${onClickFnName}(this.value, true)" class="bg-transparent text-xs font-bold text-slate-800 dark:text-slate-100 outline-none cursor-pointer pr-1">
                    ${years.map(yr => `<option value="${yr}" ${yr === activeYear ? 'selected' : ''} class="text-slate-900 bg-white dark:bg-slate-800 dark:text-slate-100">Tahun ${yr}</option>`).join('')}
                </select>
            </div>`;
    }

    return `${selectorHtml}
        <button type="button" onclick="${onClickFnName}('${activeYear}')"
            class="year-chevron-btn w-6 h-6 rounded-lg flex items-center justify-center text-slate-400 dark:text-slate-500 hover:text-indigo-500 cursor-pointer select-none shrink-0"
            title="${isExpanded ? 'Lipat daftar bulan' : 'Buka daftar bulan'}">
            <i class="fa-solid fa-chevron-right text-[11px] year-chevron-icon ${isExpanded ? 'is-expanded' : 'is-collapsed'}"></i>
        </button>`;
}

function renderInvoiceMonthTabs() {
    const container = document.getElementById('invoice-month-tabs-container');
    const summaryBadge = document.getElementById('invoice-month-summary-badge');
    if (!container) return;

    const monthCounts = {};
    invoiceData.forEach(inv => {
        const mk = getInvoiceMonthKey(inv.date);
        monthCounts[mk] = (monthCounts[mk] || 0) + 1;
    });

    const distinctMonths = Object.keys(monthCounts).sort((a, b) => getInvoiceMonthSortVal(b) - getInvoiceMonthSortVal(a));
    const currentMonthKeyStr = getCurrentMonthKey(new Date());

    if (!activeInvoiceMonthSheet) {
        if (distinctMonths.includes(currentMonthKeyStr)) {
            activeInvoiceMonthSheet = currentMonthKeyStr;
        } else if (distinctMonths.length > 0) {
            activeInvoiceMonthSheet = distinctMonths[0];
        } else {
            activeInvoiceMonthSheet = 'all';
        }
    }

    // Extract unique invoice years
    const invoiceYears = [...new Set(distinctMonths.map(mk => {
        const p = mk.trim().split(/\s+/);
        return p.length > 1 ? p[p.length - 1] : '';
    }).filter(Boolean))].sort((a, b) => parseInt(b, 10) - parseInt(a, 10));

    // Sync activeInvoiceYear
    if (!activeInvoiceYear || !invoiceYears.includes(activeInvoiceYear)) {
        if (activeInvoiceMonthSheet !== 'all') {
            const p = activeInvoiceMonthSheet.trim().split(/\s+/);
            const y = p.length > 1 ? p[p.length - 1] : '';
            if (y && invoiceYears.includes(y)) activeInvoiceYear = y;
        }
        if (!activeInvoiceYear || !invoiceYears.includes(activeInvoiceYear)) {
            activeInvoiceYear = invoiceYears[0] || new Date().getFullYear().toString();
        }
    }

    // Filter distinct months belonging to activeInvoiceYear
    const yearDistinctMonths = distinctMonths.filter(mk => {
        const p = mk.trim().split(/\s+/);
        const y = p.length > 1 ? p[p.length - 1] : '';
        return y === activeInvoiceYear;
    });

    // 1. "Semua Invoice" Button
    const isAllActive = activeInvoiceMonthSheet === 'all';
    let tabsHtml = `
        <button type="button" onclick="selectInvoiceMonthSheet('all')" 
            class="month-pill-btn px-3 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1.5 ${isAllActive ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm' : 'theme-input opacity-80 hover:opacity-100'}"
            title="Tampilkan seluruh nota tanpa filter periode">
            <span>Semua Invoice</span>
            <span class="text-[10px] px-1.5 py-0.5 rounded-full ${isAllActive ? 'bg-white/20 text-white' : 'bg-slate-200 dark:bg-slate-700'}">${invoiceData.length}</span>
        </button>
    `;

    if (invoiceYears.length > 0) {
        tabsHtml += `
            <div class="text-slate-300 dark:text-slate-600 text-xs font-light select-none px-0.5">
                <i class="fa-solid fa-chevron-right text-[11px]"></i>
            </div>
            ${buildYearSelectorHtml(invoiceYears, activeInvoiceYear, isInvoiceMonthsExpanded, 'setInvoiceYear', isAllActive)}
        `;

        if (isInvoiceMonthsExpanded) {
            tabsHtml += `
                <div class="flex items-center gap-1.5 flex-wrap">
                    ${yearDistinctMonths.map((mk, idx) => {
                        const isActive = activeInvoiceMonthSheet === mk;
                        const count = monthCounts[mk] || 0;
                        const mName = mk.trim().split(/\s+/)[0];
                        const animClass = shouldAnimateInvoiceMonths ? 'month-pill-enter' : '';
                        return `
                            <button type="button" onclick="selectInvoiceMonthSheet('${mk}')" 
                                style="--pill-idx: ${idx};"
                                class="month-pill-btn ${animClass} px-3 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1.5 ${isActive ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm' : 'theme-input opacity-80 hover:opacity-100'}"
                                title="Filter nota ${mk}">
                                <span>${mName}</span>
                                <span class="text-[10px] px-1.5 py-0.5 rounded-full ${isActive ? 'bg-white/20 text-white' : 'bg-slate-200 dark:bg-slate-700'}">${count}</span>
                            </button>
                        `;
                    }).join('')}
                </div>
            `;
        } else {
            const activeSummaryMonth = activeInvoiceMonthSheet !== 'all' ? activeInvoiceMonthSheet.trim().split(/\s+/)[0] : `${yearDistinctMonths.length} Bulan`;
            tabsHtml += `
                <button type="button" onclick="setInvoiceYear('${activeInvoiceYear}', true)"
                    style="--pill-idx: 0;"
                    class="month-pill-btn month-pill-enter px-3 py-1.5 rounded-xl text-xs font-bold border theme-input border-indigo-400/40 text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5"
                    title="Klik untuk membuka semua bulan Tahun ${activeInvoiceYear}">
                    <span>${activeSummaryMonth}</span>
                    <span class="text-[10px] px-1.5 py-0.5 rounded-full bg-indigo-500/15 text-indigo-600 dark:text-indigo-300">${yearDistinctMonths.length} bln</span>
                </button>
            `;
        }
    }

    shouldAnimateInvoiceMonths = false;
    container.innerHTML = tabsHtml;

    // Render Summary Badge
    if (summaryBadge) {
        const monthInvoices = activeInvoiceMonthSheet === 'all'
            ? invoiceData
            : invoiceData.filter(inv => getInvoiceMonthKey(inv.date) === activeInvoiceMonthSheet);

        const totalBilled = monthInvoices.reduce((sum, inv) => sum + (Number(inv.total_amount) || 0), 0);
        const unpaidList = monthInvoices.filter(inv => inv.status !== 'Lunas');
        const totalUnpaid = unpaidList.reduce((sum, inv) => sum + getInvoiceRemainingAmount(inv), 0);

        summaryBadge.innerHTML = `
            <span class="opacity-70"><i class="fa-solid fa-calculator text-indigo-500 mr-1"></i> Rekap ${activeInvoiceMonthSheet === 'all' ? 'Semua' : activeInvoiceMonthSheet}:</span>
            <span class="font-bold text-slate-900 dark:text-slate-100 tabular-nums">Rp ${totalBilled.toLocaleString()}</span>
            ${totalUnpaid > 0 ? `<span class="text-rose-600 dark:text-rose-400 font-bold ml-1 tabular-nums">(${unpaidList.length} Nota: Rp ${totalUnpaid.toLocaleString()})</span>` : `<span class="text-emerald-600 dark:text-emerald-400 font-bold ml-1">(Lunas Semua)</span>`}
        `;
    }
}

function renderInvoicePaginationControls(totalPages, totalItems, fromItem, toItem) {
    const container = document.getElementById('invoice-pagination-container');
    if (!container) return;

    if (totalItems === 0 || totalPages <= 1) {
        container.innerHTML = totalItems > 0 
            ? `<div class="flex justify-between items-center text-xs opacity-70 w-full py-1"><span>Menampilkan seluruh ${totalItems} invoice</span></div>`
            : '';
        return;
    }

    container.innerHTML = `
        <div class="flex flex-col sm:flex-row justify-between items-center gap-2 text-xs w-full py-2">
            <span class="opacity-70">
                Menampilkan <b>${fromItem}</b> - <b>${toItem}</b> dari <b>${totalItems}</b> invoice (Hal. ${currentInvoicePage} dari ${totalPages})
            </span>
            <div class="flex items-center space-x-1.5">
                <button onclick="changeInvoicePage(${currentInvoicePage - 1})" ${currentInvoicePage === 1 ? 'disabled class="opacity-40 px-3 py-1.5 border rounded-lg cursor-not-allowed"' : 'class="px-3 py-1.5 theme-input border rounded-lg font-bold hover:bg-slate-100 dark:hover:bg-slate-800 transition shadow-sm"'}><i class="fa-solid fa-chevron-left mr-1"></i> Sebelumnya</button>
                <span class="px-2 font-mono font-bold">${currentInvoicePage} / ${totalPages}</span>
                <button onclick="changeInvoicePage(${currentInvoicePage + 1})" ${currentInvoicePage === totalPages ? 'disabled class="opacity-40 px-3 py-1.5 border rounded-lg cursor-not-allowed"' : 'class="px-3 py-1.5 theme-input border rounded-lg font-bold hover:bg-slate-100 dark:hover:bg-slate-800 transition shadow-sm"'}>Berikutnya <i class="fa-solid fa-chevron-right ml-1"></i></button>
            </div>
        </div>
    `;
}

let currentInvoiceSortColumn = 'date'; // 'date' | 'customer' | 'amount'
let currentInvoiceSortDirection = 'desc'; // 'asc' | 'desc'

function toggleInvoiceSort(column) {
    if (currentInvoiceSortColumn === column) {
        currentInvoiceSortDirection = currentInvoiceSortDirection === 'asc' ? 'desc' : 'asc';
    } else {
        currentInvoiceSortColumn = column;
        currentInvoiceSortDirection = (column === 'customer') ? 'asc' : 'desc';
    }
    updateInvoiceSortIcons();
    renderInvoicesTable();
}

function updateInvoiceSortIcons() {
    const cols = ['date', 'customer', 'amount'];
    cols.forEach(col => {
        const icon = document.getElementById(`inv-${col}-sort-icon`);
        if (!icon) return;
        if (currentInvoiceSortColumn === col) {
            icon.className = currentInvoiceSortDirection === 'asc' 
                ? 'fa-solid fa-arrow-up-short-wide text-[10px] text-indigo-500' 
                : 'fa-solid fa-arrow-down-wide-short text-[10px] text-indigo-500';
        } else {
            icon.className = 'fa-solid fa-sort text-[10px] opacity-40';
        }
    });
}

function changeInvoicePage(newPage) {
    currentInvoicePage = newPage;
    renderInvoicesTable();
}

function resetInvoiceFilters() {
    if (typeof selectInvoiceMonthSheet === 'function') {
        selectInvoiceMonthSheet('all');
    } else {
        activeInvoiceMonthSheet = 'all';
    }
    setInvoiceAgingFilter('all');
}

async function renderInvoicesTable() {
    renderInvoiceAgingCards();
    renderInvoiceMonthTabs();
    updateInvoiceSortIcons();

    // Deteksi Smart Alert: Konsolidasi Invoice Harian
    const groupCount = {};
    invoiceData.forEach(inv => {
        const k = `${inv.customer_name}__${inv.date}`;
        groupCount[k] = (groupCount[k] || 0) + 1;
    });
    const dupGroups = Object.entries(groupCount).filter(([k, count]) => count > 1);
    const totalDups = dupGroups.reduce((acc, [k, count]) => acc + count, 0);
    const alertBanner = document.getElementById('invoice-consolidation-alert');
    if (alertBanner) {
        if (dupGroups.length > 0) {
            alertBanner.className = "mb-3 p-3.5 rounded-xl border border-amber-300 dark:border-amber-700/60 bg-amber-50 dark:bg-amber-950/40 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs shadow-sm";
            alertBanner.innerHTML = `
                <div class="flex items-center gap-2.5 text-amber-900 dark:text-amber-200">
                    <i class="fa-solid fa-layer-group text-lg text-amber-600 shrink-0"></i>
                    <div>
                        <span class="font-bold block">Rapikan Invoice Terpisah (${totalDups} Nota)</span>
                        <span class="opacity-80 leading-relaxed">Ditemukan ${dupGroups.length} pelanggan memiliki beberapa nota terpisah pada tanggal yang sama. Anda dapat menggabungkannya menjadi 1 nota utuh agar rapi dan tidak membingungkan pelanggan saat penagihan.</span>
                    </div>
                </div>
                <button type="button" onclick="consolidateDailyInvoices()" class="shrink-0 px-3 py-2 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-bold transition flex items-center gap-1.5 shadow-sm text-xs">
                    <i class="fa-solid fa-wand-magic-sparkles"></i> Gabungkan Sekarang
                </button>
            `;
        } else {
            alertBanner.className = "hidden";
            alertBanner.replaceChildren();
        }
    }

    const tbody = document.getElementById('invoices-table-body');
    if(!tbody) return;
    
    if(invoiceData.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" class="p-6 text-center opacity-60">Belum ada data invoice tercatat.</td></tr>`;
        renderInvoicePaginationControls(0, 0, 0, 0);
        return;
    }

    const isSuperAdmin = currentRole === 'super_admin';

    // 1. Scoping berdasarkan Bulan (Buku Invoice Bulanan)
    let monthScopedInvoices = invoiceData;
    if (activeInvoiceMonthSheet && activeInvoiceMonthSheet !== 'all') {
        monthScopedInvoices = invoiceData.filter(inv => getInvoiceMonthKey(inv.date) === activeInvoiceMonthSheet);
    }

    // 2. Filter invoice berdasarkan Aging Piutang
    const filteredInvoices = monthScopedInvoices.filter(inv => {
        if (currentInvoiceAgingFilter === 'all') return true;
        if (currentInvoiceAgingFilter === 'unpaid') return inv.status !== 'Lunas';
        if (currentInvoiceAgingFilter === 'paid') return inv.status === 'Lunas';
        
        if (inv.status === 'Lunas') return false; // Filter aging hanya relevan untuk yang belum lunas
        const info = getInvoiceAgingInfo(inv);
        return info.category === currentInvoiceAgingFilter;
    });

    // 3. Dynamic Sorting berdasarkan kolom aktif
    filteredInvoices.sort((a, b) => {
        let cmp = 0;
        if (currentInvoiceSortColumn === 'customer') {
            const nameA = (a.customer_name || '').toLowerCase();
            const nameB = (b.customer_name || '').toLowerCase();
            cmp = nameA.localeCompare(nameB);
        } else if (currentInvoiceSortColumn === 'amount') {
            const amtA = Number(a.total_amount) || 0;
            const amtB = Number(b.total_amount) || 0;
            cmp = amtA - amtB;
        } else {
            // Default: Urutkan Tanggal
            const dateA = a.date || '';
            const dateB = b.date || '';
            if (dateA !== dateB) {
                cmp = dateA.localeCompare(dateB);
            } else {
                cmp = String(a.id || '').localeCompare(String(b.id || ''));
            }
        }
        return currentInvoiceSortDirection === 'asc' ? cmp : -cmp;
    });

    if (filteredInvoices.length === 0) {
        const hasAging = currentInvoiceAgingFilter !== 'all';
        const hasMonth = activeInvoiceMonthSheet && activeInvoiceMonthSheet !== 'all';
        const hasActiveFilter = hasAging || hasMonth;

        const switchHint = hasActiveFilter ? `
            <div class="mt-3 flex items-center justify-center gap-2">
                <button type="button" onclick="resetInvoiceFilters()" class="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-indigo-50 text-indigo-600 hover:bg-indigo-100 dark:bg-indigo-950/40 dark:text-indigo-400 dark:hover:bg-indigo-900/50 transition">
                    <i class="fas fa-rotate-left text-[11px]"></i> Tampilkan Semua Invoice & Semua Bulan
                </button>
            </div>
        ` : '';

        tbody.innerHTML = `<tr><td colspan="5" class="p-8 text-center">
            <div class="flex flex-col items-center justify-center gap-2">
                <i class="fas fa-file-invoice-dollar text-2xl opacity-30 mb-1"></i>
                <p class="text-xs font-semibold opacity-70">Tidak ada invoice pada kategori filter ini ${hasMonth ? `di bulan <b>${escapeHtml(activeInvoiceMonthSheet)}</b>` : ''}.</p>
                ${switchHint}
            </div>
        </td></tr>`;
        renderInvoicePaginationControls(0, 0, 0, 0);
        return;
    }

    // 4. Pagination (25 baris per halaman)
    const totalPages = Math.ceil(filteredInvoices.length / invoiceRowsPerPage);
    if (currentInvoicePage > totalPages) currentInvoicePage = totalPages || 1;
    if (currentInvoicePage < 1) currentInvoicePage = 1;
    const startIndex = (currentInvoicePage - 1) * invoiceRowsPerPage;
    const paginatedInvoices = filteredInvoices.slice(startIndex, startIndex + invoiceRowsPerPage);

    const rows = paginatedInvoices.map(inv => {
        const info = getInvoiceAgingInfo(inv);
        const safeInvNum = escapeHtml(inv.invoice_number);
        const safeCustName = escapeHtml(inv.customer_name);
        const safeDate = escapeHtml(inv.date);
        const totalAmt = Number(inv.total_amount) || 0;
        const paidAmt = inv.status === 'Lunas' ? totalAmt : (Number(inv.paid_amount) || 0);
        const remAmt = getInvoiceRemainingAmount(inv);
        const isPartial = inv.status !== 'Lunas' && paidAmt > 0;

        const badgeStatus = inv.status === 'Lunas' ? 
            `<span class="badge-soft-good text-[11px]"><i class="fa-solid fa-check mr-1"></i> LUNAS</span>` : 
            `<div class="space-y-1">
                <span class="${isPartial ? 'px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300 border border-amber-300 dark:border-amber-800' : 'badge-soft-bad text-[10px]'}"><i class="fa-solid ${isPartial ? 'fa-coins' : 'fa-triangle-exclamation'} mr-1"></i> ${isPartial ? 'SEBAGIAN' : 'BELUM LUNAS'}</span>
                ${isPartial ? `<span class="text-[10px] text-amber-600 dark:text-amber-400 font-semibold block tabular-nums">Terbayar Rp ${paidAmt.toLocaleString()} • Sisa Rp ${remAmt.toLocaleString()}</span>` : ''}
                <span class="px-2 py-0.5 rounded-full text-[10px] border font-bold ${info.colorClass} block w-fit"><i class="${info.badgeIcon || 'fa-regular fa-clock'} mr-1"></i>${info.label}</span>
             </div>`;
        
        const btnCicil = inv.status !== 'Lunas' ?
            `<button onclick="openInvoicePaymentModal('${inv.id}')" class="bg-amber-600 hover:bg-amber-700 text-white px-2.5 py-1.5 rounded-lg text-xs font-bold shadow-sm flex items-center gap-1" title="Catat Pembayaran Cicilan / DP"><i class="fa-solid fa-coins"></i> Cicil</button>` : '';
        const btnLunasi = inv.status !== 'Lunas' ? 
            `<button onclick="markInvoiceAsPaid('${inv.id}', '${safeCustName.replace(/'/g, "\\'")}')" class="bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-1.5 rounded-lg text-xs font-bold shadow-sm flex items-center gap-1"><i class="fa-solid fa-check"></i> Lunasi</button>` : 
            `<span class="text-xs opacity-50 font-medium">Selesai</span>`;

        const btnDelete = isSuperAdmin ? 
            `<button onclick="confirmDeleteInvoice('${inv.id}', '${safeInvNum.replace(/'/g, "\\'")}')" class="bg-rose-600 hover:bg-rose-700 text-white px-2 py-1.5 rounded-lg text-xs font-bold" title="Hapus Permanen"><i class="fa-solid fa-trash"></i></button>` : '';

        const waActionBtn = inv.status === 'Lunas' ?
            `<button onclick="openWaInvoiceTemplatesModal('${safeInvNum}')" class="bg-emerald-600/80 hover:bg-emerald-700 text-white px-2.5 py-1.5 rounded-lg text-xs font-semibold shadow-sm flex items-center gap-1" title="Kirim Kwitansi Pelunasan via WhatsApp"><i class="fa-brands fa-whatsapp"></i> Kwitansi WA</button>` :
            `<button onclick="openWaInvoiceTemplatesModal('${safeInvNum}')" class="bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-1.5 rounded-lg text-xs font-bold shadow-sm flex items-center gap-1" title="Koleksi Template Tagih WhatsApp"><i class="fa-brands fa-whatsapp"></i> Tagih WA</button>`;

        return `
            <tr class="hover:bg-slate-50/50 transition">
                <td class="p-3 border border-inherit">
                    <span class="font-mono font-bold text-indigo-500 text-xs block">${safeInvNum}</span>
                    <span class="text-[10px] opacity-60">${safeDate}</span>
                </td>
                <td class="p-3 border border-inherit">
                    <span class="font-bold block text-slate-900 dark:text-slate-100">${safeCustName}</span>
                </td>
                <td class="p-3 border border-inherit font-bold text-emerald-600 dark:text-emerald-400">
                    Rp ${Number(inv.total_amount).toLocaleString()}
                </td>
                <td class="p-3 border border-inherit">
                    ${badgeStatus}
                </td>
                <td class="p-3 border border-inherit text-center">
                    <div class="flex items-center justify-center gap-1.5 flex-wrap">
                        <button onclick="downloadInvoicePDF('${safeInvNum}', '${inv.status}')" class="bg-slate-700 hover:bg-slate-800 text-white px-2.5 py-1.5 rounded-lg text-xs font-medium" title="Unduh Nota / Faktur PDF"><i class="fa-solid fa-file-pdf"></i> PDF</button>
                        <button onclick="copyReceiptFromInvoice('${safeInvNum}')" class="bg-slate-600 hover:bg-slate-700 text-white px-2 py-1.5 rounded-lg text-xs font-medium" title="Salin Struk 58mm Teks / RawBT"><i class="fa-regular fa-copy"></i></button>
                        ${waActionBtn}
                        ${btnCicil}
                        ${btnLunasi}
                        ${btnDelete}
                    </div>
                </td>
            </tr>`;
    }).join('');

    tbody.innerHTML = rows;
    renderInvoicePaginationControls(totalPages, filteredInvoices.length, startIndex + 1, Math.min(startIndex + invoiceRowsPerPage, filteredInvoices.length));
}

// =========================================================================
// KOLEKSI TEMPLATE PENAGIHAN WHATSAPP DENGAN CLIP-TO-COPY
// =========================================================================
let currentWaInvoiceContext = null;
let currentWaSelectedTemplate = 'soft';

function openWaInvoiceTemplatesModal(invNumber) {
    const inv = invoiceData.find(i => i.invoice_number === invNumber);
    if (!inv) return showNotification("Gagal", "Invoice tidak ditemukan.", "error");

    const custObj = customerData.find(c => c.name && c.name.toLowerCase() === (inv.customer_name || '').toLowerCase());
    const phone = typeof normalizeWaPhone === 'function'
        ? normalizeWaPhone(custObj?.phone, appSettings?.whatsappPhone)
        : String(custObj?.phone || appSettings?.whatsappPhone || '').replace(/\D/g, '').replace(/^0/, '62');

    const todayMs = _getTodayMidnightMs();
    const dMs = _parseIsoDateUtcMs(inv.date);
    const days = Math.max(0, Math.floor((dMs > 0 ? (todayMs - dMs) : 0) / 86400000));

    currentWaInvoiceContext = {
        invoiceNumber: inv.invoice_number,
        customerName: inv.customer_name || 'Pelanggan',
        amount: Number(inv.total_amount) || 0,
        date: inv.date,
        status: inv.status || 'Belum Lunas',
        days: days,
        phone: phone
    };

    // Prefill summary info
    const invEl = document.getElementById('wa-modal-inv-num');
    const custEl = document.getElementById('wa-modal-cust-name');
    const amtEl = document.getElementById('wa-modal-amount');
    const phoneEl = document.getElementById('wa-modal-phone');

    if (invEl) invEl.innerText = currentWaInvoiceContext.invoiceNumber;
    if (custEl) custEl.innerText = currentWaInvoiceContext.customerName;
    if (amtEl) amtEl.innerText = 'Rp ' + currentWaInvoiceContext.amount.toLocaleString('id-ID');
    if (phoneEl) phoneEl.value = currentWaInvoiceContext.phone;

    // Default template based on status & aging
    if (currentWaInvoiceContext.status === 'Lunas') {
        currentWaSelectedTemplate = 'paid';
    } else if (days > 14) {
        currentWaSelectedTemplate = 'overdue';
    } else if (days > 7) {
        currentWaSelectedTemplate = 'due';
    } else {
        currentWaSelectedTemplate = 'soft';
    }

    selectWaTemplate(currentWaSelectedTemplate);
    openModalById('modal-wa-invoice-templates');
}

function closeWaInvoiceTemplatesModal() {
    closeModalById('modal-wa-invoice-templates');
}

function selectWaTemplate(tplKey) {
    currentWaSelectedTemplate = tplKey;
    const tplKeys = ['soft', 'due', 'overdue', 'paid'];
    tplKeys.forEach(k => {
        const btn = document.getElementById('btn-wa-tpl-' + k);
        if (btn) {
            if (k === tplKey) {
                btn.className = "px-2.5 py-1.5 rounded-lg border font-semibold text-center transition bg-indigo-600 text-white shadow-sm text-[11px]";
            } else {
                btn.className = "px-2.5 py-1.5 rounded-lg border font-semibold text-center transition theme-input hover:bg-slate-100 dark:hover:bg-slate-800 text-[11px] opacity-80";
            }
        }
    });

    generateWaTemplateMessage();
}

function generateWaTemplateMessage() {
    if (!currentWaInvoiceContext) return;
    const biz = (appSettings?.businessName || 'SnackLoop ERP').trim();
    const bank = (appSettings?.bankAccount || 'BCA 12345678 a/n SnackLoop').trim();
    const { customerName, invoiceNumber, date, amount, days } = currentWaInvoiceContext;
    const amt = amount.toLocaleString('id-ID');
    const templates = {
        soft: `Halo Kak *${customerName}*, salam hangat dari *${biz}* 🙏\n\nBerikut kami kirimkan rincian nota pesanan snack Anda:\n• No. Nota  : *${invoiceNumber}*\n• Tanggal   : *${date}*\n• Tagihan   : *Rp ${amt}*\n\nPembayaran dapat ditransfer ke rekening resmi kami:\n🏦 *${bank}*\n\nMohon konfirmasi bukti transfer jika sudah melakukan pembayaran ya Kak. Terima kasih banyak atas kerjasamanya! 😊`,
        due: `Halo Kak *${customerName}*, semoga usaha dan toko Anda semakin laris berkah.\n\nKami mengonfirmasikan bahwa nota pesanan SnackLoop berikut hari ini telah jatuh tempo pembayaran:\n• No. Nota  : *${invoiceNumber}*\n• Tanggal   : *${date}* (${days} hari berjalan)\n• Tagihan   : *Rp ${amt}*\n\nMohon kesediaannya untuk melakukan transfer pelunasan ke rekening resmi:\n🏦 *${bank}*\n\nJika snack di toko sudah habis terjual atau ada retur yang perlu dicatat, silakan kabari kami. Terima kasih! 🙏`,
        overdue: `*PEMBERITAHUAN JATUH TEMPO & PENAGIHAN PIUTANG*\n*${biz}*\n-----------------------------------------\nKepada Yth. Kak *${customerName}*,\n\nSistem kami mencatat tagihan transaksi Anda telah melewati batas tempo pembayaran (*${days} hari tertunggak*):\n• No. Nota  : *${invoiceNumber}*\n• Tanggal   : *${date}*\n• Total     : *Rp ${amt}*\n\nMohon segera melakukan pelunasan ke rekening resmi kami:\n🏦 *${bank}*\n\nHarap kirimkan foto bukti transfer agar pengiriman dan proses pesanan snack berikutnya dapat kami jadwalkan tanpa kendala. Terima kasih atas pengertian dan kerjasamanya.`,
        paid: `*KWITANSI PEMBAYARAN RESMI*\n*${biz}*\n-----------------------------------------\nYth. Kak *${customerName}*,\n\nAlhamdulillah, pembayaran untuk nota pesanan berikut telah kami terima dengan baik:\n• No. Nota  : *${invoiceNumber}*\n• Tanggal   : *${date}*\n• Jumlah    : *Rp ${amt}*\n• Status    : *LUNAS (Lunas Penuh)* ✅\n\nPembayaran sudah tercatat rapi di sistem kami. Terima kasih banyak telah bermitra dengan *${biz}*! 🙏`
    };
    const textarea = document.getElementById('wa-modal-textarea');
    if (textarea) textarea.value = templates[currentWaSelectedTemplate] || '';
}

async function copyWaMessageToClipboard() {
    const textarea = document.getElementById('wa-modal-textarea');
    if (!textarea || !textarea.value) return;

    try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(textarea.value);
        } else {
            textarea.select();
            document.execCommand('copy');
        }

        const label = document.getElementById('btn-wa-clip-copy-label');
        const feedback = document.getElementById('wa-copy-feedback');
        if (label) label.innerText = "Tersalin ke Clipboard!";
        if (feedback) {
            feedback.classList.remove('hidden');
            feedback.classList.add('inline-flex');
        }

        showNotification("Tersalin", "Teks penagihan WhatsApp berhasil disalin!", "success");

        setTimeout(() => {
            if (label) label.innerText = "Salin Teks (Clip to Copy)";
            if (feedback) {
                feedback.classList.remove('inline-flex');
                feedback.classList.add('hidden');
            }
        }, 2000);
    } catch (err) {
        showNotification("Gagal", "Gagal menyalin teks secara otomatis.", "error");
    }
}

function openWaWithCurrentMessage() {
    const textarea = document.getElementById('wa-modal-textarea');
    const msg = textarea ? textarea.value : '';
    const phoneInput = document.getElementById('wa-modal-phone');
    const phone = normalizeWaPhone(phoneInput?.value, appSettings?.whatsappPhone || '628123456789');

    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(msg)}`, '_blank');
}

// =========================================================================
// FITUR DISTRIBUSI AGEN: LEADERBOARD MITRA & RESELLER TERBAIK
// =========================================================================
let currentLeaderboardPeriod = 'all';

function setLeaderboardPeriod(period) {
    currentLeaderboardPeriod = period;
    const btnMonth = document.getElementById('btn-lb-month');
    const btnAll = document.getElementById('btn-lb-all');
    if (btnMonth && btnAll) {
        if (period === 'month') {
            btnMonth.className = "seg-btn is-active";
            btnAll.className = "seg-btn";
        } else {
            btnAll.className = "seg-btn is-active";
            btnMonth.className = "seg-btn";
        }
    }
    renderCustomerLeaderboard();
}

function calculateCustomerLeaderboard(period = 'all') {
    const custMap = {};
    const list = period === 'month' ? (transactionData[activeMonthSheet] || []) : getAllTransactions();
    list.forEach(t => {
        const cName = (t.customer || 'Pelanggan Umum').trim();
        if (!custMap[cName]) {
            custMap[cName] = {
                name: cName,
                totalSpent: 0,
                paidSpent: 0,
                unpaidSpent: 0,
                orderCount: 0,
                totalQty: 0,
                lastDate: t.date,
                items: {}
            };
        }
        const sellAmount = (t.totalSell || 0);
        custMap[cName].totalSpent += sellAmount;
        if (t.status === 'Lunas') {
            custMap[cName].paidSpent += sellAmount;
        } else {
            custMap[cName].unpaidSpent += sellAmount;
        }
        if (!t.isReturn && (Number(t.qty) || 0) > 0) {
            custMap[cName].orderCount += 1;
        }
        custMap[cName].totalQty += (t.qty || 0);
        if (t.date && (!custMap[cName].lastDate || t.date > custMap[cName].lastDate)) {
            custMap[cName].lastDate = t.date;
        }
        if (t.itemName) {
            custMap[cName].items[t.itemName] = (custMap[cName].items[t.itemName] || 0) + (t.qty || 0);
        }
    });

    // Urutkan berdasarkan pembayaran riil (paidSpent) lalu total volume
    return Object.values(custMap).sort((a, b) => (b.paidSpent - a.paidSpent) || (b.totalSpent - a.totalSpent));
}

function renderCustomerLeaderboard() {
    const container = document.getElementById('customer-leaderboard-container');
    if (!container) return;

    const ranked = calculateCustomerLeaderboard(currentLeaderboardPeriod).slice(0, 6);

    if (ranked.length === 0) {
        container.innerHTML = `<div class="col-span-full p-6 text-center opacity-60 text-xs theme-card rounded-xl border">Belum ada riwayat transaksi pelanggan pada periode ini.</div>`;
        return;
    }

    const cards = ranked.map((cust, idx) => {
        let rankBadge = '';
        let tierTitle = '';

        if (idx === 0) {
            rankBadge = `<span class="w-6 h-6 rounded-md bg-slate-900 text-white dark:bg-white dark:text-slate-900 flex items-center justify-center font-bold text-xs">1</span>`;
            tierTitle = 'Mitra Utama';
        } else if (idx === 1) {
            rankBadge = `<span class="w-6 h-6 rounded-md bg-slate-200 text-slate-800 dark:bg-slate-800 dark:text-slate-200 flex items-center justify-center font-bold text-xs">2</span>`;
            tierTitle = 'Mitra Gold';
        } else if (idx === 2) {
            rankBadge = `<span class="w-6 h-6 rounded-md bg-slate-100 text-slate-700 dark:bg-slate-800/60 dark:text-slate-300 flex items-center justify-center font-bold text-xs">3</span>`;
            tierTitle = 'Mitra Silver';
        } else {
            rankBadge = `<span class="w-6 h-6 rounded-md border border-inherit text-slate-500 flex items-center justify-center font-semibold text-xs">${idx + 1}</span>`;
            tierTitle = 'Mitra Reguler';
        }

        // Cari produk favorit pelanggan
        let favoriteItem = '-';
        let maxItemQty = 0;
        for (let item in cust.items) {
            if (cust.items[item] > maxItemQty) {
                maxItemQty = cust.items[item];
                favoriteItem = `${item} (${maxItemQty}x)`;
            }
        }

        const safeCustName = escapeHtml(cust.name);
        const safeFavItem = escapeHtml(favoriteItem);
        const safeLastDate = escapeHtml(cust.lastDate || '-');
        const encodedCustName = encodeURIComponent(cust.name).replace(/'/g, "%27");

        return `
            <div class="theme-card rounded-xl border border-slate-200 dark:border-slate-800 p-4 space-y-3">
                <div class="flex items-start justify-between gap-2">
                    <div class="flex items-center gap-2">
                        ${rankBadge}
                        <div>
                            <h4 class="font-bold text-xs text-slate-900 dark:text-slate-100 truncate max-w-[150px]">${safeCustName}</h4>
                            <span class="text-[11px] font-medium text-slate-500">${tierTitle}</span>
                        </div>
                    </div>
                    <span class="px-2 py-0.5 rounded text-[10px] font-semibold bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 shrink-0">
                        ${cust.orderCount} pesanan
                    </span>
                </div>

                <div class="grid grid-cols-2 gap-2 text-[11px] pt-1 border-t border-inherit">
                    <div>
                        <span class="opacity-60 block text-[10px]">Belanja (Lunas)</span>
                        <span class="font-bold text-slate-900 dark:text-slate-100 tabular-nums">Rp ${(cust.paidSpent || 0).toLocaleString()}</span>
                        ${cust.unpaidSpent > 0 ? `<span class="text-[9px] text-rose-500 font-semibold block mt-0.5"><i class="fa-solid fa-clock mr-1"></i>Tempo: Rp ${cust.unpaidSpent.toLocaleString()}</span>` : ''}
                    </div>
                    <div>
                        <span class="opacity-60 block text-[10px]">Volume Produk</span>
                        <span class="font-bold text-slate-900 dark:text-slate-100 tabular-nums">${cust.totalQty.toLocaleString()} pcs</span>
                    </div>
                </div>

                <div class="text-[11px] opacity-75 truncate">
                    <span class="opacity-60 text-[10px] block">Snack Paling Sering:</span>
                    <span class="font-semibold text-slate-800 dark:text-slate-200 truncate block">${safeFavItem}</span>
                </div>

                <div class="pt-2 border-t border-inherit flex items-center justify-between">
                    <span class="text-[10px] opacity-50">Terakhir: ${safeLastDate}</span>
                    <button type="button" onclick="sendCustomerRewardWA(decodeURIComponent('${encodedCustName}'), ${cust.totalSpent}, ${cust.orderCount})" class="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-white dark:bg-white dark:text-slate-900 text-[10px] font-semibold flex items-center gap-1.5 transition-colors">
                        <i class="fa-brands fa-whatsapp text-emerald-500"></i> Hubungi
                    </button>
                </div>
            </div>`;
    }).join('');

    container.innerHTML = cards;
}

function sendCustomerRewardWA(cName, totalSpent, orderCount) {
    const custObj = customerData.find(c => c.name && c.name.toLowerCase() === cName.toLowerCase());
    const phone = normalizeWaPhone(custObj?.phone, appSettings?.whatsappPhone || '628123456789');

    const biz = (appSettings && appSettings.businessName) ? appSettings.businessName : 'SnackLoop ERP';
    const msg = `Halo Kak ${cName}, terima kasih atas kemitraannya dengan ${biz}.\n\n` +
          `Total pesanan Kakak telah mencapai Rp ${Number(totalSpent).toLocaleString()} dari ${orderCount} transaksi.\n\n` +
          `Kami siap memberikan penawaran harga terbaik dan prioritas alokasi stok untuk pengiriman berikutnya. Jika ada kebutuhan re-stock dalam waktu dekat, silakan hubungi kami. Terima kasih banyak.`;

    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(msg)}`, '_blank');
}

function confirmDeleteInvoice(invId, invNumber) {
    if(currentRole !== 'super_admin') return showNotification("Akses Ditolak", "Hanya Super Admin yang diizinkan.", "error");
    showConfirmModal("Konfirmasi Hapus", `Apakah Anda yakin ingin menghapus invoice ${invNumber} secara permanen?`, async () => {
        const idx = invoiceData.findIndex(i => String(i.id) === String(invId));
        const invTarget = idx !== -1 ? invoiceData[idx] : null;
        if(idx !== -1) invoiceData.splice(idx, 1);
        saveCacheToLocal();
        renderInvoicesTable();
        updateDashboard();
        logAuditActivity('INVOICE_DELETE', invNumber, `Menghapus invoice ${invNumber} (${invTarget ? invTarget.customer_name : ''}) senilai Rp ${(invTarget?.total_amount || 0).toLocaleString()}`);
        showNotification("Sukses", "Data berhasil dihapus", "success");

        dispatchMutation({
            type: 'DELETE_INVOICE',
            payload: { id: invId }
        }, async () => {
            const q = (invId && !String(invId).startsWith('inv_'))
                ? supabaseClient.from('invoices').delete().eq('id', invId)
                : supabaseClient.from('invoices').delete().eq('invoice_number', invNumber);
            const { error } = await q;
            if(error) throw error;
        });
    });
}

async function markInvoiceAsPaid(invId, custName) {
    if(currentRole === 'view') return showNotification("Akses Ditolak", "Akun view tidak diizinkan.", "error");
    
    // Optimistic update status invoice dan transaksi terkait
    const inv = invoiceData.find(i => String(i.id) === String(invId));
    if(inv) {
        inv.status = 'Lunas';
        inv.paid_amount = Number(inv.total_amount) || 0;
    }

    getAllTransactions().forEach((t) => {
        const isMatch = inv 
            ? ((t.customer === custName && t.date === inv.date) || (inv.invoice_number && t.notes && t.notes.includes(inv.invoice_number)))
            : (t.customer === custName);
        if(isMatch && t.status !== 'Lunas') {
            t.status = 'Lunas';
        }
    });

    saveCacheToLocal();
    renderInvoicesTable();
    renderTransactionsForActiveSheet();
    updateDashboard();
    renderFinancialChart();

    const invNo = inv ? inv.invoice_number : `INV #${invId}`;
    const amount = inv ? inv.total_amount : 0;
    logAuditActivity('INVOICE_PAID', invNo, `Pelunasan tagihan invoice ${invNo} (${custName}) senilai Rp ${amount.toLocaleString()}`);

    showNotification("Sukses", "Invoice berhasil ditandai Lunas!", "success");

    dispatchMutation({
        type: 'UPDATE_INVOICE_PAID',
        payload: { invId, customerName: custName, date: inv ? inv.date : undefined }
    }, async () => {
        await supabaseClient.from('invoices').update({ status: 'Lunas' }).eq('id', invId);
        if(custName && inv && inv.date) {
            await supabaseClient.from('transactions').update({ status: 'Lunas' }).eq('customer', custName).eq('date', inv.date);
        } else if (custName) {
            await supabaseClient.from('transactions').update({ status: 'Lunas' }).eq('customer', custName);
        }
    });
}

function updateInvoicePDFStatus(status) {
    const badgeEl = document.getElementById('pdf-status-badge');
    const metaStatusEl = document.getElementById('inv-meta-status');
    const metaStatusWrap = document.getElementById('pdf-meta-status-wrap');

    if (!status) {
        if (badgeEl) badgeEl.replaceChildren();
        if (metaStatusWrap) metaStatusWrap.style.display = 'none';
        return;
    }

    if (metaStatusWrap) metaStatusWrap.style.display = 'block';

    const isPaid = status === 'Lunas';
    const statusText = isPaid ? 'Lunas' : 'Belum Lunas';
    const badgeClass = isPaid
        ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
        : 'bg-rose-100 text-rose-800 border border-rose-300';
    const textClass = isPaid ? 'text-emerald-700 font-bold' : 'text-rose-700 font-bold';

    if (badgeEl) {
        badgeEl.innerHTML = `<span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wide uppercase ${badgeClass}">${statusText}</span>`;
    }
    if (metaStatusEl) {
        metaStatusEl.className = textClass;
        metaStatusEl.innerText = statusText;
    }
}

async function renderSinglePagePDF(printAreaEl, fileName) {
    if (!printAreaEl) return;

    // Simpan style inline sebelumnya
    const prevBg = printAreaEl.style.backgroundColor;
    const prevColor = printAreaEl.style.color;
    const prevMaxWidth = printAreaEl.style.maxWidth;
    const prevWidth = printAreaEl.style.width;

    // Tetapkan geometri container cetak A4 yang presisi
    printAreaEl.style.backgroundColor = '#ffffff';
    printAreaEl.style.color = '#0f172a';
    printAreaEl.style.maxWidth = '780px';
    printAreaEl.style.width = '100%';

    const opt = {
        margin: [6, 8, 6, 8], // top, left, bottom, right (mm)
        filename: fileName,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { 
            scale: 2, 
            useCORS: true, 
            logging: false,
            backgroundColor: '#ffffff'
        },
        jsPDF: { 
            unit: 'mm', 
            format: 'a4', 
            orientation: 'portrait' 
        }
    };

    try {
        await html2pdf()
            .set(opt)
            .from(printAreaEl)
            .toCanvas()
            .then(function() {
                // Jaminan matematis: Canvas di-fit agar TIDAK PERNAH melebihi rasio 1 halaman A4
                if (this.prop && this.prop.canvas && this.prop.pageSize && this.prop.pageSize.inner) {
                    const canvas = this.prop.canvas;
                    const maxCanvasHeight = Math.floor(canvas.width * this.prop.pageSize.inner.ratio);
                    
                    if (canvas.height > maxCanvasHeight) {
                        const scaledCanvas = document.createElement('canvas');
                        scaledCanvas.width = canvas.width;
                        scaledCanvas.height = maxCanvasHeight;
                        const ctx = scaledCanvas.getContext('2d');
                        ctx.fillStyle = '#ffffff';
                        ctx.fillRect(0, 0, scaledCanvas.width, scaledCanvas.height);

                        const scale = maxCanvasHeight / canvas.height;
                        const targetW = canvas.width * scale;
                        const offsetX = (scaledCanvas.width - targetW) / 2;

                        ctx.drawImage(canvas, 0, 0, canvas.width, canvas.height, offsetX, 0, targetW, maxCanvasHeight);
                        this.prop.canvas = scaledCanvas;
                    }
                }
            })
            .toPdf()
            .then(function() {
                // Pengaman tambahan: Hapus lembar ke-2 jika ada margin spillover
                if (this.prop && this.prop.pdf) {
                    const pdf = this.prop.pdf;
                    const totalPages = pdf.internal.getNumberOfPages();
                    if (totalPages > 1) {
                        for (let p = totalPages; p > 1; p--) {
                            pdf.deletePage(p);
                        }
                    }
                }
            })
            .save();
    } finally {
        printAreaEl.style.backgroundColor = prevBg;
        printAreaEl.style.color = prevColor;
        printAreaEl.style.maxWidth = prevMaxWidth;
        printAreaEl.style.width = prevWidth;
    }
}

function getPdfRowDensity(itemCount) {
    if (itemCount > 30) return { tdPadding: "py-0 px-1 leading-tight", fontSize: "text-[9px]" };
    if (itemCount > 18) return { tdPadding: "py-0.5 px-1", fontSize: "text-[10px]" };
    if (itemCount > 10) return { tdPadding: "py-1 px-1.5", fontSize: "text-[11px]" };
    return { tdPadding: "py-2 px-1.5", fontSize: "text-xs" };
}

function setPdfSubtotalRow(amount) {
    const subRowEl = document.getElementById('pdf-subtotal-row');
    if (subRowEl && !document.getElementById('inv-subtotal')) {
        subRowEl.innerHTML = `<span>Subtotal</span><span id="inv-subtotal" class="font-medium">Rp 0</span>`;
    } else if (subRowEl && subRowEl.firstElementChild) {
        subRowEl.firstElementChild.innerText = 'Subtotal';
    }
    const formatted = 'Rp ' + (Number(amount) || 0).toLocaleString();
    const subEl = document.getElementById('inv-subtotal');
    if (subEl) subEl.innerText = formatted;
    const grandEl = document.getElementById('inv-grand-total');
    if (grandEl) grandEl.innerText = formatted;
}

async function downloadInvoicePDF(invNumber, statusInv) {
    const inv = invoiceData.find(i => i.invoice_number === invNumber);
    if(!inv) return showNotification("Gagal", "Invoice tidak ditemukan.", "error");

    // Jika pengaturan nota adalah Thermal 58mm atau 80mm
    if (appSettings && (appSettings.printFormat === 'thermal58' || appSettings.printFormat === 'thermal80')) {
        return printThermalReceiptFromInvoice(inv, appSettings.printFormat);
    }

    const titleEl = document.getElementById('pdf-doc-title');
    titleEl.innerText = statusInv === 'Lunas' ? "FAKTUR PENJUALAN" : "NOTA TAGIHAN";
    updateInvoicePDFStatus(statusInv);

    document.getElementById('pdf-meta-subtitle').innerText = "Ditagihkan Kepada:";
    document.getElementById('pdf-meta-id-wrap').style.display = "block";
    document.getElementById('pdf-total-label').innerText = statusInv === 'Lunas' ? "Total Dibayar" : "Total Tagihan";
    document.getElementById('pdf-footer-note').innerText = statusInv === 'Lunas' ? "Terima kasih, pembayaran telah diterima lunas!" : "Silakan lakukan pembayaran jika produk sudah habis.";

    document.getElementById('inv-meta-customer').innerText = inv.customer_name;
    document.getElementById('inv-meta-date').innerText = inv.date;
    document.getElementById('inv-meta-no').innerText = inv.invoice_number;
    setPdfSubtotalRow(inv.total_amount);

    const matchingTrx = getAllTransactions().filter(t => t.customer === inv.customer_name && t.date === inv.date);
    let tbody = document.getElementById('inv-cart-body');
    const itemCount = matchingTrx.length;
    const { tdPadding, fontSize } = getPdfRowDensity(itemCount);

    if (itemCount > 0) {
        tbody.innerHTML = matchingTrx.map(t => `
            <tr class="border-b border-slate-200 ${fontSize}">
                <td class="${tdPadding} pr-2 font-medium">${escapeHtml(t.itemName)}</td>
                <td class="${tdPadding} text-center font-mono">${t.qty}</td>
                <td class="${tdPadding} text-right font-mono">Rp ${(t.sell || 0).toLocaleString()}</td>
                <td class="${tdPadding} pl-2 text-right font-bold font-mono">Rp ${(t.totalSell || 0).toLocaleString()}</td>
            </tr>
        `).join('');
    } else {
        tbody.innerHTML = `
            <tr class="border-b border-slate-200 text-xs">
                <td class="py-2.5 pr-2 font-medium">Pembelian / Titipan Produk SnackLoop</td>
                <td class="py-2.5 px-2 text-center font-mono">1</td>
                <td class="py-2.5 px-2 text-right font-mono">Rp ${inv.total_amount.toLocaleString()}</td>
                <td class="py-2.5 pl-2 text-right font-bold font-mono">Rp ${inv.total_amount.toLocaleString()}</td>
            </tr>`;
    }

    const printArea = document.querySelector('.print-area');
    const fileName = `${inv.invoice_number}_${inv.customer_name}.pdf`;
    await renderSinglePagePDF(printArea, fileName);

    showNotification("Sukses", "PDF Invoice (1 Lembar) berhasil diunduh.", "success");
}

// ======================= RENDER MONTH TABS ======================= //
function selectTransactionMonth(mk) {
    activeMonthSheet = mk;
    shouldAnimateTransactionMonths = false;
    const parts = mk.trim().split(/\s+/);
    if (parts.length > 1) {
        const yr = parts[parts.length - 1];
        activeTransactionYear = yr;
        isTransactionMonthsExpanded = true;
        if (typeof lastActiveMonthByYear === 'object') {
            lastActiveMonthByYear[yr] = mk;
        }
    }
    currentTransactionPage = 1;
    renderMonthTabs();
}

function setTransactionYear(yr, forceExpand = false) {
    const targetYr = String(yr);
    if (!forceExpand && targetYr === activeTransactionYear) {
        isTransactionMonthsExpanded = !isTransactionMonthsExpanded;
        shouldAnimateTransactionMonths = isTransactionMonthsExpanded;
        renderMonthTabs();
        return;
    }

    activeTransactionYear = targetYr;
    isTransactionMonthsExpanded = true;
    shouldAnimateTransactionMonths = true;

    let keys = typeof sortMonthKeys === 'function' ? sortMonthKeys(Object.keys(transactionData)) : Object.keys(transactionData).sort();
    const yearKeys = keys.filter(k => {
        const parts = k.trim().split(/\s+/);
        return (parts.length > 1 ? parts[parts.length - 1] : '') === activeTransactionYear;
    });

    if (yearKeys.length > 0) {
        if (typeof lastActiveMonthByYear === 'object' && lastActiveMonthByYear[activeTransactionYear] && yearKeys.includes(lastActiveMonthByYear[activeTransactionYear])) {
            activeMonthSheet = lastActiveMonthByYear[activeTransactionYear];
        } else {
            activeMonthSheet = yearKeys[yearKeys.length - 1];
        }
    }
    currentTransactionPage = 1;
    renderMonthTabs();
}

function renderMonthTabs() {
    const container = document.getElementById('month-tabs-container');
    if(!container) return;
    let keys = typeof sortMonthKeys === 'function' ? sortMonthKeys(Object.keys(transactionData)) : Object.keys(transactionData).sort();
    if(keys.length === 0) { keys = [getCurrentMonthKey(new Date())]; transactionData[keys[0]] = []; }
    if(!activeMonthSheet || !transactionData[activeMonthSheet] || transactionData[activeMonthSheet].length === 0) {
        const keysWithData = keys.filter(k => Array.isArray(transactionData[k]) && transactionData[k].length > 0);
        if (keysWithData.length > 0) {
            activeMonthSheet = keysWithData[keysWithData.length - 1];
        } else if (!activeMonthSheet || !transactionData[activeMonthSheet]) {
            activeMonthSheet = keys[keys.length - 1];
        }
    }

    // Extract all unique years from available sheets
    const years = [...new Set(keys.map(k => {
        const p = k.trim().split(/\s+/);
        return p.length > 1 ? p[p.length - 1] : new Date().getFullYear().toString();
    }))].sort((a, b) => parseInt(a, 10) - parseInt(b, 10));

    // Ensure activeTransactionYear is valid and in sync
    const activeSheetYear = activeMonthSheet ? (activeMonthSheet.trim().split(/\s+/)[1] || '') : '';
    if (!activeTransactionYear || !years.includes(activeTransactionYear)) {
        activeTransactionYear = (activeSheetYear && years.includes(activeSheetYear)) 
            ? activeSheetYear 
            : years[years.length - 1];
    }

    // Filter sheets belonging to activeTransactionYear
    const yearKeys = keys.filter(k => {
        const p = k.trim().split(/\s+/);
        const y = p.length > 1 ? p[p.length - 1] : '';
        return y === activeTransactionYear;
    });

    // If activeMonthSheet is not in current year's keys, select appropriate month
    if (yearKeys.length > 0 && !yearKeys.includes(activeMonthSheet)) {
        if (typeof lastActiveMonthByYear === 'object' && lastActiveMonthByYear[activeTransactionYear] && yearKeys.includes(lastActiveMonthByYear[activeTransactionYear])) {
            activeMonthSheet = lastActiveMonthByYear[activeTransactionYear];
        } else {
            activeMonthSheet = yearKeys[yearKeys.length - 1];
        }
    }

    if (activeMonthSheet && typeof lastActiveMonthByYear === 'object') {
        lastActiveMonthByYear[activeTransactionYear] = activeMonthSheet;
    }

    const isSuperAdmin = currentRole === 'super_admin';
    const canDelete = isSuperAdmin && keys.length > 1;

    // 1. Build Interactive Year Switcher HTML
    const yearSelectorHtml = buildYearSelectorHtml(years, activeTransactionYear, isTransactionMonthsExpanded, 'setTransactionYear', false);

    // 2. Build Month Tabs HTML for selected year
    let monthTabsHtml = '';
    if (isTransactionMonthsExpanded) {
        monthTabsHtml = yearKeys.map((mk, idx) => {
            const isActive = mk === activeMonthSheet;
            const monthName = mk.trim().split(/\s+/)[0]; // e.g. 'Mar', 'Apr', 'Nov'
            const animClass = shouldAnimateTransactionMonths ? 'month-pill-enter' : '';
            const deleteBtnHtml = canDelete ? `<span onclick="event.stopPropagation(); confirmDeleteMonthSheet('${mk}')" class="ml-1.5 opacity-50 hover:opacity-100 ${isActive ? 'text-white hover:text-rose-200' : 'text-rose-400 hover:text-rose-600'} text-[10px] transition-colors" title="Hapus Sheet ${mk}"><i class="fa-solid fa-xmark"></i></span>` : '';

            return `
                <button type="button" onclick="selectTransactionMonth('${mk}')" 
                    style="--pill-idx: ${idx};"
                    class="month-pill-btn ${animClass} px-3.5 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1 ${isActive ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm' : 'theme-input hover:border-indigo-400 dark:hover:border-indigo-500 hover:opacity-90'}"
                    title="Buka data ${mk}">
                    <span>${monthName}</span>
                    ${deleteBtnHtml}
                </button>`;
        }).join('');
    } else {
        const activeMonthShort = activeMonthSheet ? activeMonthSheet.trim().split(/\s+/)[0] : '';
        monthTabsHtml = `
            <button type="button" onclick="setTransactionYear('${activeTransactionYear}', true)"
                style="--pill-idx: 0;"
                class="month-pill-btn month-pill-enter px-3.5 py-1.5 rounded-xl text-xs font-bold bg-indigo-600 text-white border border-indigo-600 shadow-sm flex items-center gap-1.5"
                title="Bulan aktif: ${activeMonthSheet} — Klik untuk membuka semua ${yearKeys.length} bulan">
                <span>${activeMonthShort}</span>
                <span class="text-[10px] px-1.5 py-0.2 rounded-full bg-white/20 text-white font-normal">${yearKeys.length} bln</span>
            </button>
        `;
    }

    // 3. Plus / New Month button
    const addMonthBtnHtml = isSuperAdmin ? `
        <button type="button" onclick="createNewMonthSheet()" 
            style="--pill-idx: ${isTransactionMonthsExpanded ? yearKeys.length : 1};"
            class="month-pill-btn ${shouldAnimateTransactionMonths ? 'month-pill-enter' : ''} px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30 hover:bg-emerald-500/25 shadow-xs flex items-center gap-1.5 shrink-0"
            title="Tambah atau buka bulan baru">
            <i class="fa-solid fa-calendar-plus text-xs"></i>
            <span>+ Pilih Bulan</span>
        </button>
    ` : '';

    shouldAnimateTransactionMonths = false;

    container.innerHTML = `
        <div class="flex items-center gap-1.5 flex-wrap">
            ${yearSelectorHtml}
            <div class="flex items-center gap-1.5 flex-wrap">
                ${monthTabsHtml}
                ${addMonthBtnHtml}
            </div>
        </div>
    `;

    renderTransactionsForActiveSheet();
}

window.selectTransactionMonth = selectTransactionMonth;
window.setTransactionYear = setTransactionYear;
window.setInvoiceYear = setInvoiceYear;
window.selectInvoiceMonthSheet = selectInvoiceMonthSheet;

async function refreshTransactionsFromCloud() {
    if (!navigator.onLine) {
        if (typeof showNotification === 'function') {
            showNotification("Mode Offline", "Koneksi internet terputus. Menampilkan data lokal.", "warning");
        }
        return;
    }
    if (typeof showNotification === 'function') {
        showNotification("Menyinkronkan", "Memuat data transaksi terbaru dari cloud...", "info");
    }
    try {
        if (typeof loadDataFromCloud === 'function') {
            await loadDataFromCloud();
        }
        renderMonthTabs();
        renderTransactionsForActiveSheet();
        if (typeof updateDashboard === 'function') updateDashboard();
        if (typeof renderFinancialChart === 'function') renderFinancialChart();
        if (typeof renderMaster === 'function') renderMaster();
        if (typeof renderRepackWarehouse === 'function') renderRepackWarehouse();
        if (typeof renderCustomer === 'function') renderCustomer();
        if (typeof renderInvoicesTable === 'function') renderInvoicesTable();
        if (typeof showNotification === 'function') {
            showNotification("Sukses", "Data transaksi berhasil diselaraskan dari cloud!", "success");
        }
    } catch(err) {
        console.error("Gagal refresh cloud:", err);
        if (typeof showNotification === 'function') {
            showNotification("Gagal", "Terjadi kendala saat menyinkronkan data cloud.", "error");
        }
    }
}
window.refreshTransactionsFromCloud = refreshTransactionsFromCloud;

function filterTrxStatus(st) {
    currentTransactionFilter = st;
    currentTransactionPage = 1; 
    document.getElementById('filter-btn-all').className = st === 'all' ? 'px-3 py-1.5 rounded-lg font-bold bg-indigo-600 text-white text-xs' : 'px-3 py-1.5 rounded-lg font-bold theme-btn-filter transition text-xs';
    document.getElementById('filter-btn-lunas').className = st === 'Lunas' ? 'px-3 py-1.5 rounded-lg font-bold bg-emerald-600 text-white text-xs' : 'px-3 py-1.5 rounded-lg font-bold theme-btn-filter transition text-xs';
    document.getElementById('filter-btn-belum').className = st === 'Belum Lunas' ? 'px-3 py-1.5 rounded-lg font-bold bg-rose-600 text-white text-xs' : 'px-3 py-1.5 rounded-lg font-bold theme-btn-filter transition text-xs';
    renderTransactionsForActiveSheet();
}

// ======================= INTERACTIVE COLUMN SORTING ======================= //
function toggleTrxSort(field) {
    if (transactionSortField === field) {
        transactionSortOrder = transactionSortOrder === 'asc' ? 'desc' : 'asc';
    } else {
        transactionSortField = field;
        transactionSortOrder = (field === 'date' || field === 'totalSell') ? 'desc' : 'asc';
    }
    updateTrxSortIcons();
    renderTransactionsForActiveSheet();
}

function updateTrxSortIcons() {
    const fields = ['date', 'customer', 'itemName', 'totalSell'];
    fields.forEach(f => {
        const icon = document.getElementById(`${f}-sort-icon`);
        if (!icon) return;
        if (transactionSortField === f) {
            if (f === 'date' || f === 'totalSell') {
                icon.className = transactionSortOrder === 'asc'
                    ? 'fa-solid fa-arrow-up-short-wide text-[10px] text-indigo-500 opacity-100'
                    : 'fa-solid fa-arrow-down-wide-short text-[10px] text-indigo-500 opacity-100';
            } else {
                icon.className = transactionSortOrder === 'asc'
                    ? 'fa-solid fa-arrow-down-a-z text-[10px] text-indigo-500 opacity-100'
                    : 'fa-solid fa-arrow-up-z-a text-[10px] text-indigo-500 opacity-100';
            }
        } else {
            icon.className = 'fa-solid fa-sort text-[10px] opacity-40';
        }
    });
}

// ======================= OPTIMIZED RENDER TRANSACTIONS WITH PAGINATION & IN-MEMORY SEARCH ======================= //
let searchDebounceTimer = null;
function debouncedFilterTable() {
    clearTimeout(searchDebounceTimer);
    searchDebounceTimer = setTimeout(() => {
        filterTable();
    }, 150);
}

function filterTable() {
    const input = document.getElementById('quick-search');
    currentSearchKeyword = input ? input.value.toLowerCase() : '';
    currentTransactionPage = 1; 
    renderTransactionsForActiveSheet();
}

function resetTransactionFilters() {
    const input = document.getElementById('quick-search');
    if (input) input.value = '';
    currentSearchKeyword = '';
    filterTrxStatus('all');
}

function renderTransactionsForActiveSheet() {
    document.getElementById('table-sheet-heading').innerText = `Tabel Penjualan: ${activeMonthSheet}`;
    const tbody = document.getElementById('trx-table-body'); 
    if(!tbody) return;
    
    const list = transactionData[activeMonthSheet] || [];
    
    let filteredList = list.filter(t => {
        const matchStatus = (currentTransactionFilter === 'all' || t.status === currentTransactionFilter);
        if (!matchStatus) return false;
        
        if (currentSearchKeyword) {
            const searchableText = `${t.date} ${t.customer} ${t.itemName} ${t.source} ${t.batch} ${t.notes}`.toLowerCase();
            return searchableText.includes(currentSearchKeyword);
        }
        return true;
    });

    filteredList.sort((a, b) => {
        let cmp = 0;
        if (transactionSortField === 'customer') {
            cmp = (a.customer || '').localeCompare(b.customer || '', 'id', { sensitivity: 'base' });
        } else if (transactionSortField === 'itemName') {
            cmp = (a.itemName || '').localeCompare(b.itemName || '', 'id', { sensitivity: 'base' });
        } else if (transactionSortField === 'totalSell') {
            cmp = (a.totalSell || 0) - (b.totalSell || 0);
        } else {
            cmp = (a.date || '').localeCompare(b.date || '');
        }
        if (cmp !== 0) {
            return transactionSortOrder === 'asc' ? cmp : -cmp;
        }
        return (b.id || 0) - (a.id || 0);
    });

    if(filteredList.length === 0) {
        const hasActiveFilter = currentTransactionFilter !== 'all' || Boolean(currentSearchKeyword);
        const tfoot = document.getElementById('trx-table-foot');
        if (tfoot) tfoot.innerHTML = '';
        tbody.innerHTML = `<tr><td colspan="11" class="p-8 text-center">
            <div class="flex flex-col items-center justify-center gap-3 max-w-sm mx-auto">
                <div class="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-500 flex items-center justify-center text-xl shadow-sm">
                    <i class="fa-solid fa-receipt"></i>
                </div>
                <div>
                    <h4 class="text-sm font-bold text-slate-800 dark:text-slate-100">Belum Ada Transaksi</h4>
                    <p class="text-xs opacity-70 mt-1">Belum ada transaksi yang sesuai ${hasActiveFilter ? 'dengan filter atau kata kunci pencarian Anda' : 'pada lembar bulan ini'}.</p>
                </div>
                ${hasActiveFilter ? `
                    <button type="button" onclick="resetTransactionFilters()" class="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-indigo-50 text-indigo-600 hover:bg-indigo-100 dark:bg-indigo-950/40 dark:text-indigo-400 transition">
                        <i class="fa-solid fa-rotate-left"></i> Atur Ulang Filter & Pencarian
                    </button>
                ` : `
                    <button type="button" onclick="document.getElementById('t-date')?.focus();" class="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 active:scale-95 transition shadow-sm">
                        <i class="fa-solid fa-plus"></i> Tambah Transaksi Baru
                    </button>
                `}
            </div>
        </td></tr>`;

        const mobileCards = document.getElementById('trx-mobile-cards');
        if (mobileCards) {
            mobileCards.innerHTML = `
                <div class="p-6 text-center theme-card rounded-2xl border space-y-3">
                    <div class="w-12 h-12 mx-auto rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-500 flex items-center justify-center text-xl shadow-sm">
                        <i class="fa-solid fa-receipt"></i>
                    </div>
                    <h4 class="text-sm font-bold text-slate-800 dark:text-slate-100">Belum Ada Transaksi</h4>
                    <p class="text-xs opacity-70">Belum ada transaksi yang sesuai ${hasActiveFilter ? 'dengan filter atau pencarian Anda' : 'pada lembar bulan ini'}.</p>
                    ${hasActiveFilter ? `
                        <button type="button" onclick="resetTransactionFilters()" class="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-indigo-50 text-indigo-600 hover:bg-indigo-100 dark:bg-indigo-950/40 dark:text-indigo-400 transition">
                            <i class="fa-solid fa-rotate-left"></i> Atur Ulang Filter
                        </button>
                    ` : `
                        <button type="button" onclick="document.getElementById('t-date')?.focus();" class="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl bg-indigo-600 text-white hover:bg-indigo-700 active:scale-95 transition shadow-sm">
                            <i class="fa-solid fa-plus"></i> Tambah Transaksi Baru
                        </button>
                    `}
                </div>`;
        }
        renderPaginationControls(0);
        return;
    }

    const activeList = transactionData[activeMonthSheet] || [];
    const dailyProfitMap = {};
    const dailyProfitLunasMap = {};

    activeList.forEach(t => {
        const d = (t.date || '').trim();
        if (!d) return;
        const profit = getEffectiveTrxProfit(t);
        dailyProfitMap[d] = (dailyProfitMap[d] || 0) + profit;
        if (t.status === 'Lunas') {
            dailyProfitLunasMap[d] = (dailyProfitLunasMap[d] || 0) + profit;
        }
    });

    const totalPages = Math.ceil(filteredList.length / rowsPerPage);
    if(currentTransactionPage > totalPages) currentTransactionPage = totalPages || 1;
    const startIndex = (currentTransactionPage - 1) * rowsPerPage;
    const paginatedList = filteredList.slice(startIndex, startIndex + rowsPerPage);

    const isSuperAdmin = currentRole === 'super_admin';
    const canMarkPaid = currentRole === 'super_admin' || currentRole === 'staff_rekap';
    const rowsHtml = paginatedList.map((t) => {
        const itemProfit = getEffectiveTrxProfit(t);
        const itemModal = getEffectiveTrxModal(t);
        const safeCustomer = escapeHtml(t.customer);
        const safeItemName = escapeHtml(t.itemName);
        const safeSource = escapeHtml(t.source);
        const safeBatch = escapeHtml(t.batch);
        const safeNotes = escapeHtml(t.notes);
        const safeExtraCostNote = escapeHtml(t.extraCostNote);
        const safeDate = escapeHtml(t.date);

        let tempoBadge = '';
        if (t.status === 'Tempo' || t.dueDate) {
            if (t.dueDate) {
                const today = new Date();
                today.setHours(0, 0, 0, 0);
                const due = new Date(t.dueDate);
                due.setHours(0, 0, 0, 0);
                const diff = Math.ceil((due - today) / (1000 * 60 * 60 * 24));
                if (t.status !== 'Lunas') {
                    if (diff < 0) {
                        tempoBadge = `<span class="block text-[9px] font-bold text-rose-600 dark:text-rose-400 mt-0.5"><i class="fa-solid fa-triangle-exclamation text-[8px]"></i> Telat ${Math.abs(diff)} hr (${t.dueDate})</span>`;
                    } else if (diff === 0) {
                        tempoBadge = `<span class="block text-[9px] font-bold text-amber-600 dark:text-amber-400 mt-0.5"><i class="fa-solid fa-clock text-[8px]"></i> Jatuh tempo HARI INI</span>`;
                    } else {
                        tempoBadge = `<span class="block text-[9px] font-medium text-amber-600 dark:text-amber-400 mt-0.5"><i class="fa-solid fa-clock text-[8px]"></i> Tempo: ${diff} hr (${t.dueDate})</span>`;
                    }
                }
            } else if (t.status === 'Tempo') {
                tempoBadge = `<span class="block text-[9px] font-medium text-amber-600 dark:text-amber-400 mt-0.5">Tempo</span>`;
            }
        }

        const statusDropdown = isSuperAdmin ? 
            `<select onchange="updateTrxStatus('${t.id}', this.value)" class="text-[11px] font-bold px-2 py-1 rounded-lg border cursor-pointer outline-none transition ${t.status === 'Lunas' ? 'badge-soft-good' : (t.status === 'Tempo' ? 'badge-soft-warn' : 'badge-soft-bad')}"><option value="Lunas" ${t.status === 'Lunas' ? 'selected' : ''}>Lunas</option><option value="Tempo" ${t.status === 'Tempo' ? 'selected' : ''}>Tempo</option><option value="Belum Lunas" ${t.status === 'Belum Lunas' ? 'selected' : ''}>Belum Lunas</option></select>${tempoBadge}` :
            (canMarkPaid && t.status !== 'Lunas' ?
                `<button onclick="updateTrxStatus('${t.id}', 'Lunas')" class="badge-soft-warn hover:opacity-80 transition text-xs font-bold" title="Klik untuk tandai Lunas">${t.status} (Lunasi)</button>${tempoBadge}` :
                `<span class="${t.status === 'Lunas' ? 'badge-soft-good' : (t.status === 'Tempo' ? 'badge-soft-warn' : 'badge-soft-bad')} text-xs">${t.status}</span>${tempoBadge}`);

        const srcBadge = t.source === 'Repack' ? `<span class="text-[9px] bg-indigo-500/20 text-indigo-500 px-1 rounded font-bold">${safeBatch}</span>` : `<span class="text-[9px] theme-input border px-1 rounded font-bold">${safeSource}</span>`;
        const notesDisplay = t.notes && t.notes !== '-' ? `<span class="block text-[10px] text-amber-500 italic">Notes: ${safeNotes}</span>` : '';
        const extraCostDisplay = t.extraCost > 0 ? `<span class="text-amber-500 font-bold">+Rp ${t.extraCost.toLocaleString()}</span><br><span class="text-[9px] opacity-70 italic">(${safeExtraCostNote})</span>` : `<span class="opacity-40">-</span>`;
        
        const isNegativeOrReturn = t.isReturn || (t.qty < 0);
        const returBadge = isNegativeOrReturn ? `<span class="inline-block px-1.5 py-0.5 rounded text-[9px] font-bold bg-rose-500/20 text-rose-500 border border-rose-500/30 mr-1">RETUR</span>` : '';
        const returActionBtn = !isNegativeOrReturn ? `<button onclick="openReturnModalFromTrx('${t.id}')" title="Catat Retur Toko" class="bg-amber-600 hover:bg-amber-700 text-white px-2.5 py-1.5 rounded-lg text-xs font-semibold"><i class="fa-solid fa-arrow-rotate-left"></i></button>` : '';

        const editBtn = isSuperAdmin ? `<button onclick="openEditTrxModal('${t.id}')" title="Edit Transaksi" class="bg-indigo-600 hover:bg-indigo-700 text-white px-2.5 py-1.5 rounded-lg text-xs font-bold mr-1"><i class="fa-solid fa-pen"></i></button>` : '';
        const deleteBtn = isSuperAdmin ? `<button onclick="confirmDeleteTrx('${t.id}')" class="bg-rose-600 hover:bg-rose-700 text-white px-2.5 py-1.5 rounded-lg text-xs font-bold"><i class="fa-solid fa-trash mr-1"></i> Hapus</button>` : '';

        const actionBtn = `
            ${returActionBtn}
            ${editBtn}
            <button onclick="downloadPDF('${t.id}')" title="Cetak / Download Nota" class="bg-slate-700 hover:bg-slate-800 text-white px-2.5 py-1.5 rounded-lg text-xs"><i class="fa-solid fa-print"></i></button>
            <button onclick="sendWhatsAppOnly('${t.id}')" title="Kirim WA" class="bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-1.5 rounded-lg text-xs"><i class="fa-brands fa-whatsapp"></i></button>
            ${deleteBtn}`;

        const modalDisplay = isSuperAdmin ? `Rp ${itemModal.toLocaleString()}` : `<span class="opacity-40 italic">-</span>`;
        const itemUnitProfit = (typeof getEffectiveTrxUnitProfit === 'function') ? getEffectiveTrxUnitProfit(t) : Math.round(itemProfit / (Math.abs(Number(t.qty)) || 1));
        const profitColor = itemUnitProfit < 0 ? 'text-rose-500' : 'text-emerald-500';
        let profitDisplay = `<span class="opacity-40 italic">-</span>`;
        if (isSuperAdmin) {
            const absQty = Math.abs(Number(t.qty) || 1);
            const showTotal = (absQty > 1 && itemProfit !== itemUnitProfit);
            const signStr = itemUnitProfit > 0 ? '+' : '';
            profitDisplay = `
                <div class="leading-tight">
                    <span class="${profitColor} font-bold font-mono text-xs">${signStr}Rp ${itemUnitProfit.toLocaleString('id-ID')}</span>
                    ${showTotal ? `<span class="block text-[10px] text-slate-400 dark:text-slate-500 font-normal mt-0.5">Tot: Rp ${itemProfit.toLocaleString('id-ID')}</span>` : ''}
                </div>`;
        }

        // Kolom Profit Harian (sebelah Action)
        const tDate = (t.date || '').trim();
        const dProfitLunas = dailyProfitLunasMap[tDate] || 0;
        const dProfitTotal = dailyProfitMap[tDate] || 0;

        let dailyProfitDisplay = `<span class="opacity-40 italic">-</span>`;
        if (isSuperAdmin) {
            const shortDateStr = tDate.length >= 10 ? tDate.slice(8, 10) + '/' + tDate.slice(5, 7) : tDate;
            if (dProfitLunas > 0 && dProfitTotal > dProfitLunas) {
                dailyProfitDisplay = `
                    <div class="inline-flex flex-col items-center">
                        <span class="text-xs font-black text-emerald-600 dark:text-emerald-400 tabular-nums">Rp ${dProfitLunas.toLocaleString()}</span>
                        <span class="text-[9px] text-amber-500 font-semibold" title="Total jika semua lunas: Rp ${dProfitTotal.toLocaleString()}">(Est: Rp ${dProfitTotal.toLocaleString()})</span>
                        <span class="text-[9px] text-slate-400 font-normal">Tgl ${shortDateStr}</span>
                    </div>`;
            } else if (dProfitLunas > 0) {
                dailyProfitDisplay = `
                    <div class="inline-flex flex-col items-center">
                        <span class="text-xs font-black text-emerald-600 dark:text-emerald-400 tabular-nums">Rp ${dProfitLunas.toLocaleString()}</span>
                        <span class="text-[9px] text-slate-400 font-normal">Tgl ${shortDateStr}</span>
                    </div>`;
            } else if (dProfitTotal > 0) {
                dailyProfitDisplay = `
                    <div class="inline-flex flex-col items-center">
                        <span class="text-xs font-bold text-amber-500 tabular-nums">Rp 0</span>
                        <span class="text-[9px] text-amber-500/80 italic">Belum Lunas</span>
                        <span class="text-[9px] text-slate-400 font-normal">Tgl ${shortDateStr}</span>
                    </div>`;
            } else {
                dailyProfitDisplay = `
                    <div class="inline-flex flex-col items-center">
                        <span class="text-xs font-bold text-slate-400 tabular-nums">Rp 0</span>
                        <span class="text-[9px] text-slate-400 font-normal">Tgl ${shortDateStr}</span>
                    </div>`;
            }
        }

        return `
            <tr class="hover:bg-slate-50/50">
                <td class="p-3 border border-inherit">${safeDate}</td>
                <td class="p-3 border border-inherit font-bold text-indigo-500">${safeCustomer}</td>
                <td class="p-3 border border-inherit font-medium">${returBadge}${safeItemName} <br>${srcBadge} ${notesDisplay}</td>
                <td class="p-3 border border-inherit text-center font-bold">${t.qty}</td>
                <td class="p-3 border border-inherit text-center">${extraCostDisplay}</td>
                <td class="p-3 border border-inherit opacity-70">${modalDisplay}</td>
                <td class="p-3 border border-inherit font-bold">Rp ${t.totalSell.toLocaleString()}</td>
                <td class="p-3 border border-inherit">${statusDropdown}</td>
                <td class="p-3 border border-inherit font-bold">${profitDisplay}</td>
                <td class="p-3 border border-inherit text-center space-x-1">${actionBtn}</td>
                <td class="p-3 border border-inherit text-center font-bold">${dailyProfitDisplay}</td>
            </tr>`;
    }).join('');

    tbody.innerHTML = rowsHtml;

    // Hitung Total Bulanan untuk Table Footer (tfoot)
    const isFiltered = currentTransactionFilter !== 'all' || Boolean(currentSearchKeyword);
    const summaryList = isFiltered ? filteredList : activeList;

    let monthTotalQty = 0;
    let monthTotalExtraCost = 0;
    let monthTotalModal = 0;
    let monthTotalModalLunas = 0;
    let monthTotalSell = 0;
    let monthTotalSellLunas = 0;
    let monthTotalProfit = 0;
    let monthTotalProfitLunas = 0;
    let monthLunasCount = 0;
    let monthUnpaidCount = 0;

    summaryList.forEach(t => {
        const qty = Number(t.qty) || 0;
        const extraCost = Number(t.extraCost) || 0;
        const modal = getEffectiveTrxModal(t);
        const sell = Number(t.totalSell) || 0;
        const profit = getEffectiveTrxProfit(t);

        monthTotalQty += qty;
        monthTotalExtraCost += extraCost;
        monthTotalModal += modal;
        monthTotalSell += sell;
        monthTotalProfit += profit;

        if (t.status === 'Lunas') {
            monthTotalSellLunas += sell;
            monthTotalModalLunas += modal;
            monthTotalProfitLunas += profit;
            monthLunasCount++;
        } else {
            monthUnpaidCount++;
        }
    });

    const tfoot = document.getElementById('trx-table-foot');
    if (tfoot) {
        if (summaryList.length === 0) {
            tfoot.innerHTML = '';
        } else {
            const modalDisplayFoot = isSuperAdmin ? `Rp ${monthTotalModal.toLocaleString()}` : `<span class="opacity-40 italic">-</span>`;
            const profitDisplayFoot = isSuperAdmin ? `Rp ${monthTotalProfitLunas.toLocaleString()}` : `<span class="opacity-40 italic">-</span>`;
            const footerTitle = isFiltered 
                ? `TOTAL TERFILTER (${summaryList.length} Transaksi - ${escapeHtml(activeMonthSheet)})`
                : `TOTAL KESELURUHAN SEBULAN (${escapeHtml(activeMonthSheet)})`;

            tfoot.innerHTML = `
                <tr class="bg-indigo-50/80 dark:bg-slate-800/90 font-bold border-t-2 border-indigo-500 text-xs text-slate-900 dark:text-slate-100 shadow-sm">
                    <td class="p-3.5 border border-inherit" colspan="3">
                        <div class="flex items-center gap-2 text-indigo-700 dark:text-indigo-300 uppercase tracking-wider font-extrabold text-xs">
                            <i class="fa-solid fa-chart-pie text-sm text-indigo-500"></i>
                            <span>${footerTitle}</span>
                        </div>
                    </td>
                    <td class="p-3.5 border border-inherit text-center tabular-nums font-black">${monthTotalQty.toLocaleString()}</td>
                    <td class="p-3.5 border border-inherit text-center tabular-nums font-bold">${monthTotalExtraCost > 0 ? 'Rp ' + monthTotalExtraCost.toLocaleString() : '-'}</td>
                    <td class="p-3.5 border border-inherit opacity-85 tabular-nums font-bold">
                        ${modalDisplayFoot}
                        ${(isSuperAdmin && monthUnpaidCount > 0) ? `<span class="block text-[9px] font-normal text-slate-500">Lunas: Rp ${monthTotalModalLunas.toLocaleString()}</span>` : ''}
                    </td>
                    <td class="p-3.5 border border-inherit font-black text-indigo-700 dark:text-indigo-300 tabular-nums">
                        Rp ${monthTotalSell.toLocaleString()}
                        ${monthUnpaidCount > 0 ? `<span class="block text-[9px] font-normal text-emerald-600 dark:text-emerald-400">Lunas: Rp ${monthTotalSellLunas.toLocaleString()}</span>` : ''}
                    </td>
                    <td class="p-3.5 border border-inherit text-center whitespace-nowrap">
                        <span class="inline-block text-[10px] px-2 py-0.5 rounded-full badge-soft-good font-bold">${monthLunasCount} Lunas</span>
                        ${monthUnpaidCount > 0 ? `<span class="inline-block text-[10px] px-2 py-0.5 rounded-full badge-soft-warn font-bold ml-1">${monthUnpaidCount} Tempo</span>` : ''}
                    </td>
                    <td class="p-3.5 border border-inherit text-emerald-600 dark:text-emerald-400 font-black tabular-nums text-sm">
                        ${profitDisplayFoot}
                        ${(isSuperAdmin && monthUnpaidCount > 0) ? `<span class="block text-[9px] font-normal text-amber-500" title="Estimasi total jika semua lunas">(Est: Rp ${monthTotalProfit.toLocaleString()})</span>` : ''}
                    </td>
                    <td class="p-3.5 border border-inherit text-center text-slate-400 text-xs">-</td>
                    <td class="p-3.5 border border-inherit text-center font-black text-emerald-600 dark:text-emerald-400 tabular-nums text-sm bg-emerald-50/50 dark:bg-emerald-950/20">
                        ${profitDisplayFoot}
                        <span class="block text-[9px] font-medium text-slate-500 dark:text-slate-400">${isFiltered ? 'Total Profit Filter' : 'Total Profit Sebulan'}</span>
                    </td>
                </tr>
            `;
        }
    }

    const mobileCards = document.getElementById('trx-mobile-cards');
    if (mobileCards) {
        const cardsHtml = paginatedList.map((t) => {
            const itemProfit = getEffectiveTrxProfit(t);
            const itemModal = getEffectiveTrxModal(t);
            const safeCustomer = escapeHtml(t.customer);
            const safeItemName = escapeHtml(t.itemName);
            const safeSource = escapeHtml(t.source);
            const safeBatch = escapeHtml(t.batch);
            const safeNotes = escapeHtml(t.notes);
            const safeExtraCostNote = escapeHtml(t.extraCostNote);
            const safeDate = escapeHtml(t.date);

            const isNegativeOrReturn = t.isReturn || (t.qty < 0);
            const returBadge = isNegativeOrReturn ? `<span class="inline-block px-1.5 py-0.5 rounded text-[9px] font-bold bg-rose-500/20 text-rose-500 border border-rose-500/30 mr-1">RETUR</span>` : '';
            const srcBadge = t.source === 'Repack' ? `<span class="text-[9px] bg-indigo-500/20 text-indigo-500 px-1.5 py-0.5 rounded font-bold">${safeBatch}</span>` : `<span class="text-[9px] theme-input border px-1.5 py-0.5 rounded font-bold">${safeSource}</span>`;
            const notesDisplay = t.notes && t.notes !== '-' ? `<div class="text-[10px] text-amber-500 italic mt-0.5">Catatan: ${safeNotes}</div>` : '';
            const extraCostDisplay = t.extraCost > 0 ? `<div class="text-[10px] text-amber-500 font-semibold mt-0.5">+Ongkir/Biaya: Rp ${t.extraCost.toLocaleString()} (${safeExtraCostNote})</div>` : '';
            const tempoDisplay = (t.dueDate && t.status !== 'Lunas') ? `<div class="text-[10px] text-amber-600 dark:text-amber-400 font-semibold mt-0.5"><i class="fa-regular fa-calendar-check text-[9px] mr-1"></i>Jatuh Tempo: ${t.dueDate}</div>` : '';

            const statusPill = t.status === 'Lunas' 
                ? `<span class="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full badge-soft-good"><i class="fa-solid fa-check text-[10px]"></i> Lunas</span>`
                : (canMarkPaid
                    ? `<button type="button" onclick="updateTrxStatus('${t.id}', 'Lunas')" class="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full badge-soft-warn active:scale-95 transition" title="Ketuk untuk Lunasi"><i class="fa-solid fa-circle-exclamation text-[10px]"></i> ${t.status} (Lunasi)</button>`
                    : `<span class="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-0.5 rounded-full ${t.status === 'Tempo' ? 'badge-soft-warn' : 'badge-soft-bad'}">${t.status}</span>`);

            const itemUnitProfit = (typeof getEffectiveTrxUnitProfit === 'function') ? getEffectiveTrxUnitProfit(t) : Math.round(itemProfit / (Math.abs(Number(t.qty)) || 1));
            const profitColor = itemUnitProfit < 0 ? 'text-rose-600 dark:text-rose-400' : 'text-emerald-600 dark:text-emerald-400';
            const absQty = Math.abs(Number(t.qty) || 1);
            const totalText = (absQty > 1 && itemProfit !== itemUnitProfit) ? ` (Tot: Rp ${itemProfit.toLocaleString('id-ID')})` : '';
            const signStr = itemUnitProfit > 0 ? '+' : '';
            const profitDisplay = isSuperAdmin ? `<span class="text-xs ${profitColor} font-bold tabular-nums">Laba/Item: ${signStr}Rp ${itemUnitProfit.toLocaleString('id-ID')}${totalText}</span>` : '';

            const tDate = (t.date || '').trim();
            const dProfitLunas = dailyProfitLunasMap[tDate] || 0;
            const dailyDisplayMobile = isSuperAdmin ? `
                <div class="flex items-center justify-between text-xs pt-1.5 border-t border-inherit/40">
                    <span class="text-[11px] opacity-75 font-medium"><i class="fa-solid fa-calendar-day text-[10px] mr-1 text-emerald-500"></i>Profit Harian (${safeDate}):</span>
                    <span class="font-extrabold text-emerald-600 dark:text-emerald-400 tabular-nums text-xs">Rp ${dProfitLunas.toLocaleString()}</span>
                </div>` : '';

            return `
                <div class="theme-card rounded-2xl border p-4 space-y-3 shadow-sm">
                    <div class="flex items-center justify-between gap-2 border-b border-inherit pb-2.5">
                        <div class="flex items-center gap-1.5 flex-wrap min-w-0">
                            <span class="text-xs font-semibold opacity-75 tabular-nums"><i class="fa-regular fa-calendar text-[10px] mr-1 opacity-60"></i>${safeDate}</span>
                            ${srcBadge}
                        </div>
                        <div>${statusPill}</div>
                    </div>

                    <div>
                        <div class="flex items-baseline justify-between gap-2">
                            <h4 class="text-sm font-bold text-indigo-600 dark:text-indigo-400 truncate">${safeCustomer}</h4>
                            <span class="text-xs opacity-70 shrink-0 font-medium">Qty: <strong class="text-slate-900 dark:text-white tabular-nums">${t.qty}</strong></span>
                        </div>
                        <p class="text-xs font-medium text-slate-800 dark:text-slate-200 mt-1">${returBadge}${safeItemName}</p>
                        ${notesDisplay}
                        ${extraCostDisplay}
                        ${tempoDisplay}
                    </div>

                    <div class="flex items-center justify-between pt-1">
                        <div>
                            <span class="text-[10px] opacity-60 block leading-none">Total Penjualan</span>
                            <span class="text-sm font-bold text-slate-900 dark:text-white tabular-nums">Rp ${t.totalSell.toLocaleString()}</span>
                        </div>
                        <div class="text-right">
                            ${profitDisplay}
                        </div>
                    </div>

                    ${dailyDisplayMobile}

                    <div class="flex items-center gap-1.5 pt-2 border-t border-inherit">
                        ${!isNegativeOrReturn ? `<button type="button" onclick="openReturnModalFromTrx('${t.id}')" class="p-2 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 hover:bg-amber-100 text-xs font-semibold active:scale-95 transition" title="Retur Toko"><i class="fa-solid fa-arrow-rotate-left"></i></button>` : ''}
                        ${isSuperAdmin ? `<button type="button" onclick="openEditTrxModal('${t.id}')" class="p-2 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-100 text-xs font-semibold active:scale-95 transition" title="Edit Transaksi"><i class="fa-solid fa-pen"></i></button>` : ''}
                        <button type="button" onclick="downloadPDF('${t.id}')" class="flex-1 py-2 px-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-semibold flex items-center justify-center gap-1.5 active:scale-95 transition">
                            <i class="fa-solid fa-print"></i> <span>Struk</span>
                        </button>
                        <button type="button" onclick="sendWhatsAppOnly('${t.id}')" class="flex-1 py-2 px-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 hover:bg-emerald-100 dark:hover:bg-emerald-900/50 text-emerald-600 dark:text-emerald-400 text-xs font-semibold flex items-center justify-center gap-1.5 active:scale-95 transition">
                            <i class="fa-brands fa-whatsapp text-sm"></i> <span>WhatsApp</span>
                        </button>
                        ${isSuperAdmin ? `<button type="button" onclick="confirmDeleteTrx('${t.id}')" class="p-2 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 hover:bg-rose-100 text-xs font-semibold active:scale-95 transition" title="Hapus Transaksi"><i class="fa-solid fa-trash"></i></button>` : ''}
                    </div>
                </div>`;
        }).join('');

        const mobileSummaryHtml = (isSuperAdmin && activeList.length > 0) ? `
            <div class="theme-card rounded-2xl border-2 border-indigo-500/40 p-4 space-y-2.5 bg-gradient-to-br from-indigo-500/5 to-emerald-500/5 shadow-md">
                <div class="flex items-center justify-between border-b border-inherit pb-2">
                    <span class="text-xs font-bold uppercase tracking-wider text-indigo-600 dark:text-indigo-400 flex items-center gap-1.5">
                        <i class="fa-solid fa-calculator"></i> Total Sebulan (${escapeHtml(activeMonthSheet)})
                    </span>
                    <span class="text-[11px] font-bold badge-soft-good px-2 py-0.5 rounded-full">${monthLunasCount} Lunas</span>
                </div>
                <div class="grid grid-cols-2 gap-2 text-xs pt-1">
                    <div>
                        <span class="text-[10px] opacity-70 block">Total Omzet:</span>
                        <strong class="text-indigo-600 dark:text-indigo-400 tabular-nums font-bold">Rp ${monthTotalSell.toLocaleString()}</strong>
                    </div>
                    <div>
                        <span class="text-[10px] opacity-70 block">Total Modal (HPP):</span>
                        <strong class="opacity-80 tabular-nums font-bold">Rp ${monthTotalModal.toLocaleString()}</strong>
                    </div>
                </div>
                <div class="flex items-center justify-between pt-2 border-t border-inherit">
                    <span class="text-xs font-bold text-slate-700 dark:text-slate-300">Total Profit Sebulan:</span>
                    <span class="text-sm font-black text-emerald-600 dark:text-emerald-400 tabular-nums">Rp ${monthTotalProfitLunas.toLocaleString()}</span>
                </div>
            </div>` : '';

        mobileCards.innerHTML = cardsHtml + mobileSummaryHtml;
    }

    renderPaginationControls(totalPages);
}

function renderPaginationControls(totalPages) {
    let paginationContainer = document.getElementById('table-pagination-container');
    if(!paginationContainer) {
        paginationContainer = document.createElement('div');
        paginationContainer.id = 'table-pagination-container';
        paginationContainer.className = 'flex justify-between items-center pt-4 text-xs no-print';
        const tableCard = document.querySelector('#main-table').closest('.theme-card');
        if(tableCard) tableCard.appendChild(paginationContainer);
    }

    if(totalPages <= 1) {
        paginationContainer.replaceChildren();
        return;
    }

    paginationContainer.innerHTML = `
        <span class="opacity-70">Halaman ${currentTransactionPage} dari ${totalPages} (Menampilkan 25 baris/hal)</span>
        <div class="space-x-1">
            <button onclick="changeTrxPage(${currentTransactionPage - 1})" ${currentTransactionPage === 1 ? 'disabled class="opacity-40 px-3 py-1.5 border rounded-lg cursor-not-allowed"' : 'class="px-3 py-1.5 theme-input border rounded-lg font-bold hover:bg-slate-100 transition"'}><i class="fa-solid fa-chevron-left mr-1"></i> Sebelumnya</button>
            <button onclick="changeTrxPage(${currentTransactionPage + 1})" ${currentTransactionPage === totalPages ? 'disabled class="opacity-40 px-3 py-1.5 border rounded-lg cursor-not-allowed"' : 'class="px-3 py-1.5 theme-input border rounded-lg font-bold hover:bg-slate-100 transition"'}>Berikutnya <i class="fa-solid fa-chevron-right ml-1"></i></button>
        </div>
    `;
}

function changeTrxPage(targetPage) {
    currentTransactionPage = targetPage;
    renderTransactionsForActiveSheet();
}

function syncDailyInvoiceForCustomerDate(customerName, dateStr) {
    if (!customerName || !dateStr || !Array.isArray(invoiceData)) return null;
    const invIdx = invoiceData.findIndex(i => i.customer_name === customerName && i.date === dateStr);
    if (invIdx === -1) return null;

    const remainingTrx = getAllTransactions().filter(t => t.customer === customerName && t.date === dateStr);
    const inv = invoiceData[invIdx];
    if (remainingTrx.length === 0) {
        invoiceData.splice(invIdx, 1);
        return { action: 'delete', inv };
    } else {
        inv.total_amount = remainingTrx.reduce((sum, t) => sum + (Number(t.totalSell) || 0), 0);
        const hasBelum = remainingTrx.some(t => t.status === 'Belum Lunas');
        const hasTempo = remainingTrx.some(t => t.status === 'Tempo');
        inv.status = hasBelum ? 'Belum Lunas' : (hasTempo ? 'Tempo' : 'Lunas');
        return { action: 'update', inv };
    }
}

function confirmDeleteTrx(id) {
    if(currentRole === 'view') return showNotification("Akses Ditolak", "Akun view tidak diizinkan.", "error");
    showConfirmModal("Konfirmasi Hapus", "Apakah Anda yakin ingin menghapus transaksi ini?", async () => {
        let targetList = transactionData[activeMonthSheet] || [];
        let trxIdx = targetList.findIndex(t => String(t.id) === String(id));
        if (trxIdx === -1) {
            for (let mk in transactionData) {
                const idx = (transactionData[mk] || []).findIndex(t => String(t.id) === String(id));
                if (idx !== -1) {
                    targetList = transactionData[mk];
                    trxIdx = idx;
                    break;
                }
            }
        }
        if(trxIdx === -1) return;
        const trx = targetList[trxIdx];

        // Optimistic pengembalian stok repack & master
        let masterToRestore = null;
        if(trx.source === 'Repack' && trx.batch) {
            const rItem = repackData.find(r => r.id === trx.batch);
            if(rItem) rItem.remaining_qty += trx.qty;
        } else if (trx.source && trx.itemName) {
            const mItem = masterData.find(m => m.name === trx.itemName && m.source === trx.source);
            if(mItem && mItem.stock_qty !== undefined) {
                const restQty = trx.qty || 1;
                mItem.stock_qty += restQty;
                masterToRestore = { id: mItem.id, deltaQty: restQty, stock_qty: mItem.stock_qty };
                if (typeof recordStockMovement === 'function') {
                    recordStockMovement({
                        masterId: mItem.id, itemName: trx.itemName, deltaQty: restQty, afterQty: mItem.stock_qty,
                        type: 'DELETE_RESTORE', refNo: `TRX #${id}`, notes: `Pengembalian hapus transaksi ${trx.customer}`
                    });
                }
            }
        }

        // Hapus dari memori lokal & sinkronkan invoice harian
        targetList.splice(trxIdx, 1);
        const invSync = syncDailyInvoiceForCustomerDate(trx.customer, trx.date);
        saveCacheToLocal();

        // Render UI instan
        renderTransactionsForActiveSheet(); 
        renderInvoicesTable();
        updateDashboard(); 
        renderFinancialChart();
        renderRepackWarehouse();
        if (typeof renderMaster === 'function') renderMaster();
        if (typeof renderCustomer === 'function') renderCustomer();
        if (typeof renderArAgingTableOnly === 'function') renderArAgingTableOnly();

        logAuditActivity('TRANSACTION_DELETE', `TRX #${id}`, `Menghapus transaksi ${trx.qty}x ${trx.itemName} (${trx.customer}) senilai Rp ${(trx.totalSell || 0).toLocaleString()}`);
        showNotification("Sukses", "Transaksi berhasil dihapus", "success");

        dispatchMutation({
            type: 'DELETE_TRANSACTION',
            payload: { id, source: trx.source, batch: trx.batch, qty: trx.qty, invSync, masterRestore: masterToRestore }
        }, async () => {
            if(trx.source === 'Repack' && trx.batch) {
                const rItem = repackData.find(r => r.id === trx.batch);
                if(rItem) {
                    if (typeof syncRepackStockDeltaCloud === 'function') await syncRepackStockDeltaCloud(trx.batch, +(trx.qty || 1), rItem.remaining_qty);
                    else await supabaseClient.from('repack').update({ remaining_qty: rItem.remaining_qty }).eq('id', trx.batch);
                }
            }
            if(masterToRestore) {
                if (typeof syncMasterStockDeltaCloud === 'function') await syncMasterStockDeltaCloud(masterToRestore.id, masterToRestore.deltaQty, masterToRestore.stock_qty);
                else await supabaseClient.from('master').update({ stock_qty: masterToRestore.stock_qty }).eq('id', masterToRestore.id);
            }
            if (!String(id).startsWith('trx_')) {
                const { error } = await supabaseClient.from('transactions').delete().eq('id', id);
                if(error) throw error;
            }
            await syncDailyInvoiceCloud(invSync);
        });
    });
}

async function updateTrxStatus(id, newStatus) {
    if(currentRole === 'view') return showNotification("Akses Ditolak", "Akun view tidak diizinkan.", "error");
    const trx = (transactionData[activeMonthSheet] || []).find(t => String(t.id) === String(id)) || findTransactionById(id);
    let oldStatus = 'Belum Lunas';
    let invSync = null;
    if(trx) {
        oldStatus = trx.status;
        trx.status = newStatus;

        // Auto-heal modal & profit jika status menjadi Lunas atau jika profit masih 0
        if (newStatus === 'Lunas' || !trx.profitPerItem || trx.profitPerItem === 0) {
            const effModal = getEffectiveTrxModal(trx);
            const effProfit = getEffectiveTrxProfit(trx);
            if ((!trx.totalModal || Number(trx.totalModal) === 0) && effModal > 0) {
                trx.totalModal = effModal;
            }
            if (effProfit !== 0) {
                const qty = Math.abs(Number(trx.qty) || 1) || 1;
                trx.profitPerItem = Math.round(effProfit / qty);
            }
        }

        invSync = syncDailyInvoiceForCustomerDate(trx.customer, trx.date);
        saveCacheToLocal();
        renderTransactionsForActiveSheet();
        renderInvoicesTable();
        updateDashboard();
        renderFinancialChart();
        if (typeof renderCustomer === 'function') renderCustomer();
        if (typeof renderArAgingTableOnly === 'function') renderArAgingTableOnly();

        logAuditActivity('TRANSACTION_STATUS_CHANGE', `TRX #${id}`, `Mengubah status transaksi ${trx.customer} (${trx.itemName}) dari "${oldStatus}" menjadi "${newStatus}"`);
    }
    showNotification("Sukses", "Status transaksi diperbarui.", "success");

    dispatchMutation({
        type: 'UPDATE_TRANSACTION_STATUS',
        payload: { 
            id, 
            status: newStatus, 
            invSync,
            totalModal: trx ? trx.totalModal : 0,
            profit: trx ? (trx.profitPerItem * (Number(trx.qty) || 1)) : 0,
            profitPerItem: trx ? trx.profitPerItem : 0
        }
    }, async () => {
        if (!String(id).startsWith('trx_')) {
            const updatePayload = { 
                status: newStatus,
                total_modal: trx ? trx.totalModal : 0,
                profit: trx ? (trx.profitPerItem * (Number(trx.qty) || 1)) : 0,
                profit_per_item: trx ? trx.profitPerItem : 0
            };
            const { error } = await supabaseClient.from('transactions').update(updatePayload).eq('id', id);
            if(error) {
                await supabaseClient.from('transactions').update({ status: newStatus }).eq('id', id);
            }
        }
        await syncDailyInvoiceCloud(invSync);
    });
}

// ======================= MODAL EDIT TRANSAKSI & REKONSILIASI ======================= //
function updateLiveEditTrxProfit() {
    const qty = Math.max(1, parseInt(document.getElementById('edit-trx-qty')?.value, 10) || 1);
    const buy = getCleanNumber('edit-trx-buy');
    const sell = getCleanNumber('edit-trx-sell');
    const extraCost = getCleanNumber('edit-trx-extracost');

    const totalModal = qty * buy;
    const totalSell = qty * sell;
    const netProfit = totalSell - totalModal - extraCost;
    const marginPct = totalModal > 0 ? ((netProfit / totalModal) * 100).toFixed(1) : '0.0';

    const modalEl = document.getElementById('edit-trx-total-modal');
    const sellEl = document.getElementById('edit-trx-total-sell');
    const profitEl = document.getElementById('edit-trx-net-profit');
    const badgeEl = document.getElementById('edit-trx-margin-badge');

    if (modalEl) modalEl.textContent = `Rp ${totalModal.toLocaleString('id-ID')}`;
    if (sellEl) sellEl.textContent = `Rp ${totalSell.toLocaleString('id-ID')}`;
    if (profitEl) {
        profitEl.textContent = `${netProfit >= 0 ? '+' : ''}Rp ${netProfit.toLocaleString('id-ID')}`;
        profitEl.className = `font-mono font-bold ${netProfit >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`;
    }
    if (badgeEl) {
        badgeEl.textContent = `${netProfit >= 0 ? '+' : ''}${marginPct}%`;
        badgeEl.className = `font-mono text-[10px] px-2 py-0.5 rounded-full ${netProfit >= 0 ? 'badge-soft-good' : 'badge-soft-bad'}`;
    }
}

let editTrxListenersAttached = false;
function setupEditTrxListeners() {
    if (editTrxListenersAttached || typeof document === 'undefined') return;
    const qtyInput = document.getElementById('edit-trx-qty');
    const buyInput = document.getElementById('edit-trx-buy');
    const sellInput = document.getElementById('edit-trx-sell');
    const extraCostInput = document.getElementById('edit-trx-extracost');

    [qtyInput, buyInput, sellInput, extraCostInput].forEach(el => {
        if (!el) return;
        el.addEventListener('input', () => {
            updateLiveEditTrxProfit();
        });
        if (el === buyInput || el === sellInput || el === extraCostInput) {
            el.addEventListener('blur', () => {
                const val = getCleanNumber(el.id);
                el.value = val.toLocaleString('id-ID');
                updateLiveEditTrxProfit();
            });
            el.addEventListener('focus', () => {
                const val = getCleanNumber(el.id);
                el.value = val > 0 ? String(val) : '';
            });
        }
    });
    editTrxListenersAttached = true;
}

function openEditTrxModal(id) {
    if (currentRole === 'view') {
        return showNotification("Akses Ditolak", "Akun viewer tidak diizinkan mengubah transaksi.", "warning");
    }
    const target = String(id);
    let foundTrx = null;
    let foundMonth = activeMonthSheet;

    for (const mk in transactionData) {
        const t = (transactionData[mk] || []).find(item => String(item.id) === target);
        if (t) {
            foundTrx = t;
            foundMonth = mk;
            break;
        }
    }

    if (!foundTrx) {
        return showNotification("Gagal", "Transaksi tidak ditemukan.", "error");
    }

    const modal = document.getElementById('modal-edit-trx');
    if (!modal) return;

    setupEditTrxListeners();

    // Populate hidden inputs
    document.getElementById('edit-trx-id').value = foundTrx.id;
    document.getElementById('edit-trx-old-month').value = foundMonth;

    // Populate date and customer
    document.getElementById('edit-trx-date').value = foundTrx.date || '';
    document.getElementById('edit-trx-customer').value = foundTrx.customer || '';

    // Populate customer datalist
    const custDatalist = document.getElementById('edit-trx-customer-list');
    if (custDatalist && Array.isArray(customerData)) {
        custDatalist.innerHTML = customerData.map(c => `<option value="${escapeHtml(c.name)}"></option>`).join('');
    }

    // Populate source select
    const sourceSelect = document.getElementById('edit-trx-source');
    if (sourceSelect) {
        let options = '';
        if (Array.isArray(agentData)) {
            options += agentData.map(a => `<option value="${escapeHtml(a.name)}">${escapeHtml(a.name)}</option>`).join('');
        }
        options += `<option value="Repack">Repack</option>`;
        if (foundTrx.source && !agentData.some(a => a.name === foundTrx.source) && foundTrx.source !== 'Repack') {
            options += `<option value="${escapeHtml(foundTrx.source)}">${escapeHtml(foundTrx.source)}</option>`;
        }
        sourceSelect.innerHTML = options;
        sourceSelect.value = foundTrx.source || (agentData[0]?.name || '');
    }

    // Populate item input & datalist
    document.getElementById('edit-trx-item').value = foundTrx.itemName || '';
    const itemDatalist = document.getElementById('edit-trx-item-list');
    if (itemDatalist && Array.isArray(masterData)) {
        itemDatalist.innerHTML = masterData.map(m => `<option value="${escapeHtml(m.name)}"></option>`).join('');
    }

    // Populate numeric values
    document.getElementById('edit-trx-qty').value = foundTrx.qty || 1;
    document.getElementById('edit-trx-buy').value = Number(foundTrx.buy || 0).toLocaleString('id-ID');
    document.getElementById('edit-trx-sell').value = Number(foundTrx.sell || 0).toLocaleString('id-ID');
    document.getElementById('edit-trx-extracost').value = foundTrx.extraCost ? Number(foundTrx.extraCost).toLocaleString('id-ID') : '0';
    document.getElementById('edit-trx-extracost-note').value = (foundTrx.extraCostNote && foundTrx.extraCostNote !== '-') ? foundTrx.extraCostNote : '';

    // Populate status and notes
    document.getElementById('edit-trx-status').value = foundTrx.status || 'Belum Lunas';
    document.getElementById('edit-trx-notes').value = (foundTrx.notes && foundTrx.notes !== '-') ? foundTrx.notes : '';

    updateLiveEditTrxProfit();

    modal.classList.remove('hidden');
    modal.classList.add('flex');
}

function closeEditTrxModal() {
    const modal = document.getElementById('modal-edit-trx');
    if (modal) {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
    }
}

async function saveEditTrx(event) {
    if (event) event.preventDefault();
    if (currentRole === 'view') {
        return showNotification("Akses Ditolak", "Akun viewer tidak diizinkan mengubah transaksi.", "error");
    }

    const id = document.getElementById('edit-trx-id').value;
    const oldMonth = document.getElementById('edit-trx-old-month').value;
    const newDate = document.getElementById('edit-trx-date').value;
    const newCustomer = document.getElementById('edit-trx-customer').value.trim();
    const newSource = document.getElementById('edit-trx-source').value.trim();
    const newItemName = document.getElementById('edit-trx-item').value.trim();
    const newQty = Math.max(1, parseInt(document.getElementById('edit-trx-qty').value, 10) || 1);
    const newBuy = getCleanNumber('edit-trx-buy');
    const newSell = getCleanNumber('edit-trx-sell');
    const newExtraCost = getCleanNumber('edit-trx-extracost');
    const newExtraCostNote = document.getElementById('edit-trx-extracost-note').value.trim() || '-';
    const newStatus = document.getElementById('edit-trx-status').value;
    const newNotes = document.getElementById('edit-trx-notes').value.trim() || '-';

    if (!newDate || !newCustomer || !newItemName) {
        return showNotification("Validasi Gagal", "Tanggal, Pelanggan, dan Nama Barang wajib diisi.", "warning");
    }

    // Determine new month key from newDate (e.g. '2026-11-20' -> 'Nov 2026')
    const dateObj = new Date(newDate + 'T00:00:00');
    const newMonthKey = `${MONTH_NAMES[dateObj.getMonth()]} ${dateObj.getFullYear()}`;

    // Find the transaction in oldMonth list
    let targetList = transactionData[oldMonth] || [];
    let idx = targetList.findIndex(t => String(t.id) === String(id));

    // Fallback search across all months
    if (idx === -1) {
        for (const mk in transactionData) {
            const foundIdx = (transactionData[mk] || []).findIndex(t => String(t.id) === String(id));
            if (foundIdx !== -1) {
                targetList = transactionData[mk];
                idx = foundIdx;
                break;
            }
        }
    }

    if (idx === -1) {
        return showNotification("Gagal", "Transaksi tidak ditemukan untuk diperbarui.", "error");
    }

    const trx = targetList[idx];
    const oldCustomer = trx.customer;
    const oldDate = trx.date;
    const oldQty = Number(trx.qty) || 0;

    // Adjust stock when qty changes on the same product/batch (skip return rows qty <= 0)
    let repackStockPatch = null;
    let masterStockPatch = null;
    const qtyDelta = newQty - oldQty;
    if (qtyDelta !== 0 && oldQty > 0 && newSource === trx.source && newItemName === trx.itemName) {
        if (trx.source === 'Repack' && trx.batch && Array.isArray(repackData)) {
            const rItem = repackData.find(r => String(r.id) === String(trx.batch));
            if (rItem) {
                if (rItem.remaining_qty + oldQty < newQty) {
                    return showNotification("Stok Kurang", `Sisa stok repack tidak cukup untuk qty ${newQty}.`, "warning");
                }
                rItem.remaining_qty = rItem.remaining_qty + oldQty - newQty;
                repackStockPatch = { id: rItem.id, deltaQty: -qtyDelta, remaining_qty: rItem.remaining_qty };
            }
        } else if (trx.source && Array.isArray(masterData)) {
            const mItem = masterData.find(m => m.name === trx.itemName && m.source === trx.source);
            if (mItem && mItem.stock_qty !== undefined) {
                mItem.stock_qty = Math.max(0, mItem.stock_qty + oldQty - newQty);
                masterStockPatch = { id: mItem.id, deltaQty: -qtyDelta, stock_qty: mItem.stock_qty };
                if (qtyDelta > 0 && typeof consumeMasterBatchesFefo === 'function') consumeMasterBatchesFefo(mItem.id, qtyDelta);
                if (typeof recordStockMovement === 'function') {
                    recordStockMovement({
                        masterId: mItem.id, itemName: mItem.name, deltaQty: -qtyDelta, afterQty: mItem.stock_qty,
                        type: 'EDIT_ADJ', refNo: `TRX #${id}`, notes: `Edit qty ${oldQty} -> ${newQty}`
                    });
                }
            }
        }
    }

    // Calculate new financials (consistent with POS trx-form & getEffectiveTrxProfit invariant)
    const newTotalModal = (newQty * newBuy) + newExtraCost;
    const newTotalSell = newQty * newSell;
    const newNetProfitTotal = newTotalSell - newTotalModal;
    const newProfitPerItem = newNetProfitTotal / newQty;

    // Update object fields
    trx.date = newDate;
    trx.customer = newCustomer;
    trx.source = newSource;
    trx.itemName = newItemName;
    trx.qty = newQty;
    trx.buy = newBuy;
    trx.sell = newSell;
    trx.totalModal = newTotalModal;
    trx.totalSell = newTotalSell;
    trx.extraCost = newExtraCost;
    trx.extraCostNote = newExtraCostNote;
    trx.status = newStatus;
    trx.notes = newNotes;
    trx.profitPerItem = newProfitPerItem;
    trx.monthKey = newMonthKey;

    // If month changed, migrate transaction between arrays
    if (newMonthKey !== oldMonth) {
        targetList.splice(idx, 1);
        if (!transactionData[newMonthKey]) {
            transactionData[newMonthKey] = [];
        }
        transactionData[newMonthKey].push(trx);
        if (typeof renderMonthTabs === 'function') renderMonthTabs();
        activeMonthSheet = newMonthKey;
    }

    // Auto-sync invoice for customer & date (recalculate invoice total & status)
    const invSync = syncDailyInvoiceForCustomerDate(oldCustomer, oldDate);
    const invSyncNew = (oldCustomer !== newCustomer || oldDate !== newDate)
        ? syncDailyInvoiceForCustomerDate(newCustomer, newDate)
        : null;

    // Recalculate daily profit for active sheet
    if (typeof calculateDailyProfits === 'function') {
        calculateDailyProfits(activeMonthSheet);
    }

    saveCacheToLocal();
    renderTransactionsForActiveSheet();
    renderInvoicesTable();
    updateDashboard();
    renderFinancialChart();
    if (masterStockPatch && typeof renderMaster === 'function') renderMaster();
    if (repackStockPatch && typeof renderRepackWarehouse === 'function') renderRepackWarehouse();
    if (typeof renderCustomer === 'function') renderCustomer();
    if (typeof renderArAgingTableOnly === 'function') renderArAgingTableOnly();

    closeEditTrxModal();
    showNotification("Sukses", `Transaksi ${newItemName} berhasil diperbarui!`, "success");
    logAuditActivity('TRX_EDIT', String(id), `Mengubah transaksi ${newItemName} (${newCustomer}) - Qty: ${newQty}, Jual: Rp ${newTotalSell.toLocaleString('id-ID')}, Status: ${newStatus}`);

    const cloudTrxUpdate = {
        month_key: newMonthKey,
        date: newDate,
        customer: newCustomer,
        item_name: newItemName,
        source: newSource,
        qty: newQty,
        buy: newBuy,
        buy_price: newBuy,
        total_modal: newTotalModal,
        sell: newSell,
        sell_price: newSell,
        total_sell: newTotalSell,
        status: newStatus,
        profit: newNetProfitTotal,
        profit_per_item: newProfitPerItem,
        extra_cost: newExtraCost,
        extra_cost_note: newExtraCostNote,
        notes: newNotes,
        ...(trx.dueDate ? { due_date: trx.dueDate } : {})
    };

    // Dispatch Supabase mutation
    dispatchMutation({
        type: 'UPDATE_TRANSACTION',
        payload: { id: trx.id, invSync, invSyncNew, repackStockPatch, masterStockPatch, ...cloudTrxUpdate }
    }, async () => {
        if (!String(id).startsWith('trx_')) {
            const { error } = await supabaseClient.from('transactions').update(cloudTrxUpdate).eq('id', id);
            if (error) throw error;
        }
        if (repackStockPatch) {
            if (typeof syncRepackStockDeltaCloud === 'function') await syncRepackStockDeltaCloud(repackStockPatch.id, repackStockPatch.deltaQty, repackStockPatch.remaining_qty);
            else await supabaseClient.from('repack').update({ remaining_qty: repackStockPatch.remaining_qty }).eq('id', repackStockPatch.id);
        }
        if (masterStockPatch) {
            if (typeof syncMasterStockDeltaCloud === 'function') await syncMasterStockDeltaCloud(masterStockPatch.id, masterStockPatch.deltaQty, masterStockPatch.stock_qty);
            else await supabaseClient.from('master').update({ stock_qty: masterStockPatch.stock_qty }).eq('id', masterStockPatch.id);
        }
        if (typeof syncDailyInvoiceCloud === 'function') {
            await syncDailyInvoiceCloud(invSync);
            if (invSyncNew) await syncDailyInvoiceCloud(invSyncNew);
        }
    });
}

async function downloadPDF(trxId) {
    const targetTrx = findTransactionById(trxId);
    if (!targetTrx) return showNotification('Gagal', 'Data tidak valid!', 'error');

    // Jika pengaturan nota adalah Thermal 58mm atau 80mm
    if (appSettings && (appSettings.printFormat === 'thermal58' || appSettings.printFormat === 'thermal80')) {
        return printThermalReceiptFromTrx(targetTrx, appSettings.printFormat);
    }
    
    document.getElementById('pdf-doc-title').innerText = targetTrx.status === 'Lunas' ? "FAKTUR PENJUALAN" : "NOTA TAGIHAN";
    updateInvoicePDFStatus(targetTrx.status);
    document.getElementById('pdf-meta-subtitle').innerText = "Ditagihkan Kepada:";
    document.getElementById('pdf-meta-id-wrap').style.display = "block";
    document.getElementById('pdf-total-label').innerText = targetTrx.status === 'Lunas' ? "Total Dibayar" : "Total Tagihan";
    document.getElementById('pdf-footer-note').innerText = targetTrx.status === 'Lunas' ? "Terima kasih, pembayaran lunas!" : "Silakan bayar jika produk sudah habis.";
    
    await prepareInvoiceCartFromRow(targetTrx);

    const parts = targetTrx.date.split('-');
    const fileName = `${parts[2]}-${parts[1]}-${parts[0]}_${targetTrx.customer}_Receipt.pdf`;

    const printArea = document.querySelector('.print-area');
    await renderSinglePagePDF(printArea, fileName);
    showNotification("Sukses", "Nota PDF (1 Lembar) berhasil diunduh.", "success");
}

async function prepareInvoiceCartFromRow(targetTrx) {
    const matchingTransactions = (transactionData[targetTrx.monthKey] || []).filter(t => t.date === targetTrx.date && t.customer === targetTrx.customer);
    let grandTotal = 0;
    let tbody = document.getElementById('inv-cart-body');
    if(!tbody) return;

    const { tdPadding, fontSize } = getPdfRowDensity(matchingTransactions.length);

    const rows = matchingTransactions.map(t => {
        grandTotal += t.totalSell;
        const safeItemName = escapeHtml(t.itemName || '');
        return `
            <tr class="border-b border-slate-200 ${fontSize}">
                <td class="${tdPadding} pr-2 font-medium">${safeItemName}</td>
                <td class="${tdPadding} text-center font-mono">${t.qty}</td>
                <td class="${tdPadding} text-right font-mono">Rp ${(t.totalSell / (t.qty || 1)).toLocaleString()}</td>
                <td class="${tdPadding} pl-2 text-right font-bold font-mono">Rp ${t.totalSell.toLocaleString()}</td>
            </tr>`;
    }).join('');
    tbody.innerHTML = rows;

    document.getElementById('inv-meta-customer').innerText = targetTrx.customer;
    document.getElementById('inv-meta-date').innerText = targetTrx.date;
    document.getElementById('inv-meta-no').innerText = `INV-${targetTrx.date.replace(/-/g,'')}-${targetTrx.id}`;
    setPdfSubtotalRow(grandTotal);
}

async function printMonthlyRecapPDF() {
    const list = transactionData[activeMonthSheet] || [];
    if(list.length === 0) return showNotification("Peringatan", `Sheet ${activeMonthSheet} kosong.`, "warning");

    const isSuperAdmin = currentRole === 'super_admin';
    let totalPendapatanLunas = 0; let totalModalLunas = 0; let totalKeuntungan = 0;
    let tbody = document.getElementById('inv-cart-body');

    const rows = list.map((t, index) => {
        const itemProfit = isSuperAdmin ? getEffectiveTrxProfit(t) : 0;
        const itemModal = isSuperAdmin ? getEffectiveTrxModal(t) : 0;
        if(t.status === 'Lunas') {
            totalPendapatanLunas += (t.totalSell || 0);
            totalModalLunas += itemModal;
            totalKeuntungan += itemProfit;
        }

        const safeCustomer = escapeHtml(t.customer || '');
        const safeItemName = escapeHtml(t.itemName || '');
        const safeDate = escapeHtml(t.date || '');
        const safeStatus = escapeHtml(t.status || '');
        const modalCell = isSuperAdmin ? `Rp ${itemModal.toLocaleString()}` : '-';

        return `
            <tr class="border-b border-slate-200 text-xs">
                <td class="py-2.5 pr-2">${index + 1}. ${safeDate} - <b>${safeCustomer}</b><br><span class="opacity-70">${safeItemName} (${t.qty}x)</span></td>
                <td class="py-2.5 px-2 text-center">${safeStatus}</td>
                <td class="py-2.5 px-2 text-right">${modalCell}</td>
                <td class="py-2.5 pl-2 text-right font-bold">Rp ${(t.totalSell || 0).toLocaleString()}</td>
            </tr>`;
    }).join('');
    if(tbody) tbody.innerHTML = rows;

    const monthExp = isSuperAdmin ? (expenseData || []).filter(e => e.date && getCurrentMonthKey(new Date(e.date.slice(0, 10) + 'T00:00:00')) === activeMonthSheet).reduce((s, e) => s + (Number(e.amount) || 0), 0) : 0;
    const netProfitFinal = totalKeuntungan - monthExp;

    document.getElementById('pdf-doc-title').innerText = "REKAP LAPORAN KEUANGAN";
    updateInvoicePDFStatus('');
    document.getElementById('pdf-meta-subtitle').innerText = "Periode Bulan:";
    document.getElementById('inv-meta-customer').innerText = activeMonthSheet;
    document.getElementById('inv-meta-date').innerText = getLocalDateStr();
    document.getElementById('pdf-meta-id-wrap').style.display = "none";
    document.getElementById('pdf-subtotal-row').innerHTML = `<span>${isSuperAdmin ? 'Modal HPP + Beban (Lunas)' : 'Ringkasan Rekap'}</span><span id="inv-subtotal" class="font-medium">${isSuperAdmin ? 'Rp ' + (totalModalLunas + monthExp).toLocaleString() : list.length + ' transaksi'}</span>`;
    document.getElementById('pdf-total-label').innerText = isSuperAdmin ? "Laba Bersih Final (Lunas)" : "Total Kas Masuk (Lunas)";
    document.getElementById('inv-grand-total').innerText = 'Rp ' + (isSuperAdmin ? netProfitFinal : totalPendapatanLunas).toLocaleString();
    document.getElementById('pdf-footer-note').innerText = `Total Kas Masuk Lunas Periode Ini: Rp ${totalPendapatanLunas.toLocaleString()}`;

    const fileName = `Rekap_Keuangan_${activeMonthSheet.replace(' ', '_')}.pdf`;

    html2pdf().from(document.querySelector('.print-area')).set({
        margin: 10, filename: fileName, image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2 }, jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    }).save();

    showNotification("Sukses", `Rekap PDF bulan ${activeMonthSheet} berhasil diunduh.`, "success");
}

async function sendWhatsAppOnly(trxId) {
    const targetTrx = findTransactionById(trxId);
    if (!targetTrx) return showNotification('Gagal', 'Data tidak valid!', 'error');
    const matchingTransactions = (transactionData[targetTrx.monthKey] || []).filter(t => t.date === targetTrx.date && t.customer === targetTrx.customer);

    let total = 0; let itemsText = "";
    matchingTransactions.forEach((t) => {
        itemsText += `- ${t.itemName} (${t.qty}x) - Rp ${t.totalSell.toLocaleString()}\n`;
        total += t.totalSell;
    });

    const custObj = customerData.find(c => c.name === targetTrx.customer);
    const phone = normalizeWaPhone(custObj?.phone, appSettings?.whatsappPhone || '628123456789');

    const bizTitle = (appSettings?.businessName || 'SNACKLOOP').toUpperCase();
    let msg = `*NOTA ${bizTitle} (${targetTrx.monthKey})*\n`;
    msg += `Kepada: *${targetTrx.customer}*\nTanggal: ${targetTrx.date}\n`;
    msg += `-----------------------------------\n` + itemsText + `-----------------------------------\n`;
    msg += `*TOTAL: Rp ${total.toLocaleString('id-ID')}*\nStatus: *${targetTrx.status}*\n`;
    if (appSettings?.bankAccount) {
        msg += `-----------------------------------\n*Info Pembayaran Bank:*\n${appSettings.bankAccount}\n`;
    }
    msg += `Terima kasih atas pesanan Anda!`;

    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(msg)}`, '_blank');
}

function openExpenseModal() {
    openModalById('expense-modal');
}
function closeExpenseModal() {
    closeModalById('expense-modal');
}

async function saveExpense() {
    if(currentRole === 'view') return showNotification("Akses Ditolak", "Akun view tidak diizinkan.", "error");
    const date = document.getElementById('exp-date').value;
    const description = document.getElementById('exp-desc').value.trim();
    const amount = getCleanNumber('exp-amount');

    if(!description || !amount) return showNotification("Peringatan", "Isi keterangan dan nominal biaya!", "warning");

    const eMonth = typeof getCurrentMonthKey === 'function' ? getCurrentMonthKey(new Date(date + 'T00:00:00')) : '';
    const tempExp = { id: 'exp_' + Date.now(), date, description, amount, monthKey: eMonth };
    expenseData.unshift(tempExp);
    saveCacheToLocal();

    updateDashboard();
    renderFinancialChart();
    closeExpenseModal();
    document.getElementById('exp-desc').value = '';
    document.getElementById('exp-amount').value = '';
    showNotification("Sukses", "Biaya operasional berhasil dicatat!", "success");

    dispatchMutation({
        type: 'INSERT_EXPENSE',
        payload: { date, description, amount }
    }, async () => {
        const { data, error } = await insertExpenseToCloud({ date, description, amount });
        if(error) throw error;
        if(data && data.length > 0) tempExp.id = data[0].id;
    });
}

function addMemo() {
    const input = document.getElementById('memo-input');
    const priority = document.getElementById('memo-priority').value;
    if(!input.value.trim()) return;

    const memos = JSON.parse(localStorage.getItem('snackloop_memos') || '[]');
    memos.unshift({ text: input.value, priority, date: new Date().toLocaleDateString() });
    localStorage.setItem('snackloop_memos', JSON.stringify(memos));
    input.value = '';
    loadMemos();
}

function loadMemos() {
    const list = document.getElementById('memo-list');
    if(!list) return;
    const memos = JSON.parse(localStorage.getItem('snackloop_memos') || '[]');
    if(memos.length === 0) {
        list.innerHTML = '<p class="text-slate-400 italic">Belum ada memo tersimpan.</p>';
        return;
    }
    list.innerHTML = memos.map((m, idx) => {
        const safeText = escapeHtml(m.text || '');
        const safeDate = escapeHtml(m.date || '');
        const safePriority = escapeHtml(m.priority || 'Normal');
        return `
        <div class="p-2.5 theme-input border rounded-xl flex justify-between items-center">
            <div>
                <span class="font-medium block">${safeText}</span>
                <span class="text-[10px] opacity-60">${safeDate} • <strong class="${m.priority === 'Urgent' ? 'text-red-500' : 'text-amber-500'}">${safePriority}</strong></span>
            </div>
            <button onclick="deleteMemo(${idx})" class="text-slate-400 hover:text-rose-500 text-xs px-1.5">✕</button>
        </div>
    `;}).join('');
}

function deleteMemo(idx) {
    const memos = JSON.parse(localStorage.getItem('snackloop_memos') || '[]');
    memos.splice(idx, 1);
    localStorage.setItem('snackloop_memos', JSON.stringify(memos));
    loadMemos();
}

function setDashboardTimeFilter(filterType) {
    currentDashboardTimeFilter = filterType;
    
    ['today', '7days', '30days', 'all'].forEach(f => {
        const btn = document.getElementById(`btn-filter-${f}`);
        if(btn) {
            if(f === filterType) {
                btn.className = "seg-btn is-active";
            } else {
                btn.className = "seg-btn";
            }
        }
    });

    const labels = { 'today': 'Hari Ini', '7days': '7 Hari Terakhir', '30days': '30 Hari Terakhir', 'all': 'Keseluruhan' };
    const labelEl = document.getElementById('stat-time-label');
    if(labelEl) labelEl.innerText = `Periode: ${labels[filterType]}`;

    updateDashboard();
}

function updateDashboard() {
    let Pendapatan = 0;          // Omzet Kas Masuk (Penjualan Lunas)
    let modalLunas = 0;          // HPP Barang Terjual Lunas
    let modalPiutang = 0;        // HPP Barang Belum Lunas (Modal Tertahan)
    let KeuntunganKotor = 0;     // Laba Kotor Penjualan Lunas
    let Piutang = 0;             // Total Tagihan Piutang (Penjualan Tempo Belum Dibayar)
    let totalExpense = 0;        // Beban Operasional Toko
    let unpaidList = [];
    let productSalesMap = {}; 

    const todayObj = new Date();
    todayObj.setHours(0,0,0,0);
    const todayTime = todayObj.getTime();
    const todayStr = typeof getLocalDateStr === 'function' ? getLocalDateStr(todayObj) : todayObj.toISOString().split('T')[0];

    // Zero-Allocation Cutoff Strings untuk eliminasi ribuan instance new Date()
    let cutoff7Str = '';
    let cutoff30Str = '';
    if (currentDashboardTimeFilter === '7days') {
        const d7 = new Date(todayTime - 7 * 86400000);
        cutoff7Str = typeof getLocalDateStr === 'function' ? getLocalDateStr(d7) : d7.toISOString().split('T')[0];
    } else if (currentDashboardTimeFilter === '30days') {
        const d30 = new Date(todayTime - 30 * 86400000);
        cutoff30Str = typeof getLocalDateStr === 'function' ? getLocalDateStr(d30) : d30.toISOString().split('T')[0];
    }

    for(let mk in transactionData) {
        (transactionData[mk] || []).forEach((t) => {
            const tDateStr = (t.date || '').trim().slice(0, 10);
            if (currentDashboardTimeFilter === 'today' && tDateStr !== todayStr) return;
            if (currentDashboardTimeFilter === '7days' && (tDateStr < cutoff7Str || tDateStr > todayStr)) return;
            if (currentDashboardTimeFilter === '30days' && (tDateStr < cutoff30Str || tDateStr > todayStr)) return;

            if(t.status === 'Lunas') {
                Pendapatan += (t.totalSell || 0); 
                modalLunas += getEffectiveTrxModal(t);
                KeuntunganKotor += getEffectiveTrxProfit(t);
            } else { 
                Piutang += (t.totalSell || 0); 
                modalPiutang += getEffectiveTrxModal(t);
                unpaidList.push(t); 
            }

            const itm = (t.itemName || '').trim();
            if (itm) {
                if(!productSalesMap[itm]) {
                    productSalesMap[itm] = { qty: 0, revenue: 0 };
                }
                productSalesMap[itm].qty += (t.qty || 0);
                productSalesMap[itm].revenue += (t.totalSell || 0);
            }
        });
    }

    (expenseData || []).forEach(exp => {
        const expDateStr = (exp.date || '').trim().slice(0, 10);
        if (currentDashboardTimeFilter === 'today' && expDateStr !== todayStr) return;
        if (currentDashboardTimeFilter === '7days' && (expDateStr < cutoff7Str || expDateStr > todayStr)) return;
        if (currentDashboardTimeFilter === '30days' && (expDateStr < cutoff30Str || expDateStr > todayStr)) return;

        totalExpense += (exp.amount || 0);
    });

    // Sesuaikan Piutang & Kas Masuk terhadap pembayaran cicilan parsial invoice yang belum Lunas penuh
    if (typeof invoiceData !== 'undefined' && Array.isArray(invoiceData)) {
        invoiceData.forEach(inv => {
            if (!inv || inv.status === 'Lunas' || !(Number(inv.paid_amount) > 0)) return;
            const iDate = (inv.date || '').trim().slice(0, 10);
            if (currentDashboardTimeFilter === 'today' && iDate !== todayStr) return;
            if (currentDashboardTimeFilter === '7days' && (iDate < cutoff7Str || iDate > todayStr)) return;
            if (currentDashboardTimeFilter === '30days' && (iDate < cutoff30Str || iDate > todayStr)) return;
            const part = Math.min(Number(inv.paid_amount) || 0, Number(inv.total_amount) || 0, Piutang);
            Piutang -= part;
            Pendapatan += part;
        });
    }

    const NetProfitFinal = KeuntunganKotor - totalExpense;
    const isSuperAdmin = currentRole === 'super_admin';
    const canMarkPaid = currentRole === 'super_admin' || currentRole === 'staff_rekap';

    const pEl = document.getElementById('stat-Pendapatan');
    if (pEl) {
        if (typeof renderNumberFlow === 'function') {
            renderNumberFlow(pEl, Pendapatan);
        } else {
            pEl.innerText = 'Rp ' + Pendapatan.toLocaleString('id-ID');
        }
    }
    const expEl = document.getElementById('stat-expense');
    if (expEl) {
        if (isSuperAdmin) {
            if (typeof renderNumberFlow === 'function') {
                renderNumberFlow(expEl, totalExpense);
            } else {
                expEl.innerText = 'Rp ' + totalExpense.toLocaleString('id-ID');
            }
        } else {
            expEl.innerText = '*** (Rahasia)';
        }
    }
    const kEl = document.getElementById('stat-Keuntungan');
    if (kEl) {
        if (isSuperAdmin) {
            if (typeof renderNumberFlow === 'function') {
                renderNumberFlow(kEl, NetProfitFinal);
            } else {
                kEl.innerText = (NetProfitFinal < 0 ? '-Rp ' : 'Rp ') + Math.abs(NetProfitFinal).toLocaleString('id-ID');
            }
            kEl.className = `text-lg sm:text-xl font-bold tracking-tight mt-1 tabular-nums ${NetProfitFinal >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`;
        } else {
            kEl.innerText = '*** (Rahasia)';
            kEl.className = 'text-lg sm:text-xl font-bold tracking-tight mt-1 tabular-nums text-slate-500';
        }
    }
    const hEl = document.getElementById('stat-Hutang');
    if (hEl) {
        if (typeof renderNumberFlow === 'function') {
            renderNumberFlow(hEl, Piutang);
        } else {
            hEl.innerText = 'Rp ' + Piutang.toLocaleString('id-ID');
        }
    }

    // Standar Struktur Rasio Finansial (Berbasis Pendapatan Kas Masuk 100%)
    let mPct = 0, ePct = 0, pPct = 0;
    if (Pendapatan > 0) {
        mPct = Math.round((modalLunas / Pendapatan) * 100);
        ePct = Math.round((totalExpense / Pendapatan) * 100);
        pPct = Math.round((NetProfitFinal / Pendapatan) * 100);
    }
    const splitRatioText = document.getElementById('stat-split-ratio-text');
    if (splitRatioText) {
        if (Pendapatan > 0) {
            if (NetProfitFinal >= 0) {
                splitRatioText.textContent = `Modal ${mPct}% • Laba ${pPct}% • Beban ${ePct}%`;
            } else {
                splitRatioText.textContent = `Modal ${mPct}% • Rugi ${Math.abs(pPct)}% • Beban ${ePct}%`;
            }
        } else {
            splitRatioText.textContent = `Modal 0% • Laba 0% • Beban 0%`;
        }
    }
    const mBar = document.getElementById('stat-split-modal-bar');
    if (mBar) mBar.style.width = `${Math.min(100, Math.max(0, mPct))}%`;
    const pBar = document.getElementById('stat-split-profit-bar');
    if (pBar) pBar.style.width = `${Math.min(100, Math.max(0, pPct))}%`;
    const eBar = document.getElementById('stat-split-expense-bar');
    if (eBar) eBar.style.width = `${Math.min(100, Math.max(0, ePct))}%`;
    
    const labelsDesc = {
        'id': { 'today': 'Hari Ini', '7days': '7 Hari Terakhir', '30days': '30 Hari Terakhir', 'all': 'Keseluruhan' },
        'en': { 'today': 'Today', '7days': 'Last 7 Days', '30days': 'Last 30 Days', 'all': 'All Time' }
    };
    const activeDesc = labelsDesc[currentLanguage] || labelsDesc['id'];
    const pDesc = document.getElementById('stat-Pendapatan-desc');
    if (pDesc) {
        const timeLabel = activeDesc[currentDashboardTimeFilter] || activeDesc['all'];
        if (Piutang > 0) {
            const totalOmzet = Pendapatan + Piutang;
            pDesc.innerText = `${timeLabel} • Kas Masuk (Omzet: Rp ${totalOmzet.toLocaleString()})`;
            pDesc.title = `Total Penjualan Akrual: Rp ${totalOmzet.toLocaleString()} (Kas: Rp ${Pendapatan.toLocaleString()} + Piutang: Rp ${Piutang.toLocaleString()})`;
        } else {
            pDesc.innerText = `${timeLabel} • 100% Lunas`;
            pDesc.title = 'Seluruh penjualan pada periode ini telah lunas.';
        }
    }

    renderTopProducts(productSalesMap);
    renderCustomerLeaderboard();
    renderDashboardHistory(); 

    const uBody = document.getElementById('dashboard-unpaid-body');
    const unpaidBadge = document.getElementById('unpaid-badge');
    if (unpaidBadge) unpaidBadge.innerText = `${unpaidList.length} Item`;
    renderArAgingMatrixWidget();
}

let currentArAgingFilter = 'all';
let cachedArAgingList = [];

function renderArAgingMatrixWidget() {
    const todayUtcMs = _getTodayMidnightMs();
    let totalArOutstanding = 0;
    
    const arBuckets = {
        tier1: { total: 0, count: 0 },
        tier2: { total: 0, count: 0 },
        tier3: { total: 0, count: 0 },
        tier4: { total: 0, count: 0 }
    };

    const allUnpaidItems = [];

    // Kumpulkan seluruh transaksi yang belum lunas di seluruh lembar bulan
    for (let mk in transactionData) {
        (transactionData[mk] || []).forEach(t => {
            if (t && t.status !== 'Lunas') {
                const totalSell = Number(t.totalSell) || 0;
                totalArOutstanding += totalSell;

                const tUtcMs = _parseIsoDateUtcMs(t.date) || todayUtcMs;
                const diffDays = Math.max(0, Math.floor((todayUtcMs - tUtcMs) / 86400000));

                let isOverdue = false;
                let overdueDays = 0;
                let daysLeft = null;

                if (t.dueDate) {
                    const dueUtcMs = _parseIsoDateUtcMs(t.dueDate) || tUtcMs;
                    const dueDiff = Math.floor((todayUtcMs - dueUtcMs) / 86400000);
                    if (dueDiff > 0) {
                        isOverdue = true;
                        overdueDays = dueDiff;
                    } else {
                        daysLeft = Math.abs(dueDiff);
                    }
                }

                // Klasifikasi 4 Tingkat Penuaan Piutang (AR Aging Buckets):
                // Tier 1 (Lancar): 0 - 7 hari & belum lewat jatuh tempo
                // Tier 2 (Perhatian): 8 - 14 hari atau jatuh tempo <= 3 hari
                // Tier 3 (Jatuh Tempo): 15 - 30 hari atau lewat tempo 1 - 15 hari
                // Tier 4 (Macet / Kritis): > 30 hari atau lewat tempo > 15 hari
                let tierKey = 'tier1';
                if (diffDays > 30 || overdueDays > 15) {
                    tierKey = 'tier4';
                } else if (diffDays >= 15 || overdueDays > 0) {
                    tierKey = 'tier3';
                } else if (diffDays >= 8 || (daysLeft !== null && daysLeft <= 3)) {
                    tierKey = 'tier2';
                } else {
                    tierKey = 'tier1';
                }

                arBuckets[tierKey].total += totalSell;
                arBuckets[tierKey].count += 1;

                allUnpaidItems.push({
                    ...t,
                    diffDays,
                    isOverdue,
                    overdueDays,
                    daysLeft,
                    tierKey
                });
            }
        });
    }

    // Urutkan prioritas: Tier 4 (Macet) & Tier 3 (Jatuh Tempo) paling atas, lalu hari tertua
    allUnpaidItems.sort((a, b) => {
        const priorityScore = { tier4: 4, tier3: 3, tier2: 2, tier1: 1 };
        const scoreDiff = (priorityScore[b.tierKey] || 0) - (priorityScore[a.tierKey] || 0);
        if (scoreDiff !== 0) return scoreDiff;
        return (b.diffDays || 0) - (a.diffDays || 0);
    });

    cachedArAgingList = allUnpaidItems;

    // 1. Update Header Total & Badge
    const unpaidBadge = document.getElementById('unpaid-badge');
    if (unpaidBadge) unpaidBadge.innerText = `${allUnpaidItems.length} Nota`;

    const totalArEl = document.getElementById('ar-total-outstanding');
    if (totalArEl) {
        if (typeof renderNumberFlow === 'function') {
            renderNumberFlow(totalArEl, totalArOutstanding);
        } else {
            totalArEl.innerText = 'Rp ' + totalArOutstanding.toLocaleString('id-ID');
        }
    }

    // 2. Update 4 Kuadran Bento Cards
    const t1Tot = document.getElementById('ar-tier-1-total');
    if (t1Tot) {
        if (typeof renderNumberFlow === 'function') {
            renderNumberFlow(t1Tot, arBuckets.tier1.total);
        } else {
            t1Tot.innerText = 'Rp ' + arBuckets.tier1.total.toLocaleString('id-ID');
        }
    }
    const t1Cnt = document.getElementById('ar-tier-1-count');
    if (t1Cnt) t1Cnt.innerText = `${arBuckets.tier1.count} Nota`;

    const t2Tot = document.getElementById('ar-tier-2-total');
    if (t2Tot) {
        if (typeof renderNumberFlow === 'function') {
            renderNumberFlow(t2Tot, arBuckets.tier2.total);
        } else {
            t2Tot.innerText = 'Rp ' + arBuckets.tier2.total.toLocaleString('id-ID');
        }
    }
    const t2Cnt = document.getElementById('ar-tier-2-count');
    if (t2Cnt) t2Cnt.innerText = `${arBuckets.tier2.count} Nota`;

    const t3Tot = document.getElementById('ar-tier-3-total');
    if (t3Tot) {
        if (typeof renderNumberFlow === 'function') {
            renderNumberFlow(t3Tot, arBuckets.tier3.total);
        } else {
            t3Tot.innerText = 'Rp ' + arBuckets.tier3.total.toLocaleString('id-ID');
        }
    }
    const t3Cnt = document.getElementById('ar-tier-3-count');
    if (t3Cnt) t3Cnt.innerText = `${arBuckets.tier3.count} Nota`;

    const t4Tot = document.getElementById('ar-tier-4-total');
    if (t4Tot) {
        if (typeof renderNumberFlow === 'function') {
            renderNumberFlow(t4Tot, arBuckets.tier4.total);
        } else {
            t4Tot.innerText = 'Rp ' + arBuckets.tier4.total.toLocaleString('id-ID');
        }
    }
    const t4Cnt = document.getElementById('ar-tier-4-count');
    if (t4Cnt) t4Cnt.innerText = `${arBuckets.tier4.count} Nota`;

    // 3. Update Progress Bar Distribusi Penuaan
    let p1 = 0, p2 = 0, p3 = 0, p4 = 0;
    if (totalArOutstanding > 0) {
        p1 = Math.round((arBuckets.tier1.total / totalArOutstanding) * 100);
        p2 = Math.round((arBuckets.tier2.total / totalArOutstanding) * 100);
        p3 = Math.round((arBuckets.tier3.total / totalArOutstanding) * 100);
        p4 = Math.max(0, 100 - (p1 + p2 + p3));
    }
    const distText = document.getElementById('ar-distribution-text');
    if (distText) {
        distText.textContent = totalArOutstanding > 0
            ? `Lancar ${p1}% • Perhatian ${p2}% • Tempo ${p3}% • Macet ${p4}%`
            : `Lancar 0% • Perhatian 0% • Tempo 0% • Macet 0%`;
    }
    const b1 = document.getElementById('ar-bar-tier1');
    if (b1) b1.style.width = `${p1}%`;
    const b2 = document.getElementById('ar-bar-tier2');
    if (b2) b2.style.width = `${p2}%`;
    const b3 = document.getElementById('ar-bar-tier3');
    if (b3) b3.style.width = `${p3}%`;
    const b4 = document.getElementById('ar-bar-tier4');
    if (b4) b4.style.width = `${p4}%`;

    // 4. Render Tabel
    renderArAgingTableOnly();
}

function filterArAgingCategory(cat) {
    currentArAgingFilter = cat;
    const btns = ['all', 'tier1', 'tier2', 'tier3', 'tier4'];
    btns.forEach(b => {
        const btnEl = document.getElementById(`btn-ar-${b}`);
        if (btnEl) {
            if (b === cat) btnEl.classList.add('is-active');
            else btnEl.classList.remove('is-active');
        }
    });
    renderArAgingTableOnly();
}

function renderArAgingTableOnly() {
    const uBody = document.getElementById('dashboard-unpaid-body');
    if (!uBody) return;

    let filtered = cachedArAgingList;
    if (currentArAgingFilter !== 'all') {
        filtered = cachedArAgingList.filter(item => item.tierKey === currentArAgingFilter);
    }

    const filterLabels = {
        'all': 'Menampilkan seluruh tagihan aktif',
        'tier1': 'Menampilkan piutang 0 - 7 hari (Lancar)',
        'tier2': 'Menampilkan piutang 8 - 14 hari (Perhatian)',
        'tier3': 'Menampilkan piutang 15 - 30 hari (Jatuh Tempo)',
        'tier4': 'Menampilkan piutang > 30 hari (Macet / Kritis)'
    };
    const countLabelEl = document.getElementById('ar-filtered-count-label');
    if (countLabelEl) {
        countLabelEl.innerText = `${filterLabels[currentArAgingFilter] || 'Tagihan'} (${filtered.length} nota)`;
    }

    if (filtered.length === 0) {
        const emptyMsg = currentArAgingFilter === 'all'
            ? 'Tidak ada Piutang aktif saat ini. Arus kas toko 100% prima!'
            : 'Tidak ada tagihan dalam kategori penuaan ini.';
        uBody.innerHTML = `<tr><td colspan="7" class="p-8 text-center">
            <div class="flex flex-col items-center justify-center gap-2 max-w-sm mx-auto text-slate-500">
                <div class="w-10 h-10 rounded-full bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 flex items-center justify-center text-lg">
                    <i class="fa-solid fa-circle-check"></i>
                </div>
                <p class="text-xs font-semibold">${emptyMsg}</p>
            </div>
        </td></tr>`;
        return;
    }

    const custMap = new Map((customerData || []).map(c => [c.name, c.phone || '']));
    const defaultPhone = (appSettings && appSettings.whatsappPhone) ? appSettings.whatsappPhone : '628123456789';
    const bank = (appSettings && appSettings.bankAccount) ? appSettings.bankAccount : 'BCA 12345678 a/n SnackLoop';
    const canMarkPaid = currentRole === 'super_admin' || currentRole === 'staff_rekap';

    const tierStyles = {
        tier1: ['bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800', 'fa-circle-check', t => `${t.diffDays}h (Lancar)`],
        tier2: ['bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800', 'fa-clock', t => `${t.diffDays}h (Perhatian)`],
        tier3: ['bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800', 'fa-triangle-exclamation', t => t.isOverdue ? `Telat ${t.overdueDays} hr` : `${t.diffDays}h (Tempo)`],
        tier4: ['bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 border-purple-300 dark:border-purple-800', 'fa-circle-radiation', t => `${t.diffDays}h (Macet)`]
    };

    const uRows = filtered.map(t => {
        const btnLunasi = canMarkPaid ? `<button onclick="updateTrxStatus('${t.id}', 'Lunas')" class="bg-indigo-600 hover:bg-indigo-700 text-white px-2.5 py-1 rounded-lg text-[11px] font-bold shadow-sm transition">Lunasi</button>` : '-';
        const phone = normalizeWaPhone(custMap.get(t.customer), defaultPhone);
        const [cls, icon, fmt] = tierStyles[t.tierKey] || tierStyles.tier4;
        const agingBadge = `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold border ${cls}"><i class="fa-solid ${icon} text-[9px]"></i> ${fmt(t)}</span>`;

        const dueInfo = t.dueDate ? `<span class="text-[9px] opacity-70 block font-mono mt-0.5"><i class="fa-regular fa-calendar-check text-[8px] mr-1"></i>Tempo: ${escapeHtml(t.dueDate)}</span>` : '';

        const waText = `Halo Kak ${t.customer}, salam dari ${appSettings.businessName || 'SnackLoop'}.\n\nKami mengonfirmasi tagihan pesanan ${t.itemName} (${t.qty} pcs) sebesar Rp ${(Number(t.totalSell) || 0).toLocaleString('id-ID')} yang tercatat pada tanggal ${t.date} (${t.diffDays} hari lalu)${t.dueDate ? `, dengan jatuh tempo: ${t.dueDate}` : ''}.\n\nPembayaran dapat ditransfer ke:\n${bank}\n\nMohon konfirmasi jika sudah ditransfer. Terima kasih banyak atas kerjasamanya! 🙏`;
        const safeWaParam = encodeURIComponent(waText).replace(/'/g, "%27");
        const waBtn = `<button onclick="window.open('https://wa.me/${phone}?text=${safeWaParam}', '_blank')" class="bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-1 rounded-lg text-[10px] font-bold shadow-sm flex items-center justify-center gap-1 mx-auto transition"><i class="fa-brands fa-whatsapp text-xs"></i> Tagih</button>`;

        const safeDate = escapeHtml(t.date || '');
        const safeMonthKey = escapeHtml(t.monthKey || '');
        const safeCustomer = escapeHtml(t.customer || '');
        const safeCustParam = encodeURIComponent(t.customer || '').replace(/'/g, "%27");
        const safeItemName = escapeHtml(t.itemName || '');

        return `
            <tr class="hover:bg-slate-50/50 transition">
                <td class="p-2.5 border border-inherit">
                    <span class="font-semibold block">${safeDate}</span>
                    <span class="text-[9px] opacity-60 font-mono">${safeMonthKey}</span>
                </td>
                <td class="p-2.5 border border-inherit">
                    <span class="font-bold text-indigo-600 dark:text-indigo-400 block">${safeCustomer}</span>
                    <button type="button" onclick="sendCustomerDebtReminder('${safeCustParam}')" class="text-[10px] text-emerald-600 dark:text-emerald-400 hover:underline flex items-center gap-1 font-semibold mt-0.5" title="Kirim rekap seluruh nota belum lunas milik pelanggan ini via WhatsApp">
                        <i class="fa-brands fa-whatsapp text-[11px]"></i> Rekap Nota
                    </button>
                </td>
                <td class="p-2.5 border border-inherit">
                    <div class="font-medium text-slate-800 dark:text-slate-200">${safeItemName}</div>
                    <span class="text-[10px] opacity-70 font-semibold font-mono">${t.qty} pcs</span>
                </td>
                <td class="p-2.5 border border-inherit font-bold font-mono text-rose-600 dark:text-rose-400">
                    Rp ${(Number(t.totalSell) || 0).toLocaleString('id-ID')}
                </td>
                <td class="p-2.5 border border-inherit">
                    ${agingBadge}
                    ${dueInfo}
                </td>
                <td class="p-2.5 border border-inherit text-center">${waBtn}</td>
                <td class="p-2.5 border border-inherit text-center">${btnLunasi}</td>
            </tr>`;
    }).join('');

    uBody.innerHTML = uRows;
}

function renderDashboardHistory() {
    const tbody = document.getElementById('dashboard-history-body');
    if(!tbody) return;

    const sortedHistory = (typeof priceHistoryData.toSorted === 'function'
        ? priceHistoryData.toSorted((a, b) => new Date(b.changed_at) - new Date(a.changed_at))
        : [...priceHistoryData].sort((a, b) => new Date(b.changed_at) - new Date(a.changed_at))).slice(0, 5);

    if(sortedHistory.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" class="p-4 text-center opacity-60">Belum ada riwayat kenaikan harga modal tercatat.</td></tr>`;
        return;
    }

    const rows = sortedHistory.map(h => {
        const diff = h.new_buy - h.old_buy;
        const diffBadge = diff > 0 ? 
            `<span class="text-rose-500 font-bold">+Rp ${diff.toLocaleString()} (Naik)</span>` : 
            diff < 0 ? `<span class="text-emerald-500 font-bold">-Rp ${Math.abs(diff).toLocaleString()} (Turun)</span>` : `<span class="opacity-50">Tetap</span>`;

        const safeProdName = escapeHtml(h.product_name || '');
        const safeChangedBy = escapeHtml(h.changed_by || 'admin');
        return `
            <tr class="hover:bg-slate-50/50">
                <td class="p-2.5 border border-inherit opacity-70">${new Date(h.changed_at).toLocaleString('id-ID')}</td>
                <td class="p-2.5 border border-inherit font-bold text-indigo-500">${safeProdName}</td>
                <td class="p-2.5 border border-inherit opacity-70">Rp ${h.old_buy.toLocaleString()}</td>
                <td class="p-2.5 border border-inherit font-bold">Rp ${h.new_buy.toLocaleString()}</td>
                <td class="p-2.5 border border-inherit">${diffBadge}</td>
                <td class="p-2.5 border border-inherit font-medium">${safeChangedBy}</td>
            </tr>`;
    }).join('');

    tbody.innerHTML = rows;
}

function renderTopProducts(salesMap) {
    const container = document.getElementById('top-products-container');
    if(!container) return;

    const sortedProducts = Object.keys(salesMap).map(name => ({
        name,
        qty: salesMap[name].qty,
        revenue: salesMap[name].revenue
    })).filter(p => p.qty > 0).sort((a, b) => b.qty - a.qty).slice(0, 4);

    if(sortedProducts.length === 0) {
        container.innerHTML = `<div class="col-span-full p-4 text-center opacity-60 text-xs">Belum ada data penjualan pada periode ini.</div>`;
        return;
    }

    const cards = sortedProducts.map((p, idx) => `
        <div class="p-4 theme-input border rounded-2xl flex flex-col justify-between space-y-2 shadow-sm">
            <div class="flex justify-between items-start">
                <span class="text-xs font-bold opacity-60">#${idx + 1}</span>
                <span class="badge-soft-good text-[10px] font-bold">${p.qty} Terjual</span>
            </div>
            <div>
                <h4 class="font-bold text-sm line-clamp-1">${escapeHtml(p.name)}</h4>
                <p class="text-xs font-semibold text-indigo-500 mt-0.5">Rp ${p.revenue.toLocaleString()}</p>
            </div>
        </div>
    `).join('');

    container.innerHTML = cards;
}

function renderFinancialChart() {
    if (typeof Chart === 'undefined') return;
    const ctx = document.getElementById('financialChart');
    if(!ctx) return;

    let months = typeof sortMonthKeys === 'function' ? sortMonthKeys(Object.keys(transactionData)) : Object.keys(transactionData).sort();
    let pendapatanData = [];
    let keuntunganData = [];

    // Hitung beban operasional bulanan agar laba bersih chart sinkron dengan kartu KPI
    const expenseByMonth = {};
    (expenseData || []).forEach(exp => {
        const eDate = (exp.date || '').trim().slice(0, 10);
        if (eDate) {
            const eMonthKey = typeof getCurrentMonthKey === 'function' ? getCurrentMonthKey(new Date(eDate + 'T00:00:00')) : '';
            if (eMonthKey) {
                expenseByMonth[eMonthKey] = (expenseByMonth[eMonthKey] || 0) + (exp.amount || 0);
            }
        }
    });

    months.forEach(mk => {
        let omz = 0; let labKotor = 0;
        (transactionData[mk] || []).forEach(t => {
            if(t.status === 'Lunas') {
                omz += (t.totalSell || 0);
                labKotor += getEffectiveTrxProfit(t);
            }
        });
        const expMonth = expenseByMonth[mk] || 0;
        const labBersih = labKotor - expMonth;
        pendapatanData.push(omz);
        keuntunganData.push(labBersih);
    });

    const isDark = document.body.classList.contains('dark-theme');
    const textColor = isDark ? '#f8fafc' : '#1e293b';
    const gridColor = isDark ? '#21262d' : '#e2e8f0';
    const chartLabels = months.length > 0 ? months : ['Belum Ada Data'];
    const pData = pendapatanData.length > 0 ? pendapatanData : [0];
    const kData = keuntunganData.length > 0 ? keuntunganData : [0];

    // In-place chart update untuk transisi data yang sangat halus tanpa redraw/flicker
    if(financialChartInstance) {
        financialChartInstance.data.labels = chartLabels;
        financialChartInstance.data.datasets[0].data = pData;
        financialChartInstance.data.datasets[1].data = kData;
        if(financialChartInstance.options && financialChartInstance.options.scales) {
            if(financialChartInstance.options.scales.x && financialChartInstance.options.scales.x.ticks) {
                financialChartInstance.options.scales.x.ticks.color = textColor;
            }
            if(financialChartInstance.options.scales.y) {
                if(financialChartInstance.options.scales.y.ticks) financialChartInstance.options.scales.y.ticks.color = textColor;
                if(financialChartInstance.options.scales.y.grid) financialChartInstance.options.scales.y.grid.color = gridColor;
            }
        }
        if(financialChartInstance.options && financialChartInstance.options.plugins && financialChartInstance.options.plugins.legend && financialChartInstance.options.plugins.legend.labels) {
            financialChartInstance.options.plugins.legend.labels.color = textColor;
        }
        financialChartInstance.update();
        return;
    }

    financialChartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: chartLabels,
            datasets: [
                {
                    label: 'Total Pendapatan',
                    data: pData,
                    backgroundColor: 'rgba(99, 102, 241, 0.82)',
                    borderColor: 'rgb(99, 102, 241)',
                    borderWidth: 1,
                    borderRadius: 8,
                    borderSkipped: false
                },
                {
                    label: 'Laba Bersih Final',
                    data: kData,
                    backgroundColor: 'rgba(16, 185, 129, 0.82)',
                    borderColor: 'rgb(16, 185, 129)',
                    borderWidth: 1,
                    borderRadius: 8,
                    borderSkipped: false
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: { color: textColor, font: { family: 'Poppins', size: 11 } }
                }
            },
            scales: {
                y: {
                    beginAtZero: true,
                    grid: { color: gridColor },
                    ticks: {
                        color: textColor,
                        font: { family: 'Poppins', size: 10 },
                        callback: function(value) { return 'Rp ' + value.toLocaleString(); }
                    }
                },
                x: {
                    grid: { display: false },
                    ticks: { color: textColor, font: { family: 'Poppins', size: 10 } }
                }
            }
        }
    });
}

async function exportActiveSheetToExcelLocal() {
    const list = transactionData[activeMonthSheet] || [];
    if (list.length === 0) return showNotification("Peringatan", "Sheet kosong.", "warning");
    const rows = list.map((t, idx) => ({
        "No": idx + 1, "Tanggal": t.date, "Pelanggan": t.customer, "Nama Barang": t.itemName, "Sumber/Batch": t.source === 'Repack' ? `Repack: ${t.batch}` : t.source,
        "Qty": t.qty, "Biaya Ops (Ongkir)": t.extraCost, "Keterangan Biaya (Note)": t.extraCostNote, "Total Modal": getEffectiveTrxModal(t), "Harga Jual /Pcs": t.sell, "Total Jual": t.totalSell, "Status": t.status, "Keuntungan": getEffectiveTrxProfit(t), "Notes Transaksi": t.notes
    }));
    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new(); XLSX.utils.book_append_sheet(wb, ws, activeMonthSheet);
    const buf = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    const blob = new Blob([buf], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `Data_Penjualan_${activeMonthSheet.replace(' ', '_')}.xlsx`;
    document.body.appendChild(a); a.click(); a.remove();
    showNotification("Sukses", "Data Excel berhasil diexport.", "success");
}

// ======================= BULK CHECKLIST MASTER PRODUK TO TRANSACTIONS ======================= //
let bulkOrderMasterCache = [];

function openBulkOrderModal() {
    const modal = document.getElementById('modal-bulk-order');
    if (!modal) return;

    // Prefill date with today or active form date
    const tDateInput = document.getElementById('t-date');
    const bulkDate = document.getElementById('bulk-date');
    if (bulkDate) {
        bulkDate.value = (tDateInput && tDateInput.value) ? tDateInput.value : getLocalDateStr();
    }

    // Populate Customers
    const custSelect = document.getElementById('bulk-customer');
    if (custSelect) {
        const tCustomer = document.getElementById('t-customer');
        const selectedCust = tCustomer ? tCustomer.value : '';
        custSelect.innerHTML = (customerData || []).map(c => `
            <option value="${escapeHtml(c.name)}" ${c.name === selectedCust ? 'selected' : ''}>${escapeHtml(c.name)}</option>
        `).join('');
    }

    // Populate Agents
    const agentSelect = document.getElementById('bulk-agent');
    if (agentSelect) {
        const tSource = document.getElementById('t-source');
        const selectedSource = tSource ? tSource.value : '';
        agentSelect.innerHTML = (agentData || []).map(a => `
            <option value="${a.id}" data-name="${escapeHtml(a.name)}" ${a.name === selectedSource ? 'selected' : ''}>${escapeHtml(a.name)}</option>
        `).join('');
    }

    // Reset search & default status
    const searchInput = document.getElementById('bulk-product-search');
    if (searchInput) searchInput.value = '';
    const bulkStatus = document.getElementById('bulk-status');
    if (bulkStatus) bulkStatus.value = 'Belum Lunas';

    openModalById('modal-bulk-order');
    renderBulkProductChecklist();
}

function closeBulkOrderModal() {
    closeModalById('modal-bulk-order');
}

function renderBulkProductChecklist() {
    const tbody = document.getElementById('bulk-products-tbody');
    const agentSelect = document.getElementById('bulk-agent');
    if (!tbody || !agentSelect) return;

    const selectedOption = agentSelect.options[agentSelect.selectedIndex];
    const selectedAgentName = selectedOption ? (selectedOption.getAttribute('data-name') || selectedOption.text) : '';
    const selectedAgentId = agentSelect.value;

    // Filter masterData for this agent
    const items = (masterData || []).filter(m => {
        if (m.agent_id && selectedAgentId) {
            return String(m.agent_id) === String(selectedAgentId);
        }
        return m.source === selectedAgentName || m.agent === selectedAgentName;
    });

    bulkOrderMasterCache = items.map(m => ({
        id: m.id,
        name: m.name,
        buy: Number(m.buy) || 0,
        sell: Number(m.sell) || 0,
        qty: 1,
        checked: false
    }));

    renderBulkTableRows();
}

function renderBulkTableRows() {
    const tbody = document.getElementById('bulk-products-tbody');
    if (!tbody) return;

    const searchInput = document.getElementById('bulk-product-search');
    const query = searchInput ? searchInput.value.toLowerCase().trim() : '';

    const filtered = bulkOrderMasterCache.filter(item => {
        if (!query) return true;
        return item.name.toLowerCase().includes(query);
    });

    if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" class="p-8 text-center opacity-60">Tidak ada produk ditemukan untuk agen ini.</td></tr>`;
        calculateBulkSummary();
        return;
    }

    tbody.innerHTML = filtered.map(item => {
        const subtotal = item.sell * item.qty;
        const rowBg = item.checked ? 'bg-indigo-50/70 dark:bg-indigo-950/30' : 'hover:bg-slate-50 dark:hover:bg-slate-800/40';
        return `
            <tr id="bulk-row-${item.id}" class="border-b border-inherit transition ${rowBg}">
                <td class="p-2.5 text-center">
                    <input type="checkbox" onchange="toggleBulkItemCheck('${item.id}', this.checked)" ${item.checked ? 'checked' : ''} class="bulk-item-check w-4 h-4 rounded cursor-pointer accent-indigo-600">
                </td>
                <td class="p-2.5 font-semibold text-slate-800 dark:text-slate-100">
                    ${escapeHtml(item.name)}
                </td>
                <td class="p-2.5 text-right tabular-nums opacity-70">
                    Rp ${item.buy.toLocaleString('id-ID')}
                </td>
                <td class="p-2.5 text-right">
                    <input type="text" inputmode="numeric" onchange="updateBulkItemSellPrice('${item.id}', this.value)" value="${item.sell.toLocaleString('id-ID')}" class="bulk-item-sell w-24 text-right px-2 py-1 theme-input border rounded-lg text-xs tabular-nums outline-none focus:border-indigo-500">
                </td>
                <td class="p-2.5 text-center">
                    <div class="inline-flex items-center border border-inherit rounded-lg overflow-hidden theme-input">
                        <button type="button" onclick="updateBulkItemQty('${item.id}', -1)" class="px-2 py-1 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold transition">-</button>
                        <input type="text" inputmode="numeric" onchange="setBulkItemQty('${item.id}', this.value)" value="${item.qty}" class="bulk-item-qty w-12 text-center bg-transparent border-none text-xs tabular-nums font-bold outline-none">
                        <button type="button" onclick="updateBulkItemQty('${item.id}', 1)" class="px-2 py-1 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold transition">+</button>
                    </div>
                </td>
                <td class="p-2.5 text-right font-bold text-slate-900 dark:text-white tabular-nums bulk-item-subtotal">
                    Rp ${subtotal.toLocaleString('id-ID')}
                </td>
            </tr>
        `;
    }).join('');

    calculateBulkSummary();
}

let _bulkSearchTimer = null;
function debouncedFilterBulkProductChecklist() {
    clearTimeout(_bulkSearchTimer);
    _bulkSearchTimer = setTimeout(() => {
        filterBulkProductChecklist();
    }, 150);
}

function filterBulkProductChecklist() {
    renderBulkTableRows();
}

function syncBulkRowDOM(item) {
    const tr = document.getElementById(`bulk-row-${item.id}`);
    if (!tr) return;
    const chk = tr.querySelector('.bulk-item-check');
    const qtyInput = tr.querySelector('.bulk-item-qty');
    const subtotalEl = tr.querySelector('.bulk-item-subtotal');
    if (chk) chk.checked = item.checked;
    if (qtyInput) qtyInput.value = item.qty;
    if (subtotalEl) subtotalEl.innerText = 'Rp ' + (item.sell * item.qty).toLocaleString('id-ID');
    if (item.checked) {
        tr.classList.add('bg-indigo-50/70', 'dark:bg-indigo-950/30');
    } else {
        tr.classList.remove('bg-indigo-50/70', 'dark:bg-indigo-950/30');
    }
}

function toggleBulkItemCheck(id, checked) {
    const item = bulkOrderMasterCache.find(x => String(x.id) === String(id));
    if (item) {
        item.checked = checked;
        syncBulkRowDOM(item);
        calculateBulkSummary();
    }
}

function updateBulkItemQty(id, delta) {
    const item = bulkOrderMasterCache.find(x => String(x.id) === String(id));
    if (item) {
        item.qty = Math.max(1, item.qty + delta);
        item.checked = true;
        syncBulkRowDOM(item);
        calculateBulkSummary();
    }
}

function setBulkItemQty(id, val) {
    const item = bulkOrderMasterCache.find(x => String(x.id) === String(id));
    if (item) {
        const cleanVal = String(val).replace(/\./g, '').replace(/,/g, '');
        item.qty = Math.max(1, parseInt(cleanVal, 10) || 1);
        item.checked = true;
        syncBulkRowDOM(item);
        calculateBulkSummary();
    }
}

function updateBulkItemSellPrice(id, val) {
    const item = bulkOrderMasterCache.find(x => String(x.id) === String(id));
    if (item) {
        const cleanVal = String(val).replace(/\./g, '').replace(/,/g, '');
        item.sell = Math.max(0, parseInt(cleanVal, 10) || 0);
        syncBulkRowDOM(item);
        calculateBulkSummary();
    }
}

function toggleSelectAllBulk(checked) {
    const searchInput = document.getElementById('bulk-product-search');
    const query = searchInput ? searchInput.value.toLowerCase().trim() : '';

    bulkOrderMasterCache.forEach(item => {
        if (!query || item.name.toLowerCase().includes(query)) {
            item.checked = checked;
        }
    });
    const masterCheck = document.getElementById('bulk-check-master');
    if (masterCheck) masterCheck.checked = checked;
    renderBulkTableRows();
}

function calculateBulkSummary() {
    const checkedItems = bulkOrderMasterCache.filter(x => x.checked);
    const totalPcs = checkedItems.reduce((acc, it) => acc + it.qty, 0);
    const totalModal = checkedItems.reduce((acc, it) => acc + (it.buy * it.qty), 0);
    const totalSell = checkedItems.reduce((acc, it) => acc + (it.sell * it.qty), 0);
    const totalProfit = totalSell - totalModal;

    const countEl = document.getElementById('bulk-summary-count');
    const totalEl = document.getElementById('bulk-summary-total');
    const profitEl = document.getElementById('bulk-summary-profit');
    const btnTextEl = document.getElementById('bulk-submit-btn-text');
    const submitBtn = document.getElementById('bulk-submit-btn');

    if (countEl) countEl.innerText = `${checkedItems.length} Produk (${totalPcs} pcs)`;
    if (totalEl) totalEl.innerText = 'Rp ' + totalSell.toLocaleString('id-ID');
    if (profitEl) profitEl.innerText = (totalProfit >= 0 ? '+' : '') + 'Rp ' + totalProfit.toLocaleString('id-ID');
    if (btnTextEl) btnTextEl.innerText = `Simpan ${checkedItems.length} Produk (Rp ${totalSell.toLocaleString('id-ID')})`;
    if (submitBtn) submitBtn.disabled = checkedItems.length === 0;

    const masterCheck = document.getElementById('bulk-check-master');
    if (masterCheck && bulkOrderMasterCache.length > 0) {
        masterCheck.checked = checkedItems.length === bulkOrderMasterCache.length;
        masterCheck.indeterminate = (checkedItems.length > 0 && checkedItems.length < bulkOrderMasterCache.length);
    }
}

async function saveBulkTransactions() {
    const checkedItems = bulkOrderMasterCache.filter(x => x.checked);
    if (checkedItems.length === 0) {
        return showNotification("Peringatan", "Pilih minimal 1 produk master terlebih dahulu.", "warning");
    }

    const date = document.getElementById('bulk-date').value;
    const customer = document.getElementById('bulk-customer').value;
    const agentSelect = document.getElementById('bulk-agent');
    const selectedOption = agentSelect ? agentSelect.options[agentSelect.selectedIndex] : null;
    const source = selectedOption ? (selectedOption.getAttribute('data-name') || selectedOption.text) : 'Master';
    const status = document.getElementById('bulk-status').value;

    if (!date || !customer || !source) {
        return showNotification("Validasi Gagal", "Mohon lengkapi tanggal, pelanggan, dan sumber agen.", "error");
    }

    // Validasi & potong stok master sebelum simpan
    const masterUpdates = [];
    for (const it of checkedItems) {
        const mItem = masterData.find(m => String(m.id) === String(it.id));
        if (mItem && mItem.stock_qty !== undefined) {
            if (mItem.stock_qty <= 0 || it.qty > mItem.stock_qty) {
                return showNotification("Stok Kurang", `Stok ${mItem.name} tidak mencukupi (Tersisa: ${Math.max(0, mItem.stock_qty)} pcs).`, "warning");
            }
        }
    }

    const parsedBulkDate = date ? new Date(date + 'T00:00:00') : new Date();
    const monthKey = (!isNaN(parsedBulkDate.getTime())) ? getCurrentMonthKey(parsedBulkDate) : (activeMonthSheet || getCurrentMonthKey(new Date()));
    if (!transactionData[monthKey]) transactionData[monthKey] = [];

    // 1. Cek atau Buat 1 Master Invoice Terpadu
    let existingInv = invoiceData.find(i => i.customer_name === customer && i.date === date);
    let invNumber;
    let isNewInvoice = false;
    const grandTotalSell = checkedItems.reduce((sum, it) => sum + (it.sell * it.qty), 0);

    if (existingInv) {
        invNumber = existingInv.invoice_number;
        existingInv.total_amount = (Number(existingInv.total_amount) || 0) + grandTotalSell;
        if (status === 'Belum Lunas') existingInv.status = 'Belum Lunas';
    } else {
        invNumber = generateInvoiceNumber(date);
        isNewInvoice = true;
        existingInv = {
            id: 'inv_' + Date.now(),
            invoice_number: invNumber,
            date: date,
            customer_name: customer,
            total_amount: grandTotalSell,
            status: status,
            notes: `Checklist ${checkedItems.length} item dari ${source}`
        };
        invoiceData.unshift(existingInv);
    }

    // 2. Simpan setiap item yang dicentang ke Buku Transaksi
    const newTrxList = [];
    const dbTrxRows = [];

    checkedItems.forEach(it => {
        const mItem = masterData.find(m => String(m.id) === String(it.id));
        if (mItem && mItem.stock_qty !== undefined) {
            mItem.stock_qty = Math.max(0, mItem.stock_qty - it.qty);
            masterUpdates.push({ id: mItem.id, deltaQty: -it.qty, newStockQty: mItem.stock_qty });
            if (typeof consumeMasterBatchesFefo === 'function') consumeMasterBatchesFefo(mItem.id, it.qty);
            if (typeof recordStockMovement === 'function') {
                recordStockMovement({
                    masterId: mItem.id, itemName: it.name, deltaQty: -it.qty, afterQty: mItem.stock_qty,
                    type: 'BULK_SALE', refNo: invNumber, notes: `Bulk Order ke ${customer}`
                });
            }
        }

        const totalModalComputed = it.buy * it.qty;
        const totalSellComputed = it.sell * it.qty;
        const netProfitItem = (totalSellComputed - totalModalComputed) / it.qty;
        const tempTrxId = 'trx_' + Date.now() + '_' + Math.floor(Math.random() * 10000);

        const trxData = {
            id: tempTrxId,
            monthKey: monthKey,
            date: date,
            customer: customer,
            itemName: it.name,
            source: source,
            qty: it.qty,
            batch: '-',
            buy: it.buy,
            extraCost: 0,
            extraCostNote: '',
            totalModal: totalModalComputed,
            sell: it.sell,
            totalSell: totalSellComputed,
            status: status,
            profitPerItem: netProfitItem,
            notes: `Invoice: ${invNumber}`
        };

        transactionData[monthKey].push(trxData);
        newTrxList.push(trxData);

        dbTrxRows.push({
            month_key: monthKey, date, customer, item_name: it.name, source, qty: it.qty, batch: '-',
            buy: it.buy, buy_price: it.buy, extra_cost: 0, extra_cost_note: '', total_modal: totalModalComputed,
            sell: it.sell, sell_price: it.sell, total_sell: totalSellComputed, status, profit: (netProfitItem * it.qty), profit_per_item: netProfitItem, notes: `Invoice: ${invNumber}`
        });
    });

    // 3. Simpan ke local cache & perbarui UI instan
    saveCacheToLocal();
    activeMonthSheet = monthKey;
    renderMonthTabs();
    updateDashboard();
    renderFinancialChart();
    if (masterUpdates.length > 0 && typeof renderMaster === 'function') renderMaster();
    renderInvoicesTable();
    renderTransactionsForActiveSheet();

    // 4. Sinkronisasi Outbox / Supabase
    dispatchMutation({
        type: 'INSERT_BULK_TRANSACTIONS',
        payload: {
            transactions: dbTrxRows,
            masterUpdates,
            invoice: {
                id: existingInv.id,
                invoice_number: invNumber,
                date: date,
                customer_name: customer,
                total_amount: existingInv.total_amount,
                status: existingInv.status,
                notes: existingInv.notes,
                isNew: isNewInvoice
            }
        }
    }, async () => {
        if (masterUpdates.length > 0) {
            await Promise.all(masterUpdates.map(u =>
                typeof syncMasterStockDeltaCloud === 'function'
                    ? syncMasterStockDeltaCloud(u.id, u.deltaQty, u.newStockQty)
                    : supabaseClient.from('master').update({ stock_qty: u.newStockQty }).eq('id', u.id)
            ));
        }
        if (dbTrxRows.length > 0) {
            const { data: insertedTrx, error: trxErr } = await supabaseClient.from('transactions').insert(dbTrxRows).select();
            if (trxErr) throw trxErr;
            if (insertedTrx && insertedTrx.length > 0 && typeof reconcileOfflineTransactionIds === 'function') {
                reconcileOfflineTransactionIds(insertedTrx);
            }
        }
        if (typeof syncInvoicePayloadToCloud === 'function') {
            await syncInvoicePayloadToCloud({
                id: existingInv.id,
                invoice_number: invNumber,
                date: date,
                customer_name: customer,
                total_amount: existingInv.total_amount,
                status: existingInv.status,
                notes: existingInv.notes,
                isNew: isNewInvoice
            });
        }
        saveCacheToLocal();
        renderTransactionsForActiveSheet();
        renderInvoicesTable();
    });

    logAuditActivity('TRANSACTION_BULK_CREATE', invNumber, `Input kilat ${checkedItems.length} produk untuk ${customer} (${source}) total Rp ${grandTotalSell.toLocaleString('id-ID')}`);
    showNotification("Sukses", `${checkedItems.length} produk berhasil ditambahkan ke Buku Transaksi dalam 1 Invoice (${invNumber}).`, "success");
    closeBulkOrderModal();
}

// ======================= KONSOLIDASI INVOICE HARIAN ======================= //
async function consolidateDailyInvoices() {
    const groupMap = (typeof Object.groupBy === 'function')
        ? Object.groupBy(invoiceData, inv => `${inv.customer_name}__${inv.date}`)
        : invoiceData.reduce((acc, inv) => {
            const key = `${inv.customer_name}__${inv.date}`;
            (acc[key] = acc[key] || []).push(inv);
            return acc;
        }, {});

    const duplicateGroups = Object.entries(groupMap).filter(([k, list]) => list && list.length > 1);

    if (duplicateGroups.length === 0) {
        return showNotification("Info", "Seluruh invoice harian sudah rapi (1 invoice per pelanggan per hari). Tidak ada invoice terpisah yang perlu digabung.", "info");
    }

    const totalInvoicesToMerge = duplicateGroups.reduce((acc, [k, list]) => acc + list.length, 0);

    showConfirmModal(
        "Konsolidasi Invoice Harian",
        `Ditemukan ${duplicateGroups.length} grup (${totalInvoicesToMerge} nota) yang memiliki pelanggan & tanggal yang sama. Apakah Anda ingin menggabungkannya menjadi 1 nota utuh per hari per pelanggan?`,
        async () => {
            let mergedCount = 0;
            const idsToDelete = [];

            const masterInvUpdates = [];

            duplicateGroups.forEach(([key, list]) => {
                const masterInv = list[0];
                let totalAmount = 0;
                let hasUnpaid = false;
                const secondaryInvNumbers = [];

                list.forEach((inv, idx) => {
                    totalAmount += (Number(inv.total_amount) || 0);
                    if (inv.status !== 'Lunas') hasUnpaid = true;
                    if (idx > 0) {
                        idsToDelete.push(inv.id);
                        if (inv.invoice_number) secondaryInvNumbers.push(inv.invoice_number);
                    }
                });

                masterInv.total_amount = totalAmount;
                masterInv.status = hasUnpaid ? 'Belum Lunas' : 'Lunas';
                mergedCount++;

                masterInvUpdates.push({
                    id: masterInv.id,
                    invoice_number: masterInv.invoice_number,
                    total_amount: masterInv.total_amount,
                    status: masterInv.status
                });

                // Update referensi nomor invoice di catatan transaksi
                for (let mk in transactionData) {
                    (transactionData[mk] || []).forEach(t => {
                        if (t.customer === masterInv.customer_name && t.date === masterInv.date) {
                            secondaryInvNumbers.forEach(oldNum => {
                                if (t.notes && t.notes.includes(oldNum)) {
                                    t.notes = t.notes.replace(oldNum, masterInv.invoice_number);
                                }
                            });
                        }
                    });
                }
            });

            invoiceData = invoiceData.filter(inv => !idsToDelete.includes(inv.id));

            saveCacheToLocal();
            renderInvoicesTable();
            updateDashboard();

            if (idsToDelete.length > 0 || masterInvUpdates.length > 0) {
                dispatchMutation({
                    type: 'CONSOLIDATE_DAILY_INVOICES',
                    payload: { idsToDelete, masterInvUpdates }
                }, async () => {
                    const cloudIdsToDelete = idsToDelete.filter(id => !String(id).startsWith('inv_'));
                    if (cloudIdsToDelete.length > 0) {
                        await supabaseClient.from('invoices').delete().in('id', cloudIdsToDelete);
                    }
                    for (const up of masterInvUpdates) {
                        const matchCol = (up.id && !String(up.id).startsWith('inv_')) ? 'id' : 'invoice_number';
                        const matchVal = matchCol === 'id' ? up.id : up.invoice_number;
                        await supabaseClient.from('invoices').update({
                            total_amount: up.total_amount,
                            status: up.status
                        }).eq(matchCol, matchVal);
                    }
                });
            }

            logAuditActivity('INVOICE_CONSOLIDATE', 'DAILY_MERGE', `Mengonsolidasikan ${totalInvoicesToMerge} nota menjadi ${duplicateGroups.length} invoice harian.`);
            showNotification("Berhasil", `Berhasil menggabungkan ${totalInvoicesToMerge} nota menjadi ${duplicateGroups.length} invoice harian terpadu!`, "success");
        }
    );
}

// =========================================================================
// PEMBAYARAN CICILAN / PARSIAL INVOICE & PENCARIAN ARSIP SERVER
// =========================================================================
function openInvoicePaymentModal(invId) {
    if (currentRole === 'view') return showNotification("Akses Ditolak", "Akun viewer tidak diizinkan mencatat pembayaran.", "error");
    const inv = invoiceData.find(i => String(i.id) === String(invId));
    if (!inv) return showNotification("Gagal", "Invoice tidak ditemukan.", "error");

    const totalAmt = Number(inv.total_amount) || 0;
    const paidAmt = inv.status === 'Lunas' ? totalAmt : (Number(inv.paid_amount) || 0);
    const remAmt = Math.max(0, totalAmt - paidAmt);

    document.getElementById('pay-inv-id').value = String(inv.id);
    document.getElementById('pay-inv-number').innerText = inv.invoice_number || '-';
    document.getElementById('pay-inv-cust').innerText = inv.customer_name || '-';
    document.getElementById('pay-inv-total').innerText = 'Rp ' + totalAmt.toLocaleString('id-ID');
    document.getElementById('pay-inv-paid').innerText = 'Rp ' + paidAmt.toLocaleString('id-ID');
    document.getElementById('pay-inv-remaining').innerText = 'Rp ' + remAmt.toLocaleString('id-ID');

    const amtInput = document.getElementById('pay-inv-amount');
    if (amtInput) amtInput.value = remAmt > 0 ? remAmt.toLocaleString('id-ID') : '';
    const dateInput = document.getElementById('pay-inv-date');
    if (dateInput) dateInput.value = typeof getLocalDateStr === 'function' ? getLocalDateStr() : new Date().toISOString().slice(0, 10);
    const noteInput = document.getElementById('pay-inv-notes');
    if (noteInput) noteInput.value = '';

    const histBody = document.getElementById('pay-inv-history-body');
    if (histBody) {
        const list = (typeof invoicePaymentsData !== 'undefined' ? invoicePaymentsData : [])
            .filter(p => p.invoice_number === inv.invoice_number || String(p.invoice_id) === String(inv.id));
        histBody.innerHTML = list.length === 0
            ? `<tr><td colspan="4" class="p-3 text-center opacity-60">Belum ada riwayat cicilan tercatat untuk nota ini.</td></tr>`
            : list.map(p => `
                <tr class="hover:bg-slate-50/50">
                    <td class="p-2 border border-inherit font-mono">${escapeHtml(p.date)}</td>
                    <td class="p-2 border border-inherit font-bold text-emerald-600">Rp ${(Number(p.amount) || 0).toLocaleString('id-ID')}</td>
                    <td class="p-2 border border-inherit">${escapeHtml(p.method || 'Transfer')}</td>
                    <td class="p-2 border border-inherit opacity-80">${escapeHtml(p.notes || '-')}</td>
                </tr>`).join('');
    }

    openModalById('modal-invoice-payment');
}

function closeInvoicePaymentModal() {
    closeModalById('modal-invoice-payment');
}

async function saveInvoicePayment(e) {
    if (e) e.preventDefault();
    if (currentRole === 'view') return showNotification("Akses Ditolak", "Akun viewer tidak diizinkan.", "error");

    const invId = document.getElementById('pay-inv-id')?.value;
    const inv = invoiceData.find(i => String(i.id) === String(invId));
    if (!inv) return showNotification("Gagal", "Invoice tidak ditemukan.", "error");

    const amount = getCleanNumber('pay-inv-amount');
    const date = document.getElementById('pay-inv-date')?.value || getLocalDateStr();
    const method = document.getElementById('pay-inv-method')?.value || 'Transfer';
    const notes = document.getElementById('pay-inv-notes')?.value.trim() || '-';

    if (amount <= 0) {
        return showNotification("Validasi Gagal", "Nominal pembayaran harus lebih dari Rp 0.", "warning");
    }

    const totalAmt = Number(inv.total_amount) || 0;
    const prevPaid = inv.status === 'Lunas' ? totalAmt : (Number(inv.paid_amount) || 0);
    const newPaid = Math.min(totalAmt, prevPaid + amount);
    const newStatus = newPaid >= totalAmt ? 'Lunas' : 'Sebagian';

    inv.paid_amount = newPaid;
    inv.status = newStatus;

    const payRec = {
        id: 'pay_' + Date.now(),
        invoice_id: (!String(inv.id).startsWith('inv_')) ? Number(inv.id) : null,
        invoice_number: inv.invoice_number,
        customer_name: inv.customer_name,
        date,
        amount,
        method,
        notes,
        operator: currentUser || 'system'
    };
    if (typeof invoicePaymentsData !== 'undefined' && Array.isArray(invoicePaymentsData)) {
        invoicePaymentsData.unshift(payRec);
    }

    if (newStatus === 'Lunas') {
        getAllTransactions().forEach(t => {
            const isMatch = (t.customer === inv.customer_name && t.date === inv.date) || (inv.invoice_number && t.notes && t.notes.includes(inv.invoice_number));
            if (isMatch && t.status !== 'Lunas') t.status = 'Lunas';
        });
    }

    saveCacheToLocal();
    renderInvoicesTable();
    renderTransactionsForActiveSheet();
    updateDashboard();
    renderFinancialChart();
    if (typeof renderCustomer === 'function') renderCustomer();
    closeInvoicePaymentModal();

    logAuditActivity(
        newStatus === 'Lunas' ? 'INVOICE_PAID' : 'INVOICE_PARTIAL_PAY',
        inv.invoice_number,
        `Pembayaran ${method} Rp ${amount.toLocaleString('id-ID')} (${newStatus} • Total terbayar Rp ${newPaid.toLocaleString('id-ID')})`
    );
    showNotification("Sukses", newStatus === 'Lunas' ? `Invoice ${inv.invoice_number} resmi LUNAS!` : `Cicilan Rp ${amount.toLocaleString('id-ID')} tercatat!`, "success");

    const cloudPay = {
        invoice_id: payRec.invoice_id,
        invoice_number: inv.invoice_number,
        customer_name: inv.customer_name,
        date,
        amount,
        method,
        notes,
        operator: payRec.operator
    };
    dispatchMutation({
        type: 'UPDATE_INVOICE_PAYMENT',
        payload: {
            invId: inv.id,
            invoiceNumber: inv.invoice_number,
            status: newStatus,
            paidAmount: newPaid,
            paymentRecord: cloudPay,
            customerName: inv.customer_name,
            date: inv.date
        }
    }, async () => {
        try { await supabaseClient.from('invoice_payments').insert([cloudPay]); } catch (err) {}
        const matchCol = (inv.id && !String(inv.id).startsWith('inv_')) ? 'id' : 'invoice_number';
        const matchVal = matchCol === 'id' ? inv.id : inv.invoice_number;
        const { error } = await supabaseClient.from('invoices').update({ status: newStatus, paid_amount: newPaid }).eq(matchCol, matchVal);
        if (error) await supabaseClient.from('invoices').update({ status: newStatus }).eq(matchCol, matchVal);
        if (newStatus === 'Lunas') {
            await supabaseClient.from('transactions').update({ status: 'Lunas' }).eq('customer', inv.customer_name).eq('date', inv.date);
        }
    });
}

let _serverArchivePage = 1;
function openServerArchiveSearchModal() {
    _serverArchivePage = 1;
    const inp = document.getElementById('server-archive-query');
    if (inp) inp.value = document.getElementById('quick-search')?.value || '';
    openModalById('modal-server-archive');
    runServerArchiveSearch(1);
}

function closeServerArchiveSearchModal() {
    closeModalById('modal-server-archive');
}

async function runServerArchiveSearch(page = 1) {
    _serverArchivePage = Math.max(1, page);
    const q = document.getElementById('server-archive-query')?.value || '';
    const mk = document.getElementById('server-archive-month')?.value || 'all';
    const tbody = document.getElementById('server-archive-body');
    const infoEl = document.getElementById('server-archive-info');
    if (!tbody) return;
    tbody.innerHTML = `<tr><td colspan="6" class="p-6 text-center opacity-70"><i class="fa-solid fa-circle-notch fa-spin mr-1"></i> Mengambil data terpaginasi dari server...</td></tr>`;

    if (typeof fetchServerPaginatedTransactions !== 'function') {
        tbody.innerHTML = `<tr><td colspan="6" class="p-4 text-center text-rose-500">Gateway server pagination tidak tersedia.</td></tr>`;
        return;
    }

    const res = await fetchServerPaginatedTransactions({ page: _serverArchivePage, pageSize: 25, monthKey: mk, search: q });
    if (!res || !res.success) {
        tbody.innerHTML = `<tr><td colspan="6" class="p-4 text-center text-rose-500">Gagal memuat dari server: ${escapeHtml(res?.error || 'Offline')}</td></tr>`;
        return;
    }

    if (infoEl) {
        infoEl.innerText = `Halaman ${res.page} / ${Math.max(1, res.totalPages || 1)} (${res.totalCount} total transaksi)`;
    }

    if (!res.data || res.data.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" class="p-6 text-center opacity-60">Tidak ada transaksi cocok di arsip server.</td></tr>`;
        return;
    }

    const isSuperAdmin = currentRole === 'super_admin';
    tbody.innerHTML = res.data.map(t => `
        <tr class="hover:bg-slate-50/50">
            <td class="p-2 border border-inherit font-mono text-[11px]">${escapeHtml(t.date)}<span class="block text-[10px] opacity-60">${escapeHtml(t.monthKey || '')}</span></td>
            <td class="p-2 border border-inherit font-semibold">${escapeHtml(t.customer)}</td>
            <td class="p-2 border border-inherit">${escapeHtml(t.itemName)} <span class="text-[10px] opacity-60">(${t.qty}x)</span></td>
            <td class="p-2 border border-inherit font-mono text-right">Rp ${(Number(t.totalSell) || 0).toLocaleString('id-ID')}</td>
            <td class="p-2 border border-inherit text-center">${escapeHtml(t.status)}</td>
            <td class="p-2 border border-inherit font-mono text-right">${isSuperAdmin ? 'Rp ' + (Number(t.profit) || 0).toLocaleString('id-ID') : '-'}</td>
        </tr>`).join('');
}

if (typeof window !== 'undefined') {
    window.getInvoiceRemainingAmount = getInvoiceRemainingAmount;
    window.openInvoicePaymentModal = openInvoicePaymentModal;
    window.closeInvoicePaymentModal = closeInvoicePaymentModal;
    window.saveInvoicePayment = saveInvoicePayment;
    window.openServerArchiveSearchModal = openServerArchiveSearchModal;
    window.closeServerArchiveSearchModal = closeServerArchiveSearchModal;
    window.runServerArchiveSearch = runServerArchiveSearch;
}


// --- [MODULE: 12-reports.js] ---
// ==========================================================
// 10. MODUL LAPORAN BISNIS & ANALITIK (CLEAN ERP REPORTS)
// ==========================================================
let currentReportRange = '30days';
let currentReportSubtab = 'pnl';
let customReportFrom = '';
let customReportTo = '';

function switchReportSubtab(subtabId) {
    currentReportSubtab = subtabId;
    document.querySelectorAll('.rep-subtab-panel').forEach(el => el.classList.add('hidden'));
    document.querySelectorAll('.rep-sub-btn').forEach(btn => {
        btn.className = "rep-sub-btn px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-2 transition opacity-70 hover:opacity-100 border border-transparent";
    });

    const targetPanel = document.getElementById('rep-subtab-' + subtabId);
    if (targetPanel) targetPanel.classList.remove('hidden');

    const activeBtn = document.getElementById('rep-sub-btn-' + subtabId);
    if (activeBtn) {
        activeBtn.className = "rep-sub-btn active px-3.5 py-1.5 rounded-xl text-xs font-semibold flex items-center gap-2 transition bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400 border border-indigo-200 dark:border-indigo-800";
    }

    // Update active label in export dropdown
    const labelMap = {
        'pnl': 'Laba Rugi',
        'sales': 'Penjualan',
        'receivables': 'Rekap Piutang',
        'inventory': 'Valuasi Stok'
    };
    const dropLabel = document.getElementById('dropdown-active-tab-label');
    if (dropLabel) dropLabel.innerText = labelMap[subtabId] || 'Laba Rugi';
}

function setReportDateRange(rangeType) {
    currentReportRange = rangeType;
    document.querySelectorAll('.report-preset-btn').forEach(btn => {
        btn.className = "report-preset-btn px-3 py-1.5 rounded-lg border font-medium text-xs transition opacity-70 hover:opacity-100";
    });
    const activeBtn = document.getElementById('btn-rep-' + rangeType);
    if (activeBtn) {
        activeBtn.className = "report-preset-btn px-3 py-1.5 rounded-lg border font-medium text-xs transition bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400 border-indigo-200 dark:border-indigo-800";
    }

    const fromInput = document.getElementById('rep-date-from');
    const toInput = document.getElementById('rep-date-to');
    if (fromInput) fromInput.value = '';
    if (toInput) toInput.value = '';
    customReportFrom = '';
    customReportTo = '';

    renderReports();
}

function onReportCustomDateChange() {
    const fromVal = document.getElementById('rep-date-from').value;
    const toVal = document.getElementById('rep-date-to').value;
    if (fromVal && toVal) {
        currentReportRange = 'custom';
        customReportFrom = fromVal;
        customReportTo = toVal;
        document.querySelectorAll('.report-preset-btn').forEach(btn => {
            btn.className = "report-preset-btn px-3 py-1.5 rounded-lg border font-medium text-xs transition opacity-70 hover:opacity-100";
        });
        renderReports();
    }
}

function getFilteredReportData() {
    const now = new Date();
    let fromDate = null;
    let toDate = new Date();
    let periodLabel = "";

    if (currentReportRange === '30days') {
        fromDate = new Date();
        fromDate.setDate(now.getDate() - 30);
        periodLabel = "30 Hari Terakhir";
    } else if (currentReportRange === 'this_month') {
        fromDate = new Date(now.getFullYear(), now.getMonth(), 1);
        periodLabel = "Bulan Ini (" + getCurrentMonthKey(now) + ")";
    } else if (currentReportRange === 'last_month') {
        fromDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        toDate = new Date(now.getFullYear(), now.getMonth(), 0);
        periodLabel = "Bulan Lalu (" + getCurrentMonthKey(fromDate) + ")";
    } else if (currentReportRange === 'this_year') {
        fromDate = new Date(now.getFullYear(), 0, 1);
        periodLabel = "Tahun " + now.getFullYear();
    } else if (currentReportRange === 'custom' && customReportFrom && customReportTo) {
        fromDate = new Date(customReportFrom);
        toDate = new Date(customReportTo);
        periodLabel = customReportFrom + " s/d " + customReportTo;
    } else {
        fromDate = new Date(2020, 0, 1);
        periodLabel = "Semua Data";
    }

    const fStr = (currentReportRange === 'custom' && customReportFrom) ? customReportFrom : (fromDate ? getLocalDateStr(fromDate) : '2020-01-01');
    const tStr = (currentReportRange === 'custom' && customReportTo) ? customReportTo : (toDate ? getLocalDateStr(toDate) : '2099-12-31');

    const allTrx = getAllTransactions();

    const filteredTrx = allTrx.filter(t => {
        if (!t.date) return false;
        return t.date >= fStr && t.date <= tStr;
    });

    const filteredExpenses = (expenseData || []).filter(e => {
        if (!e.date) return false;
        return e.date >= fStr && e.date <= tStr;
    });

    return {
        transactions: filteredTrx,
        expenses: filteredExpenses,
        allTransactions: allTrx,
        fromDate: fStr,
        toDate: tStr,
        periodLabel: periodLabel
    };
}

function renderReports() {
    const data = getFilteredReportData();
    renderReportPnL(data);
    renderReportSales(data);
    renderReportReceivables(data);
    renderReportInventory();
}

function renderReportPnL(data) {
    const totalRev = data.transactions.reduce((acc, t) => acc + (t.totalSell || 0), 0);
    const paidRev = data.transactions.filter(t => t.status === 'Lunas').reduce((acc, t) => acc + (t.totalSell || 0), 0);
    const unpaidRev = totalRev - paidRev;
    const totalCOGS = data.transactions.reduce((acc, t) => acc + (typeof getEffectiveTrxModal === 'function' ? getEffectiveTrxModal(t) : (t.totalModal || 0)), 0);
    const grossProfit = totalRev - totalCOGS;
    const grossMargin = totalRev > 0 ? (grossProfit / totalRev) * 100 : 0;

    const totalExp = data.expenses.reduce((acc, e) => acc + (e.amount || 0), 0);
    const netProfit = grossProfit - totalExp;
    const netMargin = totalRev > 0 ? (netProfit / totalRev) * 100 : 0;

    // Stat Cards
    document.getElementById('rep-pnl-revenue').innerText = "Rp " + totalRev.toLocaleString('id-ID');
    document.getElementById('rep-pnl-revenue-sub').innerText = `${data.transactions.length} transaksi • Akrual (Kas Lunas: Rp ${paidRev.toLocaleString('id-ID')})`;
    document.getElementById('rep-pnl-cogs').innerText = "Rp " + totalCOGS.toLocaleString('id-ID');
    document.getElementById('rep-pnl-gross').innerText = "Rp " + grossProfit.toLocaleString('id-ID');
    document.getElementById('rep-pnl-gross-margin').innerText = `Margin Kotor: ${grossMargin.toFixed(1)}%`;

    const netEl = document.getElementById('rep-pnl-net');
    netEl.innerText = "Rp " + netProfit.toLocaleString('id-ID');
    netEl.className = "text-xl font-bold " + (netProfit >= 0 ? "text-emerald-600 dark:text-emerald-400" : "text-rose-600 dark:text-rose-400");
    document.getElementById('rep-pnl-net-margin').innerText = `Margin Bersih: ${netMargin.toFixed(1)}%`;

    document.getElementById('rep-pnl-period-label').innerText = "Periode: " + data.periodLabel;

    // Detailed Breakdown Table
    const tbody = document.getElementById('rep-pnl-statement-body');
    if (!tbody) return;

    let rows = `
        <tr class="font-semibold bg-slate-50/50 dark:bg-slate-900/30">
            <td class="p-3 font-bold text-slate-800 dark:text-slate-100" colspan="3">1. PENDAPATAN OPERASIONAL</td>
        </tr>
        <tr>
            <td class="p-3 pl-6">Penjualan Lunas</td>
            <td class="p-3 text-right font-medium text-emerald-600">Rp ${paidRev.toLocaleString('id-ID')}</td>
            <td class="p-3 text-right opacity-60">${totalRev > 0 ? ((paidRev / totalRev) * 100).toFixed(1) : '0'}%</td>
        </tr>
        <tr>
            <td class="p-3 pl-6">Penjualan Tempo / Belum Lunas</td>
            <td class="p-3 text-right font-medium text-amber-600">Rp ${unpaidRev.toLocaleString('id-ID')}</td>
            <td class="p-3 text-right opacity-60">${totalRev > 0 ? ((unpaidRev / totalRev) * 100).toFixed(1) : '0'}%</td>
        </tr>
        <tr class="font-bold border-t border-inherit">
            <td class="p-3 pl-6 text-indigo-600">Total Pendapatan Bersih</td>
            <td class="p-3 text-right font-bold text-indigo-600">Rp ${totalRev.toLocaleString('id-ID')}</td>
            <td class="p-3 text-right font-bold text-indigo-600">100.0%</td>
        </tr>

        <tr class="font-semibold bg-slate-50/50 dark:bg-slate-900/30">
            <td class="p-3 font-bold text-slate-800 dark:text-slate-100" colspan="3">2. HARGA POKOK PENJUALAN (HPP)</td>
        </tr>
        <tr>
            <td class="p-3 pl-6">Modal Pembelian & Bahan Baku Repack</td>
            <td class="p-3 text-right font-medium text-rose-500">Rp ${totalCOGS.toLocaleString('id-ID')}</td>
            <td class="p-3 text-right opacity-60">${totalRev > 0 ? ((totalCOGS / totalRev) * 100).toFixed(1) : '0'}%</td>
        </tr>
        <tr class="font-bold border-t border-inherit">
            <td class="p-3 pl-6 text-slate-800 dark:text-slate-200">Total HPP</td>
            <td class="p-3 text-right font-bold text-rose-500">Rp ${totalCOGS.toLocaleString('id-ID')}</td>
            <td class="p-3 text-right font-bold opacity-70">${totalRev > 0 ? ((totalCOGS / totalRev) * 100).toFixed(1) : '0'}%</td>
        </tr>

        <tr class="font-bold bg-indigo-50/60 dark:bg-indigo-950/40 text-slate-900 dark:text-white border-y border-indigo-200 dark:border-indigo-800">
            <td class="p-3 text-indigo-700 dark:text-indigo-300">LABA KOTOR (GROSS PROFIT)</td>
            <td class="p-3 text-right font-bold text-indigo-700 dark:text-indigo-300">Rp ${grossProfit.toLocaleString('id-ID')}</td>
            <td class="p-3 text-right font-bold text-indigo-700 dark:text-indigo-300">${grossMargin.toFixed(1)}%</td>
        </tr>

        <tr class="font-semibold bg-slate-50/50 dark:bg-slate-900/30">
            <td class="p-3 font-bold text-slate-800 dark:text-slate-100" colspan="3">3. BEBAN OPERASIONAL (EXPENSES)</td>
        </tr>
    `;

    if (data.expenses.length === 0) {
        rows += `
            <tr>
                <td class="p-3 pl-6 opacity-60 italic" colspan="3">Tidak ada pengeluaran operasional tercatat pada periode ini.</td>
            </tr>
        `;
    } else {
        data.expenses.forEach(e => {
            const ratio = totalRev > 0 ? ((e.amount / totalRev) * 100).toFixed(1) : '0';
            rows += `
                <tr>
                    <td class="p-2.5 pl-6">${escapeHtml(e.description || '')} <span class="text-[10px] opacity-50">(${escapeHtml(e.date || '')})</span></td>
                    <td class="p-2.5 text-right font-mono opacity-80">Rp ${(e.amount || 0).toLocaleString('id-ID')}</td>
                    <td class="p-2.5 text-right opacity-60">${ratio}%</td>
                </tr>
            `;
        });
    }

    rows += `
        <tr class="font-bold border-t border-inherit">
            <td class="p-3 pl-6 text-slate-800 dark:text-slate-200">Total Beban Operasional</td>
            <td class="p-3 text-right font-bold text-rose-500">Rp ${totalExp.toLocaleString('id-ID')}</td>
            <td class="p-3 text-right font-bold opacity-70">${totalRev > 0 ? ((totalExp / totalRev) * 100).toFixed(1) : '0'}%</td>
        </tr>

        <tr class="font-bold text-sm bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border-t-2 border-emerald-400">
            <td class="p-3.5">LABA BERSIH OPERASIONAL (NET PROFIT)</td>
            <td class="p-3.5 text-right font-bold text-base ${netProfit >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}">Rp ${netProfit.toLocaleString('id-ID')}</td>
            <td class="p-3.5 text-right font-bold">${netMargin.toFixed(1)}%</td>
        </tr>
    `;

    tbody.innerHTML = rows;
}

function renderReportSales(data) {
    const totalVolume = data.transactions.reduce((acc, t) => acc + (t.qty || 0), 0);
    const totalRev = data.transactions.reduce((acc, t) => acc + (t.totalSell || 0), 0);
    const aov = data.transactions.length > 0 ? Math.round(totalRev / data.transactions.length) : 0;

    document.getElementById('rep-sales-volume').innerText = totalVolume.toLocaleString('id-ID') + " pcs";
    document.getElementById('rep-sales-aov').innerText = "Rp " + aov.toLocaleString('id-ID');

    // Aggregate by Product
    const productMap = {};
    data.transactions.forEach(t => {
        const key = t.itemName || 'Lainnya';
        if (!productMap[key]) {
            productMap[key] = { name: key, qty: 0, omzet: 0, modal: 0 };
        }
        productMap[key].qty += (t.qty || 0);
        productMap[key].omzet += (t.totalSell || 0);
        productMap[key].modal += (typeof getEffectiveTrxModal === 'function' ? getEffectiveTrxModal(t) : (t.totalModal || 0));
    });

    const products = Object.values(productMap).sort((a, b) => b.qty - a.qty);
    document.getElementById('rep-sales-top-product').innerText = products.length > 0 ? `${products[0].name} (${products[0].qty} pcs)` : '-';

    const prodBody = document.getElementById('rep-top-products-body');
    if (prodBody) {
        if (products.length === 0) {
            prodBody.innerHTML = `<tr><td colspan="4" class="p-4 text-center opacity-50">Belum ada transaksi di periode ini.</td></tr>`;
        } else {
            prodBody.innerHTML = products.map((p, idx) => {
                const profit = p.omzet - p.modal;
                const margin = p.omzet > 0 ? ((profit / p.omzet) * 100).toFixed(1) : 0;
                return `
                    <tr class="hover:bg-slate-50/50 dark:hover:bg-slate-900/30">
                        <td class="p-2.5 font-medium flex items-center gap-2">
                            <span class="w-5 h-5 rounded-full text-[10px] font-bold flex items-center justify-center ${idx < 3 ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/50 dark:text-indigo-300' : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'}">${idx + 1}</span>
                            <span>${escapeHtml(p.name)}</span>
                        </td>
                        <td class="p-2.5 text-center font-bold font-mono">${p.qty}</td>
                        <td class="p-2.5 text-right font-medium">Rp ${p.omzet.toLocaleString('id-ID')}</td>
                        <td class="p-2.5 text-right font-semibold text-emerald-600 dark:text-emerald-400">${margin}%</td>
                    </tr>
                `;
            }).join('');
        }
    }

    // Aggregate by Customer
    const custMap = {};
    data.transactions.forEach(t => {
        const key = t.customer || 'Umum';
        if (!custMap[key]) {
            custMap[key] = { name: key, count: 0, omzet: 0, unpaid: 0 };
        }
        custMap[key].count++;
        custMap[key].omzet += (t.totalSell || 0);
        if (t.status !== 'Lunas') custMap[key].unpaid += (t.totalSell || 0);
    });

    const customers = Object.values(custMap).sort((a, b) => b.omzet - a.omzet);
    const custBody = document.getElementById('rep-top-customers-body');
    if (custBody) {
        if (customers.length === 0) {
            custBody.innerHTML = `<tr><td colspan="4" class="p-4 text-center opacity-50">Belum ada transaksi di periode ini.</td></tr>`;
        } else {
            custBody.innerHTML = customers.map(c => {
                const statusBadge = c.unpaid > 0 ? 
                    `<span class="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">Ada Piutang</span>` : 
                    `<span class="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">Tertib</span>`;
                return `
                    <tr class="hover:bg-slate-50/50 dark:hover:bg-slate-900/30">
                        <td class="p-2.5 font-medium">${escapeHtml(c.name)}</td>
                        <td class="p-2.5 text-center font-mono">${c.count} trx</td>
                        <td class="p-2.5 text-right font-medium">Rp ${c.omzet.toLocaleString('id-ID')}</td>
                        <td class="p-2.5 text-center">${statusBadge}</td>
                    </tr>
                `;
            }).join('');
        }
    }
}

function renderReportReceivables(data) {
    // Unpaid invoices / transactions across all data
    const custReceivables = {};
    let totalUnpaidAmount = 0;
    let totalUnpaidTrx = 0;
    const custLookupMap = new Map();
    customerData.forEach(c => { if (c && c.name) custLookupMap.set(c.name.toLowerCase(), c); });

    data.allTransactions.forEach(t => {
        if (t.status !== 'Lunas') {
            const key = t.customer || 'Umum';
            if (!custReceivables[key]) {
                const foundCust = custLookupMap.get(key.toLowerCase());
                custReceivables[key] = {
                    name: key,
                    phone: foundCust ? foundCust.phone : '-',
                    total: 0,
                    count: 0,
                    lastDate: t.date
                };
            }
            custReceivables[key].total += (t.totalSell || 0);
            custReceivables[key].count++;
            if (t.date > custReceivables[key].lastDate) {
                custReceivables[key].lastDate = t.date;
            }
            totalUnpaidAmount += (t.totalSell || 0);
            totalUnpaidTrx++;
        }
    });

    const list = Object.values(custReceivables).sort((a, b) => b.total - a.total);

    document.getElementById('rep-rec-total').innerText = "Rp " + totalUnpaidAmount.toLocaleString('id-ID');
    document.getElementById('rep-rec-cust-count').innerText = list.length + " Toko Mitra";
    document.getElementById('rep-rec-inv-count').innerText = totalUnpaidTrx + " Nota";

    const tbody = document.getElementById('rep-receivables-body');
    if (!tbody) return;

    if (list.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6" class="p-6 text-center text-emerald-600 font-medium">Semua transaksi lunas. Tidak ada piutang tertunggak!</td></tr>`;
        return;
    }

    tbody.innerHTML = list.map(item => {
        const cleanPhone = normalizeWaPhone(item.phone);
        const waBtn = cleanPhone ? `
            <button onclick="sendReportWhatsApp('${cleanPhone}', decodeURIComponent('${encodeURIComponent(item.name || '').replace(/'/g, "%27")}'), ${item.total}, ${item.count})" class="theme-input px-2.5 py-1 rounded-lg border text-xs font-semibold hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-300 transition flex items-center gap-1 mx-auto">
                <i class="fa-brands fa-whatsapp text-emerald-600"></i> Pengingat WA
            </button>
        ` : `<span class="opacity-40 text-[10px]">No WA kosong</span>`;

        return `
            <tr class="hover:bg-slate-50/50 dark:hover:bg-slate-900/30">
                <td class="p-3 font-semibold text-slate-800 dark:text-slate-100">${escapeHtml(item.name)}</td>
                <td class="p-3 font-mono opacity-70">${escapeHtml(item.phone || '-')}</td>
                <td class="p-3 text-center font-bold text-amber-600 font-mono">${item.count}</td>
                <td class="p-3 text-right font-bold text-rose-500 font-mono">Rp ${item.total.toLocaleString('id-ID')}</td>
                <td class="p-3 font-mono opacity-60 text-xs">${escapeHtml(item.lastDate || '-')}</td>
                <td class="p-3 text-center">${waBtn}</td>
            </tr>
        `;
    }).join('');
}

function sendReportWhatsApp(phone, custName, amount, count) {
    const formattedPhone = normalizeWaPhone(phone);
    const message = encodeURIComponent(
        `Halo ${custName},\n\nKami dari SnackLoop ERP ingin mengonfirmasi bahwa terdapat ${count} nota transaksi yang belum lunas dengan total sebesar Rp ${amount.toLocaleString('id-ID')}.\n\nMohon informasi estimasi pembayarannya ya. Terima kasih banyak atas kerjasamanya!`
    );
    window.open(`https://wa.me/${formattedPhone}?text=${message}`, '_blank');
}

function renderReportInventory() {
    let totalValuation = 0;
    let totalQty = 0;
    let potentialRev = 0;
    let lowCount = 0;

    // 1. Valuasi Repack
    repackData.forEach(r => {
        const rem = Number(r.remaining_qty || 0);
        const modal = Number(r.modal_per_pcs || 0);
        const sell = Number(r.sell_target || 0);

        totalValuation += (rem * modal);
        totalQty += rem;
        potentialRev += (rem * sell);
        if (rem > 0 && rem < 10) lowCount++;
    });

    // 2. Valuasi Produk Master (Supplier Goods)
    masterData.forEach(m => {
        const rem = Number(m.stock_qty || 0);
        const modal = Number(m.buy || 0);
        const sell = Number(m.sell || 0);
        const minStock = Number(m.min_stock || 5);

        totalValuation += (rem * modal);
        totalQty += rem;
        potentialRev += (rem * sell);
        if (rem > 0 && rem <= minStock) lowCount++;
    });

    const valEl = document.getElementById('rep-inv-valuation');
    if (valEl) valEl.innerText = "Rp " + totalValuation.toLocaleString('id-ID');
    const qtyEl = document.getElementById('rep-inv-total-qty');
    if (qtyEl) qtyEl.innerText = totalQty.toLocaleString('id-ID') + " pcs";
    const revEl = document.getElementById('rep-inv-potential-rev');
    if (revEl) revEl.innerText = "Rp " + potentialRev.toLocaleString('id-ID');
    const lowEl = document.getElementById('rep-inv-low-count');
    if (lowEl) lowEl.innerText = lowCount + " Produk/Batch";
    const batchEl = document.getElementById('rep-inv-batch-count');
    if (batchEl) batchEl.innerText = `${repackData.length} batch repack, ${masterData.length} master supplier`;

    const tbody = document.getElementById('rep-inventory-body');
    if (!tbody) return;

    if (repackData.length === 0 && masterData.length === 0) {
        tbody.innerHTML = `<tr><td colspan="7" class="p-6 text-center opacity-50">Belum ada batch repack di gudang.</td></tr>`;
        return;
    }

    const repackRows = repackData.map(r => {
        const rem = Number(r.remaining_qty || 0);
        const modal = Number(r.modal_per_pcs || 0);
        const sell = Number(r.sell_target || 0);
        const assetValue = rem * modal;

        let statusBadge = "";
        if (rem <= 0) {
            statusBadge = `<span class="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">Habis</span>`;
        } else if (rem < 10) {
            statusBadge = `<span class="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">Menipis</span>`;
        } else {
            statusBadge = `<span class="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">Aman</span>`;
        }

        return `
            <tr class="hover:bg-slate-50/50 dark:hover:bg-slate-900/30">
                <td class="p-3 font-mono text-indigo-500 font-bold">${escapeHtml(r.id || '')} <br><span class="text-[10px] opacity-60 text-slate-500">${escapeHtml(r.date || '-')}</span></td>
                <td class="p-3 font-medium">${escapeHtml(r.name || '')} <span class="text-[10px] opacity-60 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 px-1 rounded ml-1 font-semibold">Repack</span></td>
                <td class="p-3 text-right font-mono opacity-80">Rp ${modal.toLocaleString('id-ID')}</td>
                <td class="p-3 text-right font-mono font-medium text-emerald-600">Rp ${sell.toLocaleString('id-ID')}</td>
                <td class="p-3 text-center font-bold font-mono">${rem} / ${r.initial_qty || rem}</td>
                <td class="p-3 text-right font-bold font-mono">Rp ${assetValue.toLocaleString('id-ID')}</td>
                <td class="p-3 text-center">${statusBadge}</td>
            </tr>
        `;
    });

    const masterRows = masterData.map(m => {
        const rem = Number(m.stock_qty || 0);
        const modal = Number(m.buy || 0);
        const sell = Number(m.sell || 0);
        const assetValue = rem * modal;
        const minStock = Number(m.min_stock || 5);

        let statusBadge = "";
        if (rem <= 0) {
            statusBadge = `<span class="px-2 py-0.5 rounded text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">Habis (0)</span>`;
        } else if (rem <= minStock) {
            statusBadge = `<span class="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">Menipis</span>`;
        } else {
            statusBadge = `<span class="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">Aman</span>`;
        }

        return `
            <tr class="hover:bg-slate-50/50 dark:hover:bg-slate-900/30">
                <td class="p-3 font-mono text-slate-500 font-bold">M-${m.id} <br><span class="text-[10px] opacity-60 text-slate-500">${escapeHtml(m.source || 'Supplier')}</span></td>
                <td class="p-3 font-medium">${escapeHtml(m.name || '')} <span class="text-[10px] opacity-60 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 px-1 rounded ml-1 font-semibold">Master</span></td>
                <td class="p-3 text-right font-mono opacity-80">Rp ${modal.toLocaleString('id-ID')}</td>
                <td class="p-3 text-right font-mono font-medium text-emerald-600">Rp ${sell.toLocaleString('id-ID')}</td>
                <td class="p-3 text-center font-bold font-mono">${rem} pcs</td>
                <td class="p-3 text-right font-bold font-mono">Rp ${assetValue.toLocaleString('id-ID')}</td>
                <td class="p-3 text-center">${statusBadge}</td>
            </tr>
        `;
    });

    tbody.innerHTML = repackRows.join('') + masterRows.join('');
}

// ======================= SISTEM DROPDOWN EKSPOR (EXCEL & PDF) ======================= //
function toggleExportDropdown() {
    const menu = document.getElementById('export-dropdown-menu');
    const arrow = document.getElementById('export-dropdown-arrow');
    if (!menu) return;
    const isHidden = menu.classList.contains('hidden');
    if (isHidden) {
        menu.classList.remove('hidden');
        if (arrow) arrow.style.transform = 'rotate(180deg)';
    } else {
        closeExportDropdown();
    }
}

function closeExportDropdown() {
    const menu = document.getElementById('export-dropdown-menu');
    const arrow = document.getElementById('export-dropdown-arrow');
    if (menu) menu.classList.add('hidden');
    if (arrow) arrow.style.transform = 'rotate(0deg)';
}

document.addEventListener('click', function(e) {
    const container = document.getElementById('export-dropdown-container');
    if (container && !container.contains(e.target)) {
        closeExportDropdown();
    }
});

function exportCurrentSubtab(format) {
    closeExportDropdown();
    exportReportOption(format, currentReportSubtab);
}

function exportReportOption(format, reportType) {
    closeExportDropdown();
    if (format === 'excel') {
        exportToExcel(reportType);
    } else if (format === 'pdf') {
        exportToPdf(reportType);
    }
}

// ------------------- EKSPOR EXCEL (.XLSX) ------------------- //
function exportToExcel(reportType) {
    if (typeof XLSX === 'undefined') {
        return showNotification("Gagal", "Library Excel (SheetJS) belum siap.", "error");
    }

    const data = getFilteredReportData();
    const wb = XLSX.utils.book_new();
    const todayStr = getLocalDateStr();

    // Helper calculations
    const totalRev = data.transactions.reduce((acc, t) => acc + (t.totalSell || 0), 0);
    const paidRev = data.transactions.filter(t => t.status === 'Lunas').reduce((acc, t) => acc + (t.totalSell || 0), 0);
    const unpaidRev = totalRev - paidRev;
    const totalCOGS = data.transactions.reduce((acc, t) => acc + (typeof getEffectiveTrxModal === 'function' ? getEffectiveTrxModal(t) : (t.totalModal || 0)), 0);
    const grossProfit = totalRev - totalCOGS;
    const totalExp = data.expenses.reduce((acc, e) => acc + (e.amount || 0), 0);
    const netProfit = grossProfit - totalExp;

    if (reportType === 'all' || reportType === 'pnl') {
        const pnlRows = [
            { "Kategori": "Periode Laporan", "Keterangan": data.periodLabel, "Nominal (Rp)": "" },
            { "Kategori": "", "Keterangan": "", "Nominal (Rp)": "" },
            { "Kategori": "1. PENDAPATAN OPERASIONAL", "Keterangan": "Penjualan Lunas", "Nominal (Rp)": paidRev },
            { "Kategori": "1. PENDAPATAN OPERASIONAL", "Keterangan": "Penjualan Tempo (Belum Lunas)", "Nominal (Rp)": unpaidRev },
            { "Kategori": "1. PENDAPATAN OPERASIONAL", "Keterangan": "TOTAL PENDAPATAN BERSIH", "Nominal (Rp)": totalRev },
            { "Kategori": "", "Keterangan": "", "Nominal (Rp)": "" },
            { "Kategori": "2. HARGA POKOK PENJUALAN", "Keterangan": "Modal Pembelian & Bahan Baku", "Nominal (Rp)": totalCOGS },
            { "Kategori": "2. HARGA POKOK PENJUALAN", "Keterangan": "TOTAL HPP", "Nominal (Rp)": totalCOGS },
            { "Kategori": "", "Keterangan": "", "Nominal (Rp)": "" },
            { "Kategori": "LABA KOTOR", "Keterangan": "LABA KOTOR (GROSS PROFIT)", "Nominal (Rp)": grossProfit },
            { "Kategori": "", "Keterangan": "", "Nominal (Rp)": "" },
            { "Kategori": "3. BEBAN OPERASIONAL", "Keterangan": "TOTAL BEBAN OPERASIONAL", "Nominal (Rp)": totalExp },
            { "Kategori": "", "Keterangan": "", "Nominal (Rp)": "" },
            { "Kategori": "LABA BERSIH", "Keterangan": "LABA BERSIH OPERASIONAL (NET PROFIT)", "Nominal (Rp)": netProfit }
        ];
        const wsPnl = XLSX.utils.json_to_sheet(pnlRows);
        XLSX.utils.book_append_sheet(wb, wsPnl, "Laba_Rugi");
    }

    if (reportType === 'all' || reportType === 'sales') {
        const trxRows = data.transactions.map(t => ({
            "Tanggal": t.date,
            "Pelanggan": t.customer,
            "Produk": t.itemName,
            "Sumber": t.source,
            "Qty": t.qty,
            "Harga Modal": t.buy,
            "Biaya Tambahan": t.extraCost,
            "Total Modal": t.totalModal,
            "Harga Jual": t.sell,
            "Total Jual": t.totalSell,
            "Laba Transaksi": (t.totalSell - t.totalModal),
            "Status": t.status,
            "Catatan": t.notes
        }));
        const wsTrx = XLSX.utils.json_to_sheet(trxRows);
        XLSX.utils.book_append_sheet(wb, wsTrx, "Penjualan_Produk");
    }

    if (reportType === 'all' || reportType === 'receivables') {
        const custReceivables = {};
        const custLookupMap = new Map();
        customerData.forEach(c => { if (c && c.name) custLookupMap.set(c.name.toLowerCase(), c); });
        data.allTransactions.forEach(t => {
            if (t.status !== 'Lunas') {
                const key = t.customer || 'Umum';
                if (!custReceivables[key]) {
                    const foundCust = custLookupMap.get(key.toLowerCase());
                    custReceivables[key] = {
                        "Nama Pelanggan": key,
                        "Kontak Telepon": foundCust ? foundCust.phone : '-',
                        "Jumlah Nota Belum Lunas": 0,
                        "Total Piutang (Rp)": 0,
                        "Transaksi Terakhir": t.date
                    };
                }
                custReceivables[key]["Total Piutang (Rp)"] += (t.totalSell || 0);
                custReceivables[key]["Jumlah Nota Belum Lunas"]++;
                if (t.date > custReceivables[key]["Transaksi Terakhir"]) {
                    custReceivables[key]["Transaksi Terakhir"] = t.date;
                }
            }
        });
        const recRows = Object.values(custReceivables);
        const wsRec = XLSX.utils.json_to_sheet(recRows.length > 0 ? recRows : [{ "Status": "Tidak ada piutang tertunggak" }]);
        XLSX.utils.book_append_sheet(wb, wsRec, "Rekap_Piutang");
    }

    if (reportType === 'all' || reportType === 'inventory') {
        const stockRows = repackData.map(r => ({
            "Batch ID": r.id,
            "Nama Snack": r.name,
            "Tanggal Masuk": r.date,
            "Modal / Pcs (Rp)": r.modal_per_pcs,
            "Target Jual / Pcs (Rp)": r.sell_target,
            "Sisa Stok (Qty)": r.remaining_qty,
            "Stok Awal": r.initial_qty || r.remaining_qty,
            "Total Nilai Aset Modal (Rp)": (r.remaining_qty * r.modal_per_pcs),
            "Estimasi Omzet Sisa (Rp)": (r.remaining_qty * r.sell_target),
            "Status": r.remaining_qty <= 0 ? "Habis" : (r.remaining_qty < 10 ? "Menipis" : "Aman")
        }));
        const wsStock = XLSX.utils.json_to_sheet(stockRows.length > 0 ? stockRows : [{ "Status": "Belum ada stok di gudang" }]);
        XLSX.utils.book_append_sheet(wb, wsStock, "Valuasi_Stok");
    }

    const typeLabel = reportType === 'all' ? 'Lengkap' : reportType.toUpperCase();
    const fileName = `SnackLoop_Laporan_${typeLabel}_${todayStr}.xlsx`;
    XLSX.writeFile(wb, fileName);
    showNotification("Sukses", `File Excel "${fileName}" berhasil diunduh!`, "success");
}

// ------------------- EKSPOR PDF (.PDF) ------------------- //
function exportToPdf(reportType) {
    if (typeof html2pdf === 'undefined') {
        return showNotification("Gagal", "Library PDF (html2pdf) belum siap.", "error");
    }

    const data = getFilteredReportData();
    const renderArea = document.getElementById('report-pdf-render-area');
    if (!renderArea) return;

    const titles = {
        'all': 'LAPORAN BISNIS & KEUANGAN EKSEKUTIF',
        'pnl': 'LAPORAN LABA RUGI KOMPREHENSIF',
        'sales': 'LAPORAN ANALISIS PENJUALAN & PRODUK',
        'receivables': 'LAPORAN REKAPITULASI PIUTANG PELANGGAN',
        'inventory': 'LAPORAN VALUASI PERSEDIAAN GUDANG'
    };

    const docTitle = titles[reportType] || 'LAPORAN BISNIS SNACKLOOP';
    const todayFormatted = new Date().toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' });

    // Financial calculations
    const totalRev = data.transactions.reduce((acc, t) => acc + (t.totalSell || 0), 0);
    const paidRev = data.transactions.filter(t => t.status === 'Lunas').reduce((acc, t) => acc + (t.totalSell || 0), 0);
    const unpaidRev = totalRev - paidRev;
    const totalCOGS = data.transactions.reduce((acc, t) => acc + (typeof getEffectiveTrxModal === 'function' ? getEffectiveTrxModal(t) : (t.totalModal || 0)), 0);
    const grossProfit = totalRev - totalCOGS;
    const grossMargin = totalRev > 0 ? (grossProfit / totalRev) * 100 : 0;
    const totalExp = data.expenses.reduce((acc, e) => acc + (e.amount || 0), 0);
    const netProfit = grossProfit - totalExp;
    const netMargin = totalRev > 0 ? (netProfit / totalRev) * 100 : 0;

    let bodyHtml = '';

    // SECTION 1: PnL
    if (reportType === 'all' || reportType === 'pnl') {
        bodyHtml += `
            <div style="margin-bottom: 24px;">
                <h2 style="font-size: 13px; font-weight: bold; text-transform: uppercase; color: #1e1b4b; border-bottom: 1.5px solid #4f46e5; padding-bottom: 4px; margin-bottom: 12px;">1. Laporan Laba Rugi (Profit & Loss)</h2>
                <table style="width: 100%; border-collapse: collapse; font-size: 11px;">
                    <thead>
                        <tr style="background: #f8fafc; border-bottom: 1.5px solid #cbd5e1; text-align: left;">
                            <th style="padding: 6px 8px;">Pos Keuangan</th>
                            <th style="padding: 6px 8px; text-align: right;">Nominal (Rp)</th>
                            <th style="padding: 6px 8px; text-align: right;">Rasio (%)</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr style="border-bottom: 1px solid #e2e8f0;"><td style="padding: 6px 8px;">Penjualan Lunas (Arus Kas Masuk)</td><td style="padding: 6px 8px; text-align: right;">Rp ${paidRev.toLocaleString('id-ID')}</td><td style="padding: 6px 8px; text-align: right;">${totalRev > 0 ? ((paidRev/totalRev)*100).toFixed(1) : 0}%</td></tr>
                        <tr style="border-bottom: 1px solid #e2e8f0;"><td style="padding: 6px 8px;">Penjualan Tempo (Tagihan Piutang)</td><td style="padding: 6px 8px; text-align: right;">Rp ${unpaidRev.toLocaleString('id-ID')}</td><td style="padding: 6px 8px; text-align: right;">${totalRev > 0 ? ((unpaidRev/totalRev)*100).toFixed(1) : 0}%</td></tr>
                        <tr style="background: #f1f5f9; font-weight: bold; border-bottom: 1.5px solid #cbd5e1;"><td style="padding: 6px 8px;">Total Omzet Akrual (Lunas + Tempo)</td><td style="padding: 6px 8px; text-align: right; color: #4338ca;">Rp ${totalRev.toLocaleString('id-ID')}</td><td style="padding: 6px 8px; text-align: right;">100.0%</td></tr>
                        <tr style="border-bottom: 1px solid #e2e8f0;"><td style="padding: 6px 8px;">Harga Pokok Penjualan (HPP)</td><td style="padding: 6px 8px; text-align: right; color: #e11d48;">Rp ${totalCOGS.toLocaleString('id-ID')}</td><td style="padding: 6px 8px; text-align: right;">${totalRev > 0 ? ((totalCOGS/totalRev)*100).toFixed(1) : 0}%</td></tr>
                        <tr style="background: #e0e7ff; font-weight: bold; border-bottom: 1.5px solid #cbd5e1;"><td style="padding: 6px 8px;">Laba Kotor (Gross Profit)</td><td style="padding: 6px 8px; text-align: right; color: #3730a3;">Rp ${grossProfit.toLocaleString('id-ID')}</td><td style="padding: 6px 8px; text-align: right;">${grossMargin.toFixed(1)}%</td></tr>
                        <tr style="border-bottom: 1px solid #e2e8f0;"><td style="padding: 6px 8px;">Total Beban Operasional</td><td style="padding: 6px 8px; text-align: right; color: #e11d48;">Rp ${totalExp.toLocaleString('id-ID')}</td><td style="padding: 6px 8px; text-align: right;">${totalRev > 0 ? ((totalExp/totalRev)*100).toFixed(1) : 0}%</td></tr>
                        <tr style="background: #dcfce7; font-weight: bold; font-size: 12px; border-top: 2px solid #16a34a;"><td style="padding: 8px;">LABA BERSIH OPERASIONAL (NET PROFIT)</td><td style="padding: 8px; text-align: right; color: #15803d;">Rp ${netProfit.toLocaleString('id-ID')}</td><td style="padding: 8px; text-align: right; color: #15803d;">${netMargin.toFixed(1)}%</td></tr>
                    </tbody>
                </table>
                <p style="font-size: 9.5px; color: #64748b; margin-top: 6px; font-style: italic;">* Catatan: Pos 'Penjualan Lunas' mencerminkan Arus Kas Realisasi yang tampil di Dashboard utama. Pos 'Total Omzet Akrual' menyajikan analisis performa usaha menyeluruh termasuk penjualan tempo pelanggan.</p>
            </div>
        `;
    }

    // SECTION 2: Sales & Top Products
    if (reportType === 'all' || reportType === 'sales') {
        const productMap = {};
        data.transactions.forEach(t => {
            const k = t.itemName || 'Lainnya';
            if (!productMap[k]) productMap[k] = { name: k, qty: 0, omzet: 0 };
            productMap[k].qty += (t.qty || 0);
            productMap[k].omzet += (t.totalSell || 0);
        });
        const topProds = Object.values(productMap).sort((a, b) => b.qty - a.qty).slice(0, 10);

        bodyHtml += `
            <div style="margin-bottom: 24px; ${reportType === 'all' ? 'page-break-before: always;' : ''}">
                <h2 style="font-size: 13px; font-weight: bold; text-transform: uppercase; color: #1e1b4b; border-bottom: 1.5px solid #4f46e5; padding-bottom: 4px; margin-bottom: 12px;">2. Peringkat Produk Terlaris (Top Selling)</h2>
                <table style="width: 100%; border-collapse: collapse; font-size: 10.5px;">
                    <thead>
                        <tr style="background: #f8fafc; border-bottom: 1.5px solid #cbd5e1; text-align: left;">
                            <th style="padding: 5px 8px;">No</th>
                            <th style="padding: 5px 8px;">Nama Snack</th>
                            <th style="padding: 5px 8px; text-align: center;">Qty Terjual</th>
                            <th style="padding: 5px 8px; text-align: right;">Total Omzet (Rp)</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${topProds.map((p, i) => `
                            <tr style="border-bottom: 1px solid #e2e8f0;">
                                <td style="padding: 5px 8px; text-align: center;">${i+1}</td>
                                <td style="padding: 5px 8px; font-weight: 500;">${escapeHtml(p.name)}</td>
                                <td style="padding: 5px 8px; text-align: center; font-weight: bold;">${p.qty} pcs</td>
                                <td style="padding: 5px 8px; text-align: right;">Rp ${p.omzet.toLocaleString('id-ID')}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
    }

    // SECTION 3: Receivables
    if (reportType === 'all' || reportType === 'receivables') {
        const custReceivables = {};
        const custLookupMap = new Map();
        (customerData || []).forEach(c => { if (c && c.name) custLookupMap.set(c.name.toLowerCase(), c); });
        data.allTransactions.forEach(t => {
            if (t.status !== 'Lunas') {
                const k = t.customer || 'Umum';
                if (!custReceivables[k]) {
                    const fc = custLookupMap.get(k.toLowerCase());
                    custReceivables[k] = { name: k, phone: fc ? fc.phone : '-', total: 0, count: 0 };
                }
                custReceivables[k].total += (t.totalSell || 0);
                custReceivables[k].count++;
            }
        });
        const recList = Object.values(custReceivables).sort((a, b) => b.total - a.total);

        bodyHtml += `
            <div style="margin-bottom: 24px; ${reportType === 'all' ? 'page-break-before: always;' : ''}">
                <h2 style="font-size: 13px; font-weight: bold; text-transform: uppercase; color: #1e1b4b; border-bottom: 1.5px solid #4f46e5; padding-bottom: 4px; margin-bottom: 12px;">3. Rekapitulasi Piutang Pelanggan</h2>
                <table style="width: 100%; border-collapse: collapse; font-size: 10.5px;">
                    <thead>
                        <tr style="background: #f8fafc; border-bottom: 1.5px solid #cbd5e1; text-align: left;">
                            <th style="padding: 5px 8px;">Pelanggan / Toko</th>
                            <th style="padding: 5px 8px;">No. Kontak</th>
                            <th style="padding: 5px 8px; text-align: center;">Nota Belum Lunas</th>
                            <th style="padding: 5px 8px; text-align: right;">Total Tagihan (Rp)</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${recList.length === 0 ? '<tr><td colspan="4" style="padding: 12px; text-align: center; color: #16a34a;">Semua transaksi lunas. Tidak ada piutang.</td></tr>' : 
                        recList.map(r => `
                            <tr style="border-bottom: 1px solid #e2e8f0;">
                                <td style="padding: 5px 8px; font-weight: 500;">${escapeHtml(r.name || '')}</td>
                                <td style="padding: 5px 8px;">${escapeHtml(r.phone || '')}</td>
                                <td style="padding: 5px 8px; text-align: center; font-weight: bold;">${r.count} nota</td>
                                <td style="padding: 5px 8px; text-align: right; font-weight: bold; color: #e11d48;">Rp ${r.total.toLocaleString('id-ID')}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
    }

    // SECTION 4: Inventory
    if (reportType === 'all' || reportType === 'inventory') {
        bodyHtml += `
            <div style="margin-bottom: 24px; ${reportType === 'all' ? 'page-break-before: always;' : ''}">
                <h2 style="font-size: 13px; font-weight: bold; text-transform: uppercase; color: #1e1b4b; border-bottom: 1.5px solid #4f46e5; padding-bottom: 4px; margin-bottom: 12px;">4. Valuasi Persediaan Gudang Repack</h2>
                <table style="width: 100%; border-collapse: collapse; font-size: 10px;">
                    <thead>
                        <tr style="background: #f8fafc; border-bottom: 1.5px solid #cbd5e1; text-align: left;">
                            <th style="padding: 5px 6px;">Batch</th>
                            <th style="padding: 5px 6px;">Nama Snack</th>
                            <th style="padding: 5px 6px; text-align: right;">Modal/Pcs</th>
                            <th style="padding: 5px 6px; text-align: right;">Target Jual</th>
                            <th style="padding: 5px 6px; text-align: center;">Sisa</th>
                            <th style="padding: 5px 6px; text-align: right;">Nilai Aset Modal</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${repackData.map(r => `
                            <tr style="border-bottom: 1px solid #e2e8f0;">
                                <td style="padding: 5px 6px; font-family: monospace;">${escapeHtml(r.id || '')}</td>
                                <td style="padding: 5px 6px; font-weight: 500;">${escapeHtml(r.name || '')}</td>
                                <td style="padding: 5px 6px; text-align: right;">Rp ${(r.modal_per_pcs||0).toLocaleString('id-ID')}</td>
                                <td style="padding: 5px 6px; text-align: right;">Rp ${(r.sell_target||0).toLocaleString('id-ID')}</td>
                                <td style="padding: 5px 6px; text-align: center; font-weight: bold;">${r.remaining_qty||0}</td>
                                <td style="padding: 5px 6px; text-align: right; font-weight: bold;">Rp ${((r.remaining_qty||0)*(r.modal_per_pcs||0)).toLocaleString('id-ID')}</td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
    }

    const bizName = escapeHtml((typeof appSettings !== 'undefined' && appSettings && appSettings.businessName) ? appSettings.businessName : 'SnackLoop ERP');
    const bizTagline = escapeHtml((typeof appSettings !== 'undefined' && appSettings && appSettings.businessTagline) ? appSettings.businessTagline : 'Sistem Manajemen & Pembukuan Distribusi Snack');
    const safeOperator = escapeHtml(currentUser || 'admin');

    // Assemble complete HTML
    renderArea.innerHTML = `
        <div style="font-family: 'Poppins', sans-serif; color: #1e293b; line-height: 1.4;">
            <!-- Kop Resmi -->
            <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #4f46e5; padding-bottom: 14px; margin-bottom: 20px;">
                <div style="display: flex; align-items: center; gap: 10px;">
                    <img src="Snackloop-logo.png" style="height: 42px; width: auto; object-fit: contain;">
                    <div>
                        <h1 style="font-size: 18px; font-weight: 800; margin: 0; color: #1e1b4b; letter-spacing: -0.5px;">${bizName}</h1>
                        <p style="font-size: 10px; color: #64748b; margin: 1px 0 0 0;">${bizTagline}</p>
                    </div>
                </div>
                <div style="text-align: right; font-size: 10px; color: #64748b;">
                    <p style="margin: 0; font-weight: 700; color: #1e1b4b; font-size: 11px;">${docTitle}</p>
                    <p style="margin: 2px 0 0 0;">Periode: <strong>${data.periodLabel}</strong></p>
                    <p style="margin: 2px 0 0 0;">Dicetak: ${todayFormatted} | Operator: ${safeOperator}</p>
                </div>
            </div>

            <!-- Content -->
            ${bodyHtml}

            <!-- Signature Footer -->
            <div style="margin-top: 36px; display: flex; justify-content: space-between; font-size: 10.5px; page-break-inside: avoid;">
                <div style="text-align: center; width: 170px;">
                    <p style="color: #64748b; margin-bottom: 46px;">Dibuat Oleh,</p>
                    <p style="font-weight: 700; border-top: 1px solid #94a3b8; padding-top: 4px; margin: 0;">${escapeHtml(currentUser || 'Admin / Staf')}</p>
                    <span style="font-size: 9px; opacity: 60;">Bagian Operasional</span>
                </div>
                <div style="text-align: center; width: 170px;">
                    <p style="color: #64748b; margin-bottom: 46px;">Disetujui Oleh,</p>
                    <p style="font-weight: 700; border-top: 1px solid #94a3b8; padding-top: 4px; margin: 0;">Owner / Manajemen</p>
                    <span style="font-size: 9px; opacity: 60;">Pimpinan Usaha</span>
                </div>
            </div>
        </div>
    `;

    const typeLabel = reportType === 'all' ? 'Eksekutif_Lengkap' : reportType.toUpperCase();
    const todayDateStr = getLocalDateStr();
    const fileName = `SnackLoop_${typeLabel}_${todayDateStr}.pdf`;

    const opt = {
        margin: [10, 10, 10, 10],
        filename: fileName,
        image: { type: 'jpeg', quality: 0.98 },
        html2canvas: { scale: 2, useCORS: true },
        jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    showNotification("Memproses PDF", "Sedang menyusun dokumen laporan resmi...", "info");
    html2pdf().from(renderArea).set(opt).save().then(() => {
        showNotification("Sukses", `Dokumen PDF "${fileName}" berhasil diunduh!`, "success");
    }).catch(err => {
        console.error("Gagal export PDF:", err);
        showNotification("Gagal", "Terjadi kesalahan saat memproses PDF.", "error");
    });
}

function printReportView() {
    window.print();
}


// --- [MODULE: 13-returns.js] ---
// ========================================================================================= //
// ========================= MODUL RETUR BARANG & KLAIM AGEN =============================== //
// ========================================================================================= //

function setReturnStatusFilter(status) {
    currentReturnStatusFilter = status;
    const btnAll = document.getElementById('ret-filter-all');
    const btnMenunggu = document.getElementById('ret-filter-menunggu');
    const btnSelesai = document.getElementById('ret-filter-selesai');

    if (btnAll) btnAll.className = status === 'all' ? 'px-3 py-1.5 rounded-lg font-bold bg-indigo-600 text-white text-xs shadow-sm' : 'px-3 py-1.5 rounded-lg font-bold theme-btn-filter transition text-xs';
    if (btnMenunggu) btnMenunggu.className = status === 'menunggu_agen' ? 'px-3 py-1.5 rounded-lg font-bold bg-amber-600 text-white text-xs shadow-sm' : 'px-3 py-1.5 rounded-lg font-bold theme-btn-filter transition text-xs';
    if (btnSelesai) btnSelesai.className = status === 'selesai' ? 'px-3 py-1.5 rounded-lg font-bold bg-emerald-600 text-white text-xs shadow-sm' : 'px-3 py-1.5 rounded-lg font-bold theme-btn-filter transition text-xs';

    renderReturns();
}

let _retSearchTimer = null;
function debouncedRenderReturns() {
    clearTimeout(_retSearchTimer);
    _retSearchTimer = setTimeout(() => {
        renderReturns();
    }, 150);
}

function renderReturns() {
    const tbody = document.getElementById('returns-table-body');
    if (!tbody) return;

    // 1. Hitung Nilai KPI
    let pendingQty = 0;
    let pendingCost = 0;
    let totalValRetur = 0;
    let resolvedQty = 0;

    returnData.forEach(r => {
        if (r.claim_status === 'menunggu_agen') {
            pendingQty += (r.qty || 0);
            pendingCost += (r.total_modal || (r.qty * (r.buy || 0)));
        } else if (r.claim_status === 'selesai') {
            resolvedQty += (r.qty || 0);
        }
        totalValRetur += (r.total_sell || (r.qty * (r.sell || 0)));
    });

    const kpiPendingQtyEl = document.getElementById('ret-kpi-pending-qty');
    const kpiPendingCostEl = document.getElementById('ret-kpi-pending-cost');
    const kpiTotalValEl = document.getElementById('ret-kpi-total-val');
    const kpiResolvedQtyEl = document.getElementById('ret-kpi-resolved-qty');

    if (kpiPendingQtyEl) kpiPendingQtyEl.innerText = `${pendingQty.toLocaleString('id-ID')} pcs`;
    if (kpiPendingCostEl) kpiPendingCostEl.innerText = `Rp ${pendingCost.toLocaleString('id-ID')}`;
    if (kpiTotalValEl) kpiTotalValEl.innerText = `Rp ${totalValRetur.toLocaleString('id-ID')}`;
    if (kpiResolvedQtyEl) kpiResolvedQtyEl.innerText = `${resolvedQty.toLocaleString('id-ID')} pcs`;

    // 2. Update Dropdown Agen Filter (Hanya jika jumlah agen berubah untuk hindari DOM thrashing)
    const filterAgentEl = document.getElementById('ret-filter-agent');
    if (filterAgentEl && filterAgentEl.children.length !== ((agentData?.length || 0) + 1)) {
        const curVal = filterAgentEl.value || 'all';
        let opts = `<option value="all">Semua Agen</option>`;
        (agentData || []).forEach(ag => {
            opts += `<option value="${escapeHtml(ag.name)}">${escapeHtml(ag.name)}</option>`;
        });
        filterAgentEl.innerHTML = opts;
        filterAgentEl.value = curVal;
    }

    // 3. Filter Data
    const searchVal = (document.getElementById('ret-search')?.value || '').toLowerCase();
    const selAgent = filterAgentEl ? filterAgentEl.value : 'all';

    let list = returnData.filter(r => {
        if (currentReturnStatusFilter !== 'all' && r.claim_status !== currentReturnStatusFilter) return false;
        if (selAgent !== 'all' && r.agent !== selAgent) return false;
        if (searchVal) {
            const qStr = `${r.return_code || ''} ${r.customer || ''} ${r.item_name || ''} ${r.agent || ''} ${r.reason || ''}`.toLowerCase();
            return qStr.includes(searchVal);
        }
        return true;
    });

    list.sort((a, b) => {
        const dateA = a.date || '';
        const dateB = b.date || '';
        if (dateA !== dateB) return dateB > dateA ? 1 : -1;
        return (b.id || 0) - (a.id || 0);
    });

    // 4. Render Tabel
    if (list.length === 0) {
        tbody.innerHTML = `<tr><td colspan="9" class="p-8 text-center opacity-60">Tidak ada catatan retur barang yang sesuai.</td></tr>`;
        return;
    }

    const isSuperAdmin = currentRole === 'super_admin';
    const rows = list.map(r => {
        const isMenunggu = r.claim_status === 'menunggu_agen';
        const statusBadge = isMenunggu ?
            `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-900">Menunggu Agen</span>` :
            `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900">Selesai Klaim</span>`;

        let actionLabel = '';
        if (r.action_type === 'tukar_guling') {
            actionLabel = `<span class="font-medium text-slate-800 dark:text-slate-200">Tukar Guling</span><br><span class="text-[10px] opacity-60">Ganti Fisik Baru</span>`;
        } else if (r.action_type === 'potong_tagihan') {
            actionLabel = `<span class="font-medium text-slate-800 dark:text-slate-200">Potong Nota</span><br><span class="text-[10px] opacity-60">Kredit Saldo</span>`;
        } else {
            actionLabel = `<span class="font-medium text-slate-800 dark:text-slate-200">Beban Toko</span><br><span class="text-[10px] opacity-60">Write-Off Rugi</span>`;
        }

        const resolveBtn = isMenunggu ?
            `<button onclick="resolveReturnClaim(${r.id})" class="px-2.5 py-1.5 rounded-lg text-[11px] font-bold bg-emerald-600 hover:bg-emerald-700 text-white flex items-center gap-1 shadow-sm transition" title="Tandai Sudah Selesai Ditukar / Diklaim ke Agen"><i class="fa-solid fa-check"></i> <span>Selesai</span></button>` :
            `<span class="text-[10px] opacity-50 font-mono">${r.resolved_date ? 'Tuntas: ' + r.resolved_date : 'Tuntas'}</span>`;

        const deleteBtn = isSuperAdmin ?
            `<button onclick="confirmDeleteReturn(${r.id})" class="p-1.5 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 text-xs transition" title="Hapus"><i class="fa-solid fa-trash"></i></button>` : '';

        const safeReturnCode = escapeHtml(r.return_code);
        const safeCustomer = escapeHtml(r.customer);
        const safeItemName = escapeHtml(r.item_name);
        const safeAgent = escapeHtml(r.agent);
        const safeNotes = escapeHtml(r.notes);
        const safeReason = escapeHtml(r.reason);
        const safeDate = escapeHtml(r.date);

        const codeDisplay = r.return_code ? `<span class="font-mono text-[10px] text-indigo-500 font-bold block">${safeReturnCode}</span>` : '';
        const notesDisplay = r.notes ? `<span class="text-[9px] opacity-60 block italic mt-0.5">${safeNotes}</span>` : '';

        return `
            <tr class="hover:bg-slate-50/50 dark:hover:bg-slate-800/40 border-b border-inherit transition">
                <td class="p-3 border border-inherit">
                    ${codeDisplay}
                    <span>${safeDate}</span>
                </td>
                <td class="p-3 border border-inherit font-bold text-slate-800 dark:text-slate-200">
                    ${safeCustomer}
                </td>
                <td class="p-3 border border-inherit">
                    <span class="font-medium">${safeItemName}</span><br>
                    <span class="text-[10px] bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded border border-inherit font-semibold opacity-85">
                        <i class="fa-solid fa-truck text-[9px] mr-1 text-indigo-500"></i>${safeAgent || '-'}
                    </span>
                    ${notesDisplay}
                </td>
                <td class="p-3 border border-inherit text-center">
                    <span class="font-bold text-rose-600 dark:text-rose-400 text-sm">${r.qty}</span> <span class="text-[10px] opacity-60">pcs</span>
                </td>
                <td class="p-3 border border-inherit text-xs">
                    <span class="opacity-70 text-[11px]">Modal: Rp ${(r.total_modal || (r.qty * (r.buy||0))).toLocaleString('id-ID')}</span><br>
                    <span class="font-semibold text-slate-700 dark:text-slate-300">Jual: Rp ${(r.total_sell || (r.qty * (r.sell||0))).toLocaleString('id-ID')}</span>
                </td>
                <td class="p-3 border border-inherit">
                    <span class="text-xs font-medium text-slate-700 dark:text-slate-300">${safeReason}</span>
                </td>
                <td class="p-3 border border-inherit text-xs">
                    ${actionLabel}
                </td>
                <td class="p-3 border border-inherit text-center">
                    ${statusBadge}
                </td>
                <td class="p-3 border border-inherit text-center">
                    <div class="flex items-center justify-center gap-1.5">
                        ${resolveBtn}
                        ${deleteBtn}
                    </div>
                </td>
            </tr>
        `;
    }).join('');
    tbody.innerHTML = rows;
}

function openReturnModal(prefill = null) {
    const modal = document.getElementById('modal-return');
    if (!modal) return;

    // Reset Form
    document.getElementById('return-form').reset();
    document.getElementById('ret-date').valueAsDate = new Date();
    document.getElementById('ret-ref-trx-id').value = '';

    // Populate Pelanggan Datalist
    const custListEl = document.getElementById('ret-cust-list');
    if (custListEl) {
        custListEl.innerHTML = customerData.map(c => `<option value="${escapeHtml(c.name)}">${escapeHtml(c.name)} (${escapeHtml(c.phone || '-')})</option>`).join('');
    }

    // Populate Agen Select
    const agentSel = document.getElementById('ret-agent');
    if (agentSel) {
        let opts = `<option value="" disabled selected>Pilih Agen</option>`;
        opts += agentData.map(ag => `<option value="${escapeHtml(ag.name)}">${escapeHtml(ag.name)}</option>`).join('');
        agentSel.innerHTML = opts;
    }

    // Populate Master Products Datalist
    const masterListEl = document.getElementById('ret-master-list');
    if (masterListEl) {
        masterListEl.innerHTML = masterData.map(m => `<option value="${escapeHtml(m.name)}">${escapeHtml(m.name)} [${escapeHtml(m.source || 'Gudang')}]</option>`).join('');
    }

    // Setup formatters
    setupCurrencyFormatter('ret-buy');
    setupCurrencyFormatter('ret-sell');

    // Apply Prefill jika dipanggil dari Buku Transaksi
    if (prefill) {
        if (prefill.date) document.getElementById('ret-date').value = prefill.date;
        if (prefill.customer) document.getElementById('ret-customer').value = prefill.customer;
        if (prefill.itemName) document.getElementById('ret-product').value = prefill.itemName;
        if (prefill.agent && agentSel) agentSel.value = prefill.agent;
        if (prefill.qty) document.getElementById('ret-qty').value = prefill.qty;
        if (prefill.buy) document.getElementById('ret-buy').value = parseInt(prefill.buy, 10).toLocaleString('id-ID');
        if (prefill.sell) document.getElementById('ret-sell').value = parseInt(prefill.sell, 10).toLocaleString('id-ID');
        if (prefill.refTrxId) document.getElementById('ret-ref-trx-id').value = prefill.refTrxId;
        if (prefill.notes) document.getElementById('ret-notes').value = prefill.notes;
    }

    openModalById('modal-return');
}

function closeReturnModal() {
    closeModalById('modal-return');
}

function onReturnProductSelect() {
    const pName = document.getElementById('ret-product').value.trim();
    if (!pName) return;

    const matched = masterData.find(m => m.name.toLowerCase() === pName.toLowerCase());
    if (matched) {
        if (matched.buy != null) {
            document.getElementById('ret-buy').value = parseInt(matched.buy, 10).toLocaleString('id-ID');
        }
        if (matched.sell != null) {
            document.getElementById('ret-sell').value = parseInt(matched.sell, 10).toLocaleString('id-ID');
        }
        if (matched.source) {
            const agentSel = document.getElementById('ret-agent');
            if (agentSel && Array.from(agentSel.options).some(o => o.value === matched.source)) {
                agentSel.value = matched.source;
            }
        }
    }
}

function openReturnModalFromTrx(trxId) {
    const foundTrx = findTransactionById(trxId);
    if (!foundTrx) {
        return showNotification("Peringatan", "Data transaksi tidak ditemukan.", "warning");
    }

    openReturnModal({
        date: getLocalDateStr(),
        customer: foundTrx.customer,
        itemName: foundTrx.itemName,
        agent: foundTrx.source !== 'Repack' ? foundTrx.source : (agentData[0]?.name || ''),
        qty: 1,
        buy: foundTrx.buy,
        sell: foundTrx.sell,
        refTrxId: foundTrx.id,
        notes: `Retur dari transaksi: ${foundTrx.itemName} (${foundTrx.date})`
    });
}

function saveReturnRecord(e) {
    e.preventDefault();

    const date = document.getElementById('ret-date').value;
    const customer = document.getElementById('ret-customer').value.trim();
    const agent = document.getElementById('ret-agent').value;
    const itemName = document.getElementById('ret-product').value.trim();
    const qty = parseInt(document.getElementById('ret-qty').value, 10) || 1;
    const buy = getCleanNumber('ret-buy');
    const sell = getCleanNumber('ret-sell');
    const reason = document.getElementById('ret-reason').value;
    const actionType = document.querySelector('input[name="ret-action"]:checked')?.value || 'tukar_guling';
    const notes = document.getElementById('ret-notes').value.trim();
    const refTrxId = document.getElementById('ret-ref-trx-id').value;

    if (!date || !customer || !agent || !itemName || qty <= 0) {
        return showNotification("Peringatan", "Mohon lengkapi semua kolom wajib bertanda bintang!", "warning");
    }

    const totalModal = qty * buy;
    const totalSell = qty * sell;
    const returnId = Date.now();
    const returnCode = `RET-${date.replace(/-/g, '').slice(0, 6)}-${String(returnId).slice(-4)}`;

    const newReturn = {
        id: returnId,
        return_code: returnCode,
        date: date,
        customer: customer,
        agent: agent,
        item_name: itemName,
        qty: qty,
        buy: buy,
        sell: sell,
        total_modal: totalModal,
        total_sell: totalSell,
        reason: reason,
        action_type: actionType,
        claim_status: 'menunggu_agen',
        resolved_date: null,
        ref_trx_id: refTrxId || null,
        notes: notes
    };

    // 1. Integrasi ke Buku Transaksi (Jika Potong Tagihan atau Beban Toko)
    const monthKey = getCurrentMonthKey(new Date(date + 'T00:00:00'));
    if (!transactionData[monthKey]) transactionData[monthKey] = [];

    if (actionType === 'potong_tagihan') {
        const negativeTrx = {
            id: Date.now() + 1,
            date: date,
            customer: customer,
            itemName: itemName,
            source: agent,
            batch: '-',
            qty: -qty,
            buy: buy,
            extraCost: 0,
            extraCostNote: '-',
            totalModal: -totalModal,
            sell: sell,
            totalSell: -totalSell,
            status: 'Belum Lunas', // Status Belum Lunas dengan angka negatif akan otomatis memotong tagihan/hutang toko
            profitPerItem: (sell - buy),
            notes: `[RETUR] ${reason} - Ref: ${returnCode}`,
            isReturn: true,
            returnId: returnId
        };
        transactionData[monthKey].unshift(negativeTrx);

        // Background dispatch transaksi koreksi
        dispatchOutboxMutation('transactions', 'insert', {
            month_key: monthKey,
            date: date,
            customer: customer,
            item_name: itemName,
            source: agent,
            qty: -qty,
            buy: buy,
            buy_price: buy,
            extra_cost: 0,
            total_modal: -totalModal,
            sell: sell,
            sell_price: sell,
            total_sell: -totalSell,
            status: 'Belum Lunas',
            profit: (sell - buy) * -qty,
            profit_per_item: (sell - buy),
            notes: `[RETUR] ${reason} - Ref: ${returnCode}`
        });

    } else if (actionType === 'beban_rusak') {
        // Toko tidak bayar (potong omzet)
        const negativeTrx = {
            id: Date.now() + 1,
            monthKey: monthKey,
            date: date,
            customer: customer,
            itemName: itemName,
            source: agent,
            batch: '-',
            qty: -qty,
            buy: buy,
            extraCost: 0,
            extraCostNote: '-',
            totalModal: -totalModal,
            sell: sell,
            totalSell: -totalSell,
            status: 'Belum Lunas',
            profitPerItem: (sell - buy),
            notes: `[RETUR WRITE-OFF] ${reason} - Ref: ${returnCode}`,
            isReturn: true,
            returnId: returnId
        };
        transactionData[monthKey].unshift(negativeTrx);

        // Masukkan modal barang ke Beban Operasional Usaha
        const newExpense = {
            id: 'exp_' + Date.now(),
            date: date,
            description: `Kerugian Retur Rusak: ${itemName} (${qty} pcs) - ${customer} [Ref: ${returnCode}]`,
            amount: totalModal,
            returnId: returnId
        };
        expenseData.unshift(newExpense);

        // Background dispatch transaksi koreksi & beban kerugian
        dispatchOutboxMutation('transactions', 'insert', {
            month_key: monthKey,
            date: date,
            customer: customer,
            item_name: itemName,
            source: agent,
            qty: -qty,
            buy: buy,
            buy_price: buy,
            extra_cost: 0,
            total_modal: -totalModal,
            sell: sell,
            sell_price: sell,
            total_sell: -totalSell,
            status: 'Belum Lunas',
            profit: (sell - buy) * -qty,
            profit_per_item: (sell - buy),
            notes: `[RETUR WRITE-OFF] ${reason} - Ref: ${returnCode}`
        });

        dispatchOutboxMutation('expenses', 'insert', {
            date: date,
            description: newExpense.description,
            amount: totalModal
        });
    }

    if (actionType === 'potong_tagihan' || actionType === 'beban_rusak') {
        const invSync = typeof syncDailyInvoiceForCustomerDate === 'function' ? syncDailyInvoiceForCustomerDate(customer, date) : null;
        if (invSync && invSync.inv && typeof syncInvoicePayloadToCloud === 'function' && navigator.onLine) {
            syncInvoicePayloadToCloud({ ...invSync.inv, isNew: false }).catch(() => {});
        }
    }

    // 2. Simpan Catatan Retur
    returnData.unshift(newReturn);
    saveCacheToLocal();

    // 3. Background dispatch returns outbox
    dispatchOutboxMutation('returns', 'insert', {
        id: newReturn.id,
        return_code: newReturn.return_code,
        date: newReturn.date,
        customer: newReturn.customer,
        agent: newReturn.agent,
        item_name: newReturn.item_name,
        qty: newReturn.qty,
        buy: newReturn.buy,
        sell: newReturn.sell,
        total_modal: newReturn.total_modal,
        total_sell: newReturn.total_sell,
        reason: newReturn.reason,
        action_type: newReturn.action_type,
        claim_status: newReturn.claim_status,
        notes: newReturn.notes
    });

    // 4. Update UI di Semua Modul
    renderReturns();
    renderTransactionsForActiveSheet();
    updateDashboard();
    renderFinancialChart();
    renderInvoicesTable();

    logAuditActivity('RETURN_CREATE', newReturn.return_code, `Pencatatan klaim retur: ${newReturn.qty}x ${newReturn.item_name} dari ${newReturn.customer} (${newReturn.action_type})`);

    closeReturnModal();
    showNotification("Sukses", `Retur "${returnCode}" berhasil dicatat & disinkronkan!`, "success");
}

function resolveReturnClaim(returnId) {
    const item = returnData.find(r => r.id === returnId);
    if (!item) return;

    item.claim_status = 'selesai';
    item.resolved_date = getLocalDateStr();

    saveCacheToLocal();
    dispatchOutboxMutation('returns', 'update', {
        id: item.id,
        claim_status: 'selesai',
        resolved_date: item.resolved_date
    });

    logAuditActivity('RETURN_RESOLVE', item.return_code || `RET #${item.id}`, `Penyelesaian klaim retur: ${item.item_name} (${item.qty} pcs) ke ${item.agent}`);

    renderReturns();
    showNotification("Klaim Selesai", `Barang ${item.item_name} (${item.qty} pcs) berhasil ditandai selesai ditukar ke ${item.agent}.`, "success");
}

function confirmDeleteReturn(returnId) {
    const item = returnData.find(r => r.id === returnId);
    if (!item) return;

    showConfirmModal("Konfirmasi Hapus Retur", `Apakah Anda yakin ingin menghapus catatan retur "${item.return_code || item.item_name}"?`, () => {
        // 1. Bersihkan transaksi koreksi lokal (cocokkan returnId atau kode referensi retur di notes)
        for (let mk in transactionData) {
            const list = transactionData[mk] || [];
            for (let i = list.length - 1; i >= 0; i--) {
                const t = list[i];
                if (t.returnId === returnId || (item.return_code && t.notes && t.notes.includes(item.return_code))) {
                    list.splice(i, 1);
                }
            }
        }

        // 2. Bersihkan beban kerugian retur rusak di expenseData jika ada
        if (Array.isArray(expenseData)) {
            for (let i = expenseData.length - 1; i >= 0; i--) {
                const exp = expenseData[i];
                const matchRef = item.return_code && exp.description && exp.description.includes(item.return_code);
                const matchLegacy = exp.date === item.date && exp.description && exp.description.includes(`Kerugian Retur Rusak: ${item.item_name}`);
                if (exp.returnId === returnId || matchRef || matchLegacy) {
                    expenseData.splice(i, 1);
                }
            }
        }

        // 3. Hapus dari returnData lokal & sinkronkan invoice harian pelanggan
        const retIdx = returnData.findIndex(r => r.id === returnId);
        if (retIdx !== -1) returnData.splice(retIdx, 1);

        const invSync = typeof syncDailyInvoiceForCustomerDate === 'function' ? syncDailyInvoiceForCustomerDate(item.customer, item.date) : null;

        saveCacheToLocal();
        dispatchOutboxMutation('returns', 'delete', { id: returnId });

        // 4. Sinkronkan penghapusan transaksi koreksi, invoice & beban retur di Supabase Cloud
        if (navigator.onLine && typeof supabaseClient !== 'undefined' && supabaseClient) {
            if (item.return_code) {
                supabaseClient.from('transactions').delete().ilike('notes', `%${item.return_code}%`).then(() => {}).catch(() => {});
            }
            if (item.action_type === 'beban_rusak' && item.item_name) {
                supabaseClient.from('expenses').delete().eq('date', item.date).ilike('description', `%Kerugian Retur Rusak: ${item.item_name}%`)
                    .then(r => (r.error ? supabaseClient.from('expenses').delete().eq('date', item.date).ilike('notes', `%Kerugian Retur Rusak: ${item.item_name}%`) : r))
                    .catch(() => {});
            }
            if (invSync && typeof syncDailyInvoiceCloud === 'function') {
                syncDailyInvoiceCloud(invSync).catch(() => {});
            }
        }

        logAuditActivity('RETURN_DELETE', item.return_code || item.item_name, `Menghapus catatan retur: ${item.item_name} (${item.qty} pcs) beserta jurnal koreksinya`);

        renderReturns();
        renderTransactionsForActiveSheet();
        updateDashboard();
        renderFinancialChart();
        renderInvoicesTable();

        showNotification("Sukses", "Catatan retur dan jurnal koreksinya berhasil dihapus.", "success");
    });
}

// ------------------- CETAK SURAT JALAN KLAIM AGEN ------------------- //
function openPrintAgentClaimModal() {
    const modal = document.getElementById('modal-print-agent-claim');
    if (!modal) return;

    const selAgent = document.getElementById('claim-print-agent');
    if (selAgent) {
        let opts = `<option value="" disabled selected>Pilih Agen</option>`;
        opts += agentData.map(ag => {
            const count = returnData.filter(r => r.agent === ag.name && r.claim_status === 'menunggu_agen').reduce((acc, r) => acc + (r.qty || 0), 0);
            return `<option value="${escapeHtml(ag.name)}">${escapeHtml(ag.name)} (${count} pcs antre klaim)</option>`;
        }).join('');
        selAgent.innerHTML = opts;
    }

    const driverInput = document.getElementById('claim-print-driver');
    if (driverInput) driverInput.value = currentUser || '';

    previewAgentClaimItems();
    openModalById('modal-print-agent-claim');
}

function closePrintAgentClaimModal() {
    closeModalById('modal-print-agent-claim');
}

function previewAgentClaimItems() {
    const selAgent = document.getElementById('claim-print-agent')?.value;
    const previewList = document.getElementById('claim-preview-list');
    if (!previewList) return;

    if (!selAgent) {
        previewList.innerHTML = `<p class="italic opacity-60">Pilih agen terlebih dahulu untuk melihat daftar barang.</p>`;
        return;
    }

    const items = returnData.filter(r => r.agent === selAgent && r.claim_status === 'menunggu_agen');
    const safeAgent = escapeHtml(selAgent);
    if (items.length === 0) {
        previewList.innerHTML = `<p class="text-emerald-500 font-semibold"><i class="fa-solid fa-circle-check mr-1"></i> Tidak ada antrean barang retur untuk ${safeAgent}.</p>`;
        return;
    }

    let html = `<ul class="space-y-1">`;
    items.forEach(r => {
        const safeItem = escapeHtml(r.item_name || '');
        const safeReason = escapeHtml(r.reason || '');
        const safeCust = escapeHtml(r.customer || '');
        html += `<li class="flex justify-between items-center border-b border-inherit pb-1">
            <span><strong>${r.qty} pcs</strong> ${safeItem} <span class="opacity-60 text-[10px]">(${safeReason})</span></span>
            <span class="font-mono text-[10px] opacity-75">Toko: ${safeCust}</span>
        </li>`;
    });
    html += `</ul>`;
    previewList.innerHTML = html;
}

function generateAgentClaimPDF() {
    const selAgent = document.getElementById('claim-print-agent')?.value;
    const driverName = document.getElementById('claim-print-driver')?.value.trim() || (currentUser || 'Driver / Sales');

    if (!selAgent) {
        return showNotification("Peringatan", "Pilih agen terlebih dahulu!", "warning");
    }

    const items = returnData.filter(r => r.agent === selAgent && r.claim_status === 'menunggu_agen');
    if (items.length === 0) {
        return showNotification("Info", `Tidak ada barang retur yang menunggu klaim untuk ${selAgent}.`, "info");
    }

    const renderArea = document.getElementById('report-pdf-render-area');
    if (!renderArea) return;

    const todayFormatted = new Date().toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' });
    const todayLocal = typeof getLocalDateStr === 'function' ? getLocalDateStr() : new Date().toISOString().slice(0, 10);
    const docNumber = `SJ-KLAIM-${todayLocal.replace(/-/g, '')}-${Math.floor(100 + Math.random() * 900)}`;
    const bizName = escapeHtml((typeof appSettings !== 'undefined' && appSettings?.businessName) ? appSettings.businessName : 'SnackLoop Distribution');
    const bizTagline = escapeHtml((typeof appSettings !== 'undefined' && appSettings?.businessTagline) ? appSettings.businessTagline : 'Sistem Distribusi & Pengelolaan Stok Snack');

    let totalQty = 0;
    let totalModal = 0;

    let rowsHtml = '';
    items.forEach((r, idx) => {
        totalQty += (r.qty || 0);
        totalModal += (r.total_modal || (r.qty * (r.buy || 0)));
        const safeItem = escapeHtml(r.item_name || '');
        const safeReason = escapeHtml(r.reason || '');
        const safeCust = escapeHtml(r.customer || '');
        rowsHtml += `
            <tr style="border-bottom: 1px solid #cbd5e1;">
                <td style="padding: 6px 8px; text-align: center;">${idx + 1}</td>
                <td style="padding: 6px 8px; font-weight: 600;">${safeItem}</td>
                <td style="padding: 6px 8px; text-align: center; font-weight: bold; color: #e11d48;">${r.qty} pcs</td>
                <td style="padding: 6px 8px;">${safeReason}</td>
                <td style="padding: 6px 8px; opacity: 75;">${safeCust}</td>
                <td style="padding: 6px 8px; text-align: right; font-family: monospace;">Rp ${(r.total_modal || (r.qty * (r.buy||0))).toLocaleString('id-ID')}</td>
            </tr>
        `;
    });

    renderArea.innerHTML = `
        <div style="font-family: 'Poppins', sans-serif; color: #0f172a; line-height: 1.4; padding: 10px;">
            <!-- Header Kop -->
            <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #f59e0b; padding-bottom: 14px; margin-bottom: 16px;">
                <div style="display: flex; align-items: center; gap: 10px;">
                    <img src="Snackloop-logo.png" style="height: 40px; width: auto; object-fit: contain;">
                    <div>
                        <h1 style="font-size: 16px; font-weight: 800; margin: 0; color: #1e1b4b;">${bizName}</h1>
                        <p style="font-size: 10px; color: #64748b; margin: 0;">${bizTagline}</p>
                    </div>
                </div>
                <div style="text-align: right; font-size: 10px; color: #475569;">
                    <p style="margin: 0; font-weight: 800; color: #d97706; font-size: 13px;">SURAT JALAN KLAIM RETUR BARANG</p>
                    <p style="margin: 2px 0 0 0; font-family: monospace;">No: <strong>${docNumber}</strong></p>
                    <p style="margin: 2px 0 0 0;">Tanggal: ${todayFormatted}</p>
                </div>
            </div>

            <!-- Info Agen & Pembawa -->
            <div style="display: flex; justify-content: space-between; margin-bottom: 16px; font-size: 11px; background: #f8fafc; padding: 10px 14px; border-radius: 8px; border: 1px solid #e2e8f0;">
                <div>
                    <span style="color: #64748b; display: block; font-size: 10px;">Kepada Supplier / Agen:</span>
                    <strong style="font-size: 13px; color: #1e293b;">${escapeHtml(selAgent)}</strong>
                </div>
                <div style="text-align: right;">
                    <span style="color: #64748b; display: block; font-size: 10px;">Petugas Pembawa Barang (Kurir/Sales):</span>
                    <strong style="font-size: 12px; color: #1e293b;">${escapeHtml(driverName)}</strong>
                </div>
            </div>

            <!-- Tabel Barang -->
            <table style="width: 100%; border-collapse: collapse; font-size: 10.5px; margin-bottom: 16px;">
                <thead>
                    <tr style="background: #f1f5f9; border-bottom: 2px solid #cbd5e1; text-align: left;">
                        <th style="padding: 6px 8px; text-align: center; width: 30px;">No</th>
                        <th style="padding: 6px 8px;">Nama Snack / Produk</th>
                        <th style="padding: 6px 8px; text-align: center; width: 75px;">Qty Rusak</th>
                        <th style="padding: 6px 8px;">Alasan Kerusakan</th>
                        <th style="padding: 6px 8px;">Toko Asal</th>
                        <th style="padding: 6px 8px; text-align: right; width: 110px;">Estimasi Modal</th>
                    </tr>
                </thead>
                <tbody>
                    ${rowsHtml}
                    <tr style="background: #fffbeb; font-weight: bold; border-top: 2px solid #f59e0b;">
                        <td colspan="2" style="padding: 8px; text-align: right;">TOTAL BARANG RETUR:</td>
                        <td style="padding: 8px; text-align: center; color: #e11d48; font-size: 12px;">${totalQty} pcs</td>
                        <td colspan="2" style="padding: 8px;"></td>
                        <td style="padding: 8px; text-align: right; color: #d97706; font-size: 11px;">Rp ${totalModal.toLocaleString('id-ID')}</td>
                    </tr>
                </tbody>
            </table>

            <p style="font-size: 10px; color: #64748b; margin-bottom: 28px;">
                * Catatan: Mohon diperiksa fisik barang yang diserahkan untuk proses tukar guling (barang baru) atau potongan tagihan belanja berikutnya.
            </p>

            <!-- Tanda Tangan -->
            <div style="display: flex; justify-content: space-between; font-size: 10.5px;">
                <div style="text-align: center; width: 170px;">
                    <p style="color: #64748b; margin-bottom: 50px;">Diserahkan Oleh (SnackLoop),</p>
                    <p style="font-weight: 700; border-top: 1px solid #94a3b8; padding-top: 4px; margin: 0;">${escapeHtml(driverName)}</p>
                    <span style="font-size: 9px; opacity: 60;">Driver / Petugas Lapangan</span>
                </div>
                <div style="text-align: center; width: 170px;">
                    <p style="color: #64748b; margin-bottom: 50px;">Diterima Oleh (Agen Supplier),</p>
                    <p style="font-weight: 700; border-top: 1px solid #94a3b8; padding-top: 4px; margin: 0;">( .................................... )</p>
                    <span style="font-size: 9px; opacity: 60;">Pihak ${escapeHtml(selAgent)}</span>
                </div>
            </div>
        </div>
    `;

    closePrintAgentClaimModal();

    if (typeof html2pdf !== 'undefined') {
        const opt = {
            margin: [10, 10, 10, 10],
            filename: `Surat_Jalan_Klaim_${selAgent.replace(/\s+/g, '_')}_${todayLocal}.pdf`,
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: { scale: 2, useCORS: true },
            jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
        };
        showNotification("Memproses Dokumen", "Sedang membuat Surat Jalan Klaim Agen...", "info");
        html2pdf().from(renderArea).set(opt).save().then(() => {
            showNotification("Sukses", "Surat Jalan Klaim Agen berhasil diunduh!", "success");
        }).catch(err => {
            console.warn("Fallback to print:", err);
            window.print();
        });
    } else {
        window.print();
    }
}


// --- [MODULE: 13b-jastip.js] ---
// ========================================================================================= //
// ==================== MODUL JASTIP (PERSONAL SHOPPER & IMPORT SERVICE) =================== //
// ========================================================================================= //

let jastipData = [];
let currentJastipFilter = 'all';
let currentJastipSearch = '';
let currentReceiptPhotoBase64 = '';

const JASTIP_STORAGE_KEY = 'snackloop_jastip_orders';

// Daftar Kurs Default (Dapat disesuaikan di kalkulator/form)
const DEFAULT_EXCHANGE_RATES = {
    JPY: { name: 'Yen Jepang (JPY)', symbol: '¥', real: 105, catalog: 116, taxRefund: 10, flag: '🇯🇵', toUsd: 0.0065 },
    SGD: { name: 'Dolar Singapura (SGD)', symbol: 'S$', real: 11900, catalog: 12500, taxRefund: 8, flag: '🇸🇬', toUsd: 0.76 },
    KRW: { name: 'Won Korea (KRW)', symbol: '₩', real: 11.5, catalog: 13.0, taxRefund: 7, flag: '🇰🇷', toUsd: 0.00073 },
    THB: { name: 'Baht Thailand (THB)', symbol: '฿', real: 460, catalog: 510, taxRefund: 7, flag: '🇹🇭', toUsd: 0.028 },
    MYR: { name: 'Ringgit Malaysia (MYR)', symbol: 'RM', real: 3600, catalog: 3850, taxRefund: 0, flag: '🇲🇾', toUsd: 0.23 },
    USD: { name: 'Dolar AS (USD)', symbol: '$', real: 16200, catalog: 16900, taxRefund: 0, flag: '🇺🇸', toUsd: 1.0 },
    IDR: { name: 'Rupiah Indonesia (Lokal)', symbol: 'Rp', real: 1, catalog: 1, taxRefund: 0, flag: '🇮🇩', toUsd: 0.000062 }
};

// 1. Inisialisasi & Caching Data Jastip
function initJastipData() {
    try {
        const cached = localStorage.getItem(JASTIP_STORAGE_KEY);
        if (cached) {
            jastipData = JSON.parse(cached);
        } else {
            // Data demo edukatif mencerminkan workflow nyata (Lokal & Impor)
            jastipData = [
                {
                    id: 'JST-2610-001',
                    created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
                    customer_name: 'Kak Sarah - BSD',
                    customer_phone: '6281234567890',
                    customer_address: 'Cluster Foresta No. 8, BSD City, Tangerang',
                    delivery_courier: 'JNE YES',
                    tracking_number: 'JNE-YES-882910',
                    item_name: 'Tokyo Banana Original (Box 8 pcs)',
                    item_variant: 'Edisi Tokyo Station',
                    item_qty: 2,
                    currency: 'JPY',
                    price_valas: 1180,
                    real_rate: 105,
                    catalog_rate: 116,
                    tax_percent: 10,
                    tax_refund_percent: 10,
                    operational_cost_per_item: 15000,
                    logistics_cost_per_item: 25000,
                    customs_cost_per_item: 0,
                    fee_type: 'flat',
                    fee_amount: 35000,
                    landed_cost_per_item: 163900,
                    selling_price_per_item: 211880,
                    total_selling_price: 423760,
                    total_net_profit: 95960,
                    dp_amount: 250000,
                    dp_status: 'dp_paid',
                    remaining_payment: 173760,
                    status: 'transit',
                    shipping_channel: 'hand_carry',
                    is_purchased: true,
                    purchase_receipt_note: 'Nota Donki #98211 (Sudah Tax Refund bandara)',
                    expiry_date_note: 'Min. Exp Feb 2027',
                    notes: 'Minta paper bag original Tokyo Banana',
                    is_booked_to_finance: false
                },
                {
                    id: 'JST-2610-002',
                    created_at: new Date(Date.now() - 86400000 * 1).toISOString(),
                    customer_name: 'Budi Santoso',
                    customer_phone: '6281987654321',
                    customer_address: 'Apartemen Menteng Park Tower B-1205, Jakarta Pusat',
                    delivery_courier: 'Gojek Instant',
                    tracking_number: '',
                    item_name: 'Irvins Salted Egg Fish Skin 230g',
                    item_variant: 'Big Pouch Spicy',
                    item_qty: 3,
                    currency: 'SGD',
                    price_valas: 18.5,
                    real_rate: 11900,
                    catalog_rate: 12500,
                    tax_percent: 9,
                    tax_refund_percent: 8,
                    operational_cost_per_item: 20000,
                    logistics_cost_per_item: 30000,
                    customs_cost_per_item: 0,
                    fee_type: 'flat',
                    fee_amount: 45000,
                    landed_cost_per_item: 272460,
                    selling_price_per_item: 326250,
                    total_selling_price: 978750,
                    total_net_profit: 161370,
                    dp_amount: 500000,
                    dp_status: 'dp_paid',
                    remaining_payment: 478750,
                    status: 'purchasing',
                    shipping_channel: 'hand_carry',
                    is_purchased: true,
                    purchase_receipt_note: 'Struk Jewel Changi Airport',
                    expiry_date_note: 'Exp Date Aman 6 Bulan',
                    notes: 'Kemasan jangan sampai tertimpa',
                    is_booked_to_finance: false
                }
            ];
            saveJastipToLocal();
        }
    } catch (err) {
        console.warn('Gagal membaca cache Jastip:', err);
    }
}

let _jastipSaveTimer = null;
function saveJastipToLocal() {
    if (_jastipSaveTimer) clearTimeout(_jastipSaveTimer);
    const persistJastip = () => {
        try {
            localStorage.setItem(JASTIP_STORAGE_KEY, JSON.stringify(jastipData));
        } catch (e) {
            console.warn('Gagal menyimpan cache Jastip:', e);
        }
    };
    if (typeof window !== 'undefined' && typeof window.requestIdleCallback === 'function') {
        _jastipSaveTimer = setTimeout(() => {
            window.requestIdleCallback(persistJastip, { timeout: 1000 });
        }, 80);
    } else {
        _jastipSaveTimer = setTimeout(persistJastip, 80);
    }
    if (typeof saveCacheToLocal === 'function') saveCacheToLocal();
}

function dispatchJastipMutation(type, payload) {
    if (typeof dispatchMutation === 'function') {
        dispatchMutation({ type, payload }, () => syncSingleOutboxItem({ type, payload }));
    }
}

// 2. Kalkulasi Landed Cost & Rumus Struktur Harga Jastip
function computeJastipLandedCost(params) {
    const qty = parseInt(params.qty) || 1;
    const priceValas = parseFloat(params.priceValas) || 0;
    const realRate = parseFloat(params.realRate) || 1;
    const catalogRate = parseFloat(params.catalogRate) || realRate;
    const taxPercent = parseFloat(params.taxPercent) || 0;
    const taxRefundPercent = parseFloat(params.taxRefundPercent) || 0;
    const opsPerItem = parseFloat(params.opsPerItem) || 0;
    const logisticsPerItem = parseFloat(params.logisticsPerItem) || 0;
    const customsPerItem = parseFloat(params.customsPerItem) || 0;
    const feeType = params.feeType || 'flat';
    const feeAmount = parseFloat(params.feeAmount) || 0;

    // A. Modal Riil Valas (Setelah Tax & Tax Refund Toko)
    const baseValasWithTax = priceValas * (1 + (taxPercent / 100));
    const taxRefundValas = priceValas * (taxRefundPercent / 100);
    const netValasPaid = Math.max(0, baseValasWithTax - taxRefundValas);

    // B. Konversi ke IDR via Kurs Riil Kartu Kredit / Kas
    const costGoodsIdr = netValasPaid * realRate;

    // C. Landed Cost Bersih per Item
    const landedCostPerItem = Math.round(costGoodsIdr + opsPerItem + logisticsPerItem + customsPerItem);

    // D. Penetapan Harga Jual Berdasarkan Kurs Buffer & Margin
    let sellingPricePerItem = 0;
    const catalogBaseIdr = priceValas * (1 + (taxPercent / 100)) * catalogRate;
    const baseSellingBeforeFee = catalogBaseIdr + opsPerItem + logisticsPerItem + customsPerItem;

    if (feeType === 'percent') {
        sellingPricePerItem = Math.round(baseSellingBeforeFee * (1 + (feeAmount / 100)));
    } else {
        sellingPricePerItem = Math.round(baseSellingBeforeFee + feeAmount);
    }

    const totalSellingPrice = sellingPricePerItem * qty;
    const totalLandedCost = landedCostPerItem * qty;
    const totalNetProfit = totalSellingPrice - totalLandedCost;

    return {
        landedCostPerItem,
        sellingPricePerItem,
        totalSellingPrice,
        totalLandedCost,
        totalNetProfit,
        profitPerItem: Math.round(totalNetProfit / qty)
    };
}

// 3. Render Dashboard & Tabel Manajemen Jastip
function renderJastip() {
    initJastipData();

    // 1. Hitung Statistik Ringkasan
    let totalOrders = jastipData.length;
    let totalDpCollected = 0;
    let totalTurnoverEst = 0;
    let totalEstProfit = 0;

    jastipData.forEach(item => {
        if (item.status !== 'out_of_stock' && item.status !== 'refunded') {
            totalDpCollected += (Number(item.dp_amount) || 0);
            totalTurnoverEst += (Number(item.total_selling_price) || 0);
            totalEstProfit += (Number(item.total_net_profit) || 0);
        }
    });

    const statOrdersEl = document.getElementById('jastip-stat-orders');
    const statDpEl = document.getElementById('jastip-stat-dp');
    const statTurnoverEl = document.getElementById('jastip-stat-turnover');
    const statProfitEl = document.getElementById('jastip-stat-profit');

    if (statOrdersEl) statOrdersEl.innerText = `${totalOrders} Pesanan`;
    if (statDpEl) statDpEl.innerText = `Rp ${totalDpCollected.toLocaleString()}`;
    if (statTurnoverEl) statTurnoverEl.innerText = `Rp ${totalTurnoverEst.toLocaleString()}`;
    if (statProfitEl) {
        const isSuperAdmin = currentRole === 'super_admin';
        statProfitEl.innerText = isSuperAdmin ? `Rp ${totalEstProfit.toLocaleString()}` : '*** (Rahasia)';
    }

    // 2. Filter & Render Baris Tabel
    const tbody = document.getElementById('jastip-table-body');
    if (!tbody) return;

    let filtered = typeof jastipData.toSorted === 'function'
        ? jastipData.toSorted((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0))
        : jastipData.slice().sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));

    if (currentJastipFilter !== 'all') {
        filtered = filtered.filter(item => item.status === currentJastipFilter);
    }

    if (currentJastipSearch.trim()) {
        const q = currentJastipSearch.toLowerCase();
        filtered = filtered.filter(item => 
            (item.customer_name || '').toLowerCase().includes(q) ||
            (item.item_name || '').toLowerCase().includes(q) ||
            (item.id || '').toLowerCase().includes(q) ||
            (item.currency || '').toLowerCase().includes(q) ||
            (item.tracking_number || '').toLowerCase().includes(q)
        );
    }

    if (filtered.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="8" class="text-center py-12 opacity-60">
                    <div class="flex flex-col items-center justify-center space-y-2">
                        <i class="fa-solid fa-plane-departure text-3xl opacity-30"></i>
                        <p class="font-medium text-xs">Belum ada pesanan Jastip pada kategori ini.</p>
                        <button onclick="openJastipOrderModal()" class="text-xs text-indigo-600 dark:text-indigo-400 font-bold hover:underline">+ Buat Pesanan Baru</button>
                    </div>
                </td>
            </tr>
        `;
        return;
    }

    tbody.innerHTML = filtered.map(item => {
        const rateInfo = DEFAULT_EXCHANGE_RATES[item.currency] || DEFAULT_EXCHANGE_RATES.IDR;
        const flag = rateInfo.flag || '✈️';
        const isSuperAdmin = currentRole === 'super_admin';

        // Badge Status Alur Jastip
        let statusBadge = '';
        if (item.status === 'pre_order') {
            statusBadge = `<span class="px-2 py-0.5 rounded text-[11px] font-medium bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-900">Pre-Order (DP)</span>`;
        } else if (item.status === 'purchasing') {
            statusBadge = `<span class="px-2 py-0.5 rounded text-[11px] font-medium bg-blue-50 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-900">Sedang Dibeli</span>`;
        } else if (item.status === 'transit') {
            statusBadge = `<span class="px-2 py-0.5 rounded text-[11px] font-medium bg-purple-50 dark:bg-purple-950/40 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-900">Transit / Pabean</span>`;
        } else if (item.status === 'ready_dispatch') {
            statusBadge = `<span class="px-2 py-0.5 rounded text-[11px] font-medium bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-900">Siap Kirim</span>`;
        } else if (item.status === 'completed') {
            statusBadge = `<span class="px-2 py-0.5 rounded text-[11px] font-medium bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900">Selesai</span>`;
        } else if (item.status === 'out_of_stock') {
            statusBadge = `<span class="px-2 py-0.5 rounded text-[11px] font-medium bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-900">Stok Kosong</span>`;
        } else if (item.status === 'refunded') {
            statusBadge = `<span class="px-2 py-0.5 rounded text-[11px] font-medium theme-input text-slate-600 dark:text-slate-400 border">DP Dikembalikan</span>`;
        }

        // Badge Status DP / Pelunasan
        let payBadge = '';
        if (item.status === 'refunded') {
            payBadge = `<span class="text-[10px] font-bold text-slate-500"><i class="fa-solid fa-undo mr-0.5"></i>Refund Selesai</span>`;
        } else if (item.dp_status === 'fully_paid') {
            payBadge = `<span class="text-[10px] font-bold text-emerald-600 dark:text-emerald-400"><i class="fa-solid fa-circle-check mr-0.5"></i>Lunas</span>`;
        } else {
            payBadge = `<span class="text-[10px] font-bold text-amber-600 dark:text-amber-400">DP Rp ${(item.dp_amount || 0).toLocaleString()} (Sisa: Rp ${(item.remaining_payment || 0).toLocaleString()})</span>`;
        }

        // Indikator Terbuku ke Kas ERP
        const financeBadge = item.is_booked_to_finance 
            ? `<span class="inline-flex items-center text-[9px] px-1.5 py-0.5 rounded font-bold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20 mt-1 cursor-pointer" onclick="unbookJastipFromFinance('${item.id}')" title="Sudah dicatat di Kas ERP (Klik untuk batalkan buku)"><i class="fa-solid fa-check mr-1"></i>Terbuku di Kas</span>`
            : `<button onclick="bookJastipToFinance('${item.id}')" class="inline-flex items-center text-[9px] px-1.5 py-0.5 rounded font-bold bg-slate-100 hover:bg-indigo-50 dark:bg-slate-800 dark:hover:bg-indigo-950 text-indigo-600 dark:text-indigo-400 border border-dashed border-indigo-400/40 mt-1 transition" title="Klik untuk bukukan ke Buku Transaksi & Kas ERP"><i class="fa-solid fa-plus mr-1"></i>Bukukan Kas</button>`;

        // Indikator Foto Struk
        const receiptPhotoBadge = item.purchase_receipt_image 
            ? `<button onclick="viewJastipReceiptImage('${item.id}')" class="text-[10px] text-emerald-600 hover:text-emerald-700 font-semibold flex items-center gap-1 mt-0.5" title="Lihat Foto Struk"><i class="fa-solid fa-image"></i> Foto Struk</button>`
            : '';

        // Indikator Resi
        const safeTracking = escapeHtml(item.tracking_number || '');
        const trackingDisplay = item.tracking_number 
            ? `<div class="text-[10px] font-mono text-indigo-600 dark:text-indigo-400 cursor-pointer hover:underline" onclick="promptJastipTracking('${item.id}')" title="Klik untuk ubah resi"><i class="fa-solid fa-barcode mr-1"></i>${safeTracking}</div>`
            : `<div class="text-[9px] opacity-50 cursor-pointer hover:text-indigo-500" onclick="promptJastipTracking('${item.id}')">+ Input Resi</div>`;

        const profitDisplay = isSuperAdmin 
            ? `<span class="text-emerald-600 dark:text-emerald-400 font-bold">${item.status === 'out_of_stock' || item.status === 'refunded' ? 'Rp 0' : '+Rp ' + (item.total_net_profit || 0).toLocaleString()}</span>` 
            : `<span class="opacity-40 italic">-</span>`;

        const safeCustName = escapeHtml(item.customer_name || '-');
        const safeCustAddress = escapeHtml(item.customer_address || '-');
        const safeCourier = escapeHtml(item.delivery_courier || 'Kurir Lokal');
        const safeItemName = escapeHtml(item.item_name || '-');
        const safeVariant = escapeHtml(item.item_variant || '-');
        const safeExpiry = escapeHtml(item.expiry_date_note || '');

        return `
            <tr class="hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition border-b border-inherit text-xs">
                <td class="py-3 px-3.5 font-mono text-[11px] font-bold text-slate-500">
                    <div>${item.id}</div>
                    <span class="text-[10px] opacity-60 font-sans">${new Date(item.created_at).toLocaleDateString('id-ID')}</span>
                    <div>${financeBadge}</div>
                </td>
                <td class="py-3 px-3.5">
                    <div class="font-bold flex items-center gap-1.5">
                        <span>${safeCustName}</span>
                        ${item.customer_phone ? `
                            <button onclick="openJastipWhatsApp('${item.id}')" class="text-emerald-600 hover:text-emerald-700 text-xs" title="Chat WhatsApp">
                                <i class="fa-brands fa-whatsapp"></i>
                            </button>
                        ` : ''}
                    </div>
                    <div class="text-[11px] opacity-70 truncate max-w-[180px]">${safeCustAddress}</div>
                    <div class="flex items-center gap-1 mt-0.5">
                        <span class="inline-block px-1.5 py-0.5 rounded text-[9px] bg-slate-100 dark:bg-slate-800 border">${safeCourier}</span>
                    </div>
                    ${trackingDisplay}
                </td>
                <td class="py-3 px-3.5">
                    <div class="font-semibold text-slate-800 dark:text-slate-100 flex items-center gap-1">
                        <span>${flag}</span>
                        <span>${safeItemName}</span>
                    </div>
                    <div class="text-[10px] opacity-70">${safeVariant} (${item.item_qty} pcs)</div>
                    ${safeExpiry ? `<span class="text-[9px] text-amber-600 dark:text-amber-400 font-mono block"><i class="fa-solid fa-hourglass-half mr-0.5"></i>${safeExpiry}</span>` : ''}
                    ${receiptPhotoBadge}
                </td>
                <td class="py-3 px-3.5 font-mono">
                    <div class="text-[11px]">${rateInfo.symbol} ${(item.price_valas || 0).toLocaleString()}</div>
                    <div class="text-[10px] opacity-60">Kurs: ${item.catalog_rate || item.real_rate}</div>
                </td>
                <td class="py-3 px-3.5">
                    <div class="font-bold text-slate-900 dark:text-white">Rp ${(item.total_selling_price || 0).toLocaleString()}</div>
                    <div>${payBadge}</div>
                </td>
                <td class="py-3 px-3.5 font-mono text-[11px]">
                    ${profitDisplay}
                </td>
                <td class="py-3 px-3.5">
                    ${statusBadge}
                </td>
                <td class="py-3 px-3.5 text-right">
                    <div class="flex items-center justify-end gap-1.5 flex-wrap">
                        ${item.status === 'out_of_stock' || item.status === 'refunded' ? `
                            <button onclick="shareJastipRefundWA('${item.id}')" class="p-1.5 rounded-lg border theme-input hover:border-amber-500 text-amber-600 transition" title="Kirim WA Refund DP Barang Kosong">
                                <i class="fa-solid fa-arrow-rotate-left text-xs"></i>
                            </button>
                        ` : `
                            <button onclick="shareJastipInvoiceWA('${item.id}')" class="p-1.5 rounded-lg border theme-input hover:border-emerald-500 text-emerald-600 transition" title="Kirim Tagihan DP / Pelunasan / Resi ke WhatsApp">
                                <i class="fa-brands fa-whatsapp text-sm"></i>
                            </button>
                        `}
                        <button onclick="openEditJastipModal('${item.id}')" class="p-1.5 rounded-lg border theme-input hover:border-indigo-500 text-indigo-600 transition" title="Edit Pesanan">
                            <i class="fa-solid fa-pen-to-square text-xs"></i>
                        </button>
                        <button onclick="changeJastipStatus('${item.id}')" class="p-1.5 rounded-lg border theme-input hover:border-blue-500 text-blue-600 transition" title="Perbarui Status Tahapan">
                            <i class="fa-solid fa-arrow-progress text-xs"></i>
                        </button>
                        <button onclick="confirmDeleteJastip('${item.id}')" class="p-1.5 rounded-lg border theme-input hover:border-rose-500 text-rose-600 transition" title="Hapus Pesanan">
                            <i class="fa-solid fa-trash text-xs"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `;
    }).join('');
}

// 4. Filter & Pencarian Tab Jastip
function setJastipFilter(status) {
    currentJastipFilter = status;
    const buttons = ['all', 'pre_order', 'purchasing', 'transit', 'ready_dispatch', 'completed', 'out_of_stock', 'refunded'];
    buttons.forEach(btn => {
        const el = document.getElementById('jastip-filter-' + btn);
        if (el) {
            if (btn === status) {
                el.className = 'px-3 py-1.5 rounded-lg transition text-xs font-bold bg-indigo-600 text-white shadow-sm';
            } else {
                el.className = 'px-3 py-1.5 rounded-lg transition text-xs font-semibold opacity-70 hover:opacity-100 theme-input border';
            }
        }
    });
    renderJastip();
}

function onJastipSearch(e) {
    currentJastipSearch = (e.target.value || '').trim();
    renderJastip();
}

// 5. Kalkulator Landed Cost Pop-up Simulator
function openJastipCalculatorModal() {
    openModalById('modal-jastip-calculator');
    onJastipCalcCurrencyChange();
}

function closeJastipCalculatorModal() {
    closeModalById('modal-jastip-calculator');
}

function onJastipCalcCurrencyChange() {
    const currSelect = document.getElementById('calc-currency');
    if (!currSelect) return;
    const curr = currSelect.value || 'JPY';
    const rate = DEFAULT_EXCHANGE_RATES[curr] || DEFAULT_EXCHANGE_RATES.IDR;

    const realRateEl = document.getElementById('calc-real-rate');
    const catalogRateEl = document.getElementById('calc-catalog-rate');
    const taxRefundEl = document.getElementById('calc-tax-refund');
    const taxShopEl = document.getElementById('calc-tax-shop');

    if (realRateEl) realRateEl.value = rate.real;
    if (catalogRateEl) catalogRateEl.value = rate.catalog;
    if (taxRefundEl) taxRefundEl.value = rate.taxRefund;
    if (taxShopEl) taxShopEl.value = curr === 'IDR' ? 11 : (curr === 'JPY' ? 10 : (curr === 'SGD' ? 9 : 7));

    calculateJastipSimulator();
}

function calculateJastipSimulator() {
    const params = {
        qty: parseInt(document.getElementById('calc-qty')?.value) || 1,
        priceValas: parseFloat(document.getElementById('calc-price-valas')?.value) || 0,
        realRate: parseFloat(document.getElementById('calc-real-rate')?.value) || 1,
        catalogRate: parseFloat(document.getElementById('calc-catalog-rate')?.value) || 1,
        taxPercent: parseFloat(document.getElementById('calc-tax-shop')?.value) || 0,
        taxRefundPercent: parseFloat(document.getElementById('calc-tax-refund')?.value) || 0,
        opsPerItem: parseFloat(document.getElementById('calc-ops-cost')?.value) || 0,
        logisticsPerItem: parseFloat(document.getElementById('calc-logistics-cost')?.value) || 0,
        customsPerItem: parseFloat(document.getElementById('calc-customs-cost')?.value) || 0,
        feeType: document.getElementById('calc-fee-type')?.value || 'flat',
        feeAmount: parseFloat(document.getElementById('calc-fee-amount')?.value) || 0
    };

    const res = computeJastipLandedCost(params);

    const outLandedEl = document.getElementById('calc-out-landed');
    const outPriceEl = document.getElementById('calc-out-price');
    const outProfitEl = document.getElementById('calc-out-profit');
    const outTotalProfitEl = document.getElementById('calc-out-total-profit');

    if (outLandedEl) outLandedEl.innerText = `Rp ${res.landedCostPerItem.toLocaleString()}`;
    if (outPriceEl) outPriceEl.innerText = `Rp ${res.sellingPricePerItem.toLocaleString()}`;
    if (outProfitEl) outProfitEl.innerText = `Rp ${res.profitPerItem.toLocaleString()}`;
    if (outTotalProfitEl) outTotalProfitEl.innerText = `Rp ${res.totalNetProfit.toLocaleString()}`;
}

// 6. Generator Format Broadcast Telegram & WhatsApp
function copyJastipBroadcastTemplate() {
    const curr = document.getElementById('calc-currency')?.value || 'JPY';
    const rateInfo = DEFAULT_EXCHANGE_RATES[curr] || DEFAULT_EXCHANGE_RATES.IDR;
    const priceValas = document.getElementById('calc-price-valas')?.value || '0';
    const sellPrice = document.getElementById('calc-out-price')?.innerText || 'Rp 0';
    const bizPhone = normalizeWaPhone(appSettings?.whatsappPhone, '628123456789');
    const bizName = (typeof appSettings !== 'undefined' && appSettings && appSettings.businessName) ? appSettings.businessName : 'SnackLoop';

    const text = `*OPEN JASTIP ${rateInfo.name.toUpperCase()}*\n` +
                 `-----------------------------------------\n` +
                 `• Produk: [Nama Produk / Varian]\n` +
                 `• Harga Toko: ${rateInfo.symbol} ${priceValas}\n` +
                 `• Harga Jastip: ${sellPrice} / pcs (All-in)\n` +
                 `• Sistem: Pre-Order (DP min. 50%)\n` +
                 `• Estimasi Tiba: [Tanggal / Minggu Depan]\n` +
                 `• Ekspedisi: JNE / J&T / Instant\n` +
                 `-----------------------------------------\n` +
                 `Format Pemesanan:\n` +
                 `• Nama:\n` +
                 `• No. WhatsApp:\n` +
                 `• Alamat Lengkap:\n` +
                 `• Pesanan & Jumlah:\n\n` +
                 `Kirimkan format pemesanan via WhatsApp ${bizName}: https://wa.me/${bizPhone}`;

    navigator.clipboard.writeText(text).then(() => {
        showNotification("Disalin!", "Format broadcast promosi berhasil disalin ke clipboard.", "success");
    }).catch(() => {
        showNotification("Info", text, "info");
    });
}

// 7. Modal Form Tambah / Edit Order Jastip
function openJastipOrderModal(orderId = null) {
    const modal = document.getElementById('modal-jastip-order');
    if (!modal) return;

    const titleEl = document.getElementById('jastip-modal-title');
    const form = document.getElementById('jastip-order-form');
    if (form) form.reset();
    currentReceiptPhotoBase64 = '';
    const previewContainer = document.getElementById('jastip-receipt-preview-container');
    if (previewContainer) previewContainer.classList.add('hidden');

    if (orderId) {
        const item = jastipData.find(x => x.id === orderId);
        if (!item) return;
        if (titleEl) titleEl.innerText = `Edit Pesanan Jastip (${item.id})`;

        document.getElementById('jastip-order-id').value = item.id;
        document.getElementById('jastip-cust-name').value = item.customer_name || '';
        document.getElementById('jastip-cust-phone').value = item.customer_phone || '';
        document.getElementById('jastip-cust-address').value = item.customer_address || '';
        document.getElementById('jastip-courier').value = item.delivery_courier || 'JNE REG';
        const trackingInput = document.getElementById('jastip-tracking-number');
        if (trackingInput) trackingInput.value = item.tracking_number || '';

        document.getElementById('jastip-item-name').value = item.item_name || '';
        document.getElementById('jastip-item-variant').value = item.item_variant || '';
        document.getElementById('jastip-item-qty').value = item.item_qty || 1;
        document.getElementById('jastip-currency').value = item.currency || 'JPY';
        document.getElementById('jastip-price-valas').value = item.price_valas || 0;
        document.getElementById('jastip-real-rate').value = item.real_rate || 1;
        document.getElementById('jastip-catalog-rate').value = item.catalog_rate || 1;
        document.getElementById('jastip-tax-percent').value = item.tax_percent || 0;
        document.getElementById('jastip-tax-refund').value = item.tax_refund_percent || 0;
        document.getElementById('jastip-ops-cost').value = item.operational_cost_per_item || 0;
        document.getElementById('jastip-logistics-cost').value = item.logistics_cost_per_item || 0;
        document.getElementById('jastip-customs-cost').value = item.customs_cost_per_item || 0;
        document.getElementById('jastip-fee-amount').value = item.fee_amount || 0;
        document.getElementById('jastip-dp-amount').value = item.dp_amount || 0;
        document.getElementById('jastip-status').value = item.status || 'pre_order';
        document.getElementById('jastip-notes').value = item.notes || '';
        document.getElementById('jastip-receipt-note').value = item.purchase_receipt_note || '';
        document.getElementById('jastip-exp-note').value = item.expiry_date_note || '';

        if (item.purchase_receipt_image) {
            currentReceiptPhotoBase64 = item.purchase_receipt_image;
            if (previewContainer) {
                previewContainer.classList.remove('hidden');
                document.getElementById('jastip-receipt-img').src = item.purchase_receipt_image;
            }
        }
    } else {
        if (titleEl) titleEl.innerText = 'Buat Pesanan Jastip Baru';
        document.getElementById('jastip-order-id').value = '';
        const now = new Date();
        const code = `JST-${now.getFullYear().toString().slice(-2)}${(now.getMonth()+1).toString().padStart(2,'0')}-${Math.floor(100 + Math.random()*900)}`;
        document.getElementById('jastip-generated-code').innerText = code;
        const trackingInput = document.getElementById('jastip-tracking-number');
        if (trackingInput) trackingInput.value = '';
        onJastipFormCurrencyChange();
    }

    openModalById('modal-jastip-order');
}

function closeJastipOrderModal() {
    closeModalById('modal-jastip-order');
}

function onJastipFormCurrencyChange() {
    const currSelect = document.getElementById('jastip-currency');
    if (!currSelect) return;
    const curr = currSelect.value || 'JPY';
    const rate = DEFAULT_EXCHANGE_RATES[curr] || DEFAULT_EXCHANGE_RATES.IDR;

    const realEl = document.getElementById('jastip-real-rate');
    const catEl = document.getElementById('jastip-catalog-rate');
    const refundEl = document.getElementById('jastip-tax-refund');
    const taxEl = document.getElementById('jastip-tax-percent');

    if (realEl) realEl.value = rate.real;
    if (catEl) catEl.value = rate.catalog;
    if (refundEl) refundEl.value = rate.taxRefund;
    if (taxEl) taxEl.value = curr === 'IDR' ? 11 : (curr === 'JPY' ? 10 : (curr === 'SGD' ? 9 : 7));
}

// 7b. Handler Kompresi & Upload Foto Struk Kamera
function handleJastipReceiptUpload(e) {
    const file = e.target.files && e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(evt) {
        const img = new Image();
        img.onload = function() {
            // Kompresi via Canvas agar muat di localStorage & hemat bandwidth
            const canvas = document.createElement('canvas');
            const MAX_WIDTH = 800;
            const MAX_HEIGHT = 800;
            let width = img.width;
            let height = img.height;

            if (width > height) {
                if (width > MAX_WIDTH) {
                    height *= MAX_WIDTH / width;
                    width = MAX_WIDTH;
                }
            } else {
                if (height > MAX_HEIGHT) {
                    width *= MAX_HEIGHT / height;
                    height = MAX_HEIGHT;
                }
            }

            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, width, height);
            currentReceiptPhotoBase64 = canvas.toDataURL('image/jpeg', 0.7);

            const previewContainer = document.getElementById('jastip-receipt-preview-container');
            const previewImg = document.getElementById('jastip-receipt-img');
            if (previewContainer && previewImg) {
                previewImg.src = currentReceiptPhotoBase64;
                previewContainer.classList.remove('hidden');
            }
        };
        img.src = evt.target.result;
    };
    reader.readAsDataURL(file);
}

function removeJastipReceiptPhoto() {
    currentReceiptPhotoBase64 = '';
    const fileInput = document.getElementById('jastip-receipt-file');
    if (fileInput) fileInput.value = '';
    const previewContainer = document.getElementById('jastip-receipt-preview-container');
    if (previewContainer) previewContainer.classList.add('hidden');
}

function saveJastipOrder(e) {
    e.preventDefault();
    const orderIdInput = document.getElementById('jastip-order-id').value;
    const now = new Date();
    const id = orderIdInput || `JST-${now.getFullYear().toString().slice(-2)}${(now.getMonth()+1).toString().padStart(2,'0')}-${Math.floor(100 + Math.random()*900)}`;

    const qty = parseInt(document.getElementById('jastip-item-qty').value) || 1;
    const priceValas = parseFloat(document.getElementById('jastip-price-valas').value) || 0;
    const realRate = parseFloat(document.getElementById('jastip-real-rate').value) || 1;
    const catalogRate = parseFloat(document.getElementById('jastip-catalog-rate').value) || realRate;
    const taxPercent = parseFloat(document.getElementById('jastip-tax-percent').value) || 0;
    const taxRefundPercent = parseFloat(document.getElementById('jastip-tax-refund').value) || 0;
    const opsPerItem = parseFloat(document.getElementById('jastip-ops-cost').value) || 0;
    const logisticsPerItem = parseFloat(document.getElementById('jastip-logistics-cost').value) || 0;
    const customsPerItem = parseFloat(document.getElementById('jastip-customs-cost').value) || 0;
    const feeAmount = parseFloat(document.getElementById('jastip-fee-amount').value) || 0;
    const dpAmount = parseFloat(document.getElementById('jastip-dp-amount').value) || 0;
    const statusVal = document.getElementById('jastip-status').value || 'pre_order';
    const trackingVal = (document.getElementById('jastip-tracking-number')?.value || '').trim();

    const computed = computeJastipLandedCost({
        qty, priceValas, realRate, catalogRate, taxPercent, taxRefundPercent,
        opsPerItem, logisticsPerItem, customsPerItem, feeType: 'flat', feeAmount
    });

    let dpStatus = 'unpaid';
    if (dpAmount >= computed.totalSellingPrice) {
        dpStatus = 'fully_paid';
    } else if (dpAmount > 0) {
        dpStatus = 'dp_paid';
    }

    const prevItem = orderIdInput ? jastipData.find(x => x.id === id) : null;

    const orderObj = {
        id,
        created_at: prevItem ? prevItem.created_at : new Date().toISOString(),
        customer_name: document.getElementById('jastip-cust-name').value.trim(),
        customer_phone: document.getElementById('jastip-cust-phone').value.trim(),
        customer_address: document.getElementById('jastip-cust-address').value.trim(),
        delivery_courier: document.getElementById('jastip-courier').value,
        tracking_number: trackingVal,
        item_name: document.getElementById('jastip-item-name').value.trim(),
        item_variant: document.getElementById('jastip-item-variant').value.trim(),
        item_qty: qty,
        currency: document.getElementById('jastip-currency').value,
        price_valas: priceValas,
        real_rate: realRate,
        catalog_rate: catalogRate,
        tax_percent: taxPercent,
        tax_refund_percent: taxRefundPercent,
        operational_cost_per_item: opsPerItem,
        logistics_cost_per_item: logisticsPerItem,
        customs_cost_per_item: customsPerItem,
        fee_type: 'flat',
        fee_amount: feeAmount,
        landed_cost_per_item: computed.landedCostPerItem,
        selling_price_per_item: computed.sellingPricePerItem,
        total_selling_price: computed.totalSellingPrice,
        total_net_profit: computed.totalNetProfit,
        dp_amount: dpAmount,
        dp_status: dpStatus,
        remaining_payment: Math.max(0, computed.totalSellingPrice - dpAmount),
        status: statusVal,
        is_purchased: prevItem ? (prevItem.is_purchased || statusVal === 'purchasing' || statusVal === 'transit' || statusVal === 'ready_dispatch' || statusVal === 'completed') : false,
        purchase_receipt_note: document.getElementById('jastip-receipt-note').value.trim(),
        purchase_receipt_image: currentReceiptPhotoBase64 || (prevItem ? prevItem.purchase_receipt_image : ''),
        expiry_date_note: document.getElementById('jastip-exp-note').value.trim(),
        notes: document.getElementById('jastip-notes').value.trim(),
        is_booked_to_finance: prevItem ? (prevItem.is_booked_to_finance || false) : false
    };

    const existingIdx = jastipData.findIndex(x => x.id === id);
    if (existingIdx >= 0) {
        jastipData[existingIdx] = orderObj;
        showNotification("Diperbarui", `Pesanan ${id} berhasil diperbarui.`, "success");
    } else {
        jastipData.unshift(orderObj);
        showNotification("Tersimpan", `Pesanan Jastip ${id} berhasil dicatat.`, "success");
    }

    saveJastipToLocal();
    dispatchJastipMutation('UPSERT_JASTIP', orderObj);
    closeJastipOrderModal();
    renderJastip();

    // Auto-prompt buku kas jika selesai
    if (orderObj.status === 'completed' && !orderObj.is_booked_to_finance) {
        showConfirmModal("Bukukan ke Kas ERP?", `Pesanan ${id} berstatus Selesai. Apakah Anda ingin langsung membukukan laba Rp ${orderObj.total_net_profit.toLocaleString()} ke Laporan Bisnis & Kas ERP?`, () => {
            bookJastipToFinance(id);
        });
    }
}

function openEditJastipModal(id) {
    openJastipOrderModal(id);
}

function confirmDeleteJastip(id) {
    showConfirmModal("Hapus Pesanan Jastip", `Apakah Anda yakin ingin menghapus pesanan ${id}?`, () => {
        const item = jastipData.find(x => x.id === id);
        if (item && item.is_booked_to_finance) {
            unbookJastipFromFinance(id, true);
        }
        jastipData = jastipData.filter(x => x.id !== id);
        saveJastipToLocal();
        dispatchJastipMutation('DELETE_JASTIP', { id });
        renderJastip();
        showNotification("Dihapus", `Pesanan Jastip ${id} telah dihapus.`, "info");
    });
}

function changeJastipStatus(id) {
    const item = jastipData.find(x => x.id === id);
    if (!item) return;

    const stages = ['pre_order', 'purchasing', 'transit', 'ready_dispatch', 'completed', 'out_of_stock', 'refunded'];
    const currentIdx = stages.indexOf(item.status);
    const nextStatus = stages[(currentIdx + 1) % stages.length];

    item.status = nextStatus;
    if (nextStatus === 'purchasing' || nextStatus === 'transit' || nextStatus === 'ready_dispatch' || nextStatus === 'completed') {
        item.is_purchased = true;
    }

    saveJastipToLocal();
    dispatchJastipMutation('UPSERT_JASTIP', item);
    renderJastip();
    showNotification("Status Diperbarui", `${id} kini berstatus: ${nextStatus.toUpperCase()}`, "success");

    // Jika berubah jadi completed, tawarkan masuk kas
    if (nextStatus === 'completed' && !item.is_booked_to_finance) {
        showConfirmModal("Bukukan ke Kas ERP?", `Pesanan ${id} berstatus Selesai. Apakah ingin membukukan laba Rp ${item.total_net_profit.toLocaleString()} ke Laporan Keuangan?`, () => {
            bookJastipToFinance(id);
        });
    }
}

// 8. Integrasi Keuangan Utama ERP (Profit & Loss / Buku Kas)
function bookJastipToFinance(id) {
    const item = jastipData.find(x => x.id === id);
    if (!item) return;

    if (item.status === 'out_of_stock' || item.status === 'refunded') {
        return showNotification("Peringatan", "Pesanan yang dibatalkan / di-refund tidak dapat dibukukan ke kas.", "warning");
    }

    if (item.is_booked_to_finance) {
        return showNotification("Info", "Pesanan ini sudah pernah dibukukan ke Kas ERP.", "info");
    }

    const now = new Date();
    const monthKey = typeof getCurrentMonthKey === 'function' ? getCurrentMonthKey(now) : `${now.getFullYear()}-${(now.getMonth()+1).toString().padStart(2,'0')}`;

    if (typeof transactionData !== 'undefined') {
        if (!transactionData[monthKey]) transactionData[monthKey] = [];

        const trxId = 'trx_jst_' + item.id;
        const dateStr = getLocalDateStr(now);
        const itemNameLabel = `${item.item_name} [${item.id}]`;
        const totalModalComputed = item.total_selling_price - item.total_net_profit;
        const profitPerItemComputed = Math.round(item.total_net_profit / (item.item_qty || 1));
        const notesStr = `Jastip ${item.currency} - ${item.item_variant || '-'} (Kurs: ${item.catalog_rate})`;

        // Hindari duplikasi jika trxId atau itemNameLabel sudah ada
        const existingIdx = transactionData[monthKey].findIndex(t => t.id === trxId || (t.source === 'Jastip' && t.itemName === itemNameLabel));
        const trxEntry = {
            id: existingIdx >= 0 ? transactionData[monthKey][existingIdx].id : trxId,
            monthKey: monthKey,
            date: dateStr,
            customer: `${item.customer_name} (Jastip)`,
            itemName: itemNameLabel,
            item: itemNameLabel,
            source: 'Jastip',
            qty: item.item_qty,
            batch: '-',
            buy: item.landed_cost_per_item,
            extraCost: 0,
            extraCostNote: '',
            totalModal: totalModalComputed,
            sell: item.selling_price_per_item,
            totalSell: item.total_selling_price,
            status: 'Lunas',
            profitPerItem: profitPerItemComputed,
            notes: notesStr
        };

        if (existingIdx >= 0) {
            transactionData[monthKey][existingIdx] = trxEntry;
        } else {
            transactionData[monthKey].push(trxEntry);
        }

        item.is_booked_to_finance = true;
        saveJastipToLocal();
        dispatchJastipMutation('UPSERT_JASTIP', item);

        const dbTrxPayload = {
            month_key: monthKey,
            date: dateStr,
            customer: `${item.customer_name} (Jastip)`,
            item_name: itemNameLabel,
            source: 'Jastip',
            qty: item.item_qty,
            batch: '-',
            buy: item.landed_cost_per_item,
            extra_cost: 0,
            extra_cost_note: '',
            total_modal: totalModalComputed,
            sell: item.selling_price_per_item,
            total_sell: item.total_selling_price,
            status: 'Lunas',
            profit_per_item: profitPerItemComputed,
            notes: notesStr
        };

        if (typeof dispatchMutation === 'function') {
            dispatchMutation({
                type: 'INSERT_TRANSACTION',
                payload: { transaction: dbTrxPayload, source: 'Jastip', batchId: '-' }
            }, async () => {
                const { data: insertedTrx, error: trxErr } = await supabaseClient.from('transactions').insert([dbTrxPayload]).select();
                if (trxErr) throw trxErr;
                if (insertedTrx && insertedTrx.length > 0) {
                    trxEntry.id = insertedTrx[0].id;
                    if (typeof saveCacheToLocal === 'function') saveCacheToLocal();
                }
            });
        }

        if (typeof saveCacheToLocal === 'function') saveCacheToLocal();
        if (typeof updateDashboard === 'function') updateDashboard();
        if (typeof renderFinancialChart === 'function') renderFinancialChart();
        if (typeof renderMonthTabs === 'function') renderMonthTabs();
        if (typeof renderTransactionsForActiveSheet === 'function') renderTransactionsForActiveSheet();
        renderJastip();

        showNotification("Berhasil Masuk Kas", `Omzet Rp ${item.total_selling_price.toLocaleString()} dan Laba Bersih Rp ${item.total_net_profit.toLocaleString()} telah dicatat di Buku Transaksi & Laporan Keuangan ERP!`, "success");
    }
}

function unbookJastipFromFinance(id, silent = false) {
    const item = jastipData.find(x => x.id === id);
    if (!item || !item.is_booked_to_finance) return;

    const trxId = 'trx_jst_' + item.id;
    const itemTag = `[${item.id}]`;
    const removedCloudIds = [];

    if (typeof transactionData !== 'undefined') {
        Object.keys(transactionData).forEach(mKey => {
            transactionData[mKey] = (transactionData[mKey] || []).filter(t => {
                const isMatch = t.id === trxId || (t.source === 'Jastip' && String(t.itemName || '').includes(itemTag));
                if (isMatch && t.id && !String(t.id).startsWith('trx_')) {
                    removedCloudIds.push(t.id);
                }
                return !isMatch;
            });
        });

        item.is_booked_to_finance = false;
        saveJastipToLocal();
        dispatchJastipMutation('UPSERT_JASTIP', item);

        if (typeof dispatchMutation === 'function') {
            dispatchMutation({
                type: 'DELETE_JASTIP_FINANCE_TRX',
                payload: { jastipId: item.id, cloudIds: removedCloudIds }
            }, async () => {
                if (removedCloudIds.length > 0) {
                    await supabaseClient.from('transactions').delete().in('id', removedCloudIds);
                } else {
                    await supabaseClient.from('transactions').delete().eq('source', 'Jastip').ilike('item_name', `%${itemTag}%`);
                }
            });
        }

        if (typeof saveCacheToLocal === 'function') saveCacheToLocal();
        if (typeof updateDashboard === 'function') updateDashboard();
        if (typeof renderFinancialChart === 'function') renderFinancialChart();
        if (typeof renderMonthTabs === 'function') renderMonthTabs();
        if (typeof renderTransactionsForActiveSheet === 'function') renderTransactionsForActiveSheet();
        renderJastip();

        if (!silent) {
            showNotification("Dibatalkan", "Pencatatan transaksi Jastip pada Buku Kas ERP telah ditarik kembali.", "info");
        }
    }
}

// 9. Integrasi WhatsApp (Invoice DP, Pelunasan, No Resi & Konfirmasi Refund DP)
function shareJastipInvoiceWA(id) {
    const item = jastipData.find(x => x.id === id);
    if (!item) return;

    const phone = typeof normalizeWaPhone === 'function'
        ? normalizeWaPhone(item.customer_phone)
        : (item.customer_phone || '').replace(/[^0-9]/g, '').replace(/^0/, '62');
    if (!phone) {
        return showNotification("Peringatan", "Nomor WhatsApp pelanggan belum diisi.", "warning");
    }

    const appSettings = typeof loadAppSettings === 'function' ? loadAppSettings() : {};
    const bankAccount = appSettings.bankAccount || 'BCA 12345678 a/n SnackLoop';
    const bizName = appSettings.businessName || 'SnackLoop Personal Shopper';

    const isLunas = item.dp_status === 'fully_paid' || item.remaining_payment <= 0;
    let message = '';

    if (item.tracking_number) {
        message = `Halo Kak *${item.customer_name}*, paket pesanan Jastip Anda telah dikirim.\n\n` +
                  `• Barang: ${item.item_name} (${item.item_qty} pcs)\n` +
                  `• Kurir: ${item.delivery_courier || 'JNE/J&T'}\n` +
                  `• No. Resi: *${item.tracking_number}*\n` +
                  `• Alamat: ${item.customer_address || '-'}\n\n` +
                  `Anda dapat memantau status pengiriman melalui website resmi kurir terkait. Terima kasih telah berbelanja di *${bizName}*.`;
    } else if (isLunas) {
        message = `Halo Kak *${item.customer_name}*, pembayaran pesanan Jastip Anda telah lunas.\n\n` +
                  `• Rincian: ${item.item_name} (${item.item_qty} pcs)\n` +
                  `• Total: Rp ${(item.total_selling_price || 0).toLocaleString()}\n` +
                  `• Kurir: ${item.delivery_courier || 'JNE/J&T'}\n` +
                  `• Alamat: ${item.customer_address || '-'}\n` +
                  `• Status: ${item.status.toUpperCase()}\n\n` +
                  `Pesanan sedang dipersiapkan untuk pengiriman. Terima kasih atas kepercayaan Anda pada *${bizName}*.`;
    } else {
        message = `Halo Kak *${item.customer_name}*, terima kasih telah memesan di *${bizName}*.\n\n` +
                  `• No. Pesanan Jastip: ${item.id}\n` +
                  `• Barang: ${item.item_name} (${item.item_variant || '-'}) x ${item.item_qty} pcs\n` +
                  `• Total Tagihan: Rp ${(item.total_selling_price || 0).toLocaleString()}\n` +
                  `• DP Diterima: Rp ${(item.dp_amount || 0).toLocaleString()}\n` +
                  `• Sisa Pelunasan: *Rp ${(item.remaining_payment || 0).toLocaleString()}*\n\n` +
                  `Rekening Pembayaran:\n${bankAccount}\n\n` +
                  `Mohon kirimkan bukti transfer pelunasan agar pesanan dapat segera diproses untuk pengiriman. Terima kasih.`;
    }

    const waUrl = `https://wa.me/${phone}?text=${encodeURIComponent(message)}`;
    window.open(waUrl, '_blank');
}

function shareJastipRefundWA(id) {
    const item = jastipData.find(x => x.id === id);
    if (!item) return;

    const phone = typeof normalizeWaPhone === 'function'
        ? normalizeWaPhone(item.customer_phone)
        : (item.customer_phone || '').replace(/[^0-9]/g, '').replace(/^0/, '62');
    if (!phone) return showNotification("Peringatan", "Nomor WhatsApp belum diisi.", "warning");

    const appSettings = typeof loadAppSettings === 'function' ? loadAppSettings() : {};
    const bizName = appSettings.businessName || 'SnackLoop Personal Shopper';

    const message = `Halo Kak *${item.customer_name}*, kami menginformasikan perihal pesanan Jastip *${item.item_name}* (${item.item_variant || '-'}), stok di toko sedang habis.\n\n` +
                    `Sesuai jaminan layanan *${bizName}*, dana DP sebesar *Rp ${(item.dp_amount || 0).toLocaleString()}* akan kami kembalikan 100% tanpa potongan.\n\n` +
                    `Mohon informasikan nomor rekening atau e-wallet (Nama Bank & Nama Pemilik) agar pengembalian dana DP dapat kami proses hari ini. Terima kasih atas pengertiannya.`;

    item.status = 'refunded';
    saveJastipToLocal();
    dispatchJastipMutation('UPSERT_JASTIP', item);
    renderJastip();
    window.open(`https://wa.me/${phone}?text=${encodeURIComponent(message)}`, '_blank');
}

function openJastipWhatsApp(id) {
    const item = jastipData.find(x => x.id === id);
    if (!item) return;
    const phone = typeof normalizeWaPhone === 'function'
        ? normalizeWaPhone(item.customer_phone)
        : (item.customer_phone || '').replace(/[^0-9]/g, '').replace(/^0/, '62');
    if (!phone) return showNotification("Peringatan", "Nomor WhatsApp belum diisi.", "warning");
    window.open(`https://wa.me/${phone}`, '_blank');
}

function promptJastipTracking(id) {
    const item = jastipData.find(x => x.id === id);
    if (!item) return;

    const newResi = prompt(`Masukkan Nomor Resi Kurir (${item.delivery_courier}):`, item.tracking_number || '');
    if (newResi !== null) {
        item.tracking_number = newResi.trim();
        if (item.tracking_number && item.status !== 'completed') {
            item.status = 'ready_dispatch';
        }
        saveJastipToLocal();
        dispatchJastipMutation('UPSERT_JASTIP', item);
        renderJastip();
        showNotification("Resi Disimpan", `Nomor resi untuk ${id} berhasil diperbarui.`, "success");
    }
}

// ======================= UI/UX: UMPAN BALIK TAKTIL & HAPTIK LAPANGAN ======================= //
function playTactileFeedback(isSuccess = true) {
    // 1. Mobile Native Haptic Vibration (iOS Safari / Android Chrome PWA)
    if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        try {
            navigator.vibrate(isSuccess ? [35, 45, 35] : 20);
        } catch (e) {}
    }
    // 2. Subtle Micro Audio Click via Web Audio API (100% offline, zero lag, synth gentle blip)
    try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
            const ctx = new AudioCtx();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(isSuccess ? 880 : 440, ctx.currentTime);
            gain.gain.setValueAtTime(0.04, ctx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start();
            osc.stop(ctx.currentTime + 0.08);
        }
    } catch (e) {}
}

function toggleJastipMoreMenu(e) {
    if (e) e.stopPropagation();
    const menu = document.getElementById('jastip-more-dropdown');
    if (!menu) return;
    menu.classList.toggle('hidden');
}

// Global click-outside listener untuk dropdown Kelola Data
if (typeof document !== 'undefined') {
    document.addEventListener('click', function(e) {
        const menu = document.getElementById('jastip-more-dropdown');
        const btn = document.getElementById('btn-jastip-more');
        if (menu && !menu.classList.contains('hidden')) {
            if (btn && !btn.contains(e.target) && !menu.contains(e.target)) {
                menu.classList.add('hidden');
            }
        }
    });
}

// 10. Mode Belanja Cepat di Lapangan (In-Store Shopping Checklist)
let currentChecklistSearch = '';

function openJastipChecklistModal() {
    currentChecklistSearch = '';
    const searchInput = document.getElementById('jastip-checklist-search');
    if (searchInput) searchInput.value = '';

    renderJastipChecklist();
    openModalById('modal-jastip-checklist');
}

function closeJastipChecklistModal() {
    closeModalById('modal-jastip-checklist');
}

function onJastipChecklistSearch(e) {
    currentChecklistSearch = (e.target.value || '').trim().toLowerCase();
    renderJastipChecklist();
}

function renderJastipChecklist() {
    const container = document.getElementById('jastip-checklist-container');
    if (!container) return;

    // Filter barang yang perlu dibeli di toko (status pre_order atau purchasing)
    let shoppingList = jastipData.filter(x => x.status === 'pre_order' || x.status === 'purchasing');
    const totalItems = shoppingList.length;
    const boughtCount = shoppingList.filter(x => x.is_purchased).length;

    const progressEl = document.getElementById('jastip-checklist-progress-text');
    const progressBar = document.getElementById('jastip-checklist-progress-bar');
    if (progressEl) progressEl.innerText = `${boughtCount} dari ${totalItems} barang sudah masuk keranjang`;
    if (progressBar) {
        const pct = totalItems > 0 ? Math.round((boughtCount / totalItems) * 100) : 0;
        progressBar.style.width = `${pct}%`;
    }

    if (currentChecklistSearch) {
        shoppingList = shoppingList.filter(it => 
            (it.item_name || '').toLowerCase().includes(currentChecklistSearch) ||
            (it.item_variant || '').toLowerCase().includes(currentChecklistSearch) ||
            (it.id || '').toLowerCase().includes(currentChecklistSearch)
        );
    }

    if (shoppingList.length === 0) {
        container.innerHTML = `
            <div class="text-center py-10 opacity-60 space-y-2">
                <i class="fa-solid fa-basket-shopping text-3xl opacity-30"></i>
                <p class="text-xs font-semibold">${currentChecklistSearch ? 'Tidak ada barang yang cocok dengan pencarian.' : 'Semua barang belanjaan sudah selesai atau belum ada pesanan belanja aktif.'}</p>
            </div>
        `;
        return;
    }

    // Kelompokkan berdasarkan mata uang / negara asal
    const grouped = (typeof Object.groupBy === 'function')
        ? Object.groupBy(shoppingList, item => item.currency || 'IDR')
        : shoppingList.reduce((acc, item) => {
            const curr = item.currency || 'IDR';
            (acc[curr] = acc[curr] || []).push(item);
            return acc;
        }, {});

    container.innerHTML = Object.keys(grouped).map(curr => {
        const rateInfo = DEFAULT_EXCHANGE_RATES[curr] || DEFAULT_EXCHANGE_RATES.IDR;
        const items = grouped[curr];

        return `
            <div class="space-y-2.5">
                <div class="flex items-center gap-2 border-b border-inherit pb-1.5 font-bold text-xs text-slate-800 dark:text-slate-200">
                    <span class="text-base">${rateInfo.flag}</span>
                    <span>${rateInfo.name}</span>
                    <span class="text-[10px] opacity-60 font-mono">(${items.length} item)</span>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    ${items.map(it => {
                        const safeItemName = escapeHtml(it.item_name || '-');
                        const safeVariant = escapeHtml(it.item_variant || '-');
                        const safeExp = escapeHtml(it.expiry_date_note || '');
                        const safeNotes = escapeHtml(it.notes || '');
                        return `
                        <div class="p-3 rounded-xl border ${it.is_purchased ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-900' : 'theme-card border-inherit'} flex items-start justify-between gap-3 transition-colors">
                            <div class="space-y-1">
                                <div class="font-bold text-xs flex items-center gap-1.5 ${it.is_purchased ? 'line-through opacity-70 text-emerald-700 dark:text-emerald-400' : ''}">
                                    ${it.is_purchased ? '<i class="fa-solid fa-circle-check text-emerald-500"></i>' : ''}
                                    <span>${safeItemName}</span>
                                </div>
                                <div class="text-[11px] opacity-70">
                                    Varian: <strong>${safeVariant}</strong> | Jml: <strong class="text-indigo-600 dark:text-indigo-400">${it.item_qty} pcs</strong>
                                </div>
                                <div class="text-[10px] tabular-nums font-semibold">
                                    Target: ${rateInfo.symbol} ${(it.price_valas || 0).toLocaleString()} / pcs
                                </div>
                                ${safeExp ? `<div class="text-[9px] text-amber-600 dark:text-amber-400"><i class="fa-solid fa-shield-halved mr-1"></i>${safeExp}</div>` : ''}
                                ${safeNotes ? `<div class="text-[9px] italic opacity-60">"${safeNotes}"</div>` : ''}
                            </div>
                            <button onclick="toggleChecklistPurchased('${it.id}')" class="shrink-0 px-3.5 py-2 rounded-xl font-bold text-xs transition-colors flex items-center gap-1.5 ${it.is_purchased ? 'bg-emerald-600 hover:bg-emerald-700 text-white' : 'theme-input border hover:border-indigo-400 text-indigo-600'}">
                                ${it.is_purchased ? '<i class="fa-solid fa-check"></i> <span>Terbeli</span>' : '<i class="fa-solid fa-plus"></i> <span>Ambil</span>'}
                            </button>
                        </div>`;
                    }).join('')}
                </div>
            </div>
        `;
    }).join('');
}

function toggleChecklistPurchased(id) {
    const item = jastipData.find(x => x.id === id);
    if (!item) return;

    item.is_purchased = !item.is_purchased;
    if (item.is_purchased) {
        item.status = 'purchasing';
    } else {
        item.status = 'pre_order';
    }

    // Trigger physical haptic & audio feedback
    playTactileFeedback(item.is_purchased);

    saveJastipToLocal();
    dispatchJastipMutation('UPSERT_JASTIP', item);
    renderJastipChecklist();
    renderJastip();
}

// 11. Dokumen Pabean & Packing List Bandara (Customs Compliance USD 500)
function openJastipCustomsModal() {
    renderJastipCustomsSummary();
    openModalById('modal-jastip-customs');
}

function closeJastipCustomsModal() {
    closeModalById('modal-jastip-customs');
}

function renderJastipCustomsSummary() {
    // Barang bawaan penumpang (hand carry / koper) yang sedang transit atau dibeli
    const lugList = jastipData.filter(x => (x.status === 'transit' || x.status === 'purchasing' || x.status === 'ready_dispatch') && x.currency !== 'IDR');

    let totalUsdVal = 0;
    lugList.forEach(item => {
        const rateInfo = DEFAULT_EXCHANGE_RATES[item.currency] || DEFAULT_EXCHANGE_RATES.IDR;
        const valasTotal = (item.price_valas || 0) * (item.item_qty || 1);
        const usdVal = valasTotal * (rateInfo.toUsd || 0.000062);
        totalUsdVal += usdVal;
    });

    const totalUsdEl = document.getElementById('customs-total-usd');
    const badgeEl = document.getElementById('customs-status-badge');
    const tbody = document.getElementById('customs-table-body');

    if (totalUsdEl) totalUsdEl.innerText = `$${Math.round(totalUsdVal).toLocaleString('en-US')}`;

    const limitUsd = 500;
    if (badgeEl) {
        if (totalUsdVal <= limitUsd) {
            badgeEl.className = "p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 dark:text-emerald-400 space-y-1";
            badgeEl.innerHTML = `
                <div class="font-bold text-xs flex items-center gap-1.5">
                    <i class="fa-solid fa-circle-check"></i>
                    <span>JALUR HIJAU (BEBAS BEA MASUK)</span>
                </div>
                <p class="text-[11px] opacity-80">Total belanja koper bawaan Anda masih di bawah fasilitas bebas pajak penumpang USD 500. Aman untuk deklarasi E-CD bandara.</p>
            `;
        } else {
            const excess = Math.round(totalUsdVal - limitUsd);
            const estPajak = Math.round(excess * 16200 * 0.22); // Estimasi BM 10% + PPN 11% + PPh
            badgeEl.className = "p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-700 dark:text-rose-400 space-y-1";
            badgeEl.innerHTML = `
                <div class="font-bold text-xs flex items-center gap-1.5">
                    <i class="fa-solid fa-triangle-exclamation"></i>
                    <span>JALUR MERAH (LEBIH USD ${excess})</span>
                </div>
                <p class="text-[11px] opacity-80">Total belanja melebihi batas USD 500 sebesar <strong>$${excess}</strong> (~Rp ${(excess * 16200).toLocaleString()}). Siapkan dana estimasi bea cukai bandara sekitar <strong>Rp ${estPajak.toLocaleString()}</strong>.</p>
            `;
        }
    }

    if (tbody) {
        if (lugList.length === 0) {
            tbody.innerHTML = `<tr><td colspan="6" class="text-center py-6 opacity-60">Tidak ada barang bawaan valas di koper saat ini.</td></tr>`;
            return;
        }

        tbody.innerHTML = lugList.map((item, idx) => {
            const rateInfo = DEFAULT_EXCHANGE_RATES[item.currency] || DEFAULT_EXCHANGE_RATES.IDR;
            const valasTotal = (item.price_valas || 0) * (item.item_qty || 1);
            const usdVal = Math.round(valasTotal * (rateInfo.toUsd || 0.000062));

            const safeName = escapeHtml(item.item_name || '-');
            const safeVariant = escapeHtml(item.item_variant || '-');

            return `
                <tr class="border-b border-inherit text-xs">
                    <td class="p-2 font-mono text-[10px]">${idx + 1}</td>
                    <td class="p-2 font-semibold">${safeName} <span class="opacity-60 text-[10px]">(${safeVariant})</span></td>
                    <td class="p-2 text-center font-mono">${item.item_qty} pcs</td>
                    <td class="p-2 font-mono">${rateInfo.symbol} ${(item.price_valas || 0).toLocaleString()}</td>
                    <td class="p-2 font-mono font-bold">${rateInfo.symbol} ${valasTotal.toLocaleString()}</td>
                    <td class="p-2 font-mono font-bold text-right text-indigo-600 dark:text-indigo-400">$${usdVal}</td>
                </tr>
            `;
        }).join('');
    }
}

function generateJastipCustomsPDF() {
    const printArea = document.getElementById('customs-manifest-print-area');
    if (!printArea) return;

    if (typeof html2pdf !== 'undefined') {
        const todayLocal = getLocalDateStr();
        const opt = {
            margin: [10, 10, 10, 10],
            filename: `Packing_List_Customs_ECD_${todayLocal}.pdf`,
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: { scale: 2, useCORS: true },
            jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
        };
        showNotification("Memproses PDF", "Sedang mengunduh berkas Packing List Bea Cukai...", "info");
        html2pdf().from(printArea).set(opt).save().then(() => {
            showNotification("Sukses", "Berkas Packing List Pabean siap dicetak!", "success");
        }).catch(() => {
            window.print();
        });
    } else {
        window.print();
    }
}

// 12. Modal Pratinjau Foto Struk
function viewJastipReceiptImage(id) {
    const item = jastipData.find(x => x.id === id);
    if (!item || !item.purchase_receipt_image) {
        return showNotification("Info", "Pesanan ini belum memiliki lampiran foto struk.", "info");
    }

    const modal = document.getElementById('modal-jastip-photo-preview');
    const imgEl = document.getElementById('jastip-photo-preview-img');
    const labelEl = document.getElementById('jastip-photo-preview-label');

    if (modal && imgEl) {
        const imgSrc = String(item.purchase_receipt_image || '');
        if (imgSrc.startsWith('data:image/') || imgSrc.startsWith('https://') || imgSrc.startsWith('http://')) {
            imgEl.src = imgSrc;
        } else {
            return showNotification("Keamanan", "Format tautan gambar tidak valid.", "warning");
        }
        if (labelEl) labelEl.innerText = `${item.id} - ${item.item_name} (${item.purchase_receipt_note || 'Struk Kasir'})`;
        openModalById('modal-jastip-photo-preview');
    }
}

function closeJastipPhotoModal() {
    closeModalById('modal-jastip-photo-preview');
}

// 13. Ekspor & Impor Data Jastip (Excel & JSON)
function exportJastipExcel() {
    if (typeof XLSX === 'undefined') {
        return showNotification("Gagal", "Pustaka SheetJS Excel belum siap.", "error");
    }

    const rows = jastipData.map(item => ({
        "ID Pesanan": item.id,
        "Tanggal": new Date(item.created_at).toLocaleDateString('id-ID'),
        "Nama Pemesan": item.customer_name,
        "No. WhatsApp": item.customer_phone,
        "Alamat": item.customer_address,
        "Kurir": item.delivery_courier,
        "No. Resi": item.tracking_number || '-',
        "Nama Barang": item.item_name,
        "Varian": item.item_variant || '-',
        "Jumlah (Pcs)": item.item_qty,
        "Mata Uang": item.currency,
        "Harga Beli Asli Toko": item.price_valas,
        "Kurs Riil": item.real_rate,
        "Kurs Jual Katalog": item.catalog_rate,
        "Landed Cost / pcs (Rp)": item.landed_cost_per_item,
        "Harga Jual / pcs (Rp)": item.selling_price_per_item,
        "Total Penjualan (Rp)": item.total_selling_price,
        "Laba Bersih (Rp)": item.total_net_profit,
        "DP Diterima (Rp)": item.dp_amount,
        "Sisa Tagihan (Rp)": item.remaining_payment,
        "Status Alur": item.status,
        "Terbuku di Kas ERP": item.is_booked_to_finance ? 'YA' : 'BELUM',
        "Catatan Struk": item.purchase_receipt_note || '-',
        "Batas Expired": item.expiry_date_note || '-'
    }));

    const ws = XLSX.utils.json_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Jastip SnackLoop");
    XLSX.writeFile(wb, `Rekap_Jastip_SnackLoop_${getLocalDateStr()}.xlsx`);
    showNotification("Sukses", "Berkas Excel rekap Jastip berhasil diunduh!", "success");
}

function exportJastipJSON() {
    downloadBlobFile(JSON.stringify(jastipData, null, 2), `snackloop_jastip_backup_${getLocalDateStr()}.json`);
    showNotification("Dicadangkan", "File backup JSON Jastip berhasil disimpan.", "success");
}

function importJastipJSON(event) {
    const file = event.target.files && event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = function(e) {
        try {
            const parsed = JSON.parse(e.target.result);
            if (Array.isArray(parsed)) {
                jastipData = parsed;
                saveJastipToLocal();
                parsed.forEach(item => {
                    if (item && item.id) dispatchJastipMutation('UPSERT_JASTIP', item);
                });
                renderJastip();
                showNotification("Berhasil Dipulihkan", `${parsed.length} pesanan Jastip berhasil diimpor!`, "success");
            } else {
                showNotification("Format Salah", "File JSON tidak berisi daftar pesanan valid.", "error");
            }
        } catch (err) {
            showNotification("Gagal", "File JSON rusak atau tidak dapat dibaca.", "error");
        } finally {
            event.target.value = '';
        }
    };
    reader.readAsText(file);
}


// --- [MODULE: 14-pwa.js] ---
// ========================================================================================= //
// ==================== PWA 1-KLIK: PASANG KE LAYAR UTAMA (A2HS) =========================== //
// ========================================================================================= //

let deferredPwaPrompt = null;

// Tangkap event sebelum dialog instalasi bawaan browser muncul
window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredPwaPrompt = e;
    console.log('[PWA] beforeinstallprompt event ditangkap!');

    if (!isAppInstalled()) {
        showPwaInstallElements();
    }
});

// Tangkap event saat aplikasi selesai dipasang
window.addEventListener('appinstalled', (evt) => {
    console.log('[PWA] SnackLoop berhasil dipasang ke Layar Utama!');
    deferredPwaPrompt = null;
    hidePwaInstallElements();
    showNotification("Sukses", "SnackLoop ERP berhasil dipasang di Layar Utama Anda!", "success");
});

function isAppInstalled() {
    return window.matchMedia('(display-mode: standalone)').matches ||
           window.navigator.standalone === true ||
           document.referrer.includes('android-app://');
}

function showPwaInstallElements() {
    hidePwaInstallElements();
    updateSettingsInstallButton();
}

function updateSettingsInstallButton() {
    const btn = document.getElementById('btn-install-from-settings');
    if (!btn) return;
    if (isAppInstalled()) {
        btn.innerHTML = '<i class="fa-solid fa-circle-check text-emerald-400"></i> <span>Aplikasi Sudah Terpasang</span>';
        btn.classList.remove('bg-indigo-600', 'hover:bg-indigo-700');
        btn.classList.add('bg-emerald-600', 'hover:bg-emerald-700', 'cursor-default');
    }
}

function hidePwaInstallElements() {
    const btn = document.getElementById('btn-install-pwa');
    if (btn) {
        btn.classList.add('hidden');
        btn.classList.remove('flex');
    }
    const banner = document.getElementById('pwa-install-banner');
    if (banner) {
        banner.classList.add('hidden');
        banner.style.display = 'none';
    }
    const navItem = document.getElementById('nav-item-install-pwa');
    if (navItem) {
        navItem.style.display = 'none';
    }
}

function dismissInstallBanner() {
    const banner = document.getElementById('pwa-install-banner');
    if (banner) {
        banner.classList.add('hidden');
    }
    sessionStorage.setItem('snackloop_pwa_dismissed', 'true');
}

function getDeviceType() {
    const ua = navigator.userAgent.toLowerCase();
    if (/iphone|ipad|ipod/.test(ua)) return 'ios';
    if (/android/.test(ua)) return 'android';
    return 'pc';
}

function switchInstallGuideTab(tab) {
    const panels = ['android', 'ios', 'pc'];
    panels.forEach(p => {
        const panelEl = document.getElementById('panel-inst-' + p);
        const btnEl = document.getElementById('tab-btn-inst-' + p);
        if (p === tab) {
            if (panelEl) panelEl.classList.remove('hidden');
            if (btnEl) {
                btnEl.className = "py-1.5 rounded-lg transition bg-indigo-600 text-white shadow-sm font-bold";
            }
        } else {
            if (panelEl) panelEl.classList.add('hidden');
            if (btnEl) {
                btnEl.className = "py-1.5 rounded-lg transition opacity-70 hover:opacity-100";
            }
        }
    });
}

function openInstallGuideModal(preferredTab = null) {
    const tabToOpen = preferredTab || getDeviceType();
    switchInstallGuideTab(tabToOpen);
    openModalById('modal-install-guide');
}

function closeInstallGuideModal() {
    closeModalById('modal-install-guide');
}

async function triggerPwaInstall() {
    // 1. Jika event deferredPrompt siap (Chromium, Chrome Mobile, Edge)
    if (deferredPwaPrompt) {
        deferredPwaPrompt.prompt();
        const { outcome } = await deferredPwaPrompt.userChoice;
        console.log(`[PWA] Keputusan pengguna: ${outcome}`);
        if (outcome === 'accepted') {
            hidePwaInstallElements();
            showNotification("Memasang Aplikasi", "SnackLoop sedang ditambahkan ke layar utama perangkat Anda...", "info");
        }
        deferredPwaPrompt = null;
        return;
    }

    // 2. Jika sudah terpasang
    if (isAppInstalled()) {
        return showNotification("Info", "Aplikasi SnackLoop sudah terpasang di layar utama perangkat ini.", "info");
    }

    // 3. Buka dialog panduan instalasi visual instan (otomatis sesuai jenis perangkat)
    openInstallGuideModal();
}

// Inisialisasi pemeriksaan status instalasi saat halaman dimuat
window.addEventListener('DOMContentLoaded', () => {
    setTimeout(() => {
        if (isAppInstalled()) {
            hidePwaInstallElements();
        } else {
            showPwaInstallElements();
        }
    }, 1500);
});


// --- [MODULE: 15-settings.js] ---
// ========================================================================================= //
// ==================== MODUL PENGATURAN SISTEM & PROFIL USAHA ============================= //
// ========================================================================================= //

const DEFAULT_APP_SETTINGS = {
    businessName: "SnackLoop ERP",
    businessTagline: "Sistem Manajemen & Distribusi Snack",
    businessAddress: "Indonesia",
    businessCity: "Jakarta",
    bankAccount: "BCA 12345678 a/n SnackLoop",
    whatsappPhone: "628123456789",
    printFormat: "a4"
};

function loadAppSettings() {
    try {
        const saved = localStorage.getItem('snackloop_settings');
        if (saved) {
            return { ...DEFAULT_APP_SETTINGS, ...JSON.parse(saved) };
        }
    } catch(e) {}
    return { ...DEFAULT_APP_SETTINGS };
}

let appSettings = loadAppSettings();

function applyAppSettingsUI() {
    // Terapkan nama usaha ke judul dan kop
    const brandSub = document.querySelector('header .text-\\[10px\\]');
    if (brandSub && appSettings.businessTagline) {
        brandSub.innerText = appSettings.businessTagline;
    }
}

function openSettingsModal(initialTab = 'profile') {
    const modal = document.getElementById('modal-settings');
    if (!modal) return;

    // Sanitasi parameter initialTab
    if (typeof initialTab !== 'string' || !['profile', 'backup', 'app'].includes(initialTab)) {
        initialTab = 'app';
    }
    if (initialTab === 'settings' || initialTab === 'preferences' || initialTab === 'pref') {
        initialTab = 'app';
    }

    // Role Permissions pada Tab Pengaturan
    const isSuperAdmin = currentRole === 'super_admin';
    const profileTabBtn = document.getElementById('set-tab-btn-profile');
    const backupTabBtn = document.getElementById('set-tab-btn-backup');

    if (profileTabBtn) {
        profileTabBtn.style.display = isSuperAdmin ? 'flex' : 'none';
    }
    if (backupTabBtn) {
        backupTabBtn.style.display = isSuperAdmin ? 'flex' : 'none';
    }

    // Jika staf / viewer buka pengaturan, arahkan langsung ke tab Preferensi Sistem (Dark Mode & Bahasa)
    if (!isSuperAdmin) {
        initialTab = 'app';
    }

    appSettings = loadAppSettings();

    // Isi nilai input form
    const nameEl = document.getElementById('set-biz-name');
    const tagEl = document.getElementById('set-biz-tagline');
    const phoneEl = document.getElementById('set-biz-phone');
    const cityEl = document.getElementById('set-biz-city');
    const bankEl = document.getElementById('set-biz-bank');
    const addrEl = document.getElementById('set-biz-address');
    const printEl = document.getElementById('set-print-format');

    if (nameEl) nameEl.value = appSettings.businessName || '';
    if (tagEl) tagEl.value = appSettings.businessTagline || '';
    if (phoneEl) phoneEl.value = appSettings.whatsappPhone || '';
    if (cityEl) cityEl.value = appSettings.businessCity || '';
    if (bankEl) bankEl.value = appSettings.bankAccount || '';
    if (addrEl) addrEl.value = appSettings.businessAddress || '';
    if (printEl) printEl.value = appSettings.printFormat || 'a4';

    updateThemeButtonsUI();
    updateLanguageButtonsUI();
    updateSettingsInstallButton();

    // Update status pengguna Helpdesk SSO
    const helpUserIndicator = document.getElementById('helpdesk-user-indicator');
    if (helpUserIndicator) {
        const roleLabels = { super_admin: 'Super Admin', staff_rekap: 'Staff Rekap', view: 'Viewer' };
        helpUserIndicator.innerText = `${currentUser || 'Tamu / Sesi Aktif'} • ${roleLabels[currentRole] || currentRole || 'Kasir'}`;
    }

    switchSettingsTab(initialTab);
    openModalById('modal-settings');
}

function closeSettingsModal() {
    closeModalById('modal-settings');
}

function switchSettingsTab(tabName) {
    if (typeof tabName !== 'string' || !['profile', 'backup', 'app'].includes(tabName)) {
        tabName = 'app';
    }
    const panels = ['profile', 'backup', 'app'];
    panels.forEach(p => {
        const panelEl = document.getElementById('set-panel-' + p);
        const btnEl = document.getElementById('set-tab-btn-' + p);

        if (p === tabName) {
            if (panelEl) {
                panelEl.classList.remove('hidden');
                panelEl.style.display = 'block';
            }
            if (btnEl) {
                btnEl.className = "px-3 py-2 font-bold border-b-2 border-indigo-600 text-indigo-600 dark:text-indigo-400 transition flex items-center gap-1.5";
            }
            if (p === 'backup') {
                if (typeof renderStorageHealthUI === 'function') renderStorageHealthUI();
                if (typeof renderSnapshotListUI === 'function') renderSnapshotListUI();
                if (typeof renderAutoSyncStatusUI === 'function') renderAutoSyncStatusUI();
            }
        } else {
            if (panelEl) {
                panelEl.classList.add('hidden');
                panelEl.style.display = 'none';
            }
            if (btnEl) {
                btnEl.className = "px-3 py-2 font-semibold opacity-70 hover:opacity-100 transition flex items-center gap-1.5";
            }
        }
    });
}

function saveAppSettings(e) {
    e.preventDefault();

    const name = document.getElementById('set-biz-name')?.value.trim() || DEFAULT_APP_SETTINGS.businessName;
    const tagline = document.getElementById('set-biz-tagline')?.value.trim() || DEFAULT_APP_SETTINGS.businessTagline;
    const rawPhone = document.getElementById('set-biz-phone')?.value.trim() || DEFAULT_APP_SETTINGS.whatsappPhone;
    const phone = (typeof normalizeWaPhone === 'function')
        ? normalizeWaPhone(rawPhone, DEFAULT_APP_SETTINGS.whatsappPhone)
        : rawPhone;
    const city = document.getElementById('set-biz-city')?.value.trim() || DEFAULT_APP_SETTINGS.businessCity;
    const bank = document.getElementById('set-biz-bank')?.value.trim() || DEFAULT_APP_SETTINGS.bankAccount;
    const address = document.getElementById('set-biz-address')?.value.trim() || DEFAULT_APP_SETTINGS.businessAddress;
    const printFormat = document.getElementById('set-print-format')?.value || 'a4';

    appSettings = {
        businessName: name,
        businessTagline: tagline,
        whatsappPhone: phone,
        businessCity: city,
        bankAccount: bank,
        businessAddress: address,
        printFormat: printFormat
    };

    localStorage.setItem('snackloop_settings', JSON.stringify(appSettings));
    applyAppSettingsUI();
    closeSettingsModal();
    showNotification("Sukses", "Pengaturan sistem & identitas nota berhasil diperbarui!", "success");
}

function resetAppSettingsToDefault() {
    showConfirmModal("Konfirmasi Reset Pengaturan", "Kembalikan semua pengaturan sistem ke standar default?", () => {
        appSettings = { ...DEFAULT_APP_SETTINGS };
        localStorage.setItem('snackloop_settings', JSON.stringify(appSettings));
        openSettingsModal();
        applyAppSettingsUI();
        showNotification("Pengaturan Direset", "Pengaturan telah dikembalikan ke standar awal.", "info");
    });
}

function clearLocalAppCache() {
    showConfirmModal("Konfirmasi Bersihkan Cache", "Bersihkan cache lokal browser? Data Anda di database cloud tetap aman.", () => {
        try {
            localStorage.removeItem('snackloop_cache');
            localStorage.removeItem('snackloop_storage_mode');
            if (window.indexedDB) {
                indexedDB.deleteDatabase('snackloop_erp_db');
            }
            if ('caches' in window) {
                caches.keys().then(names => {
                    names.forEach(name => caches.delete(name));
                });
            }
            showNotification("Sukses", "Cache lokal browser berhasil dibersihkan! Memuat ulang...", "success");
            setTimeout(() => {
                window.location.reload();
            }, 1000);
        } catch(e) {
            showNotification("Gagal", "Gagal membersihkan cache: " + e.message, "error");
        }
    });
}

// Inisialisasi pengaturan saat DOM siap
window.addEventListener('DOMContentLoaded', () => {
    applyAppSettingsUI();
});

// ========================================================================================= //
// ==================== INTEGRASI HELPDESK TERPUSAT (SSO JIT HANDOFF) ====================== //
// ========================================================================================= //

const HELPDESK_CONFIG = {
    baseUrl: 'https://43.156.236.102/helpdesk/handoff',
    appSlug: 'snackloop'
};

let currentHelpdeskPhotoBase64 = null;
let currentHelpdeskPhotoName = null;

function dapatkanSesiPenggunaAktif() {
    const activeUsername = typeof currentUser === 'string' && currentUser ? currentUser : null;
    let userObj = null;
    if (activeUsername && typeof userData !== 'undefined' && Array.isArray(userData)) {
        userObj = userData.find(u => u.username && u.username.toLowerCase() === activeUsername.toLowerCase());
    }

    const fallbackGuestId = () => {
        try {
            if (typeof sessionStorage !== 'undefined') {
                let gid = sessionStorage.getItem('snackloop_guest_id');
                if (!gid) {
                    gid = 'guest_' + Math.random().toString(36).substring(2, 9);
                    sessionStorage.setItem('snackloop_guest_id', gid);
                }
                return gid;
            }
        } catch(e) {}
        return 'guest_' + Date.now().toString(36);
    };

    let resolvedRole = 'Kasir';
    if (typeof currentRole !== 'undefined') {
        if (currentRole === 'super_admin') resolvedRole = 'Owner (Super Admin)';
        else if (currentRole === 'staff_rekap') resolvedRole = 'Staff Rekap / Kasir';
        else if (currentRole === 'view') resolvedRole = 'Viewer';
        else if (currentRole) resolvedRole = currentRole;
    }

    return {
        id: (userObj && userObj.id ? String(userObj.id) : null) || activeUsername || fallbackGuestId(),
        username: activeUsername || 'anonymous',
        name: (userObj && userObj.name ? userObj.name : activeUsername) || 'Pengguna SnackLoop',
        role: resolvedRole
    };
}

function laporkanKendalaKeHelpdesk({ subject, description, category = 'bug_error', isUrgent = false, has_photo = false }) {
    const userSession = dapatkanSesiPenggunaAktif();
    const fromUrl = typeof window !== 'undefined' && window.location ? window.location.href : '';

    const params = new URLSearchParams({
        app: HELPDESK_CONFIG.appSlug,
        uid: String(userSession.id || userSession.username).slice(0, 200),
        name: String(userSession.name || userSession.username || 'Pengguna SnackLoop'),
        role: String(userSession.role || 'Pengguna'),
        from_url: fromUrl,
        new: '1',
        auto_submit: '1',
        subject: String(subject || '').trim().slice(0, 200),
        description: String(description || '').trim().slice(0, 2500),
        category: String(category || 'bug_error'),
        priority: isUrgent ? 'urgent' : 'medium'
    });

    if (has_photo) {
        params.set('has_photo', '1');
    }

    const targetUrl = `${HELPDESK_CONFIG.baseUrl}?${params.toString()}`;

    if (typeof logAuditActivity === 'function') {
        try {
            logAuditActivity(
                'HELPDESK_TICKET_SUBMIT',
                subject,
                `Lapor kendala ke VPS Helpdesk: "${subject}" (${category})${has_photo ? ' [Dengan Foto]' : ''}`
            );
        } catch(e) {}
    }

    if (typeof window !== 'undefined') {
        const win = window.open(targetUrl, '_blank', 'noopener,noreferrer');
        if (!win) {
            window.location.href = targetUrl;
        }
    }

    return targetUrl;
}

function buildHelpdeskUrl(customContext = {}) {
    const userSession = dapatkanSesiPenggunaAktif();
    const uid = customContext.uid || userSession.id;
    const name = customContext.name || userSession.name;
    const resolvedRole = customContext.role || userSession.role;
    const fromUrl = customContext.from_url || (typeof window !== 'undefined' && window.location ? window.location.href : '');

    const params = new URLSearchParams({
        app: HELPDESK_CONFIG.appSlug,
        uid: String(uid).slice(0, 200),
        name: String(name),
        role: String(resolvedRole),
        from_url: fromUrl,
        new: customContext.new !== undefined ? String(customContext.new) : '1'
    });

    if (customContext.auto_submit !== undefined) {
        params.set('auto_submit', String(customContext.auto_submit));
    }
    if (customContext.subject) {
        params.set('subject', String(customContext.subject).slice(0, 200));
    }
    if (customContext.description) {
        params.set('description', String(customContext.description).slice(0, 2500));
    }
    if (customContext.category) {
        params.set('category', String(customContext.category));
    }
    if (customContext.priority) {
        params.set('priority', String(customContext.priority));
    }
    if (customContext.has_photo) {
        params.set('has_photo', '1');
    }

    return `${HELPDESK_CONFIG.baseUrl}?${params.toString()}`;
}

function openHelpdeskTicket(customContext = {}) {
    const targetUrl = buildHelpdeskUrl(customContext);

    if (typeof window !== 'undefined') {
        const win = window.open(targetUrl, '_blank', 'noopener,noreferrer');
        if (!win) {
            window.location.href = targetUrl;
        }
    }
    return targetUrl;
}

function openHelpdeskModal(prefillCategory = '', prefillSubject = '') {
    const modal = document.getElementById('modal-helpdesk-report');
    if (!modal) return;

    // Tampilkan identitas pelapor
    const userBadge = document.getElementById('helpdesk-modal-user');
    if (userBadge) {
        const session = dapatkanSesiPenggunaAktif();
        userBadge.textContent = `${session.name} (${session.role})`;
    }

    // Prefill form bila ada parameter
    const catSelect = document.getElementById('helpdesk-modal-category');
    if (catSelect && prefillCategory) catSelect.value = prefillCategory;

    const subInput = document.getElementById('helpdesk-modal-subject');
    if (subInput && prefillSubject) subInput.value = prefillSubject;

    // Reset photo preview bila ada foto tersisa dari sesi sebelumnya
    removeHelpdeskPhoto();

    if (typeof openModalById === 'function') {
        openModalById('modal-helpdesk-report');
    } else {
        modal.classList.remove('hidden');
        modal.classList.add('flex');
    }
}

function closeHelpdeskModal() {
    if (typeof closeModalById === 'function') {
        closeModalById('modal-helpdesk-report');
    } else {
        const modal = document.getElementById('modal-helpdesk-report');
        if (modal) {
            modal.classList.remove('flex');
            modal.classList.add('hidden');
        }
    }
    removeHelpdeskPhoto();
}

function handleHelpdeskPhotoUpload(event) {
    const file = event.target && event.target.files && event.target.files[0];
    if (!file) return;

    if (!file.type || !file.type.startsWith('image/')) {
        if (typeof showNotification === 'function') {
            showNotification("Format Salah", "Pilih berkas gambar (JPG, PNG, atau WebP)", "error");
        } else {
            alert("Pilih berkas gambar (JPG, PNG, atau WebP)");
        }
        event.target.value = '';
        return;
    }

    // Batasi ukuran awal sebelum kompresi maksimal 10MB
    if (file.size > 10 * 1024 * 1024) {
        if (typeof showNotification === 'function') {
            showNotification("Berkas Terlalu Besar", "Ukuran foto maksimal 10MB", "error");
        } else {
            alert("Ukuran foto maksimal 10MB");
        }
        event.target.value = '';
        return;
    }

    const reader = new FileReader();
    reader.onload = function(evt) {
        const img = new Image();
        img.onload = function() {
            try {
                const canvas = document.createElement('canvas');
                const MAX_WIDTH = 900;
                const MAX_HEIGHT = 900;
                let width = img.width;
                let height = img.height;

                if (width > height) {
                    if (width > MAX_WIDTH) {
                        height = Math.round((height * MAX_WIDTH) / width);
                        width = MAX_WIDTH;
                    }
                } else {
                    if (height > MAX_HEIGHT) {
                        width = Math.round((width * MAX_HEIGHT) / height);
                        height = MAX_HEIGHT;
                    }
                }

                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, width, height);

                currentHelpdeskPhotoBase64 = canvas.toDataURL('image/jpeg', 0.65);
                currentHelpdeskPhotoName = file.name || 'foto_kendala.jpg';

                const dropzone = document.getElementById('helpdesk-photo-dropzone');
                const preview = document.getElementById('helpdesk-photo-preview');
                const previewImg = document.getElementById('helpdesk-photo-img');
                const nameEl = document.getElementById('helpdesk-photo-filename');
                const sizeEl = document.getElementById('helpdesk-photo-filesize');

                if (previewImg) previewImg.src = currentHelpdeskPhotoBase64;
                if (nameEl) nameEl.textContent = currentHelpdeskPhotoName;
                if (sizeEl) {
                    const approxKb = Math.round((currentHelpdeskPhotoBase64.length * 3 / 4) / 1024);
                    sizeEl.innerHTML = `<i class="fa-solid fa-circle-check text-[9px]"></i> Foto terlampir (~${approxKb} KB)`;
                }

                if (dropzone) dropzone.classList.add('hidden');
                if (preview) preview.classList.remove('hidden');
            } catch (err) {
                console.error("Gagal kompresi foto kendala:", err);
                currentHelpdeskPhotoBase64 = evt.target.result;
                currentHelpdeskPhotoName = file.name || 'foto_kendala.jpg';
                const preview = document.getElementById('helpdesk-photo-preview');
                const dropzone = document.getElementById('helpdesk-photo-dropzone');
                if (dropzone) dropzone.classList.add('hidden');
                if (preview) preview.classList.remove('hidden');
            }
        };
        img.src = evt.target.result;
    };
    reader.readAsDataURL(file);
}

function removeHelpdeskPhoto() {
    currentHelpdeskPhotoBase64 = null;
    currentHelpdeskPhotoName = null;

    const fileInput = document.getElementById('helpdesk-modal-photo');
    if (fileInput) fileInput.value = '';

    const dropzone = document.getElementById('helpdesk-photo-dropzone');
    if (dropzone) dropzone.classList.remove('hidden');

    const preview = document.getElementById('helpdesk-photo-preview');
    if (preview) preview.classList.add('hidden');

    const previewImg = document.getElementById('helpdesk-photo-img');
    if (previewImg) previewImg.src = '';
}

function openHelpdeskPortalDirect() {
    const url = buildHelpdeskUrl({ new: '0' });
    if (typeof window !== 'undefined') {
        const win = window.open(url, '_blank', 'noopener,noreferrer');
        if (!win) window.location.href = url;
    }
    return url;
}

function submitHelpdeskModal(event) {
    if (event && typeof event.preventDefault === 'function') {
        event.preventDefault();
    }

    const catEl = document.getElementById('helpdesk-modal-category');
    const subEl = document.getElementById('helpdesk-modal-subject');
    const descEl = document.getElementById('helpdesk-modal-description') || document.getElementById('helpdesk-modal-complaint');
    const urgentEl = document.getElementById('helpdesk-modal-urgent');

    const category = catEl ? catEl.value : 'other';
    const subject = subEl ? subEl.value.trim() : '';
    const complaint = descEl ? descEl.value.trim() : '';
    const isUrgent = urgentEl ? urgentEl.checked : false;

    if (!subject) {
        if (typeof showNotification === 'function') {
            showNotification("Data Kurang", "Mohon isi judul / ringkasan kendala", "error");
        } else {
            alert("Mohon isi judul / ringkasan kendala");
        }
        if (subEl) subEl.focus();
        return;
    }

    if (!complaint) {
        if (typeof showNotification === 'function') {
            showNotification("Data Kurang", "Mohon ceritakan rincian keluhan Anda", "error");
        } else {
            alert("Mohon ceritakan rincian keluhan Anda");
        }
        if (descEl) descEl.focus();
        return;
    }

    // Petakan label kategori yang ramah
    const categoryLabels = {
        bug_error: 'Bug / Error Sistem',
        data_transaction: 'Data Transaksi & Struk',
        account_login: 'Akun & Hak Akses',
        feature_question: 'Pertanyaan Fitur',
        other: 'Lainnya'
    };
    const categoryName = categoryLabels[category] || category;

    // Susun isi deskripsi / keluhan
    let fullDescription = `[KATEGORI: ${categoryName.toUpperCase()}]${isUrgent ? ' [PRIORITAS: MENDESAK]' : ''}\n\n${complaint}`;
    if (currentHelpdeskPhotoBase64) {
        fullDescription += `\n\n---\n[Lampiran Foto Masalah]: ${currentHelpdeskPhotoName || 'foto_masalah.jpg'} (Telah diverifikasi dan dilampirkan via SnackLoop client)`;
        try {
            if (typeof sessionStorage !== 'undefined') {
                sessionStorage.setItem('snackloop_helpdesk_last_photo', JSON.stringify({
                    timestamp: Date.now(),
                    name: currentHelpdeskPhotoName,
                    preview: currentHelpdeskPhotoBase64.slice(0, 1000)
                }));
            }
        } catch(e) {}
    }

    // Eksekusi pengiriman via laporkanKendalaKeHelpdesk dengan auto_submit
    const targetUrl = laporkanKendalaKeHelpdesk({
        subject: subject,
        description: fullDescription,
        category: category,
        isUrgent: isUrgent,
        has_photo: !!currentHelpdeskPhotoBase64
    });

    if (typeof showNotification === 'function') {
        showNotification("Laporan Terkirim", "Kendala dan rincian keluhan Anda berhasil diteruskan ke Meja Kerja VPS Helpdesk!", "success");
    }

    // Reset dan tutup modal
    const form = document.getElementById('form-helpdesk-report');
    if (form) form.reset();
    removeHelpdeskPhoto();
    closeHelpdeskModal();

    return targetUrl;
}

if (typeof window !== 'undefined') {
    window.SnackLoop = window.SnackLoop || {};
    window.SnackLoop.dapatkanSesiPenggunaAktif = dapatkanSesiPenggunaAktif;
    window.SnackLoop.laporkanKendalaKeHelpdesk = laporkanKendalaKeHelpdesk;
    window.SnackLoop.openHelpdeskTicket = openHelpdeskTicket;
    window.SnackLoop.openHelpdeskModal = openHelpdeskModal;
    window.SnackLoop.closeHelpdeskModal = closeHelpdeskModal;
    window.SnackLoop.handleHelpdeskPhotoUpload = handleHelpdeskPhotoUpload;
    window.SnackLoop.removeHelpdeskPhoto = removeHelpdeskPhoto;
    window.SnackLoop.openHelpdeskPortalDirect = openHelpdeskPortalDirect;
    window.SnackLoop.submitHelpdeskModal = submitHelpdeskModal;
    window.SnackLoop.buildHelpdeskUrl = buildHelpdeskUrl;

    window.dapatkanSesiPenggunaAktif = dapatkanSesiPenggunaAktif;
    window.laporkanKendalaKeHelpdesk = laporkanKendalaKeHelpdesk;
}


// --- [MODULE: 16-printer.js] ---
// ========================================================================================= //
// ==================== ENGINE CETAK STRUK KASIR THERMAL (58MM / 80MM) ===================== //
// ========================================================================================= //

function printThermalReceipt(receiptData, format = 'thermal58') {
    const is58 = format === 'thermal58';
    const paperWidth = is58 ? '48mm' : '72mm';
    const fontSize = is58 ? '10.5px' : '11.5px';

    const bizName = escapeHtml((appSettings?.businessName || 'SNACKLOOP ERP').toUpperCase());
    const bizTagline = escapeHtml(appSettings?.businessTagline || 'Sistem Distribusi Snack');
    const bizAddr = escapeHtml(appSettings?.businessAddress || '');
    const bizCity = escapeHtml(appSettings?.businessCity || '');
    const bizPhone = escapeHtml(appSettings?.whatsappPhone || '');
    const bankInfo = escapeHtml(appSettings?.bankAccount || '');

    const safeNoNota = escapeHtml(receiptData.noNota || 'Receipt');
    const safeDate = escapeHtml(receiptData.date || '');
    const safeCustomer = escapeHtml(receiptData.customer || 'Pelanggan Umum');
    const safeOperator = escapeHtml(receiptData.operator || (currentUser || 'Kasir'));

    let itemsRows = '';
    let subtotal = 0;

    (receiptData.items || []).forEach(item => {
        const itemTotal = (item.qty * item.sell);
        subtotal += itemTotal;
        const safeItemName = escapeHtml(item.name || 'Produk');
        itemsRows += `
            <div style="margin-bottom: 4px;">
                <div style="font-weight: bold; word-break: break-word;">${safeItemName}</div>
                <div style="display: flex; justify-content: space-between;">
                    <span>${item.qty} x ${item.sell.toLocaleString('id-ID')}</span>
                    <span>Rp ${itemTotal.toLocaleString('id-ID')}</span>
                </div>
            </div>
        `;
    });

    const extraCost = receiptData.extraCost || 0;
    const grandTotal = receiptData.grandTotal || (subtotal + extraCost);
    const paidAmount = Number(receiptData.paidAmount) || 0;
    const remainingAmount = Math.max(0, grandTotal - paidAmount);
    const isPartialPaid = receiptData.status !== 'Lunas' && paidAmount > 0;
    const statusBayar = receiptData.status === 'Lunas' ? 'LUNAS (SELESAI)' : (isPartialPaid ? 'CICILAN / SEBAGIAN' : 'TEMPO / BELUM LUNAS');

    const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <title>Struk_${safeNoNota}</title>
            <style>
                @page {
                    size: ${is58 ? '58mm' : '80mm'} auto;
                    margin: 0;
                }
                body {
                    font-family: 'Courier New', Courier, monospace;
                    font-size: ${fontSize};
                    color: #000;
                    background: #fff;
                    margin: 0;
                    padding: ${is58 ? '2mm 2mm 8mm 2mm' : '3mm 3mm 10mm 3mm'};
                    width: ${paperWidth};
                    max-width: ${paperWidth};
                    box-sizing: border-box;
                    line-height: 1.25;
                }
                .text-center { text-align: center; }
                .text-right { text-align: right; }
                .bold { font-weight: bold; }
                .divider { margin: 4px 0; border-top: 1px dashed #000; }
                .double-divider { margin: 4px 0; border-top: 1.5px solid #000; }
                .flex-between { display: flex; justify-content: space-between; }
                @media print {
                    body {
                        width: ${paperWidth};
                    }
                }
            </style>
        </head>
        <body>
            <div class="text-center">
                <div class="bold" style="font-size: ${is58 ? '13px' : '15px'};">${bizName}</div>
                <div style="font-size: 9.5px;">${bizTagline}</div>
                ${bizAddr ? `<div style="font-size: 9px;">${bizAddr}${bizCity ? ', ' + bizCity : ''}</div>` : ''}
                ${bizPhone ? `<div style="font-size: 9px;">WA: ${bizPhone}</div>` : ''}
            </div>

            <div class="double-divider"></div>

            <div style="font-size: 9.5px;">
                <div class="flex-between">
                    <span>No. Nota:</span>
                    <span class="bold">${safeNoNota}</span>
                </div>
                <div class="flex-between">
                    <span>Tanggal:</span>
                    <span>${safeDate}</span>
                </div>
                <div class="flex-between">
                    <span>Pelanggan:</span>
                    <span class="bold">${safeCustomer}</span>
                </div>
                <div class="flex-between">
                    <span>Petugas:</span>
                    <span>${safeOperator}</span>
                </div>
            </div>

            <div class="divider"></div>

            <!-- Items -->
            <div>
                ${itemsRows}
            </div>

            <div class="divider"></div>

            <!-- Total Calculations -->
            <div style="font-size: 10px;">
                <div class="flex-between">
                    <span>Subtotal:</span>
                    <span>Rp ${subtotal.toLocaleString('id-ID')}</span>
                </div>
                ${extraCost > 0 ? `
                <div class="flex-between">
                    <span>Ongkir/Biaya:</span>
                    <span>Rp ${extraCost.toLocaleString('id-ID')}</span>
                </div>` : ''}
                <div class="flex-between bold" style="font-size: ${is58 ? '12px' : '13px'}; margin-top: 2px;">
                    <span>TOTAL:</span>
                    <span>Rp ${grandTotal.toLocaleString('id-ID')}</span>
                </div>
                <div class="flex-between" style="margin-top: 3px;">
                    <span>Status:</span>
                    <span class="bold">${statusBayar}</span>
                </div>
                ${(receiptData.cashTendered > 0) ? `
                <div class="flex-between" style="margin-top: 2px;">
                    <span>Tunai/Bayar:</span>
                    <span>Rp ${Number(receiptData.cashTendered).toLocaleString('id-ID')}</span>
                </div>
                <div class="flex-between bold" style="margin-top: 2px;">
                    <span>Kembalian:</span>
                    <span>Rp ${Number(receiptData.changeDue || 0).toLocaleString('id-ID')}</span>
                </div>` : ''}
                ${isPartialPaid ? `
                <div class="flex-between" style="margin-top: 3px;">
                    <span>Sudah Dibayar:</span>
                    <span>Rp ${paidAmount.toLocaleString('id-ID')}</span>
                </div>
                <div class="flex-between bold" style="margin-top: 2px;">
                    <span>Sisa Tagihan:</span>
                    <span>Rp ${remainingAmount.toLocaleString('id-ID')}</span>
                </div>` : ''}
            </div>

            ${bankInfo ? `
            <div class="divider"></div>
            <div style="font-size: 9px;" class="text-center">
                <div class="bold">Rekening Pembayaran:</div>
                <div>${bankInfo}</div>
            </div>` : ''}

            <div class="double-divider"></div>

            <div class="text-center" style="font-size: 9px; margin-top: 4px;">
                <div>Barang yang sudah dibeli dapat ditukar</div>
                <div>bila kemasan rusak / melempem.</div>
                <div style="margin-top: 3px;" class="bold">*** TERIMA KASIH ***</div>
            </div>
        </body>
        </html>
    `;

    // Cetak menggunakan iframe tersembunyi untuk zero-margin Bluetooth printing
    let iframe = document.getElementById('thermal-print-iframe');
    if (!iframe) {
        iframe = document.createElement('iframe');
        iframe.id = 'thermal-print-iframe';
        iframe.style.position = 'fixed';
        iframe.style.left = '-9999px';
        iframe.style.top = '0';
        iframe.style.width = '0px';
        iframe.style.height = '0px';
        iframe.style.border = 'none';
        document.body.appendChild(iframe);
    }

    const doc = iframe.contentWindow.document;
    doc.open();
    doc.write(htmlContent);
    doc.close();

    setTimeout(() => {
        try {
            iframe.contentWindow.focus();
            iframe.contentWindow.print();
            showNotification("Cetak Struk", `Struk Thermal ${is58 ? '58mm' : '80mm'} berhasil dikirim ke printer!`, "success");
        } catch (e) {
            console.error("Gagal cetak iframe thermal:", e);
            showNotification("Gagal", "Tidak dapat membuka dialog cetak printer.", "error");
        }
    }, 400);
}

function printThermalReceiptFromTrx(targetTrx, format) {
    if (!targetTrx) return;
    const pool = (targetTrx.monthKey && transactionData[targetTrx.monthKey])
        ? transactionData[targetTrx.monthKey]
        : (typeof getAllTransactions === 'function' ? getAllTransactions() : []);

    let matchingTransactions = pool.filter(t => t.date === targetTrx.date && t.customer === targetTrx.customer);
    if (matchingTransactions.length === 0) {
        matchingTransactions = [targetTrx];
    }
    
    let items = [];
    let extraCost = 0;
    let grandTotal = 0;

    matchingTransactions.forEach(t => {
        items.push({
            name: t.itemName,
            qty: t.qty,
            sell: t.sell
        });
        extraCost += (t.extraCost || 0);
        grandTotal += t.totalSell;
    });

    printThermalReceipt({
        noNota: `TRX-${targetTrx.date.replace(/-/g, '')}-${String(targetTrx.id).slice(-4)}`,
        date: targetTrx.date,
        customer: targetTrx.customer,
        operator: currentUser || 'Kasir',
        status: targetTrx.status,
        cashTendered: targetTrx.cashTendered || targetTrx.cash_tendered || 0,
        changeDue: targetTrx.changeDue || targetTrx.change_due || 0,
        items: items,
        extraCost: extraCost,
        grandTotal: grandTotal
    }, format);
}

function printThermalReceiptFromInvoice(inv, format) {
    const foundTrxList = getAllTransactions().filter(t => t.date === inv.date && t.customer === inv.customer_name);
    const items = foundTrxList.length > 0
        ? foundTrxList.map(t => ({ name: t.itemName, qty: t.qty, sell: t.sell }))
        : [{ name: "Pembelian Produk SnackLoop", qty: 1, sell: inv.total_amount }];

    printThermalReceipt({
        noNota: inv.invoice_number,
        date: inv.date,
        customer: inv.customer_name,
        operator: currentUser || 'Kasir',
        status: inv.status,
        paidAmount: Number(inv.paid_amount) || 0,
        items: items,
        extraCost: 0,
        grandTotal: inv.total_amount
    }, format);
}

function buildThermalReceiptText(receiptData) {
    const bizName = (appSettings?.businessName || 'SNACKLOOP ERP').toUpperCase();
    const lines = [
        bizName,
        appSettings?.businessAddress ? `${appSettings.businessAddress}` : '',
        '--------------------------------',
        `No. Nota : ${receiptData.noNota || '-'}`,
        `Tanggal  : ${receiptData.date || '-'}`,
        `Pelanggan: ${receiptData.customer || 'Pelanggan'}`,
        `Status   : ${receiptData.status === 'Lunas' ? 'LUNAS' : (receiptData.paidAmount > 0 ? 'SEBAGIAN' : 'TEMPO')}`,
        '--------------------------------'
    ].filter(Boolean);

    (receiptData.items || []).forEach(it => {
        const sub = (Number(it.qty) || 0) * (Number(it.sell) || 0);
        lines.push(`${it.name}`);
        lines.push(`  ${it.qty} x ${Number(it.sell).toLocaleString('id-ID')} = Rp ${sub.toLocaleString('id-ID')}`);
    });

    const grandTotal = Number(receiptData.grandTotal) || 0;
    const paid = Number(receiptData.paidAmount) || 0;
    lines.push('--------------------------------');
    lines.push(`TOTAL    : Rp ${grandTotal.toLocaleString('id-ID')}`);
    if (receiptData.status !== 'Lunas' && paid > 0) {
        lines.push(`TERBAYAR : Rp ${paid.toLocaleString('id-ID')}`);
        lines.push(`SISA     : Rp ${Math.max(0, grandTotal - paid).toLocaleString('id-ID')}`);
    }
    if (appSettings?.bankAccount) lines.push(`Transfer : ${appSettings.bankAccount}`);
    lines.push('*** TERIMA KASIH ***');
    return lines.join('\n');
}

async function copyReceiptFromInvoice(invNumber) {
    const inv = (typeof invoiceData !== 'undefined' ? invoiceData : []).find(i => i.invoice_number === invNumber);
    if (!inv) return showNotification("Gagal", "Invoice tidak ditemukan.", "error");
    const foundTrx = typeof getAllTransactions === 'function'
        ? getAllTransactions().filter(t => t.date === inv.date && t.customer === inv.customer_name)
        : [];
    const items = foundTrx.length > 0
        ? foundTrx.map(t => ({ name: t.itemName, qty: t.qty, sell: t.sell }))
        : [{ name: 'Pembelian Produk SnackLoop', qty: 1, sell: inv.total_amount }];

    const text = buildThermalReceiptText({
        noNota: inv.invoice_number,
        date: inv.date,
        customer: inv.customer_name,
        status: inv.status,
        paidAmount: Number(inv.paid_amount) || 0,
        items,
        grandTotal: inv.total_amount
    });
    try {
        if (navigator?.clipboard?.writeText) await navigator.clipboard.writeText(text);
        showNotification("Struk Disalin", "Teks struk 58mm siap ditempel ke RawBT atau WhatsApp!", "success");
    } catch (err) {
        showNotification("Gagal Salin", "Clipboard tidak diizinkan oleh browser.", "warning");
    }
}

if (typeof window !== 'undefined') {
    window.buildThermalReceiptText = buildThermalReceiptText;
    window.copyReceiptFromInvoice = copyReceiptFromInvoice;
}

function testThermalPrintFromSettings() {
    const format = document.getElementById('set-print-format')?.value || appSettings.printFormat || 'thermal58';
    
    if (format === 'a4') {
        return showNotification("Format A4", "Format yang dipilih saat ini adalah Dokumen A4. Pilih 58mm atau 80mm untuk tes cetak printer thermal bluetooth.", "info");
    }

    const todayDateStr = getLocalDateStr();
    printThermalReceipt({
        noNota: `TES-${todayDateStr.replace(/-/g, '')}-001`,
        date: new Date().toLocaleDateString('id-ID'),
        customer: "Toko Contoh (Tes Struk)",
        operator: currentUser || 'Admin',
        status: "Lunas",
        items: [
            { name: "Makaroni Pedas Level 3", qty: 10, sell: 7500 },
            { name: "Keripik Singkong Balado", qty: 5, sell: 12000 },
            { name: "Basreng Daun Jeruk", qty: 5, sell: 10000 }
        ],
        extraCost: 0,
        grandTotal: 185000
    }, format);
}

