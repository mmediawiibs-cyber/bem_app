// ============================================================================
// UTILITAS JADWAL PROGRAM KERJA: SEKALI / BERULANG
// ============================================================================
export const NAMA_HARI_PROKER = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

export function parseTanggalLokal(value) {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const [tahun, bulan, hari] = value.split('-').map(Number);
  return new Date(tahun, bulan - 1, hari);
}

export function formatTanggalProker(value) {
  const date = parseTanggalLokal(value);
  return date ? date.toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) : '-';
}

export function tanggalKeISO(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function getAkhirPelaksanaanProker(proker) {
  if (proker?.jenisPelaksanaan === 'berulang') return proker.tanggalAkhirBerulang || proker.tanggalMulai || '';
  return proker?.tanggalSelesai || proker?.tanggalMulai || '';
}

// Menghasilkan tanggal yang benar-benar terjadi. Rentang opsional dipakai kalender
// agar perhitungan tidak perlu memindai seluruh periode program kerja.
export function getTanggalPelaksanaanProker(proker, batasAwal = '', batasAkhir = '') {
  if (!proker?.tanggalMulai) return [];
  const mulai = parseTanggalLokal(proker.tanggalMulai);
  const akhir = parseTanggalLokal(getAkhirPelaksanaanProker(proker));
  const dari = parseTanggalLokal(batasAwal) || mulai;
  const sampai = parseTanggalLokal(batasAkhir) || akhir;
  if (!mulai || !akhir || !dari || !sampai || akhir < mulai || sampai < dari) return [];

  const rentangMulai = new Date(Math.max(mulai.getTime(), dari.getTime()));
  const rentangAkhir = new Date(Math.min(akhir.getTime(), sampai.getTime()));
  if (rentangAkhir < rentangMulai) return [];
  const hasil = [];

  if (proker.jenisPelaksanaan !== 'berulang') {
    const cursor = new Date(rentangMulai);
    while (cursor <= rentangAkhir) {
      hasil.push(tanggalKeISO(cursor));
      cursor.setDate(cursor.getDate() + 1);
    }
    return hasil;
  }

  if (proker.polaBerulang === 'bulanan') {
    const targetHari = Math.min(31, Math.max(1, Number(proker.tanggalBulanan) || mulai.getDate()));
    let tahun = rentangMulai.getFullYear();
    let bulan = rentangMulai.getMonth();
    const akhirTahun = rentangAkhir.getFullYear();
    const akhirBulan = rentangAkhir.getMonth();
    while (tahun < akhirTahun || (tahun === akhirTahun && bulan <= akhirBulan)) {
      const hariTerakhir = new Date(tahun, bulan + 1, 0).getDate();
      const kandidat = new Date(tahun, bulan, Math.min(targetHari, hariTerakhir));
      if (kandidat >= rentangMulai && kandidat <= rentangAkhir) hasil.push(tanggalKeISO(kandidat));
      bulan += 1;
      if (bulan > 11) { bulan = 0; tahun += 1; }
    }
    return hasil;
  }

  const targetHari = Number.isInteger(Number(proker.hariPekan)) ? Number(proker.hariPekan) : mulai.getDay();
  const cursor = new Date(rentangMulai);
  while (cursor <= rentangAkhir) {
    if (cursor.getDay() === targetHari) hasil.push(tanggalKeISO(cursor));
    cursor.setDate(cursor.getDate() + 1);
  }
  return hasil;
}

export function formatJadwalProker(proker) {
  const mulai = formatTanggalProker(proker?.tanggalMulai);
  const akhirValue = getAkhirPelaksanaanProker(proker);
  const akhir = formatTanggalProker(akhirValue);
  if (proker?.jenisPelaksanaan === 'berulang') {
    const pola = proker.polaBerulang === 'bulanan'
      ? `Setiap tanggal ${Number(proker.tanggalBulanan) || (parseTanggalLokal(proker.tanggalMulai)?.getDate() || 1)} tiap bulan`
      : `Setiap ${NAMA_HARI_PROKER[Number(proker.hariPekan) || 0]}`;
    return `Berulang · ${pola} · ${mulai} – ${akhir}`;
  }
  return `Sekali · ${mulai}${akhirValue && akhirValue !== proker.tanggalMulai ? ` – ${akhir}` : ''}`;
}
