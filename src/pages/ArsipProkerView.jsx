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

function ArsipProkerView({ prokerList, setProkerList, getProgramSummary, getUnit, role, showToast }) {
  const archivedList = prokerList.filter(p => p.isArchived);

  const handleRestoreProker = (prk) => {
    setProkerList(prokerList.map(p => p.id === prk.id ? { ...p, isArchived: false } : p));
    showToast(`Proker "${prk.namaProker}" dikembalikan ke daftar aktif.`);
  };

  return (
    <div className="space-y-5">
      <div className="bg-white p-4 rounded-2xl border border-slate-200">
        <h3 className="font-bold text-slate-900">Arsip Keseluruhan Program Kerja BEM STIT</h3>
        <p className="text-xs text-slate-500">
          Kumpulan program kerja yang telah melewati seluruh tahapan: Proker &rarr; RAB &rarr; Pengajuan Dana &rarr; LPJ &rarr; Evaluasi.
        </p>
      </div>

      {archivedList.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center space-y-2">
          <Archive className="w-8 h-8 text-slate-300 mx-auto" />
          <p className="text-sm font-bold text-slate-700">Belum ada Proker di Arsip Keseluruhan</p>
          <p className="text-xs text-slate-500">Selesaikan LPJ & Evaluasi pada menu RAB, LPJ & Evaluasi lalu klik tombol arsipkan.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {archivedList.map((prk) => {
            const unit = getUnit(prk.unitId);
            const totalRab = prk.items.reduce((s, i) => s + i.volume * i.harga, 0);
            return (
              <div key={prk.id} className="bg-white rounded-[22px] border border-slate-200/80 p-5 md:p-6 shadow-[0_8px_30px_rgba(15,23,42,0.045)] space-y-3">
                <div className="flex items-center justify-between">
                  <span className={`text-[10px] px-2.5 py-0.5 rounded-lg border font-semibold ${unit.badge}`}>{unit.nama}</span>
                  <span className="text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-slate-800 text-emerald-400">TERARSIP</span>
                </div>
                <h4 className="font-bold text-slate-900">{prk.namaProker}</h4>
                <p className="text-xs text-slate-500">Jadwal: {formatJadwalProker(prk)} • PIC: {prk.ketupel}</p>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 text-xs space-y-1">
                  <p>Anggaran RAB: <b>{formatRupiah(totalRab)}</b> • Realisasi: <b>{formatRupiah(getProgramSummary(prk.id).actual)}</b></p>
                  {prk.evaluasi && <p className="text-slate-600">Evaluasi: {prk.evaluasi}</p>}
                </div>
                {(role === 'super_admin' || role === 'ketua_bem') && (
                  <button onClick={() => handleRestoreProker(prk)} className="text-xs font-bold text-indigo-600 hover:underline">
                    Keluarkan dari Arsip
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 5. KATEGORI FINANCIAL -> MODUL KAS (5 JENIS TRANSAKSI KEUANGAN + EDIT & HAPUS)
// ============================================================================

export default ArsipProkerView;
