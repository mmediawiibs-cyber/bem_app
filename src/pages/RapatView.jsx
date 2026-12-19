import React, { useState, useEffect, useMemo } from 'react';
import * as Icons from '../components/icons.js';
import {
  LayoutDashboard, Wallet, FileSpreadsheet, QrCode, CalendarIcon, Network, Package, Users, Plus,
  CheckCircle2, Clock, ArrowUpRight, ArrowDownRight, Search, Play, Square, ScanLine, ChevronRight,
  ShieldCheck, Trash2, Menu, X, RefreshCw, UserCheck, Upload, FileText, HandCoins, Printer,
  ClipboardCheck, AlertTriangle, CheckSquare, Edit3, Archive, History, MessageSquare, ChevronLeft,
  HelpCircle, FileCheck2, Landmark, Send
} from '../components/icons.js';
import { formatRupiah, fmt, printBEMDocument, parseTanggalLokal, formatTanggalProker, tanggalKeISO, getAkhirPelaksanaanProker, getTanggalPelaksanaanProker, formatJadwalProker, NAMA_HARI_PROKER } from '../utils/index.js';
import { AnimatedRollNumber } from '../components/shared.jsx';
import LOGO_BEM from '../assets/logo_bem.png';

function RapatView({ rapatList, setRapatList, anggota, units, getUnit, role, addLog, showToast }) {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [judul, setJudul] = useState('');
  const [kategori, setKategori] = useState('Rapat Pleno');
  const [unitId, setUnitId] = useState('ALL');
  const [tanggal, setTanggal] = useState('2026-12-20');
  const [waktu, setWaktu] = useState('19:30 WIB');
  const [lokasi, setLokasi] = useState('Sekretariat BEM STIT');

  const [activeQrRapat, setActiveQrRapat] = useState(null);
  const [scannerRapat, setScannerRapat] = useState(null);
  const [selectedScannerMember, setSelectedScannerMember] = useState('a-11');
  const [qrCountdown, setQrCountdown] = useState(20);

  // Rotasi token QR otomatis setiap 20 detik saat rapat LIVE ditampilkan
  useEffect(() => {
    if (!activeQrRapat) return;
    const timer = setInterval(() => {
      setQrCountdown((prev) => {
        if (prev <= 1) {
          const newToken = `STIT-BEM-${Math.floor(1000 + Math.random() * 9000)}`;
          setRapatList((list) =>
            list.map((r) => (r.id === activeQrRapat.id ? { ...r, qrToken: newToken } : r))
          );
          setActiveQrRapat((curr) => (curr ? { ...curr, qrToken: newToken } : null));
          return 20;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [activeQrRapat, setRapatList]);

  const handleCreateRapat = (e) => {
    e.preventDefault();
    if (!judul) return;
    const newRapat = {
      id: `rpt-${Date.now()}`,
      judul,
      kategori,
      unitId,
      tanggal,
      waktu,
      lokasi,
      status: 'scheduled',
      qrToken: '',
      hadirIds: []
    };
    setRapatList([newRapat, ...rapatList]);
    addLog(`Jadwal rapat "${judul}" dibuat.`, 'rapat');
    setShowCreateModal(false);
    setJudul('');
    showToast('Jadwal rapat berhasil dibuat! Klik "Mulai Rapat" saat dimulai untuk memunculkan QR.');
  };

  const handleMulaiRapat = (rapat) => {
    const token = `STIT-BEM-${Math.floor(1000 + Math.random() * 9000)}`;
    const updated = { ...rapat, status: 'ongoing', qrToken: token };
    setRapatList(rapatList.map((r) => (r.id === rapat.id ? updated : r)));
    setActiveQrRapat(updated);
    setQrCountdown(20);
    addLog(`Rapat "${rapat.judul}" dimulai (QR Presensi Aktif).`, 'rapat');
    showToast('Rapat dimulai! QR Code presensi aktif.');
  };

  const handleAkhiriRapat = (rapat) => {
    setRapatList(rapatList.map((r) => (r.id === rapat.id ? { ...r, status: 'completed', qrToken: '' } : r)));
    if (activeQrRapat?.id === rapat.id) setActiveQrRapat(null);
    addLog(`Rapat "${rapat.judul}" telah selesai & presensi dikunci.`, 'rapat');
    showToast('Rapat diakhiri & daftar hadir dikunci.');
  };

  const handleDeleteRapat = (id, title) => {
    setRapatList(rapatList.filter((r) => r.id !== id));
    if (activeQrRapat?.id === id) setActiveQrRapat(null);
    showToast(`Jadwal rapat "${title}" berhasil dihapus.`);
  };

  const handleSimulasiScanQr = (e) => {
    e.preventDefault();
    if (!scannerRapat) return;
    const targetMember = anggota.find((a) => a.id === selectedScannerMember);
    if (scannerRapat.hadirIds.includes(selectedScannerMember)) {
      showToast(`${targetMember?.nama} sudah tercatat hadir sebelumnya.`);
      return;
    }
    setRapatList(
      rapatList.map((r) =>
        r.id === scannerRapat.id ? { ...r, hadirIds: [...r.hadirIds, selectedScannerMember] } : r
      )
    );
    setScannerRapat((prev) =>
      prev ? { ...prev, hadirIds: [...prev.hadirIds, selectedScannerMember] } : null
    );
    showToast(`Presensi berhasil! ${targetMember?.nama} tercatat hadir.`);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200">
        <div>
          <h3 className="font-bold text-slate-900">Manajemen Rapat & Presensi QR Code BEM STIT</h3>
          <p className="text-xs text-slate-500">
            Admin membuat jadwal rapat &rarr; klik <b>Mulai Rapat</b> untuk memunculkan QR Code dinamis &rarr; anggota scan QR untuk absen.
          </p>
        </div>
        {(role === 'super_admin' || role === 'ketua_bem' || role === 'kadiv') && (
          <button
            onClick={() => setShowCreateModal(true)}
            className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl flex items-center gap-2 shadow-sm"
          >
            <Plus className="w-4 h-4" /> Buat Jadwal Rapat
          </button>
        )}
      </div>

      {/* Daftar Jadwal Rapat */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {rapatList.map((rpt) => {
          const unit = rpt.unitId === 'ALL' ? { nama: 'Seluruh Pengurus BEM STIT', badge: 'bg-slate-100 text-slate-800 border-slate-200' } : getUnit(rpt.unitId);
          return (
            <div key={rpt.id} className="bg-white rounded-[22px] border border-slate-200/80 p-5 md:p-6 shadow-[0_8px_30px_rgba(15,23,42,0.045)] flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`text-[10px] px-2.5 py-0.5 rounded-lg border font-semibold ${unit.badge}`}>
                      {unit.nama}
                    </span>
                    <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                      rpt.status === 'ongoing'
                        ? 'bg-rose-500 text-white animate-pulse'
                        : rpt.status === 'scheduled'
                        ? 'bg-amber-100 text-amber-800'
                        : 'bg-emerald-100 text-emerald-800'
                    }`}>
                      {rpt.status === 'ongoing' ? '● SEDANG BERLANGSUNG' : rpt.status === 'scheduled' ? 'Terjadwal' : 'Selesai'}
                    </span>
                  </div>

                  {(role === 'super_admin' || role === 'ketua_bem' || role === 'kadiv') && (
                    <button
                      onClick={() => handleDeleteRapat(rpt.id, rpt.judul)}
                      title="Hapus Jadwal Rapat"
                      className="p-1.5 text-rose-600 hover:bg-rose-50 border border-rose-200 rounded-lg transition shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <h4 className="font-bold text-slate-900 text-base">{rpt.judul}</h4>
                <p className="text-xs text-slate-500 mt-1">
                  {rpt.tanggal} • {rpt.waktu} • {rpt.lokasi}
                </p>
                <div className="mt-3 p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-slate-600 font-medium">Total Kehadiran Tercatat:</span>
                  <span className="font-extrabold text-slate-900">{rpt.hadirIds.length} Pengurus</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-slate-100">
                {rpt.status === 'scheduled' && (role === 'super_admin' || role === 'ketua_bem' || role === 'kadiv') && (
                  <button
                    onClick={() => handleMulaiRapat(rpt)}
                    className="flex-1 py-2 px-3 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5"
                  >
                    <Play className="w-3.5 h-3.5" /> Mulai Rapat (Munculkan QR)
                  </button>
                )}

                {rpt.status === 'ongoing' && (
                  <>
                    <button
                      onClick={() => {
                        setActiveQrRapat(rpt);
                        setQrCountdown(20);
                      }}
                      className="flex-1 py-2 px-3 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5"
                    >
                      <QrCode className="w-3.5 h-3.5 text-emerald-400" /> Tampilkan QR
                    </button>
                    <button
                      onClick={() => setScannerRapat(rpt)}
                      className="flex-1 py-2 px-3 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5"
                    >
                      <ScanLine className="w-3.5 h-3.5" /> Scan QR Absen
                    </button>
                    {(role === 'super_admin' || role === 'ketua_bem' || role === 'kadiv') && (
                      <button
                        onClick={() => handleAkhiriRapat(rpt)}
                        className="py-2 px-3 bg-rose-100 hover:bg-rose-200 text-rose-800 text-xs font-bold rounded-xl flex items-center justify-center gap-1"
                      >
                        <Square className="w-3.5 h-3.5" /> Akhiri
                      </button>
                    )}
                  </>
                )}

                {rpt.status === 'completed' && (
                  <span className="text-xs font-semibold text-slate-400">Presensi rapat telah ditutup & terkunci.</span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal Buat Jadwal Rapat */}
      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-lg text-slate-900">Buat Jadwal Rapat Baru</h3>
              <button onClick={() => setShowCreateModal(false)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <form onSubmit={handleCreateRapat} className="space-y-4 mt-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Agenda / Judul Rapat</label>
                <input type="text" required placeholder="Contoh: Rapat Koordinasi Persiapan Proker" value={judul} onChange={(e) => setJudul(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Jenis Rapat</label>
                  <select value={kategori} onChange={(e) => setKategori(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm">
                    <option>Rapat Pleno</option>
                    <option>Rapat BPH</option>
                    <option>Rapat Divisi</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Peserta</label>
                  <select value={unitId} onChange={(e) => setUnitId(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm">
                    <option value="ALL">Seluruh Pengurus</option>
                    {units.map((u) => <option key={u.id} value={u.id}>{u.nama}</option>)}
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Tanggal</label>
                  <input type="date" required value={tanggal} onChange={(e) => setTanggal(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Waktu</label>
                  <input type="text" required value={waktu} onChange={(e) => setWaktu(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm" />
                </div>
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Lokasi / Link Meeting</label>
                <input type="text" required value={lokasi} onChange={(e) => setLokasi(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm" />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button type="button" onClick={() => setShowCreateModal(false)} className="px-4 py-2 text-xs font-semibold text-slate-600">Batal</button>
                <button type="submit" className="px-5 py-2 bg-slate-900 text-white text-xs font-bold rounded-xl">Simpan Jadwal</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Tampilan Live QR Code Proyektor Admin */}
      {activeQrRapat && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 text-center shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold px-3 py-1 rounded-full bg-rose-100 text-rose-700 animate-pulse">
                ● LIVE PRESENSI QR
              </span>
              <button onClick={() => setActiveQrRapat(null)} className="p-1.5 rounded-lg hover:bg-slate-100">
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>

            <div>
              <h3 className="font-extrabold text-lg text-slate-900">{activeQrRapat.judul}</h3>
              <p className="text-xs text-slate-500 mt-0.5">Silakan scan QR Code berikut melalui aplikasi Manajemen BEM STIT</p>
            </div>

            {/* Visualisasi QR Code SVG */}
            <div className="mx-auto w-56 h-56 p-4 bg-white border-4 border-slate-900 rounded-2xl flex items-center justify-center shadow-inner">
              <svg viewBox="0 0 100 100" className="w-full h-full text-slate-900 fill-current">
                <rect x="5" y="5" width="25" height="25" fill="none" stroke="currentColor" strokeWidth="5" />
                <rect x="11" y="11" width="13" height="13" />
                <rect x="70" y="5" width="25" height="25" fill="none" stroke="currentColor" strokeWidth="5" />
                <rect x="76" y="11" width="13" height="13" />
                <rect x="5" y="70" width="25" height="25" fill="none" stroke="currentColor" strokeWidth="5" />
                <rect x="11" y="76" width="13" height="13" />
                <rect x="40" y="10" width="8" height="8" />
                <rect x="52" y="18" width="8" height="8" />
                <rect x="40" y="38" width="20" height="20" />
                <rect x="12" y="42" width="12" height="12" />
                <rect x="72" y="45" width="15" height="10" />
                <rect x="42" y="72" width="12" height="18" />
                <rect x="65" y="68" width="22" height="22" />
              </svg>
            </div>

            <div className="bg-slate-100 p-3 rounded-xl flex items-center justify-between text-xs">
              <span className="font-mono font-bold text-slate-800">Token: {activeQrRapat.qrToken}</span>
              <span className="flex items-center gap-1 text-[#96600A] font-bold">
                <RefreshCw className="w-3.5 h-3.5 animate-spin" /> Refresh {qrCountdown}d
              </span>
            </div>

            <p className="text-xs font-bold text-slate-700">
              Sudah Absen: <span className="text-[#B77A12]">{rapatList.find((r) => r.id === activeQrRapat.id)?.hadirIds.length || 0} Pengurus</span>
            </p>
          </div>
        </div>
      )}

      {/* Modal Simulasi Scan QR Anggota */}
      {scannerRapat && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-base text-slate-900 flex items-center gap-2">
                <ScanLine className="w-5 h-5 text-blue-600" /> Simulasi Scan QR Presensi
              </h3>
              <button onClick={() => setScannerRapat(null)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>

            <form onSubmit={handleSimulasiScanQr} className="space-y-4">
              <p className="text-xs text-slate-600">
                Rapat Aktif: <b>{scannerRapat.judul}</b>
              </p>
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Pilih Pengurus yang Melakukan Scan QR</label>
                <select
                  value={selectedScannerMember}
                  onChange={(e) => setSelectedScannerMember(e.target.value)}
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm"
                >
                  {anggota.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.nama} ({a.jabatan}) {scannerRapat.hadirIds.includes(a.id) ? '✓ Sudah Hadir' : ''}
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="submit"
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2"
              >
                <UserCheck className="w-4 h-4" /> Konfirmasi Kehadiran Rapat
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 8. MODUL INVENTARIS ASET (STATUS: TERSEDIA, PINJAMAN, DALAM PERBAIKAN, HILANG/RUSAK + HAPUS ASET)
// ============================================================================

export default RapatView;
