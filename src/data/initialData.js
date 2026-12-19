// --- DATA STRUKTUR & ANGGOTA RESMI BEM STIT ---

export const INITIAL_UNITS = [
  { id: 'u-bph', nama: 'Badan Pengurus Harian (BPH)', warna: '#1e3a8a', badge: 'bg-blue-100 text-blue-800 border-blue-200', hierarki: 1 },
  { id: 'u-psdm', nama: 'Divisi PSDM & Kaderisasi', warna: '#b45309', badge: 'bg-amber-100 text-amber-800 border-amber-200', hierarki: 2 },
  { id: 'u-humas', nama: 'Divisi Humas & Media', warna: '#6d28d9', badge: 'bg-purple-100 text-purple-800 border-purple-200', hierarki: 2 },
  { id: 'u-pend', nama: 'Divisi Pendidikan & Keagamaan', warna: '#047857', badge: 'bg-emerald-100 text-emerald-800 border-emerald-200', hierarki: 2 },
  { id: 'u-olahraga', nama: 'Divisi Olahraga & Ekonomi', warna: '#be123c', badge: 'bg-rose-100 text-rose-800 border-rose-200', hierarki: 2 },
  { id: 'u-kemus', nama: 'Divisi Kemuslimahan', warna: '#0f766e', badge: 'bg-teal-100 text-teal-800 border-teal-200', hierarki: 2 },
];

export const INITIAL_ANGGOTA = [
  // 1-4. BPH
  { id: 'a-1', nama: 'Abdullah Ibnul Mubarak', unitId: 'u-bph', jabatan: 'Ketua BEM', role: 'ketua_bem', kasLunas: 0, totalBulan: 0, hadirRapat: 0, totalRapat: 0, penandatangan: true },
  { id: 'a-2', nama: 'Abdul Qowi Fawwaz Al-Atsari', unitId: 'u-bph', jabatan: 'Wakil Ketua BEM', role: 'ketua_bem', kasLunas: 0, totalBulan: 0, hadirRapat: 0, totalRapat: 0, penandatangan: true },
  { id: 'a-3', nama: 'Muhammad Lutfir Amin Rahman', unitId: 'u-bph', jabatan: 'Sekretaris', role: 'super_admin', kasLunas: 0, totalBulan: 0, hadirRapat: 0, totalRapat: 0, penandatangan: true },
  { id: 'a-4', nama: 'Rayya Rifkah Falihah', unitId: 'u-bph', jabatan: 'Bendahara', role: 'super_admin', kasLunas: 0, totalBulan: 0, hadirRapat: 0, totalRapat: 0, penandatangan: true },

  // 5. Divisi PSDM & Kaderisasi
  { id: 'a-5', nama: 'Balqis Zerlinda Ciputri', unitId: 'u-psdm', jabatan: 'Ketua Divisi', role: 'kadiv', kasLunas: 0, totalBulan: 0, hadirRapat: 0, totalRapat: 0, penandatangan: true },
  { id: 'a-6', nama: 'Alya Lutfia Mumtaz', unitId: 'u-psdm', jabatan: 'Anggota', role: 'anggota', kasLunas: 0, totalBulan: 0, hadirRapat: 0, totalRapat: 0, penandatangan: false },
  { id: 'a-7', nama: 'Muthia Nabila Husna', unitId: 'u-psdm', jabatan: 'Anggota', role: 'anggota', kasLunas: 0, totalBulan: 0, hadirRapat: 0, totalRapat: 0, penandatangan: false },
  { id: 'a-8', nama: 'Lia Apriyani', unitId: 'u-psdm', jabatan: 'Anggota', role: 'anggota', kasLunas: 0, totalBulan: 0, hadirRapat: 0, totalRapat: 0, penandatangan: false },
  { id: 'a-9', nama: 'Winarnoko', unitId: 'u-psdm', jabatan: 'Anggota', role: 'anggota', kasLunas: 0, totalBulan: 0, hadirRapat: 0, totalRapat: 0, penandatangan: false },

  // 6. Divisi Humas & Media
  { id: 'a-10', nama: 'Farrelino Achmad Darief', unitId: 'u-humas', jabatan: 'Ketua Divisi', role: 'kadiv', kasLunas: 0, totalBulan: 0, hadirRapat: 0, totalRapat: 0, penandatangan: true },
  { id: 'a-11', nama: 'Rafif Muafa Addaruquthni', unitId: 'u-humas', jabatan: 'Anggota', role: 'anggota', kasLunas: 0, totalBulan: 0, hadirRapat: 0, totalRapat: 0, penandatangan: false },
  { id: 'a-12', nama: 'Talita Hasna Azizah Salsabila', unitId: 'u-humas', jabatan: 'Anggota', role: 'anggota', kasLunas: 0, totalBulan: 0, hadirRapat: 0, totalRapat: 0, penandatangan: false },
  { id: 'a-13', nama: 'Shafa Khalida', unitId: 'u-humas', jabatan: 'Anggota', role: 'anggota', kasLunas: 0, totalBulan: 0, hadirRapat: 0, totalRapat: 0, penandatangan: false },
  { id: 'a-14', nama: 'Octavia Zulkarnaen', unitId: 'u-humas', jabatan: 'Anggota', role: 'anggota', kasLunas: 0, totalBulan: 0, hadirRapat: 0, totalRapat: 0, penandatangan: false },
  { id: 'a-15', nama: 'Mudrikah Zain', unitId: 'u-humas', jabatan: 'Anggota', role: 'anggota', kasLunas: 0, totalBulan: 0, hadirRapat: 0, totalRapat: 0, penandatangan: false },
  { id: 'a-16', nama: 'Siti Namira Uqba Hasanah', unitId: 'u-humas', jabatan: 'Anggota', role: 'anggota', kasLunas: 0, totalBulan: 0, hadirRapat: 0, totalRapat: 0, penandatangan: false },

  // 7. Divisi Pendidikan & Keagamaan
  { id: 'a-17', nama: 'Ahmad Zaid Abdur rouf', unitId: 'u-pend', jabatan: 'Ketua Divisi', role: 'kadiv', kasLunas: 0, totalBulan: 0, hadirRapat: 0, totalRapat: 0, penandatangan: true },
  { id: 'a-18', nama: 'Annisaul Karimah', unitId: 'u-pend', jabatan: 'Anggota', role: 'anggota', kasLunas: 0, totalBulan: 0, hadirRapat: 0, totalRapat: 0, penandatangan: false },
  { id: 'a-19', nama: 'Muhammad Irsyad', unitId: 'u-pend', jabatan: 'Anggota', role: 'anggota', kasLunas: 0, totalBulan: 0, hadirRapat: 0, totalRapat: 0, penandatangan: false },
  { id: 'a-20', nama: 'Aisyah', unitId: 'u-pend', jabatan: 'Anggota', role: 'anggota', kasLunas: 0, totalBulan: 0, hadirRapat: 0, totalRapat: 0, penandatangan: false },
  { id: 'a-21', nama: 'Khonsa Abdurrochman', unitId: 'u-pend', jabatan: 'Anggota', role: 'anggota', kasLunas: 0, totalBulan: 0, hadirRapat: 0, totalRapat: 0, penandatangan: false },

  // 8. Divisi Olahraga & Ekonomi
  { id: 'a-22', nama: 'Muhammad Izzarda Izharulhaq', unitId: 'u-olahraga', jabatan: 'Ketua Divisi', role: 'kadiv', kasLunas: 0, totalBulan: 0, hadirRapat: 0, totalRapat: 0, penandatangan: true },
  { id: 'a-23', nama: 'Afif Ahmad Muflih El Hassan', unitId: 'u-olahraga', jabatan: 'Anggota', role: 'anggota', kasLunas: 0, totalBulan: 0, hadirRapat: 0, totalRapat: 0, penandatangan: false },
  { id: 'a-24', nama: 'Mufidah', unitId: 'u-olahraga', jabatan: 'Anggota', role: 'anggota', kasLunas: 0, totalBulan: 0, hadirRapat: 0, totalRapat: 0, penandatangan: false },
  { id: 'a-25', nama: 'Syahidah Rabiyatun Nisa', unitId: 'u-olahraga', jabatan: 'Anggota', role: 'anggota', kasLunas: 0, totalBulan: 0, hadirRapat: 0, totalRapat: 0, penandatangan: false },
  { id: 'a-26', nama: 'Ihsan Al-Munir', unitId: 'u-olahraga', jabatan: 'Anggota', role: 'anggota', kasLunas: 0, totalBulan: 0, hadirRapat: 0, totalRapat: 0, penandatangan: false },
  { id: 'a-27', nama: 'Indah Purnama Sari', unitId: 'u-olahraga', jabatan: 'Anggota', role: 'anggota', kasLunas: 0, totalBulan: 0, hadirRapat: 0, totalRapat: 0, penandatangan: false },

  // 9. Divisi Kemuslimahan
  { id: 'a-28', nama: 'Nadzmina Al-Khalifi Humaira', unitId: 'u-kemus', jabatan: 'Ketua Divisi', role: 'kadiv', kasLunas: 0, totalBulan: 0, hadirRapat: 0, totalRapat: 0, penandatangan: true },
  { id: 'a-29', nama: 'Yuli Eka Oktafiani', unitId: 'u-kemus', jabatan: 'Wakil Ketua Divisi', role: 'kadiv', kasLunas: 0, totalBulan: 0, hadirRapat: 0, totalRapat: 0, penandatangan: false },
];

// Data awal proker sengaja kosong. Proker baru dibuat oleh pengurus melalui aplikasi.
export const INITIAL_PROKER = [];

// 5 KATEGORI TRANSAKSI KEUANGAN:
// 1. Kas dari anggota (masuk)
// 2. Dana masuk untuk pengajuan aset (masuk)
// 3. Dana masuk berdasarkan proker (masuk)
// 4. Dana keluar ke PIC (keluar)
// 5. Kas keluar untuk kebutuhan internal (keluar)
export const KATEGORI_KEUANGAN = [
  { value: 'Kas dari anggota', label: '1. Kas dari Anggota (Masuk)', jenis: 'masuk' },
  { value: 'Dana masuk untuk pengajuan aset', label: '2. Dana Masuk untuk Pengajuan Aset (Kampus)', jenis: 'masuk' },
  { value: 'Dana masuk berdasarkan proker', label: '3. Dana Masuk Berdasarkan Proker (Kampus)', jenis: 'masuk' },
  { value: 'Dana keluar ke PIC', label: '4. Dana Keluar ke PIC Pelaksana / Aset', jenis: 'keluar' },
  { value: 'Kas keluar untuk kebutuhan internal', label: '5. Kas Keluar untuk Kebutuhan Internal BEM', jenis: 'keluar' },
];

export const INITIAL_TRANSAKSI = [];

// PEMBUKUAN TERPISAH: KAS BEM DAN KEUANGAN PROGRAM KERJA
// Transaksi di bawah ini adalah data simulasi awal agar alur pembukuan dapat diuji.
export const INITIAL_KAS_BEM = [];

export const INITIAL_DANA_PROGRAM = [];

export const INITIAL_PENGELUARAN_PROGRAM = [];

export const INITIAL_UANG_MUKA = [];

export const INITIAL_RAPAT = [];

// Status Inventaris Aset: 'Tersedia' | 'Pinjaman' | 'Dalam perbaikan' | 'Hilang/Rusak'
export const INITIAL_ASET = [];

export const INITIAL_LOGS = [];
