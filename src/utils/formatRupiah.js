// --- HELPER FORMATTING ---
export const formatRupiah = (angka) => {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(angka || 0);
};

// Alias formatter global untuk semua modul (termasuk Proposal & Jadwal Proker).
// Sebagian modul lama memanggil `fmt(...)`; definisi ini mencegah ReferenceError
// ketika modul dirender di luar komponen Keuangan Program Kerja.
export const fmt = (angka) => formatRupiah(angka);
