// Cetak dokumen pada jendela terpisah agar CSS cetak tidak menyembunyikan layar aplikasi.
export function printBEMDocument(target) {
  const targetId = target === 'berkas' ? 'berkas-print' : target === 'expense-report' ? 'expense-report-print' : null;
  if (!targetId) {
    window.alert('Jenis dokumen cetak tidak dikenali.');
    return;
  }
  const source = document.getElementById(targetId);
  if (!source) {
    window.alert('Dokumen belum tersedia untuk dicetak. Buka kembali dokumen lalu coba lagi.');
    return;
  }

  // Cetak di jendela terpisah agar CSS cetak tidak pernah menyembunyikan halaman aplikasi.
  const printWindow = window.open('', '_blank', 'width=980,height=760');
  if (!printWindow) {
    window.alert('Jendela cetak diblokir browser. Izinkan pop-up untuk file aplikasi BEM STIT, lalu coba lagi.');
    return;
  }

  const cloned = source.cloneNode(true);
  cloned.classList.remove('hidden');
  cloned.removeAttribute('id');
  cloned.id = 'print-document';
  cloned.querySelectorAll('img').forEach((img) => {
    const rawSrc = img.getAttribute('src');
    if (rawSrc) {
      try { img.src = new URL(rawSrc, window.location.href).href; } catch (_) {}
    }
  });

  const copiedStyles = Array.from(document.head.querySelectorAll('link[rel="stylesheet"], style'))
    .map((node) => node.outerHTML)
    .join('\n');
  const extraPrintStyles = `
    @page { size: A4; margin: 16mm; }
    html, body { margin: 0; padding: 0; background: #fff !important; color: #111827 !important; }
    body { font-family: Inter, Arial, sans-serif; }
    #print-document { display: block !important; position: static !important; inset: auto !important;
      width: 100% !important; max-width: none !important; max-height: none !important;
      height: auto !important; overflow: visible !important; margin: 0 !important;
      padding: 0 !important; border: 0 !important; border-radius: 0 !important;
      box-shadow: none !important; background: #fff !important; color: #111827 !important; }
    #print-document table { width: 100%; border-collapse: collapse; }
    #print-document tr, #print-document .print-kop { break-inside: avoid; page-break-inside: avoid; }
    #print-document th, #print-document td { print-color-adjust: exact; -webkit-print-color-adjust: exact; }
    .print-kop { display: grid !important; grid-template-columns: 76px minmax(0, 1fr) 76px !important;
      align-items: center !important; gap: 10px !important; }
    .print-kop-logo { display: block !important; width: 72px !important; height: 72px !important; object-fit: contain !important; }
    .print:hidden { display: none !important; }
  `;
  const printScript = `
    window.addEventListener('load', function () {
      setTimeout(function () { window.focus(); window.print(); }, 350);
    });
    window.addEventListener('afterprint', function () { window.close(); });
  `;

  printWindow.document.open();
  printWindow.document.write(`<!doctype html><html lang="id"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"><title>Cetak Dokumen BEM STIT</title>${copiedStyles}<style>${extraPrintStyles}</style></head><body>${cloned.outerHTML}<script>${printScript}<\/script></body></html>`);
  printWindow.document.close();
}
