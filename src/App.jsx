import React, { useState, useEffect, useMemo } from 'react';
import * as Icons from './components/icons.js';
import {
  LayoutDashboard, Wallet, FileSpreadsheet, QrCode, CalendarIcon, Network, Package, Users, Plus,
  CheckCircle2, Clock, ArrowUpRight, ArrowDownRight, Search, Play, Square, ScanLine, ChevronRight,
  ShieldCheck, Trash2, Menu, X, RefreshCw, UserCheck, Upload, FileText, HandCoins, Printer,
  ClipboardCheck, AlertTriangle, CheckSquare, Edit3, Archive, History, MessageSquare, ChevronLeft,
  HelpCircle, FileCheck2, Landmark, Send
} from './components/icons.js';
import {
  INITIAL_UNITS, INITIAL_ANGGOTA, INITIAL_PROKER, KATEGORI_KEUANGAN, INITIAL_TRANSAKSI,
  INITIAL_KAS_BEM, INITIAL_DANA_PROGRAM, INITIAL_PENGELUARAN_PROGRAM, INITIAL_UANG_MUKA,
  INITIAL_RAPAT, INITIAL_ASET, INITIAL_LOGS
} from './data/initialData.js';
import { formatRupiah, fmt, printBEMDocument, parseTanggalLokal, formatTanggalProker, tanggalKeISO, getAkhirPelaksanaanProker, getTanggalPelaksanaanProker, formatJadwalProker, NAMA_HARI_PROKER } from './utils/index.js';
import { ModuleErrorBoundary } from './components/shared.jsx';
import DashboardView from './pages/DashboardView.jsx';
import KalenderView from './pages/KalenderView.jsx';
import RabView from './pages/RabView.jsx';
import ArsipProkerView from './pages/ArsipProkerView.jsx';
import KasBEMView from './pages/KasBEMView.jsx';
import KeuanganProgramView from './pages/KeuanganProgramView.jsx';
import PengajuanDanaView from './pages/PengajuanDanaView.jsx';
import RapatView from './pages/RapatView.jsx';
import InventarisView from './pages/InventarisView.jsx';
import OrganisasiView from './pages/OrganisasiView.jsx';
import AnggotaView from './pages/AnggotaView.jsx';
import LOGO_BEM from './assets/logo_bem.png';
import { isFirebaseConfigured } from './firebase/config.js';
import { signInBEMAccount, signOutBEMAccount, observeAuthState, loadBEMAuthProfile } from './firebase/auth.js';
import './styles/global.css';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [financeInitialTab, setFinanceInitialTab] = useState('ringkasan');
  const [financeInitialProkerId, setFinanceInitialProkerId] = useState('');
  const [financeViewKey, setFinanceViewKey] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [loggedInUser, setLoggedInUser] = useState(null);
  const [loginMemberId, setLoginMemberId] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [loginError, setLoginError] = useState('');
  const currentUserRole = loggedInUser?.role || 'anggota';
  // Super Admin memiliki kewenangan Bendahara dan akses lintas modul.
  // Akun pengurus lain tetap mengikuti jabatan/role masing-masing.
  const canTreasurer = loggedInUser?.isSuperAdmin === true || loggedInUser?.jabatan === 'Bendahara';
  const [toastMessage, setToastMessage] = useState(null);
  const [selectedProkerForRab, setSelectedProkerForRab] = useState(null); // Sinkronisasi Kalender -> RAB Proker Divisi
  const [showGuideModal, setShowGuideModal] = useState(false); // Modal Panduan Alur Kerja Ramah Pengguna

  // Master States
  const [units] = useState(INITIAL_UNITS);
  const [anggota, setAnggota] = useState(INITIAL_ANGGOTA);
  const [prokerList, setProkerList] = useState(() => {
    try { const saved = window.localStorage.getItem('bem_stit_proker_list_v1'); const parsed = saved ? JSON.parse(saved) : null; return Array.isArray(parsed) ? parsed : INITIAL_PROKER; }
    catch { return INITIAL_PROKER; }
  });
  const [transaksi, setTransaksi] = useState(INITIAL_TRANSAKSI);
  const [kasBEMTrx, setKasBEMTrx] = useState(INITIAL_KAS_BEM);
  const [danaProgram, setDanaProgram] = useState(() => {
    try { const saved = window.localStorage.getItem('bem_stit_dana_program_v1'); const parsed = saved ? JSON.parse(saved) : null; return Array.isArray(parsed) ? parsed : INITIAL_DANA_PROGRAM; }
    catch { return INITIAL_DANA_PROGRAM; }
  });
  const [pengeluaranProgram, setPengeluaranProgram] = useState(() => {
    try {
      const saved = window.localStorage.getItem('bem_stit_pengeluaran_program_v1');
      const parsed = saved ? JSON.parse(saved) : null;
      return Array.isArray(parsed) ? parsed : INITIAL_PENGELUARAN_PROGRAM;
    } catch { return INITIAL_PENGELUARAN_PROGRAM; }
  });
  const [uangMuka, setUangMuka] = useState(() => {
    try { const saved = window.localStorage.getItem('bem_stit_uang_muka_v1'); const parsed = saved ? JSON.parse(saved) : null; return Array.isArray(parsed) ? parsed : INITIAL_UANG_MUKA; }
    catch { return INITIAL_UANG_MUKA; }
  });

  useEffect(() => {
    try { window.localStorage.setItem('bem_stit_pengeluaran_program_v1', JSON.stringify(pengeluaranProgram)); }
    catch (error) { console.warn('Penyimpanan lokal catatan pengeluaran gagal:', error); }
  }, [pengeluaranProgram]);
  useEffect(() => { try { window.localStorage.setItem('bem_stit_proker_list_v1', JSON.stringify(prokerList)); } catch (error) { console.warn('Penyimpanan lokal data proker gagal:', error); } }, [prokerList]);
  useEffect(() => { try { window.localStorage.setItem('bem_stit_dana_program_v1', JSON.stringify(danaProgram)); } catch (error) { console.warn('Penyimpanan lokal dana program gagal:', error); } }, [danaProgram]);
  useEffect(() => { try { window.localStorage.setItem('bem_stit_uang_muka_v1', JSON.stringify(uangMuka)); } catch (error) { console.warn('Penyimpanan lokal uang muka gagal:', error); } }, [uangMuka]);
  const [rapatList, setRapatList] = useState(INITIAL_RAPAT);
  const [asetList, setAsetList] = useState(INITIAL_ASET);
  const [appLogs, setAppLogs] = useState(INITIAL_LOGS);

  const now = new Date();
  const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`; // Tanggal lokal perangkat

  const addLog = (teks, tipe = 'info') => {
    const now = new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
    setAppLogs(prev => [{ id: `log-${Date.now()}`, waktu: `Hari ini, ${now}`, teks, tipe }, ...prev]);
  };

  const openExpenseForProker = (prokerId) => {
    setFinanceInitialTab('pengeluaran');
    setFinanceInitialProkerId(prokerId || '');
    setFinanceViewKey(key => key + 1);
    setActiveTab('keuangan_program');
    setMobileMenuOpen(false);
  };

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Pulihkan sesi Firebase saat halaman dibuka ulang.
  useEffect(() => {
    if (!isFirebaseConfigured) return undefined;
    return observeAuthState(async (authUser) => {
      if (!authUser) { setLoggedInUser(null); return; }
      try {
        const profile = await loadBEMAuthProfile(authUser.uid);
        setLoggedInUser(profile);
      } catch (error) {
        console.error('[BEM STIT] Gagal memulihkan profil Firebase:', error);
        setLoginError(error?.message || 'Profil akun gagal dimuat.');
      }
    });
  }, []);

  // --- DERIVED FINANCIAL & PROKER METRICS ---
  const financialStats = useMemo(() => {
    // Dashboard Kas BEM hanya menghitung iuran/pemasukan sah dan pengeluaran internal.
    const approvedKas = kasBEMTrx.filter(t => t.status === 'approved');
    const totalMasuk = approvedKas.filter(t => t.jenis === 'masuk').reduce((acc, t) => acc + Number(t.nominal || 0), 0);
    const totalKeluar = approvedKas.filter(t => t.jenis === 'keluar').reduce((acc, t) => acc + Number(t.nominal || 0), 0);
    const saldoAkhir = totalMasuk - totalKeluar;
    const pendingCount = transaksi.filter(t => ['pending_ketua', 'approved_ketua', 'submitted_campus'].includes(t.status)).length;
    const jumlahProker = prokerList.length;
    const totalNominalRab = prokerList.filter(p => p.rabStatus !== 'none').reduce((acc, p) => acc + p.items.reduce((s, i) => s + i.volume * i.harga, 0), 0);
    return { totalMasuk, totalKeluar, saldoAkhir, pendingCount, jumlahProker, totalNominalRab };
  }, [kasBEMTrx, transaksi, prokerList]);

  const getProgramSummary = (prokerId) => {
    const proker = prokerList.find(p => p.id === prokerId);
    const rab = proker ? proker.items.reduce((sum, item) => sum + Number(item.volume || 0) * Number(item.harga || 0), 0) : 0;
    const receipts = danaProgram.filter(d => d.prokerId === prokerId && d.status === 'approved');
    const direct = pengeluaranProgram.filter(e => e.prokerId === prokerId && e.status === 'approved');
    const advances = uangMuka.filter(a => a.prokerId === prokerId);
    const directTotal = direct.reduce((sum, e) => sum + Number(e.nominal || 0), 0);
    const picTotal = advances.filter(a => a.laporanStatus === 'valid').reduce((sum, a) => sum + (a.itemLaporan || []).reduce((sub, item) => sub + Number(item.nominal || 0), 0), 0);
    const actual = directTotal + picTotal;
    const funds = receipts.reduce((sum, d) => sum + Number(d.nominal || 0), 0);
    const advancesDelivered = advances.filter(a => a.status === 'disalurkan').reduce((sum, a) => sum + Number(a.nominal || 0), 0);
    const returned = advances.filter(a => a.laporanStatus === 'valid').reduce((sum, a) => sum + Number(a.jumlahDikembalikan || 0), 0);
    const outstandingAdvance = advances.reduce((sum, a) => {
      const used = a.laporanStatus === 'valid' ? (a.itemLaporan || []).reduce((sub, item) => sub + Number(item.nominal || 0), 0) : 0;
      const returnedAmount = a.laporanStatus === 'valid' ? Number(a.jumlahDikembalikan || 0) : 0;
      return sum + Math.max(0, Number(a.nominal || 0) - used - returnedAmount);
    }, 0);
    const pendingAdvanceValidations = advances.filter(a => a.laporanStatus === 'menunggu_validasi').length;
    const pendingExpenseValidations = pengeluaranProgram.filter(e => e.prokerId === prokerId && e.status === 'menunggu_validasi').length;
    const pendingValidations = pendingAdvanceValidations + pendingExpenseValidations;
    const outsideItems = [
      ...direct.filter(e => e.luarRab).map(e => ({ nama: e.nama, nominal: e.nominal, alasan: e.alasanLuarRab })),
      ...advances.filter(a => a.laporanStatus === 'valid').flatMap(a => (a.itemLaporan || []).filter(i => i.luarRab).map(i => ({ nama: i.nama, nominal: i.nominal, alasan: i.alasanLuarRab })))
    ];
    return { rab, funds, actual, remaining: rab - actual, realizationPercent: rab > 0 ? actual / rab * 100 : 0, directTotal, picTotal, outstandingAdvance, pendingValidations, pendingAdvanceValidations, pendingExpenseValidations, cashBalance: funds - directTotal - advancesDelivered + returned, outsideItems, receipts, direct, advances };
  };

  const getUnit = (unitId) => units.find(u => u.id === unitId) || { nama: 'Seluruh Pengurus BEM STIT', badge: 'bg-slate-100 text-slate-700 border-slate-200', warna: '#475569' };

  // Handler sinkronisasi dari Kalender Proker -> Buka Form RAB pada menu RAB Proker Divisi
  const handleJumpToCreateRab = (prokerId) => {
    setSelectedProkerForRab(prokerId);
    setActiveTab('rab');
  };

  // --- CATEGORIZED USER-FRIENDLY NAVIGATION MENU ---
  const menuCategories = [
    {
      category: '1. Utama',
      items: [
        { id: 'dashboard', label: 'Beranda & Kalender', icon: LayoutDashboard },
      ]
    },
    {
      category: '2. Program Kerja',
      items: [
        { id: 'kalender', label: 'Proposal & Jadwal Proker', icon: CalendarIcon, badge: prokerList.filter(p => p.statusProker === 'submitted').length || null },
        { id: 'rab', label: 'RAB, LPJ & Evaluasi', icon: FileSpreadsheet, badge: prokerList.filter(p => p.rabStatus === 'submitted').length || null },
        { id: 'arsip', label: 'Arsip Keseluruhan Proker', icon: Archive },
      ]
    },
    {
      category: '3. Keuangan & Perbendaharaan',
      items: [
        { id: 'keuangan_program', label: 'Keuangan Program Kerja', icon: FileSpreadsheet },
        { id: 'catatan_pengeluaran', label: 'Catatan Pengeluaran Proker', icon: FileCheck2 },
        { id: 'pengajuan', label: 'Pengajuan Dana ke Kampus', icon: Landmark, badge: financialStats.pendingCount || null },
        { id: 'kas', label: 'Kas BEM & Iuran Anggota', icon: Wallet },
      ]
    },
    {
      category: '4. Kesekretariatan & Aset',
      items: [
        { id: 'rapat', label: 'Rapat & Presensi QR', icon: QrCode, badge: rapatList.some(r => r.status === 'ongoing') ? 'LIVE' : null },
        { id: 'inventaris', label: 'Inventaris Aset BEM', icon: Package },
      ]
    },
    {
      category: '5. Organisasi & SDM',
      items: [
        { id: 'organisasi', label: 'Struktur Pengurus', icon: Network },
        { id: 'anggota', label: 'Data Anggota (29)', icon: Users },
      ]
    }
  ];

  const allNavItems = menuCategories.flatMap(c => c.items);

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoginError('');

    if (isFirebaseConfigured) {
      try {
        const profile = await signInBEMAccount(loginMemberId, loginPassword);
        setLoggedInUser(profile);
        setLoginPassword('');
        setActiveTab('dashboard');
      } catch (error) {
        setLoginError(error?.message || 'Login Firebase gagal. Periksa akun dan password.');
      }
      return;
    }

    const demoEnabled = import.meta.env.DEV && import.meta.env.VITE_ENABLE_DEMO_LOGIN === 'true';
    if (!demoEnabled) {
      setLoginError('Firebase belum dikonfigurasi. Untuk simulasi lokal, aktifkan VITE_ENABLE_DEMO_LOGIN di .env.local.');
      return;
    }

    // Fallback demo hanya untuk localhost; password dibaca dari .env.local dan tidak dibundel untuk production.
    if (loginMemberId === '__super_admin__') {
      const demoPassword = import.meta.env.VITE_DEMO_SUPER_ADMIN_PASSWORD;
      if (!demoPassword || loginPassword !== demoPassword) {
        setLoginError('Password demo Super Admin tidak sesuai.');
        return;
      }
      setLoggedInUser({ id: 'super-admin', nama: 'Super Admin', unitId: null, jabatan: 'Super Admin', role: 'super_admin', isSuperAdmin: true, kasLunas: 0, totalBulan: 0, hadirRapat: 0, totalRapat: 0, penandatangan: true });
      setLoginError('');
      setLoginPassword('');
      setActiveTab('dashboard');
      return;
    }

    const member = anggota.find(a => a.id === loginMemberId);
    const memberPassword = import.meta.env.VITE_DEMO_MEMBER_PASSWORD;
    if (!member || !memberPassword || loginPassword !== memberPassword) {
      setLoginError('Nama anggota atau password demo tidak sesuai.');
      return;
    }
    setLoggedInUser(member);
    setLoginError('');
    setLoginPassword('');
    setActiveTab('dashboard');
  };

  if (!loggedInUser) {
    return (
      <div className="min-h-screen bg-[#F5F6F8] flex items-center justify-center p-4 font-sans">
        <div className="w-full max-w-md bg-white rounded-[28px] border border-slate-200 shadow-2xl shadow-slate-900/10 overflow-hidden">
          <div className="bg-gradient-to-br from-[#03224A] via-[#005ACF] to-[#005ACF] px-8 py-9 text-center relative overflow-hidden">
            <div className="absolute -right-10 -top-12 w-40 h-40 border border-[#F1BD4A]/20 rounded-full" />
            <div className="relative mx-auto w-[76px] h-[76px] rounded-2xl bg-white p-1.5 grid place-items-center shadow-lg shadow-black/10 ring-1 ring-white/60">
              <img src={LOGO_BEM} alt="Logo BEM STIT Al Wafi Bogor" className="w-full h-full object-contain rounded-xl" />
            </div>
            <h1 className="relative mt-4 text-white text-xl font-extrabold">Manajemen BEM STIT</h1>
            <p className="relative text-slate-300 text-xs mt-1">Sistem Informasi & Perbendaharaan Organisasi</p>
          </div>
          <form onSubmit={handleLogin} className="p-7 space-y-5">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Selamat Datang</h2>
              <p className="text-xs text-slate-500 mt-1">Silakan pilih nama anggota dan masukkan password untuk masuk.</p>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Username · Nama Anggota</label>
              <select required value={loginMemberId} onChange={e => setLoginMemberId(e.target.value)} className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#D09420]/30 focus:border-[#D09420]">
                <option value="">Pilih akun untuk masuk</option>
                <optgroup label="Akun Administrator">
                  <option value="__super_admin__">Super Admin — Akses Penuh</option>
                </optgroup>
                <optgroup label="Pengurus BEM STIT">
                  {anggota.map(a => <option key={a.id} value={a.id}>{a.nama} — {a.jabatan}</option>)}
                </optgroup>
              </select>
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">Password</label>
              <input type="password" required value={loginPassword} onChange={e => setLoginPassword(e.target.value)} placeholder="Masukkan password" className="w-full rounded-xl border border-slate-300 px-3.5 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-[#D09420]/30 focus:border-[#D09420]" />
              <p className="text-[11px] text-slate-400 mt-1.5">Login produksi menggunakan Firebase Authentication. Demo lokal hanya aktif bila diatur pada .env.local.</p>
            </div>
            {loginError && <div className="p-3 rounded-xl bg-rose-50 text-rose-700 border border-rose-200 text-xs">{loginError}</div>}
            <button type="submit" className="w-full rounded-xl bg-gradient-to-r from-[#03224A] via-[#005ACF] to-[#005ACF] hover:brightness-110 text-white py-3 font-bold text-sm shadow-lg shadow-slate-900/15 transition">Masuk ke Aplikasi</button>
            <p className="text-center text-[10px] text-slate-400">Akses pengurus dan administrator · Hak akses mengikuti jenis akun.</p>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F6F8] text-slate-800 flex flex-col md:flex-row font-sans">
      {/* Custom Keyframes untuk Animasi Dashboard */}
      <style>{`
        @keyframes popUpFade {
          0% {
            opacity: 0;
            transform: translateY(20px) scale(0.97);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        @keyframes popDownFade {
          0% {
            opacity: 0;
            transform: translateY(-16px) scale(0.98);
          }
          100% {
            opacity: 1;
            transform: translateY(0) scale(1);
          }
        }
        .animate-pop-up {
          opacity: 0;
          animation: popUpFade 0.55s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
        .animate-pop-down {
          opacity: 0;
          animation: popDownFade 0.5s cubic-bezier(0.22, 1, 0.36, 1) forwards;
        }
      `}</style>

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 flex items-center gap-3 px-4 py-3 rounded-xl shadow-xl border bg-slate-900 text-white border-slate-700 animate-bounce">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span className="text-sm font-medium">{toastMessage}</span>
        </div>
      )}

      {/* Mobile Header */}
      <div className="app-mobile-header md:hidden relative bg-gradient-to-br from-[#03224A] via-[#005ACF] to-[#005ACF] text-white px-4 py-3 flex items-center justify-between sticky top-0 z-30 shadow-lg shadow-slate-900/10">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-white p-0.5 grid place-items-center shadow-md ring-1 ring-white/50">
            <img src={LOGO_BEM} alt="Logo BEM STIT" className="w-full h-full object-contain rounded-lg" />
          </div>
          <div>
            <h1 className="font-bold text-sm leading-tight">Manajemen BEM STIT</h1>
            <p className="text-[11px] text-slate-400">Sistem Tata Kelola Organisasi</p>
          </div>
        </div>
        <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="p-2.5 rounded-xl bg-white/10 hover:bg-white/15 transition">
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Sidebar Navigation */}
      <aside className={`${mobileMenuOpen ? 'fixed inset-0 z-40 overflow-y-auto block' : 'hidden'} md:flex md:w-[284px] app-sidebar bg-gradient-to-br from-[#03224A] via-[#005ACF] to-[#005ACF] text-slate-200 flex-shrink-0 flex-col justify-between border-r border-white/5 shadow-xl shadow-slate-900/5`}>
        <div className="p-5">
          {/* Brand Logo */}
          <div className="hidden md:flex items-center gap-3 pb-6 border-b border-white/10">
            <div className="w-12 h-12 rounded-2xl bg-white p-1 grid place-items-center shadow-lg shadow-black/10 ring-1 ring-white/50 shrink-0">
              <img src={LOGO_BEM} alt="Logo BEM STIT" className="w-full h-full object-contain rounded-xl" />
            </div>
            <div>
              <h1 className="font-bold text-white tracking-tight leading-snug">Manajemen BEM STIT</h1>
              <p className="text-[11px] text-slate-400">Sistem Informasi & Perbendaharaan</p>
            </div>
          </div>

          {/* Categorized Nav Links */}
          <div className="mt-6 space-y-6">
            {menuCategories.map((group) => (
              <div key={group.category}>
                <p className="px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-slate-500 mb-2">
                  {group.category}
                </p>
                <nav className="space-y-1">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => {
                          if (item.id === 'keuangan_program') {
                            setFinanceInitialTab('ringkasan');
                            setFinanceInitialProkerId('');
                            setFinanceViewKey(key => key + 1);
                          } else if (item.id === 'catatan_pengeluaran') {
                            setFinanceInitialTab('pengeluaran');
                            setFinanceInitialProkerId('');
                            setFinanceViewKey(key => key + 1);
                          }
                          setActiveTab(item.id);
                          setMobileMenuOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-3.5 py-3 rounded-xl text-[13px] font-medium transition-all duration-200 ${
                          isActive
                            ? 'bg-gradient-to-r from-[#E5AC37] to-[#D09420] text-[#03224A] font-bold shadow-lg shadow-amber-900/15'
                            : 'text-slate-300 hover:bg-white/[0.07] hover:text-white'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <Icon className={`w-[17px] h-[17px] ${isActive ? 'text-[#03224A]' : 'text-slate-400'}`} />
                          <span>{item.label}</span>
                        </div>
                        {item.badge && (
                          <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                            item.badge === 'LIVE'
                              ? 'bg-rose-500 text-white animate-pulse'
                              : isActive
                              ? 'bg-[#005ACF] text-[#F1BD4A]'
                              : 'bg-white/10 text-[#F1BD4A] border border-white/10'
                          }`}>
                            {item.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </nav>
              </div>
            ))}
          </div>
        </div>

        {/* Akun Aktif */}
        <div className="p-4 m-4 rounded-2xl bg-white/[0.06] border border-white/10">
          <p className="text-[10px] uppercase tracking-wider text-slate-400 font-semibold mb-2">Akun Aktif</p>
          <p className="text-sm text-white font-bold">{loggedInUser.nama}</p>
          <p className="text-[11px] text-slate-400 mt-0.5">{loggedInUser.jabatan} · {getUnit(loggedInUser.unitId).nama}</p>
          <button onClick={async () => { try { await signOutBEMAccount(); } finally { setLoggedInUser(null); setLoginMemberId(''); setLoginPassword(''); setActiveTab('dashboard'); } }} className="mt-3 w-full px-3 py-2 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold text-white">Keluar / Ganti Akun</button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="app-main flex-1 flex flex-col min-w-0 overflow-x-hidden bg-[#F5F6F8]">
        {/* Topbar */}
        <header className="app-topbar bg-white/95 backdrop-blur-xl border-b border-slate-200/80 px-5 md:px-8 py-4 flex flex-wrap items-center justify-between gap-4 sticky top-0 z-20 shadow-[0_2px_14px_rgba(15,23,42,0.035)]">
          <div>
            <h2 className="text-lg md:text-[22px] font-bold tracking-tight text-[#10243D]">
              {allNavItems.find(n => n.id === activeTab)?.label}
            </h2>
            <p className="text-xs text-slate-500 mt-1">
              Badan Eksekutif Mahasiswa — Sekolah Tinggi Ilmu Tarbiyah (STIT)
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowGuideModal(true)}
              className="px-3.5 py-2.5 rounded-xl bg-[#FBF4E7] hover:bg-[#F5E8C9] text-[#855609] border border-[#E9D09A] text-xs font-bold flex items-center gap-1.5 transition"
            >
              <HelpCircle className="w-4 h-4 text-[#B77A12]" /> Panduan Alur BEM
            </button>
            <div className="hidden sm:flex flex-col text-right">
              <span className="text-xs font-bold text-slate-800">{loggedInUser.nama}</span>
              <span className="text-[11px] text-slate-500">{loggedInUser.jabatan}</span>
            </div>
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#E5AC37] to-[#B77A12] text-[#03224A] flex items-center justify-center font-bold text-sm ring-4 ring-[#FBF4E7]">
              {loggedInUser.nama.split(' ').slice(0, 2).map(part => part[0]).join('').toUpperCase()}
            </div>
          </div>
        </header>

        {/* Modal Panduan Alur Kerja Pengguna Aplikasi */}
        {showGuideModal && (
          <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-2xl w-full p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <HelpCircle className="w-5 h-5 text-[#B77A12]" />
                  <h3 className="font-bold text-lg text-slate-900">Panduan Penggunaan Aplikasi Manajemen BEM STIT</h3>
                </div>
                <button onClick={() => setShowGuideModal(false)}><X className="w-5 h-5 text-slate-400" /></button>
              </div>

              <div className="space-y-3 text-xs">
                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="font-extrabold text-indigo-700 block mb-1">TAHAP 1: Divisi Membuat Proposal Proker & RAB</span>
                  <p className="text-slate-600 leading-relaxed">
                    Masuk ke menu <b>Proposal & Jadwal Proker</b> untuk menginput kegiatan divisi & tujuan proposal, lalu klik <b>Buat RAB Proker</b> untuk menyusun rincian anggaran biaya.
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="font-extrabold text-blue-700 block mb-1">TAHAP 2: Persetujuan (ACC) Ketua / Wakil BEM</span>
                  <p className="text-slate-600 leading-relaxed">
                    Pimpinan BEM (Ketua/Wakil BEM) meninjau Proposal, RAB, dan Pengajuan Dana. Pimpinan BEM <b>tidak mencairkan dana</b>, melainkan memberikan <b>ACC Internal</b> agar berkas siap diajukan ke Kampus.
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200">
                  <span className="font-extrabold text-emerald-800 block mb-1">TAHAP 3: Bendahara Cetak 3 Berkas Wajib & Ajukan ke Kampus</span>
                  <p className="text-emerald-900 leading-relaxed">
                    Di menu <b>Pengajuan Dana ke Kampus</b>, Bendahara mencetak <b>3 Dokumen Resmi</b> (1. Proposal Proker/Aset, 2. Rincian RAB, 3. Form Pengajuan bertanda tangan Ketua & Bendahara) untuk diserahkan ke pihak Kampus STIT.
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200">
                  <span className="font-extrabold text-amber-900 block mb-1">TAHAP 4: Pencairan Dana Kampus, Penyaluran ke PIC, LPJ & Evaluasi</span>
                  <p className="text-amber-900 leading-relaxed">
                    Saat dana Kampus cair, Bendahara mencatat penerimaan pada <b>Buku Keuangan Program Kerja</b>, kemudian menyalurkan pembayaran langsung atau uang muka kepada PIC. Belanja PIC baru menjadi realisasi setelah divalidasi. Setelah acara selesai, LPJ dihitung otomatis dari transaksi aktual dan harus menunggu seluruh uang muka direkonsiliasi.
                  </p>
                </div>
              </div>

              <div className="flex justify-end pt-2 border-t border-slate-100">
                <button onClick={() => setShowGuideModal(false)} className="px-5 py-2 bg-slate-900 text-white text-xs font-bold rounded-xl">
                  Mengerti, Tutup Panduan
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Dynamic Module View */}
        <div className="p-4 md:p-7 max-w-[1480px] w-full mx-auto space-y-6">
          {activeTab === 'dashboard' && (
            <DashboardView
              stats={financialStats}
              prokerList={prokerList}
              rapatList={rapatList}
              anggota={anggota}
              appLogs={appLogs}
              getUnit={getUnit}
              setActiveTab={setActiveTab}
              role={currentUserRole}
              todayStr={todayStr}
            />
          )}

          {activeTab === 'kalender' && (
            <ModuleErrorBoundary label="Proposal & Jadwal Proker">
            <KalenderView
              prokerList={prokerList}
              setProkerList={setProkerList}
              rapatList={rapatList}
              units={units}
              getUnit={getUnit}
              role={currentUserRole}
              onJumpToCreateRab={handleJumpToCreateRab}
              addLog={addLog}
              showToast={showToast}
            />
            </ModuleErrorBoundary>
          )}

          {activeTab === 'rab' && (
            <RabView
              prokerList={prokerList}
              setProkerList={setProkerList}
              selectedProkerForRab={selectedProkerForRab}
              setSelectedProkerForRab={setSelectedProkerForRab}
              getUnit={getUnit}
              role={currentUserRole}
              todayStr={todayStr}
              addLog={addLog}
              showToast={showToast}
              getProgramSummary={getProgramSummary}
              canOpenExpense={canTreasurer || currentUserRole === 'kadiv'}
              currentUnitId={loggedInUser?.unitId || ''}
              onOpenExpense={openExpenseForProker}
              pengeluaranProgram={pengeluaranProgram}
              uangMuka={uangMuka}
            />
          )}

          {activeTab === 'arsip' && (
            <ArsipProkerView
              prokerList={prokerList}
              setProkerList={setProkerList}
              getProgramSummary={getProgramSummary}
              getUnit={getUnit}
              role={currentUserRole}
              showToast={showToast}
            />
          )}

          {activeTab === 'kas' && (
            <KasBEMView
              transaksi={kasBEMTrx}
              setTransaksi={setKasBEMTrx}
              anggota={anggota}
              setAnggota={setAnggota}
              stats={financialStats}
              role={currentUserRole}
              canTreasurer={canTreasurer}
              loggedInUser={loggedInUser}
              addLog={addLog}
              showToast={showToast}
            />
          )}

          {(activeTab === 'keuangan_program' || activeTab === 'catatan_pengeluaran') && (
            <KeuanganProgramView
              key={financeViewKey}
              initialTab={activeTab === 'catatan_pengeluaran' ? 'pengeluaran' : financeInitialTab}
              initialProkerId={financeInitialProkerId}
              prokerList={prokerList}
              danaProgram={danaProgram}
              setDanaProgram={setDanaProgram}
              pengeluaranProgram={pengeluaranProgram}
              setPengeluaranProgram={setPengeluaranProgram}
              uangMuka={uangMuka}
              setUangMuka={setUangMuka}
              getProgramSummary={getProgramSummary}
              getUnit={getUnit}
              role={currentUserRole}
              canTreasurer={canTreasurer}
              loggedInUser={loggedInUser}
              addLog={addLog}
              showToast={showToast}
            />
          )}

          {activeTab === 'pengajuan' && (
            <ModuleErrorBoundary label="Pengajuan Dana & Proposal Kampus">
            <PengajuanDanaView
              transaksi={transaksi}
              setTransaksi={setTransaksi}
              setDanaProgram={setDanaProgram}
              prokerList={prokerList}
              setProkerList={setProkerList}
              asetList={asetList}
              setAsetList={setAsetList}
              units={units}
              getUnit={getUnit}
              role={currentUserRole}
              canTreasurer={canTreasurer}
              loggedInUser={loggedInUser}
              addLog={addLog}
              showToast={showToast}
            />
            </ModuleErrorBoundary>
          )}

          {activeTab === 'rapat' && (
            <RapatView
              rapatList={rapatList}
              setRapatList={setRapatList}
              anggota={anggota}
              units={units}
              getUnit={getUnit}
              role={currentUserRole}
              addLog={addLog}
              showToast={showToast}
            />
          )}

          {activeTab === 'inventaris' && (
            <InventarisView
              asetList={asetList}
              setAsetList={setAsetList}
              role={currentUserRole}
              addLog={addLog}
              showToast={showToast}
            />
          )}

          {activeTab === 'organisasi' && (
            <OrganisasiView
              units={units}
              anggota={anggota}
            />
          )}

          {activeTab === 'anggota' && (
            <AnggotaView
              anggota={anggota}
              getUnit={getUnit}
            />
          )}
        </div>
      </main>
    </div>
  );
}

export default App;
