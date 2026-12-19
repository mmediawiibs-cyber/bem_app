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

function AnggotaView({ anggota, getUnit }) {
  const [search, setSearch] = useState('');
  const [filterUnit, setFilterUnit] = useState('ALL');

  const filtered = anggota.filter(a => {
    const matchText = a.nama.toLowerCase().includes(search.toLowerCase()) || a.jabatan.toLowerCase().includes(search.toLowerCase());
    const matchUnit = filterUnit === 'ALL' || a.unitId === filterUnit;
    return matchText && matchUnit;
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200">
        <div>
          <h3 className="font-bold text-slate-900">Data Seluruh Pengurus & Anggota BEM STIT ({anggota.length} Orang)</h3>
          <p className="text-xs text-slate-500">Rekapitulasi jabatan, keaktifan presensi rapat, dan status iuran kas wajib.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <select
            value={filterUnit}
            onChange={(e) => setFilterUnit(e.target.value)}
            className="border border-slate-300 rounded-xl px-3 py-2 text-xs bg-white"
          >
            <option value="ALL">Semua Divisi</option>
            <option value="u-bph">Badan Pengurus Harian</option>
            <option value="u-psdm">Divisi PSDM & Kaderisasi</option>
            <option value="u-humas">Divisi Humas & Media</option>
            <option value="u-pend">Divisi Pendidikan & Keagamaan</option>
            <option value="u-olahraga">Divisi Olahraga & Ekonomi</option>
            <option value="u-kemus">Divisi Kemuslimahan</option>
          </select>
          <div className="relative flex-1 sm:w-56">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Cari nama pengurus..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 border border-slate-300 rounded-xl text-xs focus:outline-none focus:border-slate-900"
            />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase text-slate-500">
                <th className="py-3.5 px-4 w-12 text-center">No</th>
                <th className="py-3.5 px-4">Nama Lengkap</th>
                <th className="py-3.5 px-4">Divisi / Unit</th>
                <th className="py-3.5 px-4">Jabatan</th>
                <th className="py-3.5 px-4 text-center">Kehadiran Rapat</th>
                <th className="py-3.5 px-4 text-center">Status Kas</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((a, idx) => {
                const unit = getUnit(a.unitId);
                const persenHadir = Math.round((a.hadirRapat / a.totalRapat) * 100);
                return (
                  <tr key={a.id} className="hover:bg-slate-50">
                    <td className="py-3.5 px-4 text-center text-xs text-slate-500">{idx + 1}</td>
                    <td className="py-3.5 px-4 font-bold text-slate-900">{a.nama}</td>
                    <td className="py-3.5 px-4">
                      <span className={`text-[10px] px-2.5 py-0.5 rounded border font-semibold ${unit.badge}`}>
                        {unit.nama}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-xs font-semibold text-slate-700">{a.jabatan}</td>
                    <td className="py-3.5 px-4 text-center">
                      <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                        persenHadir >= 80 ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                      }`}>
                        {persenHadir}% ({a.hadirRapat}/{a.totalRapat})
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center">
                      <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${
                        a.kasLunas === a.totalBulan ? 'bg-blue-100 text-blue-800' : 'bg-rose-100 text-rose-800'
                      }`}>
                        {a.kasLunas}/{a.totalBulan} Bln
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default AnggotaView;
