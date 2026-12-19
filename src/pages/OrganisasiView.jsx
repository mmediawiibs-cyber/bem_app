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

function OrganisasiView({ units, anggota }) {
  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-slate-900 to-emerald-950 text-white p-6 rounded-2xl shadow-md">
        <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">Susunan Pengurus Badan Eksekutif Mahasiswa</span>
        <h3 className="text-xl md:text-2xl font-extrabold mt-1">Struktur Organisasi BEM STIT</h3>
        <p className="text-xs text-slate-300 mt-1 max-w-2xl">
          Terdiri dari Badan Pengurus Harian (Ketua, Wakil Ketua, Sekretaris, Bendahara) serta 5 Divisi Pelaksana Program Kerja.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {units.map((unit) => {
          const members = anggota.filter(a => a.unitId === unit.id);
          return (
            <div key={unit.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex flex-col">
              <div className="p-4 border-b border-slate-100 flex items-center justify-between" style={{ borderTop: `4px solid ${unit.warna}` }}>
                <h4 className="font-bold text-slate-900 text-sm">{unit.nama}</h4>
                <span className="text-xs font-bold text-slate-500">{members.length} Orang</span>
              </div>
              <div className="p-4 space-y-2.5 flex-1">
                {members.map((m) => (
                  <div key={m.id} className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-slate-50 border border-slate-100">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-full bg-slate-800 text-emerald-400 flex items-center justify-center font-bold text-xs shrink-0">
                        {m.nama.split(' ').map(n => n[0]).slice(0, 2).join('')}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-slate-900 truncate">{m.nama}</p>
                        <p className="text-[11px] text-slate-500">{m.jabatan}</p>
                      </div>
                    </div>
                    {(m.jabatan.includes('Ketua') || m.jabatan === 'Sekretaris' || m.jabatan === 'Bendahara') && (
                      <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold shrink-0">
                        Pimpinan
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================================
// 9. MODUL DATA ANGGOTA BEM STIT
// ============================================================================

export default OrganisasiView;
