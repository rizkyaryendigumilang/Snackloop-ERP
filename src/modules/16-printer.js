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
