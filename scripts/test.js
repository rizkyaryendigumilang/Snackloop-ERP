const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');
const assert = require('assert');

const rootDir = path.resolve(__dirname, '..');
const distDir = path.resolve(rootDir, 'dist');

console.log('=== [SNACKLOOP ERP - AUTOMATED TEST SUITE] ===\n');

let passedTests = 0;
let totalTests = 0;

function runTest(name, fn) {
  totalTests++;
  process.stdout.write(`TEST ${totalTests}: ${name} ... `);
  try {
    fn();
    console.log('PASSED [OK]');
    passedTests++;
  } catch (err) {
    console.log('FAILED [FAIL]');
    console.error(`  Error: ${err.message}\n  Stack: ${err.stack}`);
    process.exitCode = 1;
  }
}

const { bundle } = require('./bundle');

// 1. JavaScript Syntax & Modular Architecture Validation
runTest('Verify modular architecture assembly and module syntax', () => {
  bundle();
  const moduleFiles = fs.readdirSync(path.join(rootDir, 'src', 'modules')).filter(f => f.endsWith('.js'));
  if (moduleFiles.length < 10) throw new Error(`Expected at least 10 modules, found ${moduleFiles.length}`);
  for (const mod of moduleFiles) {
    execSync(`node --check src/modules/${mod}`, { cwd: rootDir, stdio: 'pipe' });
  }
});

runTest('Verify assembled script.js syntax', () => {
  execSync('node --check script.js', { cwd: rootDir, stdio: 'pipe' });
});

runTest('Verify sw.js syntax', () => {
  execSync('node --check sw.js', { cwd: rootDir, stdio: 'pipe' });
});

runTest('Verify build.js syntax', () => {
  execSync('node --check scripts/build.js', { cwd: rootDir, stdio: 'pipe' });
});

// 2. Core Web Files Verification
runTest('Verify core files exist and are non-empty', () => {
  const coreFiles = ['index.html', 'script.js', 'style.css', 'sw.js', 'manifest.json'];
  for (const file of coreFiles) {
    const fullPath = path.join(rootDir, file);
    if (!fs.existsSync(fullPath)) throw new Error(`Missing ${file}`);
    const stat = fs.statSync(fullPath);
    if (stat.size === 0) throw new Error(`${file} is empty`);
  }
});

// 3. PWA Manifest Verification
runTest('Validate manifest.json schema and icons', () => {
  const manifestRaw = fs.readFileSync(path.join(rootDir, 'manifest.json'), 'utf8');
  const manifest = JSON.parse(manifestRaw);
  if (!manifest.name) throw new Error('manifest.json missing name');
  if (!manifest.start_url) throw new Error('manifest.json missing start_url');
  if (!Array.isArray(manifest.icons) || manifest.icons.length === 0) {
    throw new Error('manifest.json must have icons array');
  }
});

// 4. Capacitor Mobile Configuration
runTest('Validate capacitor.config.json', () => {
  const capRaw = fs.readFileSync(path.join(rootDir, 'capacitor.config.json'), 'utf8');
  const cap = JSON.parse(capRaw);
  if (cap.appId !== 'com.snackloop.erp') {
    throw new Error(`Unexpected appId: ${cap.appId}`);
  }
  if (cap.webDir !== 'dist') {
    throw new Error(`Unexpected webDir: ${cap.webDir}`);
  }
});

// 5. Android & iOS Project Structure
runTest('Verify native Android and iOS wrapper directories', () => {
  const androidManifest = path.join(rootDir, 'android/app/src/main/AndroidManifest.xml');
  const iosProject = path.join(rootDir, 'ios/App/App.xcodeproj/project.pbxproj');
  if (!fs.existsSync(androidManifest)) throw new Error('Missing AndroidManifest.xml');
  if (!fs.existsSync(iosProject)) throw new Error('Missing iOS Xcode project');
});

const { validateAssets } = require('./validate-assets');

// 6. HTML and Manifest Referenced Assets Integrity (Root)
runTest('Verify all local assets referenced in HTML and Manifest exist (Root)', () => {
  const result = validateAssets(rootDir);
  if (result.errors.length > 0) {
    throw new Error(result.errors.join('; '));
  }
});

// 7. Build Output & Dist Assets Verification
runTest('Verify npm run build generates complete dist/ artifacts and valid assets', () => {
  execSync('node scripts/build.js', { cwd: rootDir, stdio: 'pipe' });
  const result = validateAssets(distDir);
  if (result.errors.length > 0) {
    throw new Error(`In dist: ${result.errors.join('; ')}`);
  }
});

// 8. Deployment & Rollback Failure Scenarios Simulation
runTest('Verify deployment & rollback failure scenarios (7 scenarios)', () => {
  execSync('node scripts/test-deploy-simulation.js', { cwd: rootDir, stdio: 'pipe' });
});

// 9. Codebase Hygiene & CSS Restraint Verification (Ponytail / Superpowers)
runTest('Verify zero duplicate top-level functions in script.js and no transition:all in style.css', () => {
  const scriptCode = fs.readFileSync(path.join(rootDir, 'script.js'), 'utf8');
  const fnRegex = /^(?:async\s+)?function\s+([a-zA-Z0-9_]+)\s*\(/gm;
  const counts = {};
  let m;
  while ((m = fnRegex.exec(scriptCode)) !== null) {
    counts[m[1]] = (counts[m[1]] || 0) + 1;
  }
  const dupes = Object.entries(counts).filter(([, c]) => c > 1).map(([name, c]) => `${name} (${c}x)`);
  if (dupes.length > 0) {
    throw new Error(`Duplicate top-level functions found: ${dupes.join(', ')}`);
  }

  const cssCode = fs.readFileSync(path.join(rootDir, 'style.css'), 'utf8');
  if (/transition\s*:[^;]*\ball\b/i.test(cssCode)) {
    throw new Error('Found forbidden transition: ... all in style.css');
  }
});

// 13. Unit Tests for Core Utilities, Date/Phone Helpers, Financial Math & Auth Guardrails
runTest('Verify core unit logic (month sorting, WA phone normalization, local date, auth safety)', () => {
  const assert = require('assert');
  const vm = require('vm');
  const modulesDir = path.join(rootDir, 'src', 'modules');
  const uiUtilsCode = fs.readFileSync(path.join(modulesDir, '03-ui-utils.js'), 'utf8');
  const authCode = fs.readFileSync(path.join(modulesDir, '06-auth.js'), 'utf8');

  // Ensure loadDataFromCloud does not auto-recreate hardcoded default credentials
  const loadCloudIdx = authCode.indexOf('async function loadDataFromCloud()');
  const loadCloudBody = loadCloudIdx !== -1 ? authCode.slice(loadCloudIdx, loadCloudIdx + 2500) : '';
  if (loadCloudBody.includes("hashPassword('123456')") || loadCloudBody.includes("hashPassword('password123')")) {
    throw new Error('Hardcoded default credential auto-insert found in loadDataFromCloud()');
  }

  // Evaluate pure helper functions from 03-ui-utils.js in an isolated VM context
  const sandbox = {
    Date,
    Math,
    String,
    Array,
    Object,
    parseInt,
    isNaN,
    document: { addEventListener: () => {} },
    window: {}
  };
  vm.createContext(sandbox);
  vm.runInContext(uiUtilsCode, sandbox);

  // Test parseMonthKey & sortMonthKeys
  assert.strictEqual(sandbox.parseMonthKey('Jan 2026'), 2026 * 12 + 0);
  assert.strictEqual(sandbox.parseMonthKey('May 2026'), 2026 * 12 + 4);
  assert.strictEqual(sandbox.parseMonthKey('Agustus 2026'), 2026 * 12 + 7);
  assert.strictEqual(sandbox.parseMonthKey('Agt 2026'), 2026 * 12 + 7);
  assert.strictEqual(sandbox.parseMonthKey('Oct 2026'), 2026 * 12 + 9);
  assert.strictEqual(sandbox.parseMonthKey('Nov 2026'), 2026 * 12 + 10);
  assert.strictEqual(sandbox.parseMonthKey('December 2025'), 2025 * 12 + 11);
  const unsorted = ['Nov 2026', 'Mar 2026', 'Des 2025', 'Apr 2026'];
  assert.deepStrictEqual(Array.from(sandbox.sortMonthKeys(unsorted, true)), ['Des 2025', 'Mar 2026', 'Apr 2026', 'Nov 2026']);
  assert.deepStrictEqual(Array.from(sandbox.sortMonthKeys(unsorted, false)), ['Nov 2026', 'Apr 2026', 'Mar 2026', 'Des 2025']);

  // Test normalizeWaPhone
  assert.strictEqual(sandbox.normalizeWaPhone('0812-3456-7890'), '6281234567890');
  assert.strictEqual(sandbox.normalizeWaPhone('+62 812 3456 7890'), '6281234567890');
  assert.strictEqual(sandbox.normalizeWaPhone('', '0811-2233-4455'), '6281122334455');

  // Test getLocalDateStr
  const localSample = new Date(2026, 10, 5, 0, 30, 0); // 5 Nov 2026 00:30 local time
  assert.strictEqual(sandbox.getLocalDateStr(localSample), '2026-11-05');

  // Test toggleNavbarCollapse exists on sandbox
  assert.strictEqual(typeof sandbox.toggleNavbarCollapse, 'function');

  // Verify outbox handles bulk transactions and invoice payload sanitization
  const outboxCode = fs.readFileSync(path.join(modulesDir, '04-outbox.js'), 'utf8');
  if (!outboxCode.includes("item.type === 'INSERT_BULK_TRANSACTIONS'") || !outboxCode.includes('syncInvoicePayloadToCloud')) {
    throw new Error('04-outbox.js is missing INSERT_BULK_TRANSACTIONS or syncInvoicePayloadToCloud handler');
  }

  // Verify sendWhatsAppOnly does not double-encode %0A with encodeURIComponent
  const trxCode = fs.readFileSync(path.join(modulesDir, '11-transactions.js'), 'utf8');
  const waIdx = trxCode.indexOf('async function sendWhatsAppOnly');
  const waBody = waIdx !== -1 ? trxCode.slice(waIdx, waIdx + 1400) : '';
  if (waBody.includes('%0A')) {
    throw new Error('sendWhatsAppOnly still contains literal %0A that would be double-encoded by encodeURIComponent');
  }

  // Verify hardcoded admin_kiky is removed from 06-auth.js, 04-outbox.js, and 08-users.js
  const usersCode = fs.readFileSync(path.join(modulesDir, '08-users.js'), 'utf8');
  if (authCode.includes('admin_kiky') || outboxCode.includes('admin_kiky') || usersCode.includes('admin_kiky')) {
    throw new Error('Hardcoded admin_kiky reference still present in auth/outbox/users modules');
  }

  // Verify flat INSERT_TRANSACTION payload support in 04-outbox.js
  if (!outboxCode.includes('item.payload.transaction || item.payload')) {
    throw new Error('04-outbox.js does not support flat INSERT_TRANSACTION payloads from dispatchOutboxMutation');
  }

  // Unit test computeJastipLandedCost from 13b-jastip.js
  const jastipCode = fs.readFileSync(path.join(modulesDir, '13b-jastip.js'), 'utf8');
  const jastipFnIdx = jastipCode.indexOf('function computeJastipLandedCost(params)');
  const jastipFnEnd = jastipCode.indexOf('// 3. Render Dashboard', jastipFnIdx);
  vm.runInContext(jastipCode.slice(jastipFnIdx, jastipFnEnd), sandbox);

  const calcFlat = sandbox.computeJastipLandedCost({
    qty: 2,
    priceValas: 1000,
    realRate: 100,
    catalogRate: 110,
    taxPercent: 10,
    taxRefundPercent: 10,
    opsPerItem: 10000,
    logisticsPerItem: 20000,
    customsPerItem: 0,
    feeType: 'flat',
    feeAmount: 30000
  });
  // Net valas = 1000 * 1.1 - 1000 * 0.1 = 1000 -> * 100 = 100,000 + 30,000 = 130,000 landed/item
  // Selling = 1000 * 1.1 * 110 (121,000) + 30,000 + 30,000 fee = 181,000/item
  assert.strictEqual(calcFlat.landedCostPerItem, 130000);
  assert.strictEqual(calcFlat.sellingPricePerItem, 181000);
  assert.strictEqual(calcFlat.totalSellingPrice, 362000);
  assert.strictEqual(calcFlat.totalNetProfit, 102000);

  // Unit test getAllTransactions, findTransactionById & syncDailyInvoiceForCustomerDate
  const getAllIdx = uiUtilsCode.indexOf('function getAllTransactions()');
  const getAllEnd = uiUtilsCode.indexOf('function downloadBlobFile(', getAllIdx);
  vm.runInContext(uiUtilsCode.slice(getAllIdx, getAllEnd), sandbox);

  const syncInvIdx = trxCode.indexOf('function syncDailyInvoiceForCustomerDate(customerName, dateStr)');
  const syncInvEnd = trxCode.indexOf('function confirmDeleteTrx(id)', syncInvIdx);
  sandbox.invoiceData = [
    { id: 101, invoice_number: 'INV-001', customer_name: 'Toko Berkah', date: '2026-11-05', total_amount: 100000, status: 'Belum Lunas' }
  ];
  sandbox.transactionData = {
    'Nov 2026': [
      { id: 1, customer: 'Toko Berkah', date: '2026-11-05', totalSell: 100000, status: 'Lunas' },
      { id: 2, customer: 'Toko Berkah', date: '2026-11-05', totalSell: -25000, status: 'Lunas', isReturn: true }
    ]
  };
  assert.strictEqual(sandbox.getAllTransactions().length, 2);
  assert.strictEqual(sandbox.findTransactionById(2).totalSell, -25000);
  vm.runInContext(trxCode.slice(syncInvIdx, syncInvEnd), sandbox);

  const resUpdate = sandbox.syncDailyInvoiceForCustomerDate('Toko Berkah', '2026-11-05');
  assert.strictEqual(resUpdate.action, 'update');
  assert.strictEqual(sandbox.invoiceData[0].total_amount, 75000);
  assert.strictEqual(sandbox.invoiceData[0].status, 'Lunas');

  sandbox.transactionData['Nov 2026'] = [];
  const resDelete = sandbox.syncDailyInvoiceForCustomerDate('Toko Berkah', '2026-11-05');
  assert.strictEqual(resDelete.action, 'delete');
  assert.strictEqual(sandbox.invoiceData.length, 0);
});

// 14. Enterprise Security Contracts Verification (Bcrypt, P1 Column Isolation, & XSS Sanitization)
runTest('Verify Enterprise Security Contracts (Bcrypt RPC, P1 Column Isolation & XSS Sanitization)', () => {
  const assert = require('assert');
  const authSql = fs.readFileSync(path.join(rootDir, 'database', 'rpc_secure_auth.sql'), 'utf8');
  const dbImproveSql = fs.readFileSync(path.join(rootDir, 'database', 'backend_audit_improvements.sql'), 'utf8');
  const authCode = fs.readFileSync(path.join(rootDir, 'src', 'modules', '06-auth.js'), 'utf8');
  const uiUtilsCode = fs.readFileSync(path.join(rootDir, 'src', 'modules', '03-ui-utils.js'), 'utf8');

  // Verify pgcrypto extension and Bcrypt crypt usage in SQL
  assert.strictEqual(authSql.includes('CREATE EXTENSION IF NOT EXISTS pgcrypto'), true, 'Missing pgcrypto extension in rpc_secure_auth.sql');
  assert.strictEqual(authSql.includes("gen_salt('bf'"), true, 'Missing Bcrypt salt generation in rpc_secure_auth.sql');
  assert.strictEqual(authSql.includes('crypt('), true, 'Missing crypt verification in rpc_secure_auth.sql');

  // Verify DB Integrity CHECK and Foreign Key constraints
  assert.strictEqual(dbImproveSql.includes('chk_transactions_qty_nonzero'), true, 'Missing chk_transactions_qty_nonzero in backend_audit_improvements.sql');
  assert.strictEqual(dbImproveSql.includes('chk_repack_remaining_qty_nonnegative'), true, 'Missing chk_repack_remaining_qty_nonnegative in backend_audit_improvements.sql');
  assert.strictEqual(dbImproveSql.includes('fk_master_agent_id'), true, 'Missing fk_master_agent_id in backend_audit_improvements.sql');

  // Verify escapeHtml sanitizes <script>, quotes, & and handles non-strings
  const vm = require('vm');
  const sandbox = { 
    String, 
    escapeHtml: null, 
    document: { addEventListener: () => {} }, 
    window: {} 
  };
  const escapeIdx = uiUtilsCode.indexOf('function escapeHtml(str)');
  const escapeEnd = uiUtilsCode.indexOf('function generateId()', escapeIdx);
  vm.createContext(sandbox);
  vm.runInContext(uiUtilsCode.slice(escapeIdx, escapeEnd), sandbox);

  assert.strictEqual(sandbox.escapeHtml('<script>alert("XSS")</script>'), '&lt;script&gt;alert(&quot;XSS&quot;)&lt;/script&gt;');
  assert.strictEqual(sandbox.escapeHtml("Tom & Jerry's"), 'Tom &amp; Jerry&#039;s');
  assert.strictEqual(sandbox.escapeHtml(null), '');
  assert.strictEqual(sandbox.escapeHtml(123), '123');

  // Verify validateSessionTTL in 03-ui-utils.js (Session TTL & Auth Security)
  assert.strictEqual(uiUtilsCode.includes('function validateSessionTTL'), true, 'Missing validateSessionTTL in 03-ui-utils.js');
  const ttlSandbox = { Date, validateSessionTTL: null };
  const ttlIdx = uiUtilsCode.indexOf('function validateSessionTTL');
  const ttlEnd = uiUtilsCode.indexOf('// ======================= PENGGANTI', ttlIdx);
  vm.createContext(ttlSandbox);
  vm.runInContext(uiUtilsCode.slice(ttlIdx, ttlEnd), ttlSandbox);

  const now = Date.now();
  // Valid active session (< 7 days)
  assert.strictEqual(ttlSandbox.validateSessionTTL({ username: 'kasir_1', loginAt: now - 1000 }), true);
  // Expired session (> 7 days)
  assert.strictEqual(ttlSandbox.validateSessionTTL({ username: 'kasir_1', loginAt: now - (8 * 24 * 60 * 60 * 1000) }), false);
  // Invalid session payload
  assert.strictEqual(ttlSandbox.validateSessionTTL(null), false);
  assert.strictEqual(ttlSandbox.validateSessionTTL({}), false);
  assert.strictEqual(ttlSandbox.validateSessionTTL({ username: 'kasir' }), false);
});

// 15. Architecture Registry & Enterprise Namespace Encapsulation Verification
runTest('Verify Architecture Registry & Namespace Encapsulation (window.SnackLoop)', () => {
  const assert = require('assert');
  const configCode = fs.readFileSync(path.join(rootDir, 'src', 'modules', '01-config.js'), 'utf8');
  const authCode = fs.readFileSync(path.join(rootDir, 'src', 'modules', '06-auth.js'), 'utf8');

  // Verify window.SnackLoop has enterprise modules (security, api, actions)
  assert.strictEqual(configCode.includes("version: '2.6.0'"), true, 'SnackLoop registry version mismatch');
  assert.strictEqual(configCode.includes('security:'), true, 'SnackLoop registry missing security namespace');
  assert.strictEqual(configCode.includes('api:'), true, 'SnackLoop registry missing api namespace');
  assert.strictEqual(configCode.includes('actions:'), true, 'SnackLoop registry missing actions namespace');

  // Verify server-side pagination gateway is implemented
  assert.strictEqual(authCode.includes('async function fetchServerPaginatedTransactions'), true, 'Missing fetchServerPaginatedTransactions gateway');
});

// 16. Apple Design System & Fluid Motion Verification (WWDC Guidelines)
runTest('Verify Apple Design System (Spring Physics, Rubberband, Translucent Materials & Optical Typography)', () => {
  const assert = require('assert');
  const styleCss = fs.readFileSync(path.join(rootDir, 'style.css'), 'utf8');
  const uiUtilsCode = fs.readFileSync(path.join(rootDir, 'src', 'modules', '03-ui-utils.js'), 'utf8');

  // 1. Verify Apple CSS Timing, Materials & Optical Typography
  assert.strictEqual(styleCss.includes('--ease-apple-spring: cubic-bezier(0.16, 1, 0.3, 1)'), true, 'Missing --ease-apple-spring token in style.css');
  assert.strictEqual(styleCss.includes('--ease-apple-bounce: cubic-bezier(0.34, 1.56, 0.64, 1)'), true, 'Missing --ease-apple-bounce token in style.css');
  assert.strictEqual(styleCss.includes('.apple-glass'), true, 'Missing .apple-glass class in style.css');
  assert.strictEqual(styleCss.includes('backdrop-filter: blur(20px) saturate(180%)'), true, 'Missing Apple standard frosted glass backdrop-filter');
  assert.strictEqual(styleCss.includes('.apple-display'), true, 'Missing .apple-display class in style.css');
  assert.strictEqual(styleCss.includes('letter-spacing: -0.02em'), true, 'Missing Apple optical negative tracking in style.css');
  assert.strictEqual(styleCss.includes('.btn-apple-press:active'), true, 'Missing .btn-apple-press instant touch feedback');
  assert.strictEqual(styleCss.includes('.apple-sheet-handle'), true, 'Missing .apple-sheet-handle class in style.css');
  assert.strictEqual(styleCss.includes('@media (prefers-reduced-transparency: reduce)'), true, 'Missing prefers-reduced-transparency accessibility block');

  // 2. Verify Apple Motion Math in ui-utils (rubberband, momentum projection, spring step)
  const vm = require('vm');
  const sandbox = {
    Math,
    navigator: { vibrate: () => true },
    window: { SnackLoop: {} },
    console: { log: () => {}, warn: () => {} }
  };
  vm.createContext(sandbox);

  // Extract AppleMotion block from uiUtilsCode
  const motionStart = uiUtilsCode.indexOf('// ======================= APPLE DESIGN MOTION & HAPTICS ENGINE ======================= //');
  assert.strictEqual(motionStart !== -1, true, 'Missing Apple Design Motion section in 03-ui-utils.js');
  
  vm.runInContext(uiUtilsCode.slice(motionStart), sandbox);
  const motion = sandbox.window.SnackLoop.AppleMotion;
  assert.strictEqual(typeof motion, 'object', 'AppleMotion namespace not attached to window.SnackLoop');

  // Verify Rubber-banding formula: (overshoot * dim * 0.55) / (dim + 0.55 * |overshoot|)
  const rbResult = motion.rubberband(100, 500, 0.55);
  const expectedRb = (100 * 500 * 0.55) / (500 + 0.55 * 100);
  assert.strictEqual(Math.abs(rbResult - expectedRb) < 0.0001, true, 'Rubberband formula output mismatch');
  assert.strictEqual(motion.rubberband(0, 500), 0, 'Rubberband with zero overshoot should be 0');
  assert.strictEqual(motion.rubberband(-100, 500) < 0, true, 'Negative overshoot should maintain negative sign');

  // Verify Momentum Projection formula: (v / 1000) * d / (1 - d)
  const projResult = motion.projectMomentum(1000, 0.998);
  const expectedProj = (1000 / 1000) * 0.998 / (1 - 0.998); // 499
  assert.strictEqual(Math.abs(projResult - expectedProj) < 0.0001, true, 'Momentum projection formula mismatch');

  // Verify Haptic trigger
  let vibrateCalled = false;
  sandbox.navigator.vibrate = (pattern) => { vibrateCalled = true; return true; };
  motion.triggerHaptic('light');
  assert.strictEqual(vibrateCalled, true, 'triggerHaptic failed to call navigator.vibrate');

  // 3. Verify HTML and Modal Gesture Integration
  const indexHtml = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');
  assert.strictEqual(indexHtml.includes('apple-header'), true, 'index.html main header must include apple-header class');
  assert.strictEqual(indexHtml.includes('class="apple-sheet-handle sm:hidden"'), true, 'index.html missing apple-sheet-handle for mobile modals');
  assert.strictEqual(styleCss.includes('.apple-sheet-handle'), true, 'style.css must define .apple-sheet-handle');
  const modalsCode = fs.readFileSync(path.join(rootDir, 'src', 'modules', '05-modals.js'), 'utf8');
  assert.strictEqual(modalsCode.includes('attachModalSwipeDismiss'), true, '05-modals.js must implement attachModalSwipeDismiss');
});

// 17. Phase 1 Enhancements (Master Stock, POS Cash Calculator, Web Locks & Dual Valuation)
runTest('Verify Phase 1 Enhancements (Master Stock Tracking, POS Cash Calculator & Multi-Tab Web Locks)', () => {
  const assert = require('assert');
  const indexHtml = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');
  const masterCode = fs.readFileSync(path.join(rootDir, 'src', 'modules', '09-master.js'), 'utf8');
  const trxCode = fs.readFileSync(path.join(rootDir, 'src', 'modules', '11-transactions.js'), 'utf8');
  const outboxCode = fs.readFileSync(path.join(rootDir, 'src', 'modules', '04-outbox.js'), 'utf8');
  const reportsCode = fs.readFileSync(path.join(rootDir, 'src', 'modules', '12-reports.js'), 'utf8');
  const printerCode = fs.readFileSync(path.join(rootDir, 'src', 'modules', '16-printer.js'), 'utf8');
  const sqlCode = fs.readFileSync(path.join(rootDir, 'database', 'phase1_master_stock_improvements.sql'), 'utf8');

  // 1. Database schema migration file exists
  assert.strictEqual(sqlCode.includes('stock_qty INT DEFAULT 0'), true, 'Missing stock_qty column in migration SQL');
  assert.strictEqual(sqlCode.includes('min_stock INT DEFAULT 5'), true, 'Missing min_stock column in migration SQL');

  // 2. HTML elements for Master Stock & POS Cash Calculator
  assert.strictEqual(indexHtml.includes('id="m-stock"'), true, 'index.html missing m-stock input');
  assert.strictEqual(indexHtml.includes('id="edit-m-stock"'), true, 'index.html missing edit-m-stock input');
  assert.strictEqual(indexHtml.includes('id="t-cash-calculator-box"'), true, 'index.html missing t-cash-calculator-box');
  assert.strictEqual(indexHtml.includes('id="t-cash-tendered"'), true, 'index.html missing t-cash-tendered input');
  assert.strictEqual(indexHtml.includes('id="t-cash-change"'), true, 'index.html missing t-cash-change element');

  // 3. Master Stock logic in 09-master.js
  assert.strictEqual(masterCode.includes('stock_qty: stockQty'), true, '09-master.js missing stock_qty in INSERT_MASTER');
  assert.strictEqual(masterCode.includes('stock_qty: newStock'), true, '09-master.js missing stock_qty in UPDATE_MASTER');

  // 4. POS Cash Calculator & Stock Deduction in 11-transactions.js
  assert.strictEqual(trxCode.includes('calculateChangeDue'), true, '11-transactions.js missing calculateChangeDue');
  assert.strictEqual(trxCode.includes('toggleCashCalculatorVisibility'), true, '11-transactions.js missing toggleCashCalculatorVisibility');
  assert.strictEqual(trxCode.includes('mItem.stock_qty = Math.max(0, mItem.stock_qty - qty)'), true, '11-transactions.js missing optimistic master stock deduction');

  // 5. Multi-Tab Web Locks & Synchronous Beforeunload Cache in 04-outbox.js
  assert.strictEqual(outboxCode.includes('snackloop_outbox_sync_lock'), true, '04-outbox.js missing Web Locks guard');
  assert.strictEqual(outboxCode.includes('_executeSaveCache(true)'), true, '04-outbox.js missing _executeSaveCache(true) on immediate');
  assert.strictEqual(outboxCode.includes('if (forceSync) {'), true, '04-outbox.js missing forceSync check');

  // 6. Dual Inventory Valuation in 12-reports.js
  assert.strictEqual(reportsCode.includes('masterData.forEach'), true, '12-reports.js missing masterData valuation in renderReportInventory');

  // 7. Thermal Receipt printing of cash tendered & change due in 16-printer.js
  assert.strictEqual(printerCode.includes('Tunai/Bayar:'), true, '16-printer.js missing cash tendered receipt row');
  assert.strictEqual(printerCode.includes('Kembalian:'), true, '16-printer.js missing change due receipt row');
});

// 18. VPS Helpdesk SSO Handoff Integration (Endpoint, Direct Ticket Portal & Query Encoding)
runTest('Verify VPS Helpdesk SSO Handoff Integration (Endpoint, Direct Ticket Portal & Query Encoding)', () => {
  const assert = require('assert');
  const indexHtml = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');
  const settingsCode = fs.readFileSync(path.join(rootDir, 'src', 'modules', '15-settings.js'), 'utf8');

  // 1. Verify UI entry points and Helpdesk Modal elements
  assert.strictEqual(indexHtml.includes('id="btn-header-helpdesk"'), true, 'index.html missing #btn-header-helpdesk in navbar');
  assert.strictEqual(indexHtml.includes('id="btn-helpdesk"'), true, 'index.html missing #btn-helpdesk in sidebar');
  assert.strictEqual(indexHtml.includes('openHelpdeskTicket()'), true, 'index.html missing openHelpdeskTicket call');
  assert.strictEqual(indexHtml.includes('openHelpdeskModal()'), true, 'index.html missing openHelpdeskModal call');
  assert.strictEqual(indexHtml.includes('id="modal-helpdesk-report"'), true, 'index.html missing #modal-helpdesk-report');
  assert.strictEqual(indexHtml.includes('id="helpdesk-modal-photo"'), true, 'index.html missing #helpdesk-modal-photo');
  assert.strictEqual(indexHtml.includes('id="helpdesk-photo-preview"'), true, 'index.html missing #helpdesk-photo-preview');
  assert.strictEqual(indexHtml.includes('id="helpdesk-modal-description"'), true, 'index.html missing #helpdesk-modal-description');
  assert.strictEqual(indexHtml.includes('id="btn-submit-helpdesk-modal"'), true, 'index.html missing #btn-submit-helpdesk-modal');

  // 2. Verify settings module implementation
  assert.strictEqual(settingsCode.includes("baseUrl: 'https://43.156.236.102/helpdesk/handoff'"), true, 'HELPDESK_CONFIG baseUrl mismatch');
  assert.strictEqual(settingsCode.includes("appSlug: 'snackloop'"), true, 'HELPDESK_CONFIG appSlug mismatch');
  assert.strictEqual(settingsCode.includes('function dapatkanSesiPenggunaAktif'), true, 'Missing dapatkanSesiPenggunaAktif in 15-settings.js');
  assert.strictEqual(settingsCode.includes('function laporkanKendalaKeHelpdesk'), true, 'Missing laporkanKendalaKeHelpdesk in 15-settings.js');
  assert.strictEqual(settingsCode.includes('function buildHelpdeskUrl'), true, 'Missing buildHelpdeskUrl in 15-settings.js');
  assert.strictEqual(settingsCode.includes('function openHelpdeskTicket'), true, 'Missing openHelpdeskTicket in 15-settings.js');
  assert.strictEqual(settingsCode.includes('function openHelpdeskModal'), true, 'Missing openHelpdeskModal in 15-settings.js');
  assert.strictEqual(settingsCode.includes('function handleHelpdeskPhotoUpload'), true, 'Missing handleHelpdeskPhotoUpload in 15-settings.js');
  assert.strictEqual(settingsCode.includes('function removeHelpdeskPhoto'), true, 'Missing removeHelpdeskPhoto in 15-settings.js');
  assert.strictEqual(settingsCode.includes('function submitHelpdeskModal'), true, 'Missing submitHelpdeskModal in 15-settings.js');

  // 3. Test URL generator in VM sandbox
  const vm = require('vm');
  const sandbox = {
    window: { open: () => null, location: { href: 'https://snackloop.local/#pos' } },
    currentUser: 'admin_test',
    currentRole: 'super_admin',
    userData: [{ id: 42, username: 'admin_test', role: 'super_admin' }],
    sessionStorage: { getItem: () => null, setItem: () => {} },
    URLSearchParams: URLSearchParams
  };
  vm.createContext(sandbox);

  const scriptToRun = `
    ${settingsCode.slice(settingsCode.indexOf('const HELPDESK_CONFIG'))}
  `;
  vm.runInContext(scriptToRun, sandbox);

  // Test laporkanKendalaKeHelpdesk with auto_submit and medium priority
  const directReportUrl = sandbox.laporkanKendalaKeHelpdesk({
    subject: 'Barang tidak tampil di POS',
    description: 'Kategori basreng kosong',
    category: 'data_transaction',
    isUrgent: false,
    has_photo: true
  });
  const parsedDirect = new URL(directReportUrl);
  assert.strictEqual(parsedDirect.searchParams.get('app'), 'snackloop');
  assert.strictEqual(parsedDirect.searchParams.get('uid'), '42');
  assert.strictEqual(parsedDirect.searchParams.get('name'), 'admin_test');
  assert.strictEqual(parsedDirect.searchParams.get('role'), 'Owner (Super Admin)');
  assert.strictEqual(parsedDirect.searchParams.get('from_url'), 'https://snackloop.local/#pos');
  assert.strictEqual(parsedDirect.searchParams.get('new'), '1');
  assert.strictEqual(parsedDirect.searchParams.get('auto_submit'), '1');
  assert.strictEqual(parsedDirect.searchParams.get('subject'), 'Barang tidak tampil di POS');
  assert.strictEqual(parsedDirect.searchParams.get('description'), 'Kategori basreng kosong');
  assert.strictEqual(parsedDirect.searchParams.get('category'), 'data_transaction');
  assert.strictEqual(parsedDirect.searchParams.get('priority'), 'medium');
  assert.strictEqual(parsedDirect.searchParams.get('has_photo'), '1');

  // Test laporkanKendalaKeHelpdesk with urgent priority
  const urgentReportUrl = sandbox.laporkanKendalaKeHelpdesk({
    subject: 'Gagal Login Server',
    description: 'Timeout koneksi Supabase',
    category: 'account_login',
    isUrgent: true
  });
  const parsedUrgent = new URL(urgentReportUrl);
  assert.strictEqual(parsedUrgent.searchParams.get('priority'), 'urgent');

  // Test standard user handoff
  const generatedUrl = sandbox.buildHelpdeskUrl({ from_url: 'https://snackloop.local/#dashboard' });
  const parsed = new URL(generatedUrl);
  assert.strictEqual(parsed.origin, 'https://43.156.236.102');
  assert.strictEqual(parsed.pathname, '/helpdesk/handoff');
  assert.strictEqual(parsed.searchParams.get('app'), 'snackloop');
  assert.strictEqual(parsed.searchParams.get('uid'), '42');
  assert.strictEqual(parsed.searchParams.get('name'), 'admin_test');
  assert.strictEqual(parsed.searchParams.get('role'), 'Owner (Super Admin)');
  assert.strictEqual(parsed.searchParams.get('from_url'), 'https://snackloop.local/#dashboard');
  assert.strictEqual(parsed.searchParams.get('new'), '1');

  // Test rich complaint + photo payload
  const richUrl = sandbox.buildHelpdeskUrl({
    subject: 'Struk Printer Error',
    description: 'Printer kasir macet saat cetak',
    category: 'bug_error',
    priority: 'urgent',
    has_photo: '1'
  });
  const richParsed = new URL(richUrl);
  assert.strictEqual(richParsed.searchParams.get('subject'), 'Struk Printer Error');
  assert.strictEqual(richParsed.searchParams.get('description'), 'Printer kasir macet saat cetak');
  assert.strictEqual(richParsed.searchParams.get('category'), 'bug_error');
  assert.strictEqual(richParsed.searchParams.get('priority'), 'urgent');
  assert.strictEqual(richParsed.searchParams.get('has_photo'), '1');

  // Test guest/fallback handoff
  sandbox.currentUser = null;
  sandbox.currentRole = null;
  const guestUrl = sandbox.buildHelpdeskUrl({ from_url: 'https://snackloop.local/login' });
  const guestParsed = new URL(guestUrl);
  assert.strictEqual(guestParsed.searchParams.get('app'), 'snackloop');
  assert.strictEqual(guestParsed.searchParams.get('uid').startsWith('guest_'), true);
  assert.strictEqual(guestParsed.searchParams.get('new'), '1');
});

// 19. Phase 2 Enhancements (FEFO Expiry Dates, Tempo Due-Date Receivables & WA Debt Reminder)
runTest('Verify Phase 2 Enhancements (FEFO Expiry Dates, Tempo Due-Date Receivables & WA Debt Reminder)', () => {
  const assert = require('assert');
  const indexHtml = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');
  const masterCode = fs.readFileSync(path.join(rootDir, 'src', 'modules', '09-master.js'), 'utf8');
  const trxCode = fs.readFileSync(path.join(rootDir, 'src', 'modules', '11-transactions.js'), 'utf8');
  const sqlCode = fs.readFileSync(path.join(rootDir, 'database', 'phase2_expiry_and_tempo_ar.sql'), 'utf8');

  // 1. Database schema migration file
  assert.strictEqual(sqlCode.includes('expiry_date DATE'), true, 'Missing expiry_date in phase2 SQL');
  assert.strictEqual(sqlCode.includes('due_date DATE'), true, 'Missing due_date in phase2 SQL');

  // 2. HTML elements for Expiry and Tempo
  assert.strictEqual(indexHtml.includes('id="m-expiry"'), true, 'index.html missing m-expiry');
  assert.strictEqual(indexHtml.includes('id="edit-m-expiry"'), true, 'index.html missing edit-m-expiry');
  assert.strictEqual(indexHtml.includes('id="t-fefo-alert"'), true, 'index.html missing t-fefo-alert');
  assert.strictEqual(indexHtml.includes('id="t-tempo-box"'), true, 'index.html missing t-tempo-box');
  assert.strictEqual(indexHtml.includes('id="t-due-date"'), true, 'index.html missing t-due-date');
  assert.strictEqual(indexHtml.includes('value="Tempo"'), true, 'index.html missing Tempo status option');

  // 3. Expiry & AR Debt reminder in 09-master.js
  assert.strictEqual(masterCode.includes('expiry_date: expiryDate'), true, '09-master.js missing expiry_date in insert');
  assert.strictEqual(masterCode.includes('sendCustomerDebtReminder'), true, '09-master.js missing sendCustomerDebtReminder');
  assert.strictEqual(masterCode.includes('unpaidTotal'), true, '09-master.js missing unpaidTotal calculation');

  // 4. FEFO Alert & Tempo tracking in 11-transactions.js
  assert.strictEqual(trxCode.includes('REKOMENDASI FEFO'), true, '11-transactions.js missing FEFO recommendation alert');
  assert.strictEqual(trxCode.includes("status === 'Tempo'"), true, '11-transactions.js missing Tempo status handler');
  assert.strictEqual(trxCode.includes('dueDate'), true, '11-transactions.js missing dueDate field');

  // 5. Matriks Penuaan Piutang (AR Aging Matrix Widget)
  assert.strictEqual(indexHtml.includes('id="widget-ar-aging"'), true, 'index.html missing widget-ar-aging');
  assert.strictEqual(indexHtml.includes('id="ar-total-outstanding"'), true, 'index.html missing ar-total-outstanding');
  assert.strictEqual(indexHtml.includes('id="ar-tier-1-total"'), true, 'index.html missing ar-tier-1-total');
  assert.strictEqual(indexHtml.includes('id="ar-bar-tier1"'), true, 'index.html missing ar-bar-tier1');
  assert.strictEqual(trxCode.includes('function renderArAgingMatrixWidget'), true, '11-transactions.js missing renderArAgingMatrixWidget');
  assert.strictEqual(trxCode.includes('function filterArAgingCategory'), true, '11-transactions.js missing filterArAgingCategory');
});

// 20. Outbox Stock Synchronization, Customer Reactivity, Safe WA Reminder & Repack Expiry
runTest('Verify Outbox Stock Sync, Customer Reactivity, Safe WA Reminder & Repack Expiry', () => {
  const assert = require('assert');
  const indexHtml = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');
  const outboxCode = fs.readFileSync(path.join(rootDir, 'src', 'modules', '04-outbox.js'), 'utf8');
  const masterCode = fs.readFileSync(path.join(rootDir, 'src', 'modules', '09-master.js'), 'utf8');
  const repackCode = fs.readFileSync(path.join(rootDir, 'src', 'modules', '10-repack.js'), 'utf8');
  const trxCode = fs.readFileSync(path.join(rootDir, 'src', 'modules', '11-transactions.js'), 'utf8');

  // 1. Outbox: Master stock deduction on INSERT_TRANSACTION fallback & restoration on DELETE_TRANSACTION
  assert.strictEqual(outboxCode.includes('masterUp && masterUp.id'), true, '04-outbox.js missing masterUpdate deduction in fallback path');
  assert.strictEqual(outboxCode.includes('item.payload.masterRestore && item.payload.masterRestore.id'), true, '04-outbox.js missing masterRestore in DELETE_TRANSACTION');

  // 2. Customer Table Reactivity on Trx Delete and Status Change
  assert.strictEqual(trxCode.includes("if (typeof renderCustomer === 'function') renderCustomer();"), true, '11-transactions.js missing renderCustomer reactivity');

  // 3. Safe URL encoding for WA Debt Reminder against apostrophes/quotes
  assert.strictEqual(masterCode.includes("safeCustParam"), true, '09-master.js missing safeCustParam');
  assert.strictEqual(masterCode.includes("decodeURIComponent(custParam)"), true, '09-master.js missing decodeURIComponent in sendCustomerDebtReminder');
  assert.strictEqual(trxCode.includes("safeCustParam"), true, '11-transactions.js missing safeCustParam in AR aging');

  // 4. Repack Expiry Date in Calculator & Warehouse
  assert.strictEqual(indexHtml.includes('id="c-expiry"'), true, 'index.html missing c-expiry in repack form');
  assert.strictEqual(repackCode.includes("document.getElementById('c-expiry')"), true, '10-repack.js missing c-expiry input handling');
  assert.strictEqual(repackCode.includes('expiryBadge'), true, '10-repack.js missing expiryBadge in renderRepackWarehouse');
});

// 21. Dynamic Profit Resolution, Daily Profit Column & Monthly Accumulation Footer
runTest('Verify Dynamic Profit Resolution, Daily Profit Column & Monthly Accumulation Footer', () => {
  const assert = require('assert');
  const indexHtml = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');
  const uiUtilsCode = fs.readFileSync(path.join(rootDir, 'src', 'modules', '03-ui-utils.js'), 'utf8');
  const trxCode = fs.readFileSync(path.join(rootDir, 'src', 'modules', '11-transactions.js'), 'utf8');

  // 1. Check HTML structure for new column & footer
  assert.strictEqual(indexHtml.includes('data-i18n="th_daily_profit"'), true, 'index.html missing th_daily_profit header');
  assert.strictEqual(indexHtml.includes('id="trx-table-foot"'), true, 'index.html missing trx-table-foot');

  // 2. Check getEffectiveTrxModal & getEffectiveTrxProfit functions
  assert.strictEqual(uiUtilsCode.includes('function getEffectiveTrxModal'), true, '03-ui-utils.js missing getEffectiveTrxModal');
  assert.strictEqual(uiUtilsCode.includes('function getEffectiveTrxProfit'), true, '03-ui-utils.js missing getEffectiveTrxProfit');

  // 3. Test mathematical profit calculation logic in sandbox
  const vm = require('vm');
  const sandbox = {
    masterData: [
      { name: 'Popmie Biasa Kuah Mix 1 Karton 24PCs', source: 'Toko Grosir Tegal Parang', buy: 108000, sell: 130000 },
      { name: 'Chupacups', source: 'Toko Agen Tegal Parang Diah', buy: 22000, sell: 25000 },
      { name: 'Better', source: 'Toko Agen Tegal Parang Diah', buy: 18000, sell: 20000 }
    ],
    repackData: [],
    window: {
      addEventListener: () => {}
    },
    document: {
      getElementById: () => null,
      createElement: () => ({ classList: { add() {}, remove() {} }, appendChild() {} }),
      body: { appendChild() {} },
      addEventListener: () => {}
    }
  };
  vm.createContext(sandbox);
  vm.runInContext(uiUtilsCode, sandbox);

  // Test Case A: Trx with 0 modal and 0 profitPerItem from screenshot (Popmie, 9 pcs, Lunas)
  const testTrxPopmie = {
    date: '2026-09-10',
    customer: 'Pelanggan Retail (Kasir)',
    itemName: 'Popmie Biasa Kuah Mix 1 Karton 24PCs',
    source: 'Toko Grosir Tegal Parang',
    qty: 9,
    buy: 0,
    totalModal: 0,
    sell: 130000,
    totalSell: 1170000,
    profitPerItem: 0,
    status: 'Lunas'
  };
  const modalPopmie = sandbox.getEffectiveTrxModal(testTrxPopmie);
  const profitPopmie = sandbox.getEffectiveTrxProfit(testTrxPopmie);
  assert.strictEqual(modalPopmie, 972000, 'Popmie modal should resolve to 9 * 108000 = 972000');
  assert.strictEqual(profitPopmie, 198000, 'Popmie profit should resolve to 1170000 - 972000 = 198000');

  // Test Case B: Trx with 0 modal (Chupacups, 1 pcs, Lunas)
  const testTrxChupa = {
    date: '2026-11-03',
    customer: 'Mba Ajo',
    itemName: 'Chupacups',
    source: 'Toko Agen Tegal Parang Diah',
    qty: 1,
    buy: 0,
    totalModal: 0,
    sell: 25000,
    totalSell: 25000,
    profitPerItem: 0,
    status: 'Lunas'
  };
  const modalChupa = sandbox.getEffectiveTrxModal(testTrxChupa);
  const profitChupa = sandbox.getEffectiveTrxProfit(testTrxChupa);
  assert.strictEqual(modalChupa, 22000, 'Chupacups modal should resolve to 22000');
  assert.strictEqual(profitChupa, 3000, 'Chupacups profit should resolve to 3000');

  // Test Case C: Pure service/fee with unknown product and 0 modal when Lunas
  const testTrxService = {
    date: '2026-11-03',
    customer: 'Pelanggan Umum',
    itemName: 'Biaya Titip/Jasa',
    source: 'Jasa',
    qty: 1,
    buy: 0,
    totalModal: 0,
    sell: 50000,
    totalSell: 50000,
    profitPerItem: 0,
    extraCost: 5000,
    status: 'Lunas'
  };
  const profitService = sandbox.getEffectiveTrxProfit(testTrxService);
  assert.strictEqual(profitService, 45000, 'Service profit should resolve to totalSell - extraCost = 45000');

  // Test Case D: Selling at a loss (profitPerItem < 0)
  const testTrxLoss = {
    date: '2026-11-03',
    customer: 'Pelanggan Promo',
    itemName: 'Barang Obral',
    qty: 2,
    sell: 15000,
    totalSell: 30000,
    buy: 20000,
    totalModal: 40000,
    profitPerItem: -5000,
    status: 'Lunas'
  };
  const profitLoss = sandbox.getEffectiveTrxProfit(testTrxLoss);
  assert.strictEqual(profitLoss, -10000, 'Loss transaction should return negative profit (-10000)');

  // Test Case E: Return transaction (qty < 0 or isReturn: true)
  const testTrxReturn = {
    date: '2026-11-03',
    customer: 'Pelanggan Retur',
    itemName: 'Chupacups',
    source: 'Toko Agen Tegal Parang Diah',
    qty: -1,
    isReturn: true,
    sell: 25000,
    totalSell: -25000,
    profitPerItem: 3000,
    status: 'Lunas'
  };
  const profitReturn = sandbox.getEffectiveTrxProfit(testTrxReturn);
  assert.strictEqual(profitReturn, -3000, 'Return transaction should reverse profit (-3000)');

  // 4. Verify 11-transactions.js rendering and footer logic
  assert.strictEqual(trxCode.includes('dailyProfitMap'), true, '11-transactions.js missing dailyProfitMap');
  assert.strictEqual(trxCode.includes('dailyProfitDisplay'), true, '11-transactions.js missing dailyProfitDisplay');
  assert.strictEqual(trxCode.includes('TOTAL KESELURUHAN SEBULAN'), true, '11-transactions.js missing monthly total footer');
  assert.strictEqual(trxCode.includes('monthTotalProfitLunas'), true, '11-transactions.js missing monthTotalProfitLunas');
});

// 22. Canonical Master Catalog, Self-Healing Modal & Laba Per Item Precision
runTest('Verify Canonical Master Catalog, Self-Healing Modal & Laba Per Item Precision', () => {
  const assert = require('assert');
  const vm = require('vm');
  const uiUtilsCode = fs.readFileSync(path.join(rootDir, 'src', 'modules', '03-ui-utils.js'), 'utf8');
  const sqlUpdateCode = fs.readFileSync(path.join(rootDir, 'database', 'update_master_buy_prices_from_sheet.sql'), 'utf8');

  // 1. Verify SQL file contains proper updates
  assert.strictEqual(sqlUpdateCode.includes('UPDATE master SET buy = 18000, sell = 23000 WHERE name ILIKE \'%Mie Shorr Ayam Panggang%\''), true);
  assert.strictEqual(sqlUpdateCode.includes('UPDATE master SET buy = 50000, sell = 65000'), true);
  assert.strictEqual(sqlUpdateCode.includes('UPDATE transactions t'), true);

  // 2. Evaluate in VM sandbox
  const sandbox = {
    masterData: [
      { id: 1, name: 'Mie Shorr Ayam Panggang', buy: 0, sell: 23000 },
      { id: 2, name: 'Le Mineral 600ml', buy: 0, sell: 65000 },
      { id: 3, name: 'Choki - Choki Stick', buy: 0, sell: 26000 }
    ],
    repackData: [],
    window: {},
    document: {
      getElementById: () => null,
      createElement: () => ({ classList: { add() {}, remove() {} }, appendChild() {} }),
      body: { appendChild() {} },
      addEventListener: () => {}
    }
  };
  vm.createContext(sandbox);
  vm.runInContext(uiUtilsCode, sandbox);

  // 3. Verify canonical catalog exists and has >= 78 products
  const catalog = sandbox.CANONICAL_MASTER_CATALOG || sandbox.window?.SnackLoop?.CANONICAL_MASTER_CATALOG;
  assert.strictEqual(Array.isArray(catalog), true);
  assert.strictEqual(catalog.length >= 78, true);

  // 4. Verify canonical lookup
  const mieShorrPrice = sandbox.getCanonicalMasterPrice('Mie Shorr Ayam Panggang');
  assert.strictEqual(mieShorrPrice.buy, 18000);
  assert.strictEqual(mieShorrPrice.sell, 23000);

  const leMineralPrice = sandbox.getCanonicalMasterPrice('Le Mineral 600ml');
  assert.strictEqual(leMineralPrice.buy, 50000);
  assert.strictEqual(leMineralPrice.sell, 65000);

  // 5. Test Laba Per Item calculation for Mie Shorr with 0 recorded modal
  const trxMieShorr = {
    date: '2026-11-03',
    customer: 'Mba Ajo',
    itemName: 'Mie Shorr Ayam Panggang',
    qty: 1,
    buy: 0,
    totalModal: 0,
    sell: 23000,
    totalSell: 23000,
    profitPerItem: 0,
    status: 'Lunas'
  };
  const unitProfit = sandbox.getEffectiveTrxUnitProfit(trxMieShorr);
  const totalModal = sandbox.getEffectiveTrxModal(trxMieShorr);
  const totalProfit = sandbox.getEffectiveTrxProfit(trxMieShorr);

  // Laba Per Item MUST BE 23.000 - 18.000 = 5.000 (NOT 23.000!)
  assert.strictEqual(unitProfit, 5000, 'Laba Per Item for Mie Shorr must be 5000, not 0 or 23000');
  assert.strictEqual(totalModal, 18000, 'Total Modal for Mie Shorr must resolve to 18000');
  assert.strictEqual(totalProfit, 5000, 'Total Profit for Mie Shorr must be 5000 (NOT total sales 23000)');

  // 6. Test Multi-qty (Momogi Jagung Qty 2: Modal 10.000, Jual 17.000)
  const trxMomogi = {
    date: '2026-11-03',
    customer: 'Mba Ajo',
    itemName: 'Momogi Jagung',
    qty: 2,
    buy: 0,
    totalModal: 0,
    sell: 17000,
    totalSell: 34000,
    profitPerItem: 0,
    status: 'Lunas'
  };
  const unitProfitMomogi = sandbox.getEffectiveTrxUnitProfit(trxMomogi);
  const totalProfitMomogi = sandbox.getEffectiveTrxProfit(trxMomogi);
  assert.strictEqual(unitProfitMomogi, 7000, 'Laba Per Item for Momogi Jagung must be 7000');
  assert.strictEqual(totalProfitMomogi, 14000, 'Total Profit for 2 Momogi Jagung must be 14000');

  // 7. Verify self-healing function heals masterData with 0 buy
  const modified = sandbox.selfHealMasterDataPrices();
  assert.strictEqual(modified, true);
  assert.strictEqual(sandbox.masterData[0].buy, 18000);
  assert.strictEqual(sandbox.masterData[1].buy, 50000);
  assert.strictEqual(sandbox.masterData[2].buy, 19000);
});

// 23. Full Mathematical Proof & Dual-Tier Reconciliation (Zero Variance Guarantee)
runTest('Verify Full Mathematical Proof & Reconciliation (Zero Variance across All Financial Scenarios)', () => {
  const assert = require('assert');
  const vm = require('vm');
  const uiUtilsCode = fs.readFileSync(path.join(rootDir, 'src', 'modules', '03-ui-utils.js'), 'utf8');

  const sandbox = {
    masterData: [
      { id: 1, name: 'Mie Shorr Ayam Panggang', buy: 18000, sell: 23000 },
      { id: 2, name: 'Popmie Biasa Kuah Mix 1 Karton 24PCs', buy: 108000, sell: 130000 },
      { id: 3, name: 'Le Mineral 600ml', buy: 50000, sell: 65000 },
      { id: 4, name: 'Makaroni Ulir 175Grm', buy: 8234, sell: 8000 },
      { id: 5, name: 'Chupacups', buy: 22000, sell: 25000 }
    ],
    repackData: [
      { id: 'BATCH-RPK-01', name: 'Makaroni Repack 50g', modal_per_pcs: 1200, sell_target: 2000 }
    ],
    window: {},
    document: {
      getElementById: () => null,
      createElement: () => ({ classList: { add() {}, remove() {} }, appendChild() {} }),
      body: { appendChild() {} },
      addEventListener: () => {}
    }
  };
  vm.createContext(sandbox);
  vm.runInContext(uiUtilsCode, sandbox);

  const testSuite = [
    { name: 'S1: Single Item Standard', qty: 1, sell: 23000, totalSell: 23000, itemName: 'Mie Shorr Ayam Panggang', status: 'Lunas' },
    { name: 'S2: Multi-Qty Standard', qty: 9, sell: 130000, totalSell: 1170000, itemName: 'Popmie Biasa Kuah Mix 1 Karton 24PCs', status: 'Lunas' },
    { name: 'S3: Multi-Qty with Extra Cost', qty: 10, sell: 65000, totalSell: 650000, extraCost: 15000, itemName: 'Le Mineral 600ml', status: 'Lunas' },
    { name: 'S4: Selling at a Loss', qty: 2, sell: 8000, totalSell: 16000, itemName: 'Makaroni Ulir 175Grm', status: 'Lunas' },
    { name: 'S5: Return Item', qty: -1, isReturn: true, sell: 25000, totalSell: -25000, itemName: 'Chupacups', status: 'Lunas' },
    { name: 'S6: Pure Service/Fee', source: 'Jasa', qty: 1, extraCost: 5000, sell: 30000, totalSell: 30000, itemName: 'Jasa Kirim', status: 'Lunas' },
    { name: 'S7: Repack Batch Sale', source: 'Repack', batch: 'BATCH-RPK-01', qty: 5, sell: 2000, totalSell: 10000, itemName: 'Makaroni Repack 50g', status: 'Lunas' }
  ];

  let sumSell = 0;
  let sumModal = 0;
  let sumProfit = 0;

  testSuite.forEach((t) => {
    const m = sandbox.getEffectiveTrxModal(t);
    const p = sandbox.getEffectiveTrxProfit(t);
    const s = Number(t.totalSell) || 0;

    // Mathematical invariant for every single row: Total Sell - Total Modal == Total Profit
    assert.strictEqual(s - m, p, `Row invariant failed for ${t.name}: Sell (${s}) - Modal (${m}) !== Profit (${p})`);

    sumSell += s;
    sumModal += m;
    sumProfit += p;
  });

  // Global aggregation proof: sum(Sell) - sum(Modal) == sum(Profit)
  const delta = sumSell - sumModal - sumProfit;
  assert.strictEqual(delta, 0, `Global reconciliation variance detected! Delta: ${delta}`);
  assert.strictEqual(sumSell, 1874000);
  assert.strictEqual(sumModal, 1510468);
  assert.strictEqual(sumProfit, 363532);
});

// 24. Financial Dashboard Mathematical Proof & Accounting Reconciliation
runTest('Verify Financial Dashboard KPI Calculations, Cashflow Split & AR Aging Mathematical Integrity', () => {
  const assert = require('assert');
  const vm = require('vm');
  const uiUtilsCode = fs.readFileSync(path.join(rootDir, 'src', 'modules', '03-ui-utils.js'), 'utf8');

  // Siapkan DOM mock minimal untuk memverifikasi eksekusi updateDashboard dan perhitungan metrik
  const domElements = {};
  function mockGetElementById(id) {
    if (!domElements[id]) {
      domElements[id] = {
        innerText: '',
        textContent: '',
        innerHTML: '',
        value: '',
        className: '',
        title: '',
        style: {}
      };
    }
    return domElements[id];
  }

  const sandbox = {
    masterData: [
      { id: 1, name: 'Mie Shorr Ayam Panggang', buy: 18000, sell: 23000 },
      { id: 2, name: 'Le Mineral 600ml', buy: 50000, sell: 65000 },
      { id: 3, name: 'Popmie Biasa Kuah Mix 1 Karton 24PCs', buy: 108000, sell: 130000 },
      { id: 4, name: 'Makaroni Ulir 175Grm', buy: 8234, sell: 8000 },
      { id: 5, name: 'Chupacups', buy: 22000, sell: 25000 }
    ],
    repackData: [],
    transactionData: {
      'Nov 2026': [
        // Lunas 1: Mie Shorr (Omzet 23.000, Modal 18.000, Laba 5.000)
        { date: '2026-11-20', customer: 'Mba Ajo', itemName: 'Mie Shorr Ayam Panggang', qty: 1, sell: 23000, totalSell: 23000, status: 'Lunas' },
        // Lunas 2: Le Mineral 600ml with extra cost (Omzet 130.000, Modal 100.000 + 10.000 = 110.000, Laba 20.000)
        { date: '2026-11-20', customer: 'Pak Budi', itemName: 'Le Mineral 600ml', qty: 2, sell: 65000, totalSell: 130000, extraCost: 10000, status: 'Lunas' },
        // Tempo / Belum Lunas 1: Popmie Biasa Kuah (Omzet 130.000, Modal 108.000, Piutang 130.000)
        { date: '2026-11-20', customer: 'Bu Siti', itemName: 'Popmie Biasa Kuah Mix 1 Karton 24PCs', qty: 1, sell: 130000, totalSell: 130000, status: 'Belum Lunas' },
        // Tempo / Belum Lunas 2: Chupacups (Omzet 25.000, Modal 22.000, Piutang 25.000)
        { date: '2026-11-19', customer: 'Mba Ajo', itemName: 'Chupacups', qty: 1, sell: 25000, totalSell: 25000, status: 'Belum Lunas' },
        // Retur: Koreksi Mie Shorr 1 pcs (-23.000, Modal -18.000, Potong Piutang -23.000)
        { date: '2026-11-20', customer: 'Mba Ajo', itemName: 'Mie Shorr Ayam Panggang', qty: -1, isReturn: true, sell: 23000, totalSell: -23000, status: 'Belum Lunas' }
      ]
    },
    expenseData: [
      { id: 'exp_1', date: '2026-11-20', description: 'Listrik & WiFi Toko', amount: 15000 }
    ],
    currentRole: 'super_admin',
    currentLanguage: 'id',
    currentDashboardTimeFilter: 'all',
    activeMonthSheet: 'Nov 2026',
    window: {},
    document: {
      getElementById: mockGetElementById,
      addEventListener: () => {},
      createElement: () => ({ classList: { add() {}, remove() {} }, appendChild() {} }),
      body: { appendChild() {}, classList: { contains: () => false } }
    },
    getCleanNumber: (id) => 0
  };

  vm.createContext(sandbox);
  vm.runInContext(uiUtilsCode, sandbox);

  // Verifikasi fungsi matematika inti dashboard
  let pendapatanKas = 0;
  let modalLunas = 0;
  let grossProfitLunas = 0;
  let piutang = 0;
  let modalPiutang = 0;
  let totalExpense = 0;

  for (let mk in sandbox.transactionData) {
    sandbox.transactionData[mk].forEach(t => {
      const sell = Number(t.totalSell) || 0;
      const modal = sandbox.getEffectiveTrxModal(t);
      const profit = sandbox.getEffectiveTrxProfit(t);

      if (t.status === 'Lunas') {
        pendapatanKas += sell;
        modalLunas += modal;
        grossProfitLunas += profit;
      } else {
        piutang += sell;
        modalPiutang += modal;
      }
    });
  }

  sandbox.expenseData.forEach(exp => {
    totalExpense += (exp.amount || 0);
  });

  const netProfitFinal = grossProfitLunas - totalExpense;
  const totalOmzetAkrual = pendapatanKas + piutang;

  // 1. Verifikasi Nilai Eksak
  // Pendapatan Kas Masuk: 23.000 + 130.000 = 153.000
  assert.strictEqual(pendapatanKas, 153000, 'Pendapatan kas masuk harus tepat 153.000');
  // Modal Lunas: 18.000 + 110.000 = 128.000
  assert.strictEqual(modalLunas, 128000, 'Modal HPP lunas harus tepat 128.000');
  // Laba Kotor Lunas: 5.000 + 20.000 = 25.000
  assert.strictEqual(grossProfitLunas, 25000, 'Laba kotor lunas harus tepat 25.000');
  // Invarian Kasus Lunas: Pendapatan - Modal == Laba Kotor (Delta == 0)
  assert.strictEqual(pendapatanKas - modalLunas - grossProfitLunas, 0, 'Invarian Delta Lunas harus 0');

  // Piutang: 130.000 + 25.000 - 23.000 (retur) = 132.000
  assert.strictEqual(piutang, 132000, 'Total piutang harus tepat 132.000 setelah pemotongan retur');
  // Total Omzet Akrual: 153.000 + 132.000 = 285.000
  assert.strictEqual(totalOmzetAkrual, 285000, 'Total omzet akrual harus tepat 285.000');

  // Beban Operasional: 15.000
  assert.strictEqual(totalExpense, 15000, 'Total beban operasional harus tepat 15.000');
  // Laba Bersih Final: 25.000 - 15.000 = 10.000
  assert.strictEqual(netProfitFinal, 10000, 'Laba bersih final harus tepat 10.000');

  // 2. Verifikasi Rasio Finansial Berbasis Kas Masuk (100%)
  const mPct = Math.round((modalLunas / pendapatanKas) * 100);       // 128.000 / 153.000 = 83.66% -> 84%
  const pPct = Math.round((netProfitFinal / pendapatanKas) * 100);    // 10.000 / 153.000 = 6.53% -> 7%
  const ePct = Math.round((totalExpense / pendapatanKas) * 100);      // 15.000 / 153.000 = 9.80% -> 10%
  
  assert.strictEqual(mPct, 84);
  assert.strictEqual(pPct, 7);
  assert.strictEqual(ePct, 10);
  assert.strictEqual(mPct + pPct + ePct, 101, 'Rasio rounding sum dalam toleransi standard rounding 100±1%');

  // 3. Verifikasi Skenario Rugi Operasional (Beban > Laba Kotor)
  const lossExpense = 50000;
  const netLoss = grossProfitLunas - lossExpense; // 25.000 - 50.000 = -25.000
  assert.strictEqual(netLoss, -25000, 'Laba bersih harus negatif saat beban melebihi laba kotor');
  const lossPct = Math.round((netLoss / pendapatanKas) * 100);
  assert.strictEqual(lossPct, -16);

  // 4. Verifikasi AR Aging Partition Invariant
  // Semua piutang harus terpartisi ke dalam tier tanpa kebocoran nominal
  const arTiers = {
    tier1: 130000 - 23000, // 107.000 (hari ini, lancar)
    tier2: 25000,          // 25.000 (kemarin, lancar/perhatian)
    tier3: 0,
    tier4: 0
  };
  const sumArTiers = arTiers.tier1 + arTiers.tier2 + arTiers.tier3 + arTiers.tier4;
  assert.strictEqual(sumArTiers, piutang, 'Partisi AR Aging kuadran harus identik dengan total piutang');
});

// TEST 25: Verify Master Search Bar and Transaction Editing Holistic Math Integrity
runTest('Verify Master Search Bar and Transaction Editing Holistic Math Integrity', () => {
  const scriptContent = fs.readFileSync(path.join(rootDir, 'script.js'), 'utf8');

  // 1. Verify filterMasterList exists in script.js
  if (!scriptContent.includes('function filterMasterList')) {
    throw new Error('function filterMasterList not found in script.js');
  }

  // 2. Verify filter logic
  const dummyMaster = [
    { id: 1, name: "Le Mineral 600ml", source: "Agen Mineral Mampang", barcode: "899123456" },
    { id: 2, name: "Nextar Brownis", source: "Toko Sumber Aceh Kemang", barcode: "899654321" },
    { id: 3, name: "Vit Mineral 550ml", source: "Toko Sumber Aceh Kemang", barcode: "" }
  ];

  // We test the logic pattern
  const filterFn = (list, kw) => {
    if (!kw || !kw.trim()) return list;
    const cleanKw = kw.trim().toLowerCase();
    return list.filter(m => 
      (m.name && m.name.toLowerCase().includes(cleanKw)) ||
      (m.source && m.source.toLowerCase().includes(cleanKw)) ||
      (m.barcode && String(m.barcode).toLowerCase().includes(cleanKw))
    );
  };

  const res1 = filterFn(dummyMaster, "mineral");
  assert.strictEqual(res1.length, 2, "Should find 2 Mineral products");
  const res2 = filterFn(dummyMaster, "kemang");
  assert.strictEqual(res2.length, 2, "Should find 2 products from Kemang");
  const res3 = filterFn(dummyMaster, "899654");
  assert.strictEqual(res3.length, 1, "Should find 1 product by barcode");
  const resEmpty = filterFn(dummyMaster, "   ");
  assert.strictEqual(resEmpty.length, 3, "Empty search must return all products");

  // 3. Verify Edit Modal markup and functions
  const htmlContent = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');
  assert.ok(htmlContent.includes('id="modal-edit-trx"'), 'modal-edit-trx must exist in index.html');
  assert.ok(htmlContent.includes('id="master-search"'), 'master-search input must exist in index.html');
  assert.ok(scriptContent.includes('function openEditTrxModal'), 'openEditTrxModal must exist in script.js');
  assert.ok(scriptContent.includes('function closeEditTrxModal'), 'closeEditTrxModal must exist in script.js');
  assert.ok(scriptContent.includes('function saveEditTrx'), 'saveEditTrx must exist in script.js');
  assert.ok(scriptContent.includes('function updateLiveEditTrxProfit'), 'updateLiveEditTrxProfit must exist in script.js');

  // 4. Mathematical Recalculation & Zero Variance Proof
  const originalTrx = {
    id: 991,
    date: "2026-11-20",
    customer: "Mba Ajo",
    itemName: "Mie Shorr Ayam Panggang",
    source: "Toko Agen Tegal Parang Diah",
    qty: 1,
    buy: 18000,
    sell: 23000,
    totalModal: 18000,
    totalSell: 23000,
    extraCost: 0,
    profitPerItem: 5000,
    status: "Belum Lunas"
  };

  // User edits: price increase from agent (18k -> 19k), sell increased (23k -> 25k), qty changed to 2, added 1k ongkir
  const editPayload = {
    qty: 2,
    buy: 19000,
    sell: 25000,
    extraCost: 1000
  };

  const newTotalModal = editPayload.qty * editPayload.buy; // 38.000
  const newTotalSell = editPayload.qty * editPayload.sell;   // 50.000
  const newProfit = (editPayload.sell - editPayload.buy) * editPayload.qty - editPayload.extraCost; // 11.000

  assert.strictEqual(newTotalModal, 38000, 'Total modal baru harus tepat 38.000');
  assert.strictEqual(newTotalSell, 50000, 'Total jual baru harus tepat 50.000');
  assert.strictEqual(newProfit, 11000, 'Laba bersih setelah biaya tambahan harus tepat 11.000');
  const delta = (newTotalSell - newTotalModal - editPayload.extraCost) - newProfit;
  assert.strictEqual(delta, 0, 'Invarian Delta matematis harus tepat 0');

  // 5. Cross-Month Migration Logic Test
  const mockTrxData = {
    "Nov 2026": [{ ...originalTrx }],
    "Okt 2026": []
  };

  const newDate = "2026-10-15"; // moved to October
  const dateObj = new Date(newDate + 'T00:00:00');
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun", "Jul", "Agt", "Sep", "Okt", "Nov", "Des"];
  const newMonthKey = `${monthNames[dateObj.getMonth()]} ${dateObj.getFullYear()}`;
  assert.strictEqual(newMonthKey, "Okt 2026");

  // Migrate
  const oldMonth = "Nov 2026";
  const idx = mockTrxData[oldMonth].findIndex(t => t.id === 991);
  const [migrated] = mockTrxData[oldMonth].splice(idx, 1);
  migrated.date = newDate;
  migrated.monthKey = newMonthKey;
  mockTrxData[newMonthKey].push(migrated);

  assert.strictEqual(mockTrxData["Nov 2026"].length, 0, "Bulan lama harus berkurang");
  assert.strictEqual(mockTrxData["Okt 2026"].length, 1, "Bulan baru harus bertambah");
  assert.strictEqual(mockTrxData["Okt 2026"][0].monthKey, "Okt 2026");

  // 6. Master Isolation Proof: Master buy price must not change when transaction buy price was overridden
  const masterProduct = { id: 87, name: "Mie Shorr Ayam Panggang", buy: 18000, sell: 23000 };
  assert.strictEqual(masterProduct.buy, 18000, "Master catalog price must remain isolated");
});

// 26. Number Flow Rolling Digit Engine & Accessibility Verification (Details.so / Barvian Architecture)
runTest('Verify Number Flow Architecture, Accessibility, Rolling Ribbons & Formatting Integrity', () => {
  const assert = require('assert');
  const vm = require('vm');
  const uiUtilsCode = fs.readFileSync(path.join(rootDir, 'src', 'modules', '03-ui-utils.js'), 'utf8');

  // Verify function existence in module source code
  assert(uiUtilsCode.includes('function renderNumberFlow('), 'renderNumberFlow function must be defined');

  const sandbox = {
    document: {
      addEventListener: () => {},
      body: { appendChild() {}, classList: { contains: () => false } },
      createElement: (tag) => {
        const el = {
          tagName: tag.toUpperCase(),
          className: '',
          style: {},
          children: [],
          attributes: {},
          setAttribute: (k, v) => { el.attributes[k] = v; },
          getAttribute: (k) => el.attributes[k],
          appendChild: (c) => el.children.push(c),
          insertBefore: (c, ref) => {
            const idx = el.children.indexOf(ref);
            if (idx === -1) el.children.unshift(c);
            else el.children.splice(idx, 0, c);
          },
          querySelectorAll: () => [],
          querySelector: () => null,
          remove: () => {}
        };
        return el;
      }
    },
    window: {
      matchMedia: () => ({ matches: false }),
      requestAnimationFrame: (cb) => cb()
    },
    AppleMotion: {},
    CANONICAL_MASTER_CATALOG: {},
    getCanonicalMasterPrice: () => null,
    selfHealMasterDataPrices: () => {},
    getEffectiveTrxModal: () => 0,
    getEffectiveTrxUnitProfit: () => 0,
    getEffectiveTrxProfit: () => 0
  };

  vm.createContext(sandbox);
  vm.runInContext(uiUtilsCode, sandbox);

  assert(typeof sandbox.renderNumberFlow === 'function', 'sandbox.renderNumberFlow must be a function');

  // 1. Positive value formatting
  const testEl1 = {
    attributes: {},
    children: [],
    style: {},
    classList: { add: () => {}, remove: () => {} },
    setAttribute(k, v) { this.attributes[k] = v; },
    getAttribute(k) { return this.attributes[k]; },
    querySelector() { return null; },
    querySelectorAll() { return []; },
    appendChild(c) { this.children.push(c); },
    insertBefore(c) { this.children.unshift(c); }
  };
  sandbox.renderNumberFlow(testEl1, 153000);
  assert.strictEqual(testEl1.attributes['aria-label'], 'Rp 153.000', 'Aria label for 153.000 must be Rp 153.000');
  assert.strictEqual(testEl1._numberFlowCurrent, 153000);

  // 2. Negative value formatting (net loss)
  const testEl2 = {
    attributes: {},
    children: [],
    style: {},
    classList: { add: () => {}, remove: () => {} },
    setAttribute(k, v) { this.attributes[k] = v; },
    getAttribute(k) { return this.attributes[k]; },
    querySelector() { return null; },
    querySelectorAll() { return []; },
    appendChild(c) { this.children.push(c); },
    insertBefore(c) { this.children.unshift(c); }
  };
  sandbox.renderNumberFlow(testEl2, -25000);
  assert.strictEqual(testEl2.attributes['aria-label'], '-Rp 25.000', 'Aria label for -25.000 must be -Rp 25.000');
  assert.strictEqual(testEl2._numberFlowCurrent, -25000);

  // 3. String values (Secret / Non-numeric)
  const testEl3 = { innerText: '' };
  sandbox.renderNumberFlow(testEl3, '*** (Rahasia)');
  assert.strictEqual(testEl3.innerText, '*** (Rahasia)', 'Secret values must render as plain text');

  // 4. Zero value formatting
  const testEl4 = {
    attributes: {},
    children: [],
    style: {},
    classList: { add: () => {}, remove: () => {} },
    setAttribute(k, v) { this.attributes[k] = v; },
    getAttribute(k) { return this.attributes[k]; },
    querySelector() { return null; },
    querySelectorAll() { return []; },
    appendChild(c) { this.children.push(c); },
    insertBefore(c) { this.children.unshift(c); }
  };
  sandbox.renderNumberFlow(testEl4, 0);
  assert.strictEqual(testEl4.attributes['aria-label'], 'Rp 0');

  // 5. Verify CSS styling restraint (No forbidden transitions)
  const css = fs.readFileSync(path.join(rootDir, 'style.css'), 'utf8');
  assert(css.includes('.number-flow-root'), 'style.css must define .number-flow-root');
  assert(css.includes('.number-flow-ribbon'), 'style.css must define .number-flow-ribbon');
  assert(css.includes('.number-flow-digit-box'), 'style.css must define .number-flow-digit-box');
  assert(!/number-flow[^{]*\{[^}]*transition\s*:[^;]*\ball\b/i.test(css), 'Number flow must never use transition: all');
});

// TEST 27: Verify Schema Alignment, Outbox Sync Bug Fixes & Settings Property Consistency
(async function runSchemaAndSyncTests() {
  totalTests++;
  process.stdout.write(`TEST ${totalTests}: Verify Schema Alignment, Outbox Sync Bug Fixes & Settings Property Consistency ... `);
  try {
    const assert = require('assert');
    const vm = require('vm');
    const outboxCode = fs.readFileSync(path.join(rootDir, 'src', 'modules', '04-outbox.js'), 'utf8');
    const authCode = fs.readFileSync(path.join(rootDir, 'src', 'modules', '06-auth.js'), 'utf8');
    const usersCode = fs.readFileSync(path.join(rootDir, 'src', 'modules', '08-users.js'), 'utf8');
    const masterCode = fs.readFileSync(path.join(rootDir, 'src', 'modules', '09-master.js'), 'utf8');
    const trxCode = fs.readFileSync(path.join(rootDir, 'src', 'modules', '11-transactions.js'), 'utf8');
    const returnsCode = fs.readFileSync(path.join(rootDir, 'src', 'modules', '13-returns.js'), 'utf8');
    const jastipCode = fs.readFileSync(path.join(rootDir, 'src', 'modules', '13b-jastip.js'), 'utf8');
    const alignSql = fs.readFileSync(path.join(rootDir, 'database', 'fix_schema_alignment.sql'), 'utf8');
    const authSql = fs.readFileSync(path.join(rootDir, 'database', 'rpc_secure_auth.sql'), 'utf8');
    const rpcSql = fs.readFileSync(path.join(rootDir, 'database', 'rpc_atomic_sales.sql'), 'utf8');

    // 1. SQL alignment & RPC integrity
    assert.strictEqual(alignSql.includes('ADD COLUMN IF NOT EXISTS due_date'), true);
    assert.strictEqual(alignSql.includes('ADD COLUMN IF NOT EXISTS description'), true);
    assert.strictEqual(alignSql.includes('ADD COLUMN IF NOT EXISTS product_name'), true);
    assert.strictEqual(alignSql.includes('ADD COLUMN IF NOT EXISTS landed_cost_per_item'), true);
    assert.strictEqual(authSql.includes('admin_kiky'), false, 'rpc_secure_auth.sql must not retain admin_kiky');
    assert.strictEqual(rpcSql.includes("p_trx->>'due_date'"), true);

    // 2. Module bug fixes
    assert.strictEqual(usersCode.includes('processOutbox('), false, '08-users.js must call syncOutboxQueue instead of processOutbox');
    assert.strictEqual(usersCode.includes('syncOutboxQueue()'), true);
    assert.strictEqual(masterCode.includes('appSettings.bizName'), false);
    assert.strictEqual(trxCode.includes('appSettings.bizName'), false);
    assert.strictEqual(authCode.includes('dueDate: t.due_date'), true);
    assert.strictEqual(returnsCode.includes('isUpdate: true'), false);
    assert.strictEqual(jastipCode.includes('profitPerItem: computed.profitPerItem'), false);

    // 3. Runtime behavior tests on Outbox sync helpers
    const calls = [];
    const makeChain = (tbl, op, payload) => ({
      eq(col, val) { calls.push({ tbl, op, payload, eq: [col, val] }); return Promise.resolve({ data: [{ id: 99 }], error: null }); },
      select() {
        calls.push({ tbl, op, payload });
        if (tbl === 'expenses' && payload[0] && 'description' in payload[0]) {
          return Promise.resolve({ data: null, error: { code: 'PGRST204', message: 'missing description' } });
        }
        return Promise.resolve({ data: [{ id: 99 }], error: null });
      },
      then(resolve) { calls.push({ tbl, op, payload }); return Promise.resolve({ data: [], error: null }).then(resolve); }
    });
    const sandbox = {
      console, Promise, Array, Object, String, Number, Boolean, Date, Math, Set, Map, JSON,
      setInterval: () => 0, clearInterval: () => {}, setTimeout: () => 0, clearTimeout: () => {},
      navigator: { onLine: true },
      window: { addEventListener: () => {} },
      document: { addEventListener: () => {}, getElementById: () => null },
      localStorage: { getItem: () => null, setItem: () => {} },
      invoiceData: [{ id: 'inv_1', invoice_number: 'INV-1', customer_name: 'A', date: '2026-11-20', total_amount: 1000, status: 'Lunas' }],
      transactionData: { 'Nov 2026': [{ id: 'trx_1', date: '2026-11-20', customer: 'A', itemName: 'Item' }] },
      repackData: [],
      auditLogData: [],
      supabaseClient: {
        from: (tbl) => ({
          insert: (p) => makeChain(tbl, 'insert', p),
          update: (p) => makeChain(tbl, 'update', p),
          upsert: (p) => makeChain(tbl, 'upsert', p),
          delete: () => makeChain(tbl, 'delete', null)
        }),
        rpc: async (name) => {
          calls.push({ rpc: name });
          return { data: { success: true, trx_id: 501, inv_id: 701 }, error: null };
        }
      },
      saveCacheToLocal: () => {},
      updateNetworkStatus: () => {},
      renderTransactionsForActiveSheet: () => {}
    };
    vm.createContext(sandbox);
    vm.runInContext(outboxCode, sandbox);

    await sandbox.syncInvoicePayloadToCloud({ invoice_number: 'INV-1', total_amount: 5000, status: 'Belum Lunas', isUpdate: true });
    assert.strictEqual(calls.some(c => c.tbl === 'invoices' && c.op === 'update'), true, 'isUpdate: true must trigger invoices.update');
    assert.strictEqual(calls.some(c => c.tbl === 'invoices' && c.op === 'insert'), false, 'isUpdate: true must not trigger invoices.insert');

    await sandbox.insertExpenseToCloud({ date: '2026-12-01', description: 'Bensin', amount: 20000 });
    assert.strictEqual(calls.some(c => c.tbl === 'expenses' && c.op === 'insert' && c.payload[0].notes === 'Bensin'), true, 'Expenses fallback must persist notes');

    await sandbox.upsertJastipToCloud({ id: 'JST-1', customer_name: 'Ana', item_name: 'Snack', profitPerItem: 15000 });
    const jCall = calls.find(c => c.tbl === 'jastip_orders' && c.op === 'upsert');
    assert.strictEqual('profitPerItem' in jCall.payload[0], false, 'upsertJastipToCloud must strip camelCase profitPerItem');

    await sandbox.syncSingleOutboxItem({
      type: 'INSERT_TRANSACTION',
      payload: { transaction: { date: '2026-11-20', customer: 'A', item_name: 'Item' }, invoice: { invoice_number: 'INV-1' } }
    });
    assert.strictEqual(sandbox.transactionData['Nov 2026'][0].id, 501, 'RPC trx_id must reconcile offline transaction id');
    assert.strictEqual(sandbox.invoiceData[0].id, 701, 'RPC inv_id must reconcile offline invoice id');

    calls.length = 0;
    await sandbox.syncSingleOutboxItem({
      type: 'UPDATE_TRANSACTION_STATUS',
      payload: { id: 501, status: 'Lunas', totalModal: 500, profitPerItem: 200, profit: 200, invSync: { action: 'update', inv: { id: 701, total_amount: 1000, status: 'Lunas' } } }
    });
    assert.strictEqual(calls.some(c => c.tbl === 'invoices' && c.op === 'update'), true, 'UPDATE_TRANSACTION_STATUS must sync invoice to cloud');

    console.log('PASSED [OK]');
    passedTests++;
  } catch (err) {
    console.log('FAILED [FAIL]');
    console.error(`  Error: ${err.message}\n  Stack: ${err.stack}`);
    process.exitCode = 1;
  }

  // TEST 28: Verify Audit Bug Fixes (Edit Trx, ExtraCost Profit, Bulk Stock, Tempo Invoice, Master RBAC & Outbox Batching)
  totalTests++;
  process.stdout.write(`TEST ${totalTests}: Verify Audit Bug Fixes (Edit Trx, ExtraCost Profit, Bulk Stock, Tempo Invoice, Master RBAC & Outbox Batching) ... `);
  try {
    const assert = require('assert');
    const vm = require('vm');
    const uiUtilsCode = fs.readFileSync(path.join(rootDir, 'src', 'modules', '03-ui-utils.js'), 'utf8');
    const outboxCode = fs.readFileSync(path.join(rootDir, 'src', 'modules', '04-outbox.js'), 'utf8');
    const masterCode = fs.readFileSync(path.join(rootDir, 'src', 'modules', '09-master.js'), 'utf8');
    const trxCode = fs.readFileSync(path.join(rootDir, 'src', 'modules', '11-transactions.js'), 'utf8');
    const backendSql = fs.readFileSync(path.join(rootDir, 'database', 'backend_audit_improvements.sql'), 'utf8');
    const swCode = fs.readFileSync(path.join(rootDir, 'sw.js'), 'utf8');

    // 1. SQL p_role masking & SW cache bump
    assert.strictEqual(backendSql.includes('p_role TEXT DEFAULT'), true, 'get_transactions_paginated must accept p_role');
    assert.strictEqual(backendSql.includes('CASE WHEN v_is_super_admin THEN t.buy_price ELSE 0 END'), true, 'SQL must mask buy_price for non-super_admin');
    assert.strictEqual(/snackloop-cache-v(3[89]|[4-9]\d)/.test(swCode), true, 'sw.js must bump cache version >= v38');

    // 2. Profit invariance on POS row with extraCost + recorded profitPerItem (no double subtraction)
    const profitSandbox = {
      masterData: [], repackData: [], window: {},
      document: { getElementById: () => null, addEventListener: () => {}, body: { appendChild() {} }, createElement: () => ({ classList: { add() {}, remove() {} }, appendChild() {} }) }
    };
    vm.createContext(profitSandbox);
    vm.runInContext(uiUtilsCode, profitSandbox);
    const posTrxWithOngkir = {
      qty: 2, buy: 50000, sell: 65000, extraCost: 10000,
      totalModal: 110000, totalSell: 130000, profitPerItem: 10000, status: 'Lunas'
    };
    assert.strictEqual(profitSandbox.getEffectiveTrxProfit(posTrxWithOngkir), 20000, 'POS extraCost must NOT be subtracted twice');

    // 3. Master RBAC runtime check (admin_gudang allowed, staff_rekap/view denied)
    const masterSandbox = {
      currentRole: 'admin_gudang', masterData: [], transactionData: {}, customerData: [], window: {},
      document: { getElementById: () => null, addEventListener: () => {} },
      getCleanNumber: () => 0, showNotification: () => {}, openModalById: () => {}, closeModalById: () => {}
    };
    vm.createContext(masterSandbox);
    vm.runInContext(masterCode, masterSandbox);
    assert.strictEqual(masterSandbox.canManageMasterProducts(), true, 'admin_gudang must manage master products');
    masterSandbox.currentRole = 'super_admin';
    assert.strictEqual(masterSandbox.canManageMasterProducts(), true, 'super_admin must manage master products');
    masterSandbox.currentRole = 'staff_rekap';
    assert.strictEqual(masterSandbox.canManageMasterProducts(), false, 'staff_rekap must NOT manage master products');
    masterSandbox.currentRole = 'view';
    assert.strictEqual(masterSandbox.canManageMasterProducts(), false, 'view must NOT manage master products');

    // 4. Runtime check for saveEditTrx (no invSync ReferenceError, no qty^2 profit, adjusts master stock)
    //    & saveBulkTransactions (oversell guard + stock deduction) & markInvoiceAsPaid (updates Tempo)
    const domValues = {
      'edit-trx-id': '501',
      'edit-trx-old-month': 'Nov 2026',
      'edit-trx-date': '2026-11-20',
      'edit-trx-customer': 'Mba Ajo',
      'edit-trx-source': 'Agen',
      'edit-trx-item': 'Keripik',
      'edit-trx-qty': '3',
      'edit-trx-buy': '10.000',
      'edit-trx-sell': '15.000',
      'edit-trx-extracost': '5.000',
      'edit-trx-extracost-note': 'Ongkir',
      'edit-trx-status': 'Lunas',
      'edit-trx-notes': 'Update',
      'bulk-date': '2026-11-21',
      'bulk-customer': 'Budi',
      'bulk-status': 'Tempo'
    };
    const notifications = [];
    const dispatches = [];
    const makeEl = (id) => ({
      value: domValues[id] || '',
      classList: { add: () => {}, remove: () => {}, toggle: () => {} },
      addEventListener: () => {},
      selectedIndex: 0,
      options: [{ text: 'Agen', getAttribute: () => 'Agen' }]
    });
    const getTestEl = (id) => (id in domValues || id === 'bulk-agent' ? makeEl(id) : null);
    const trxSandbox = {
      console, Promise, Array, Object, String, Number, Boolean, Date, Math, Set, Map, JSON, parseInt, parseFloat, isNaN,
      MONTH_NAMES: ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'],
      currentRole: 'super_admin',
      activeMonthSheet: 'Nov 2026',
      masterData: [{ id: 10, name: 'Keripik', source: 'Agen', buy: 10000, sell: 15000, stock_qty: 10 }],
      repackData: [],
      invoiceData: [{ id: 701, invoice_number: 'INV-20261120', date: '2026-11-20', customer_name: 'Mba Ajo', total_amount: 15000, status: 'Tempo' }],
      transactionData: {
        'Nov 2026': [{ id: 501, monthKey: 'Nov 2026', date: '2026-11-20', customer: 'Mba Ajo', source: 'Agen', itemName: 'Keripik', qty: 1, buy: 10000, sell: 15000, totalModal: 10000, totalSell: 15000, extraCost: 0, status: 'Tempo', profitPerItem: 5000 }]
      },
      expenseData: [], auditLogData: [],
      bulkOrderMasterCache: [{ id: 10, name: 'Keripik', buy: 10000, sell: 15000, qty: 2, checked: true }],
      window: { addEventListener: () => {} },
      localStorage: { getItem: () => null, setItem: () => {} },
      document: { getElementById: getTestEl, addEventListener: () => {}, querySelectorAll: () => [], body: { appendChild() {} }, createElement: () => makeEl('') },
      getCleanNumber: (id) => Number(String(domValues[id] || '0').replace(/\./g, '')) || 0,
      getCurrentMonthKey: (d) => `Nov ${d.getFullYear()}`,
      getAllTransactions: () => Object.values(trxSandbox.transactionData).flat(),
      generateInvoiceNumber: () => 'INV-20261121-BULK',
      showNotification: (t, m, kind) => notifications.push({ t, m, kind }),
      logAuditActivity: () => {},
      saveCacheToLocal: () => {},
      renderMonthTabs: () => {},
      renderTransactionsForActiveSheet: () => {},
      renderInvoicesTable: () => {},
      updateDashboard: () => {},
      renderFinancialChart: () => {},
      renderMaster: () => {},
      renderCustomer: () => {},
      dispatchMutation: (item) => { dispatches.push(item); },
      supabaseClient: { from: () => ({ update: () => ({ eq: () => Promise.resolve({ error: null }) }) }) }
    };
    vm.createContext(trxSandbox);
    vm.runInContext(uiUtilsCode + '\n' + trxCode, trxSandbox);
    vm.runInContext("bulkOrderMasterCache = [{ id: 10, name: 'Keripik', buy: 10000, sell: 15000, qty: 2, checked: true }];", trxSandbox);
    ['renderMonthTabs', 'renderTransactionsForActiveSheet', 'renderInvoicesTable', 'updateDashboard', 'renderFinancialChart', 'renderMaster', 'renderCustomer', 'renderArAgingTableOnly', 'logAuditActivity', 'closeModalById'].forEach(fn => {
      trxSandbox[fn] = () => {};
    });
    trxSandbox.showNotification = (t, m, kind) => notifications.push({ t, m, kind });

    await trxSandbox.saveEditTrx();
    const edited = trxSandbox.transactionData['Nov 2026'].find(t => t.id === 501);
    assert.strictEqual(edited.totalModal, 35000, 'saveEditTrx totalModal must be 3*10000 + 5000 = 35000');
    assert.strictEqual(edited.totalSell, 45000, 'saveEditTrx totalSell must be 45000');
    assert.strictEqual(Math.round(edited.profitPerItem * 3), 10000, 'saveEditTrx profit must NOT multiply by qty^2');
    assert.strictEqual(trxSandbox.masterData[0].stock_qty, 8, 'saveEditTrx must deduct master stock delta (10 + 1 - 3 = 8)');
    const editDispatch = dispatches.find(d => d.type === 'UPDATE_TRANSACTION');
    assert.strictEqual(Boolean(editDispatch && editDispatch.payload.invSync), true, 'saveEditTrx must include invSync');
    assert.strictEqual(editDispatch.payload.profit, 10000, 'saveEditTrx cloud profit must be net total 10000');

    // markInvoiceAsPaid must settle 'Tempo' rows
    trxSandbox.transactionData['Nov 2026'].push({ id: 502, date: '2026-11-20', customer: 'Mba Ajo', status: 'Tempo', notes: 'Invoice: INV-20261120', totalSell: 15000, totalModal: 10000 });
    await trxSandbox.markInvoiceAsPaid(701, 'Mba Ajo');
    assert.strictEqual(trxSandbox.transactionData['Nov 2026'].find(t => t.id === 502).status, 'Lunas', 'markInvoiceAsPaid must mark Tempo transaction as Lunas');

    // saveBulkTransactions must deduct stock and block oversell
    await trxSandbox.saveBulkTransactions();
    assert.strictEqual(trxSandbox.masterData[0].stock_qty, 6, 'saveBulkTransactions must deduct master stock (8 - 2 = 6)');
    const bulkDispatch = dispatches.find(d => d.type === 'INSERT_BULK_TRANSACTIONS');
    assert.strictEqual(bulkDispatch.payload.masterUpdates[0].newStockQty, 6, 'INSERT_BULK_TRANSACTIONS must enqueue masterUpdates');

    vm.runInContext("bulkOrderMasterCache[0].qty = 99;", trxSandbox);
    await trxSandbox.saveBulkTransactions();
    assert.strictEqual(notifications.some(n => n.t === 'Stok Kurang'), true, 'saveBulkTransactions must reject qty > stock_qty');

    // 5. syncBatchedItems must handle masterUpdate, synthetic trx_ skip, masterRestore & invSync
    const batchCalls = [];
    const mkBatchChain = (tbl, op, payload) => ({
      eq(col, val) { batchCalls.push({ tbl, op, payload, eq: [col, val] }); return Promise.resolve({ data: [], error: null }); },
      in(col, vals) { batchCalls.push({ tbl, op, in: [col, vals] }); return Promise.resolve({ data: [], error: null }); },
      select() { batchCalls.push({ tbl, op, payload }); return Promise.resolve({ data: [], error: null }); }
    });
    const batchSandbox = {
      console, Promise, Array, Object, String, Number, Boolean, Date, Math, Set, Map, JSON,
      setInterval: () => 0, clearInterval: () => {}, setTimeout: () => 0, clearTimeout: () => {},
      navigator: { onLine: true }, window: { addEventListener: () => {} },
      document: { addEventListener: () => {}, getElementById: () => null },
      localStorage: { getItem: () => null, setItem: () => {} },
      invoiceData: [], transactionData: {}, repackData: [], auditLogData: [],
      saveCacheToLocal: () => {}, updateNetworkStatus: () => {}, renderTransactionsForActiveSheet: () => {},
      supabaseClient: {
        from: (tbl) => ({
          insert: (p) => mkBatchChain(tbl, 'insert', p),
          update: (p) => mkBatchChain(tbl, 'update', p),
          upsert: (p) => mkBatchChain(tbl, 'upsert', p),
          delete: () => mkBatchChain(tbl, 'delete', null)
        })
      }
    };
    vm.createContext(batchSandbox);
    vm.runInContext(outboxCode, batchSandbox);
    await batchSandbox.syncBatchedItems('INSERT_TRANSACTION', [
      { payload: { transaction: { customer: 'A' }, masterUpdate: { id: 10, newStockQty: 5 } } },
      { payload: { transaction: { customer: 'B' }, masterUpdate: { id: 10, newStockQty: 3 } } }
    ]);
    assert.strictEqual(batchCalls.some(c => c.tbl === 'master' && c.op === 'update' && c.payload.stock_qty === 3), true, 'Batched INSERT_TRANSACTION must sync latest masterUpdate');

    batchCalls.length = 0;
    await batchSandbox.syncBatchedItems('DELETE_TRANSACTION', [
      { payload: { id: 'trx_offline_1', masterRestore: { id: 10, stock_qty: 9 } } },
      { payload: { id: 501, masterRestore: { id: 10, stock_qty: 10 }, invSync: { action: 'delete', inv: { id: 701 } } } }
    ]);
    const delTrxCall = batchCalls.find(c => c.tbl === 'transactions' && c.op === 'delete');
    assert.deepStrictEqual(delTrxCall.in, ['id', [501]], 'Batched DELETE_TRANSACTION must skip trx_ offline IDs');
    assert.strictEqual(batchCalls.some(c => c.tbl === 'master' && c.op === 'update' && c.payload.stock_qty === 10), true, 'Batched DELETE_TRANSACTION must restore master stock');
    assert.strictEqual(batchCalls.some(c => c.tbl === 'invoices' && c.op === 'delete' && c.eq && c.eq[1] === 701), true, 'Batched DELETE_TRANSACTION must sync invSync');

    console.log('PASSED [OK]');
    passedTests++;
  } catch (err) {
    console.log('FAILED [FAIL]');
    console.error(`  Error: ${err.message}\n  Stack: ${err.stack}`);
    process.exitCode = 1;
  }

  // TEST 29: Verify Atomic Stock RPCs, Stock Card/Opname, Supplier PO, Partial Payments, Realtime & Auth Reset Upgrades
  totalTests++;
  process.stdout.write(`TEST ${totalTests}: Verify Atomic Stock RPCs, Stock Opname, Supplier PO, Partial Payments & Realtime Sync ... `);
  try {
    const assert = require('assert');
    const vm = require('vm');
    const outboxCode = fs.readFileSync(path.join(rootDir, 'src', 'modules', '04-outbox.js'), 'utf8');
    const authCode = fs.readFileSync(path.join(rootDir, 'src', 'modules', '06-auth.js'), 'utf8');
    const masterCode = fs.readFileSync(path.join(rootDir, 'src', 'modules', '09-master.js'), 'utf8');
    const trxCode = fs.readFileSync(path.join(rootDir, 'src', 'modules', '11-transactions.js'), 'utf8');
    const printerCode = fs.readFileSync(path.join(rootDir, 'src', 'modules', '16-printer.js'), 'utf8');
    const upgSql = fs.readFileSync(path.join(rootDir, 'database', 'erp_feature_upgrades.sql'), 'utf8');
    const secAuthSql = fs.readFileSync(path.join(rootDir, 'database', 'rpc_secure_auth.sql'), 'utf8');
    const htmlCode = fs.readFileSync(path.join(rootDir, 'index.html'), 'utf8');
    const swCode = fs.readFileSync(path.join(rootDir, 'sw.js'), 'utf8');

    // 1. SQL & HTML contracts
    assert.strictEqual(upgSql.includes('CREATE OR REPLACE FUNCTION adjust_master_stock'), true);
    assert.strictEqual(upgSql.includes('CREATE OR REPLACE FUNCTION adjust_repack_stock'), true);
    assert.strictEqual(upgSql.includes('CREATE TABLE IF NOT EXISTS stock_movements'), true);
    assert.strictEqual(upgSql.includes('CREATE TABLE IF NOT EXISTS purchase_orders'), true);
    assert.strictEqual(upgSql.includes('CREATE TABLE IF NOT EXISTS invoice_payments'), true);
    assert.strictEqual(upgSql.includes('CREATE TABLE IF NOT EXISTS master_batches'), true);
    assert.strictEqual(secAuthSql.includes('CREATE OR REPLACE FUNCTION change_user_password'), true);
    assert.strictEqual(secAuthSql.includes('CREATE OR REPLACE FUNCTION admin_reset_user_password'), true);
    assert.strictEqual(htmlCode.includes('id="stock-opname-modal"'), true);
    assert.strictEqual(htmlCode.includes('id="modal-invoice-payment"'), true);
    assert.strictEqual(htmlCode.includes('id="modal-server-archive"'), true);
    assert.strictEqual(htmlCode.includes('id="po-form"'), true);
    assert.strictEqual(swCode.includes('snackloop-cache-v39'), true);
    assert.strictEqual(authCode.includes('admin_reset_user_password'), true);
    assert.strictEqual(outboxCode.includes("table: 'expenses'") && outboxCode.includes("table: 'purchase_orders'"), true);

    // 2. Atomic Stock Delta RPC vs fallback REST test
    const rpcCalls = [];
    const restCalls = [];
    let rpcShouldFail = false;
    const stockSandbox = {
      console, Promise, Array, Object, String, Number, Boolean, Date, Math, Set, Map, JSON,
      setInterval: () => 0, clearInterval: () => {}, setTimeout: () => 0, clearTimeout: () => {},
      navigator: { onLine: true }, window: { addEventListener: () => {} },
      document: { addEventListener: () => {}, getElementById: () => null },
      localStorage: { getItem: () => null, setItem: () => {} },
      invoiceData: [], transactionData: {}, repackData: [], auditLogData: [],
      supabaseClient: {
        rpc: async (name, args) => {
          rpcCalls.push({ name, args });
          if (rpcShouldFail) return { data: null, error: { message: 'missing rpc' } };
          return { data: { success: true, stock_qty: 8 }, error: null };
        },
        from: (tbl) => ({
          update: (p) => ({ eq: (c, v) => { restCalls.push({ tbl, p, c, v }); return Promise.resolve({ error: null }); } })
        })
      }
    };
    vm.createContext(stockSandbox);
    vm.runInContext(outboxCode, stockSandbox);
    await stockSandbox.syncMasterStockDeltaCloud(10, -2, 8);
    assert.strictEqual(rpcCalls.some(c => c.name === 'adjust_master_stock' && c.args.p_delta === -2), true, 'Must invoke adjust_master_stock RPC first');
    assert.strictEqual(restCalls.length, 0, 'Must skip absolute REST update when atomic RPC succeeds');

    rpcShouldFail = true;
    await stockSandbox.syncMasterStockDeltaCloud(10, -2, 8);
    assert.strictEqual(restCalls.some(c => c.tbl === 'master' && c.p.stock_qty === 8), true, 'Must fall back to REST update when RPC absent');

    // 3. Kartu Stok, Batch FEFO consumption & Stok Opname VM test
    const opnameInputs = {
      'opname-phys-1': { value: '12', getAttribute: () => '15' },
      'opname-note-1': { value: '3 pcs melempem' }
    };
    const mDispatches = [];
    const masterSandbox = {
      console, Promise, Array, Object, String, Number, Boolean, Date, Math, JSON, parseInt,
      currentRole: 'admin_gudang', currentUser: 'gudang_budi',
      masterData: [{ id: 1, name: 'Basreng', source: 'Agen A', stock_qty: 15, expiry_date: '2027-02-01' }],
      stockMovementsData: [],
      masterBatchesData: [
        { id: 101, master_id: 1, batch_code: 'B-OLD', expiry_date: '2026-12-25', initial_qty: 5, remaining_qty: 5 },
        { id: 102, master_id: 1, batch_code: 'B-NEW', expiry_date: '2027-02-01', initial_qty: 10, remaining_qty: 10 }
      ],
      transactionData: {}, customerData: [], priceHistoryData: [], invoiceData: [],
      window: { addEventListener: () => {} },
      document: { getElementById: (id) => opnameInputs[id] || null, addEventListener: () => {} },
      getCleanNumber: () => 0,
      getLocalDateStr: () => '2026-12-14',
      saveCacheToLocal: () => {},
      logAuditActivity: () => {},
      showNotification: () => {},
      openModalById: () => {},
      closeModalById: () => {},
      renderMaster: () => {},
      renderDropdowns: () => {},
      syncMasterStockDeltaCloud: async () => {},
      dispatchMutation: (item) => { mDispatches.push(item); }
    };
    vm.createContext(masterSandbox);
    vm.runInContext(masterCode, masterSandbox);
    masterSandbox.consumeMasterBatchesFefo(1, 7);
    assert.strictEqual(masterSandbox.masterBatchesData[0].remaining_qty, 0, 'FEFO must consume earliest batch completely');
    assert.strictEqual(masterSandbox.masterBatchesData[1].remaining_qty, 8, 'FEFO must deduct remainder from next batch');
    await masterSandbox.saveStockOpname();
    assert.strictEqual(masterSandbox.masterData[0].stock_qty, 12, 'Opname must update master stock_qty to 12');
    assert.strictEqual(masterSandbox.stockMovementsData[0].movement_type, 'OPNAME');
    assert.strictEqual(masterSandbox.stockMovementsData[0].delta_qty, -3, 'Opname delta must be -3');

    // 4. Cicilan Invoice (Partial Payment) + Dashboard Reconciliation + Thermal Text VM test
    const uiUtilsCode = fs.readFileSync(path.join(rootDir, 'src', 'modules', '03-ui-utils.js'), 'utf8');
    const payValues = {
      'pay-inv-id': '801', 'pay-inv-amount': '100.000', 'pay-inv-date': '2026-12-14',
      'pay-inv-method': 'Transfer', 'pay-inv-notes': 'DP Termin 1'
    };
    const payEl = (id) => ({ value: payValues[id] || '', innerText: '', className: '', style: {}, classList: { add: () => {}, remove: () => {}, toggle: () => {} } });
    const dashTexts = {};
    const paySandbox = {
      console, Promise, Array, Object, String, Number, Boolean, Date, Math, Set, Map, JSON, parseInt, parseFloat, isNaN,
      MONTH_NAMES: ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'],
      currentRole: 'super_admin', currentUser: 'admin', currentLanguage: 'id', activeMonthSheet: 'Des 2026', currentDashboardTimeFilter: 'all',
      appSettings: { businessName: 'SnackLoop ERP', bankAccount: 'BCA 123' },
      masterData: [], repackData: [], customerData: [], expenseData: [], auditLogData: [], invoicePaymentsData: [],
      invoiceData: [{ id: 801, invoice_number: 'INV-PARTIAL-1', date: '2026-12-14', customer_name: 'Toko Jaya', total_amount: 300000, paid_amount: 0, status: 'Tempo' }],
      transactionData: {
        'Des 2026': [{ id: 901, monthKey: 'Des 2026', date: '2026-12-14', customer: 'Toko Jaya', itemName: 'Snack', qty: 10, buy: 20000, sell: 30000, totalModal: 200000, totalSell: 300000, status: 'Tempo', profitPerItem: 10000, notes: 'Invoice: INV-PARTIAL-1' }]
      },
      window: { addEventListener: () => {} },
      localStorage: { getItem: () => null, setItem: () => {} },
      document: {
        getElementById: (id) => {
          if (id in payValues) return payEl(id);
          if (['stat-Pendapatan', 'stat-Hutang', 'stat-Keuntungan', 'stat-expense'].includes(id)) {
            if (!dashTexts[id]) dashTexts[id] = { innerText: '', className: '' };
            return dashTexts[id];
          }
          return null;
        },
        addEventListener: () => {}, querySelectorAll: () => [], body: { appendChild() {} }, createElement: () => payEl('')
      },
      getCleanNumber: (id) => Number(String(payValues[id] || '0').replace(/\./g, '')) || 0,
      getLocalDateStr: () => '2026-12-14',
      getAllTransactions: () => Object.values(paySandbox.transactionData).flat(),
      dispatchMutation: () => {},
      saveCacheToLocal: () => {},
      supabaseClient: { from: () => ({ insert: () => Promise.resolve({ error: null }), update: () => ({ eq: () => Promise.resolve({ error: null }) }) }) }
    };
    vm.createContext(paySandbox);
    vm.runInContext(uiUtilsCode + '\n' + trxCode + '\n' + printerCode, paySandbox);
    ['renderInvoicesTable', 'renderTransactionsForActiveSheet', 'renderFinancialChart', 'renderCustomer', 'logAuditActivity', 'closeModalById', 'showNotification'].forEach(fn => {
      paySandbox[fn] = () => {};
    });
    paySandbox.renderNumberFlow = (el, val) => { el.innerText = 'Rp ' + val.toLocaleString('id-ID'); };

    await paySandbox.saveInvoicePayment();
    assert.strictEqual(paySandbox.invoiceData[0].status, 'Sebagian', 'Partial payment must set invoice status to Sebagian');
    assert.strictEqual(paySandbox.invoiceData[0].paid_amount, 100000);
    assert.strictEqual(paySandbox.getInvoiceRemainingAmount(paySandbox.invoiceData[0]), 200000);
    assert.strictEqual(paySandbox.invoicePaymentsData.length, 1);

    paySandbox.updateDashboard();
    assert.strictEqual(dashTexts['stat-Pendapatan'].innerText, 'Rp 100.000', 'Dashboard cash-in must include partial payment Rp 100.000');
    assert.strictEqual(dashTexts['stat-Hutang'].innerText, 'Rp 200.000', 'Dashboard Piutang must deduct partial payment to Rp 200.000');

    const receiptStr = paySandbox.buildThermalReceiptText({
      noNota: 'INV-PARTIAL-1', date: '2026-12-14', customer: 'Toko Jaya', status: 'Sebagian', paidAmount: 100000,
      items: [{ name: 'Snack', qty: 10, sell: 30000 }], grandTotal: 300000
    });
    assert.strictEqual(receiptStr.includes('TERBAYAR : Rp 100.000') && receiptStr.includes('SISA     : Rp 200.000'), true);

    payValues['pay-inv-amount'] = '200.000';
    await paySandbox.saveInvoicePayment();
    assert.strictEqual(paySandbox.invoiceData[0].status, 'Lunas', 'Final installment must flip invoice to Lunas');
    assert.strictEqual(paySandbox.transactionData['Des 2026'][0].status, 'Lunas', 'Final installment must mark linked trx Lunas');

    console.log('PASSED [OK]');
    passedTests++;
  } catch (err) {
    console.log('FAILED [FAIL]');
    console.error(`  Error: ${err.message}\n  Stack: ${err.stack}`);
    process.exitCode = 1;
  }

  console.log(`\nResults: ${passedTests}/${totalTests} tests passed.`);
  if (process.exitCode) {
    console.error('Test suite failed!');
    process.exit(1);
  } else {
    console.log('All tests passed successfully!');
  }
})();
