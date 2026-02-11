// Financial Utilities for iphonecareyanbu
const Finance = {
    vatRate: 0.15,
    exchangeRates: {
        'SAR': 1,
        'USD': 0.27,
        'EUR': 0.25,
        'INR': 22.5
    },
    currentCurrency: localStorage.getItem('app_currency') || 'SAR',

    calculateVAT(amount) {
        return amount * this.vatRate;
    },

    formatCurrency(amount, currency = this.currentCurrency) {
        const rate = this.exchangeRates[currency] || 1;
        const convertedAmount = amount * rate;
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: currency,
            minimumFractionDigits: 2
        }).format(convertedAmount).replace('$', 'SAR ');
    },

    setCurrency(currency) {
        if (this.exchangeRates[currency]) {
            this.currentCurrency = currency;
            localStorage.setItem('app_currency', currency);
            return true;
        }
        return false;
    },

    generateWorkID() {
        return `IPC-${Math.floor(10000 + Math.random() * 90000)}`;
    },

    // ZATCA TLV Encoding implementation
    toHex(str) {
        return str.split('').map(c => c.charCodeAt(0).toString(16).padStart(2, '0')).join('');
    },

    getTLV(tag, value) {
        const valStr = String(value);
        // UTF-8 byte length (simple approximation for now, robust apps use TextEncoder)
        const encoder = new TextEncoder();
        const data = encoder.encode(valStr);
        const len = data.length;

        const tagHex = tag.toString(16).padStart(2, '0');
        const lenHex = len.toString(16).padStart(2, '0');
        // Convert byte array to hex string
        const valHex = Array.from(data).map(b => b.toString(16).padStart(2, '0')).join('');

        return tagHex + lenHex + valHex;
    },

    generateZATCAQR(seller, vatNo, time, total, vatTotal) {
        const tlv1 = this.getTLV(1, seller);
        const tlv2 = this.getTLV(2, vatNo);
        const tlv3 = this.getTLV(3, time);
        const tlv4 = this.getTLV(4, total);
        const tlv5 = this.getTLV(5, vatTotal);

        const combinedHex = tlv1 + tlv2 + tlv3 + tlv4 + tlv5;
        // Convert hex to base64
        const binary = combinedHex.match(/.{1,2}/g).map(byte => String.fromCharCode(parseInt(byte, 16))).join('');
        return btoa(binary);
    },

    // Invoicing logic with ZATCA QR
    printInvoice(invoiceData) {
        const printWindow = window.open('', '_blank');
        const vatAmount = this.calculateVAT(invoiceData.amount);
        const totalAmount = invoiceData.amount + vatAmount;
        const timestamp = new Date().toISOString();
        const sellerName = "iphonecareyanbu";
        const vatNumber = "300000000000003"; // Demo VAT ID

        // Generate QR
        const qrBase64 = this.generateZATCAQR(sellerName, vatNumber, timestamp, totalAmount.toFixed(2), vatAmount.toFixed(2));

        // Use a free QR code API for display (in prod use a local library like qrcode.js)
        const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(qrBase64)}`;

        const html = `
            <html>
            <head>
                <title>Tax Invoice - ${invoiceData.id}</title>
                <style>
                    body { font-family: 'Courier New', monospace; padding: 20px; max-width: 80mm; margin: 0 auto; }
                    .header { text-align: center; border-bottom: 1px dashed #000; padding-bottom: 10px; margin-bottom: 10px; }
                    .details { font-size: 12px; margin-bottom: 10px; }
                    table { width: 100%; font-size: 12px; }
                    th, td { text-align: left; padding: 4px 0; }
                    .totals { border-top: 1px dashed #000; margin-top: 10px; padding-top: 10px; text-align: right; }
                    .qr-code { text-align: center; margin-top: 20px; }
                    .qr-code img { width: 120px; height: 120px; }
                </style>
            </head>
            <body>
                <div class="header">
                    <h2 style="margin:0;">iphonecareyanbu</h2>
                    <div style="font-size: 12px;">Yanbu, Saudi Arabia</div>
                    <div style="font-size: 12px;">VAT: ${vatNumber}</div>
                    <h3 style="margin: 5px 0;">TAX INVOICE</h3>
                </div>
                <div class="details">
                    <div><strong>Inv #:</strong> ${invoiceData.id}</div>
                    <div><strong>Date:</strong> ${timestamp}</div>
                    <div><strong>Customer:</strong> ${invoiceData.customer}</div>
                </div>
                <table>
                    <thead>
                        <tr><th>Item</th><th style="text-align:right">Amt</th></tr>
                    </thead>
                    <tbody>
                        <tr>
                            <td>${invoiceData.description}</td>
                            <td style="text-align:right">${invoiceData.amount.toFixed(2)}</td>
                        </tr>
                    </tbody>
                </table>
                <div class="totals">
                    <div>Subtotal: ${invoiceData.amount.toFixed(2)} SAR</div>
                    <div>VAT (15%): ${vatAmount.toFixed(2)} SAR</div>
                    <div style="font-weight: 800; font-size: 16px; margin-top: 5px;">
                        Total: ${totalAmount.toFixed(2)} SAR
                    </div>
                </div>
                <div class="qr-code">
                    <img src="${qrImageUrl}" />
                    <div style="font-size: 10px; margin-top: 5px;">Scan for ZATCA Verification</div>
                </div>
            </body>
            </html>
        `;
        printWindow.document.write(html);
        printWindow.document.close();
        // Allow image to load before printing
        setTimeout(() => {
            printWindow.print();
        }, 500);
    }
};

window.Finance = Finance;
