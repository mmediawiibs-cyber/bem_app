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

function DashboardView({ stats, prokerList, rapatList, anggota, appLogs, getUnit, setActiveTab, todayStr }) {
  // State navigasi bulan kalender di Dashboard
  const [calYear, setCalYear] = useState(2026);
  const [calMonth, setCalMonth] = useState(11); // 11 = Desember (0-indexed)

  const monthNames = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];
  const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
  const firstDayOfWeek = new Date(calYear, calMonth, 1).getDay(); // 0 = Minggu

  const prevMonth = () => {
    if (calMonth === 0) { setCalMonth(11); setCalYear(calYear - 1); }
    else setCalMonth(calMonth - 1);
  };
  const nextMonth = () => {
    if (calMonth === 11) { setCalMonth(0); setCalYear(calYear + 1); }
    else setCalMonth(calMonth + 1);
  };

  // 3 Event Terdekat dari Proker yang ada
  const upcomingEvents = useMemo(() => {
    return prokerList
      .filter(p => !p.isArchived)
      .map(p => {
        const tanggalBerikutnya = getTanggalPelaksanaanProker(p, todayStr, getAkhirPelaksanaanProker(p))[0];
        return tanggalBerikutnya ? { ...p, tanggalBerikutnya } : null;
      })
      .filter(Boolean)
      .sort((a, b) => a.tanggalBerikutnya.localeCompare(b.tanggalBerikutnya))
      .slice(0, 3);
  }, [prokerList, todayStr]);

  const ongoingRapat = rapatList.find(r => r.status === 'ongoing');
  const nextScheduledRapat = rapatList.find(r => r.status === 'scheduled');

  return (
    <div className="space-y-6">
      {/* Dashboard Welcome Hero */}
      <section className="relative overflow-hidden rounded-[26px] bg-gradient-to-br from-[#03224A] via-[#005ACF] to-[#005ACF] p-6 md:p-8 text-white shadow-[0_18px_45px_rgba(7,27,53,0.18)]">
        <div className="absolute -right-12 -top-24 h-72 w-72 rounded-full border border-[#F1BD4A]/20" />
        <div className="absolute -right-2 -top-14 h-52 w-52 rounded-full border border-[#F1BD4A]/15" />
        <div className="absolute right-16 -bottom-28 h-64 w-64 rounded-full bg-[#E5AC37]/10 blur-2xl" />
        <div className="relative flex flex-col md:flex-row md:items-end md:justify-between gap-6">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#F1BD4A]/30 bg-[#F1BD4A]/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#F6D58B]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#F1BD4A]" /> Pusat Kendali Organisasi
            </div>
            <h2 className="mt-4 text-2xl md:text-[32px] font-bold tracking-tight leading-tight">Selamat datang di Manajemen BEM STIT</h2>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-300">Kelola program kerja, administrasi, keuangan, dan aktivitas pengurus dalam satu ruang kerja terintegrasi.</p>
          </div>
          <div className="relative flex flex-wrap gap-2">
            <button onClick={() => setActiveTab('kalender')} className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#F1BD4A] to-[#D09420] px-4 py-3 text-xs font-bold text-[#03224A] shadow-lg shadow-black/10 transition hover:brightness-105">
              <Plus className="h-4 w-4" /> Kelola Program Kerja
            </button>
            <button onClick={() => setActiveTab('kas')} className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.08] px-4 py-3 text-xs font-semibold text-white transition hover:bg-white/[0.14]">
              <Wallet className="h-4 w-4" /> Lihat Keuangan
            </button>
          </div>
        </div>
      </section>

      {/* BARIS 1: KALENDER PROKER BEM & PRESENSI RAPAT DALAM 1 BARIS SETARA */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
        {/* Kiri: Kontainer Kalender Program Kerja BEM (Compact & Setara Tinggi) */}
        <div className="bg-white rounded-[22px] border border-slate-200/80 p-5 md:p-6 shadow-[0_8px_30px_rgba(15,23,42,0.045)] flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div>
                <h3 className="font-bold text-slate-900 text-sm md:text-base flex items-center gap-2">
                  <CalendarIcon className="w-4 h-4 text-[#B77A12]" /> Kalender Program Kerja BEM
                </h3>
                <p className="text-[11px] text-slate-500">Klik tanggal/kalender untuk kelola Proker.</p>
              </div>
              <div className="flex items-center gap-1.5">
                <button onClick={prevMonth} className="p-1 rounded-lg border border-slate-200 hover:bg-slate-100">
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
                <span className="text-xs font-bold text-slate-800 px-1.5 min-w-[95px] text-center">
                  {monthNames[calMonth]} {calYear}
                </span>
                <button onClick={nextMonth} className="p-1 rounded-lg border border-slate-200 hover:bg-slate-100">
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Grid Kalender Ringkas */}
            <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-slate-400 mb-1">
              <div>Min</div><div>Sen</div><div>Sel</div><div>Rab</div><div>Kam</div><div>Jum</div><div>Sab</div>
            </div>
            <div className="grid grid-cols-7 gap-1">
              {Array.from({ length: firstDayOfWeek }).map((_, idx) => (
                <div key={`empty-${idx}`} className="h-10 rounded-lg bg-slate-50/60" />
              ))}
              {Array.from({ length: daysInMonth }).map((_, idx) => {
                const dayNum = idx + 1;
                const dateStr = `${calYear}-${String(calMonth + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
                const dayProkers = prokerList.filter(p => getTanggalPelaksanaanProker(p, dateStr, dateStr).length > 0);
                const isToday = dateStr === todayStr;

                return (
                  <div
                    key={dateStr}
                    onClick={() => setActiveTab('kalender')}
                    title={dayProkers.length > 0 ? dayProkers.map(p => p.namaProker).join(', ') : `Tanggal ${dateStr}`}
                    className={`h-10 p-1 rounded-lg border transition cursor-pointer flex flex-col items-center justify-between ${
                      isToday
                        ? 'bg-emerald-50 border-emerald-500'
                        : dayProkers.length > 0
                        ? 'bg-indigo-50/60 border-indigo-200 hover:border-indigo-400'
                        : 'bg-white border-slate-100 hover:border-slate-300'
                    }`}
                  >
                    <span className={`text-[10px] font-bold leading-none ${
                      isToday ? 'px-1 py-0.5 rounded bg-emerald-600 text-white' : 'text-slate-700'
                    }`}>
                      {dayNum}
                    </span>
                    {dayProkers.length > 0 && (
                      <div className="flex items-center gap-0.5 w-full justify-center">
                        {dayProkers.slice(0, 2).map(p => {
                          const u = getUnit(p.unitId);
                          return (
                            <span
                              key={p.id}
                              className="h-1.5 flex-1 max-w-[14px] rounded-full"
                              style={{ backgroundColor: u.warna }}
                            />
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-3 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px]">
            <span className="text-slate-500">
              Total Proker Bulan Ini: <b className="text-slate-800">{prokerList.filter(p => getTanggalPelaksanaanProker(p, `${calYear}-${String(calMonth + 1).padStart(2, '0')}-01`, `${calYear}-${String(calMonth + 1).padStart(2, '0')}-${String(daysInMonth).padStart(2, '0')}`).length > 0).length} Proker</b>
            </span>
            <button
              onClick={() => setActiveTab('kalender')}
              className="font-bold text-[#96600A] hover:underline flex items-center gap-0.5"
            >
              Kelola Proker <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Kanan: Kontainer Presensi Rapat BEM STIT (Setara Tinggi dengan Kalender) */}
        <div className="bg-gradient-to-br from-[#03224A] via-[#005ACF] to-[#005ACF] text-white rounded-[22px] p-5 md:p-6 shadow-[0_14px_35px_rgba(7,27,53,0.18)] flex flex-col justify-between border border-[#005ACF]">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center">
                  <QrCode className="w-4 h-4 text-emerald-400" />
                </div>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">Presensi Rapat BEM STIT</span>
              </div>
              {ongoingRapat ? (
                <span className="px-2.5 py-0.5 text-[10px] font-bold bg-rose-500 text-white rounded-full animate-pulse">
                  ● LIVE SEKARANG
                </span>
              ) : (
                <span className="px-2.5 py-0.5 text-[10px] font-bold bg-slate-800 text-slate-300 rounded-full border border-slate-700">
                  STANDBY
                </span>
              )}
            </div>

            {ongoingRapat ? (
              <div className="p-4 rounded-xl bg-slate-800/80 border border-slate-700/80 space-y-2">
                <h4 className="font-bold text-base md:text-lg leading-snug text-white">{ongoingRapat.judul}</h4>
                <p className="text-xs text-slate-300">
                  Lokasi: <b>{ongoingRapat.lokasi}</b> • Pukul <b>{ongoingRapat.waktu}</b>
                </p>
                <div className="pt-2 border-t border-slate-700 flex items-center justify-between text-xs">
                  <span className="text-slate-400">Kehadiran Tercatat:</span>
                  <span className="font-extrabold text-emerald-400">
                    {ongoingRapat.hadirIds.length} / {anggota.length} Pengurus
                  </span>
                </div>
              </div>
            ) : (
              <div className="p-4 rounded-xl bg-slate-800/60 border border-slate-800 space-y-1.5">
                <p className="text-sm font-semibold text-slate-200">Tidak ada rapat yang sedang berlangsung saat ini.</p>
                {nextScheduledRapat && (
                  <p className="text-xs text-slate-400">
                    Jadwal Berikutnya: <span className="text-slate-200 font-medium">{nextScheduledRapat.judul}</span> ({nextScheduledRapat.tanggal})
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between gap-2">
            <span className="text-[11px] text-slate-400">Scan QR saat rapat dimulai untuk absensi</span>
            <button
              onClick={() => setActiveTab('rapat')}
              className="px-4 py-2.5 bg-gradient-to-r from-[#F1BD4A] to-[#D09420] hover:brightness-105 text-[#03224A] font-bold text-xs rounded-xl transition flex items-center gap-2 shadow-sm"
            >
              <ScanLine className="w-4 h-4" /> Buka Presensi & QR Rapat
            </button>
          </div>
        </div>
      </div>

      {/* BARIS 2: 4 CARD STATISTIK (MUNCUL 1 PER 1 FADE-IN POP KE ATAS + ROLL TEXT ANGKA) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div
          style={{ animationDelay: '0ms' }}
          className="animate-pop-up bg-white p-5 md:p-6 rounded-[22px] border border-slate-200/80 shadow-[0_8px_30px_rgba(15,23,42,0.045)] hover:shadow-[0_14px_36px_rgba(15,23,42,0.09)] hover:-translate-y-0.5 transition-all"
        >
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Jumlah Proker</span>
            <div className="w-8 h-8 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
              <CalendarIcon className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-slate-900">
            <AnimatedRollNumber value={stats.jumlahProker} formatter={(v) => `${v} Proker`} duration={800} />
          </p>
          <p className="text-xs text-indigo-600 font-medium mt-1">Program Kerja Kabinet BEM STIT</p>
        </div>

        <div
          style={{ animationDelay: '120ms' }}
          className="animate-pop-up bg-white p-5 md:p-6 rounded-[22px] border border-slate-200/80 shadow-[0_8px_30px_rgba(15,23,42,0.045)] hover:shadow-[0_14px_36px_rgba(15,23,42,0.09)] hover:-translate-y-0.5 transition-all"
        >
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Jumlah Nominal RAB</span>
            <div className="w-8 h-8 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center">
              <FileSpreadsheet className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-slate-900">
            <AnimatedRollNumber value={stats.totalNominalRab} formatter={formatRupiah} duration={1000} />
          </p>
          <p className="text-xs text-slate-500 mt-1">Akumulasi Anggaran Proker</p>
        </div>

        <div
          style={{ animationDelay: '240ms' }}
          className="animate-pop-up bg-white p-5 md:p-6 rounded-[22px] border border-slate-200/80 shadow-[0_8px_30px_rgba(15,23,42,0.045)] hover:shadow-[0_14px_36px_rgba(15,23,42,0.09)] hover:-translate-y-0.5 transition-all"
        >
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Saldo Kas BEM STIT</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-50 text-[#B77A12] flex items-center justify-center">
              <Wallet className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-slate-900">
            <AnimatedRollNumber value={stats.saldoAkhir} formatter={formatRupiah} duration={1100} />
          </p>
          <p className="text-xs text-[#B77A12] font-medium mt-1">Saldo Bersih Rekening & Tunai</p>
        </div>

        <div
          style={{ animationDelay: '360ms' }}
          className="animate-pop-up bg-white p-5 md:p-6 rounded-[22px] border border-slate-200/80 shadow-[0_8px_30px_rgba(15,23,42,0.045)] hover:shadow-[0_14px_36px_rgba(15,23,42,0.09)] hover:-translate-y-0.5 transition-all"
        >
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Pengeluaran Kas</span>
            <div className="w-8 h-8 rounded-lg bg-rose-50 text-rose-600 flex items-center justify-center">
              <ArrowDownRight className="w-4 h-4" />
            </div>
          </div>
          <p className="text-2xl font-extrabold text-slate-900">
            <AnimatedRollNumber value={stats.totalKeluar} formatter={formatRupiah} duration={1200} />
          </p>
          <p className="text-xs text-rose-600 font-medium mt-1">Dana Dicairkan & Belanja</p>
        </div>
      </div>

      {/* BARIS 3: 3 LOG AKTIVITAS & 3 EVENT TERDEKAT (FADE-IN POP KE BAWAH PER BARIS) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 3 Log Aplikasi */}
        <div className="bg-white rounded-[22px] border border-slate-200/80 p-5 md:p-6 shadow-[0_8px_30px_rgba(15,23,42,0.045)]">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-slate-900 flex items-center gap-2 text-sm">
              <History className="w-4 h-4 text-slate-600" /> Log Aktivitas Aplikasi Terbaru
            </h3>
            <span className="text-[11px] font-semibold text-slate-400">3 Log Terakhir</span>
          </div>
          <div className="space-y-3">
            {appLogs.slice(0, 3).map((log, idx) => (
              <div
                key={log.id}
                style={{ animationDelay: `${250 + idx * 140}ms` }}
                className="animate-pop-down p-3.5 rounded-xl bg-slate-50 border border-slate-100 flex items-start gap-3"
              >
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                <div>
                  <p className="text-xs font-semibold text-slate-800 leading-relaxed">{log.teks}</p>
                  <span className="text-[11px] text-slate-400 block mt-0.5">{log.waktu}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 3 Event Terdekat (Mengambil dari Proker yang ada) */}
        <div className="bg-white rounded-[22px] border border-slate-200/80 p-5 md:p-6 shadow-[0_8px_30px_rgba(15,23,42,0.045)]">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-slate-900 text-sm">3 Event Terdekat (Program Kerja)</h3>
            <button onClick={() => setActiveTab('kalender')} className="text-xs font-semibold text-[#B77A12] hover:underline flex items-center gap-1">
              Semua Proker <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="space-y-3">
            {upcomingEvents.length > 0 ? upcomingEvents.map((ev, idx) => {
              const unit = getUnit(ev.unitId);
              return (
                <div
                  key={ev.id}
                  style={{ animationDelay: `${250 + idx * 140}ms` }}
                  className="animate-pop-down p-3.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-[10px] px-2 py-0.5 rounded border font-semibold ${unit.badge}`}>{unit.nama}</span>
                      <span className="text-[11px] font-bold text-slate-500">Berikutnya: {formatTanggalProker(ev.tanggalBerikutnya)}</span>
                    </div>
                    <p className="text-xs font-bold text-slate-900 truncate">{ev.namaProker}</p>
                    <p className="text-[11px] text-slate-500 truncate">Lokasi: {ev.lokasi}</p>
                  </div>
                  <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full shrink-0 ${
                    ev.rabStatus === 'approved' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                  }`}>
                    {ev.rabStatus === 'approved' ? 'RAB Sah' : ev.rabStatus === 'submitted' ? 'Review RAB' : 'Belum RAB'}
                  </span>
                </div>
              );
            }) : (
              <p className="text-xs text-slate-400 py-6 text-center">Belum ada jadwal event mendatang.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 2. MODUL PROPOSAL & JADWAL PROKER (PROKER -> ACC PIMPINAN -> TOMBOL BUAT RAB)
// ============================================================================

export default DashboardView;
