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
