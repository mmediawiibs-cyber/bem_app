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

function InventarisView({ asetList, setAsetList, role, addLog, showToast }) {
  const [showAdd, setShowAdd] = useState(false);
  const [nama, setNama] = useState('');
  const [kategori, setKategori] = useState('Elektronik & Media');
  const [kepemilikan, setKepemilikan] = useState('Aset Bersama BEM');
  const [statusAset, setStatusAset] = useState('Tersedia');
  const [lokasi, setLokasi] = useState('Sekretariat BEM STIT');
  const [nilai, setNilai] = useState('');

  const totalNilaiAset = asetList.reduce((acc, a) => acc + (a.nilai * a.jumlah), 0);

  const handleAddAset = (e) => {
    e.preventDefault();
    if (!nama) return;
    const newAset = {
      id: `ast-${Date.now()}`,
      kode: `BEM-STIT-00${asetList.length + 1}`,
      nama,
      kategori,
      kepemilikan,
      jumlah: 1,
      statusAset,
      lokasi,
      nilai: Number(nilai) || 0,
      peminjam: statusAset === 'Pinjaman' ? 'Pengurus BEM STIT' : null
    };
    setAsetList([newAset, ...asetList]);
    addLog(`Aset baru "${nama}" ditambahkan ke Inventaris BEM STIT.`, 'aset');
    setShowAdd(false);
    setNama('');
    setNilai('');
    showToast('Aset baru berhasil dicatat ke Inventaris BEM STIT!');
  };

  const handleUpdateStatusAset = (id, newStatus) => {
    setAsetList(asetList.map(a => {
      if (a.id !== id) return a;
      return {
        ...a,
        statusAset: newStatus,
        peminjam: newStatus === 'Pinjaman' ? 'Pengurus Divisi Terkait' : null
      };
    }));
    showToast(`Status aset diperbarui menjadi: ${newStatus}`);
  };

  const handleDeleteAset = (aset) => {
    setAsetList(asetList.filter(a => a.id !== aset.id));
    addLog(`Data aset "${aset.nama}" (${aset.kode}) dihapus dari Inventaris.`, 'aset');
    showToast(`Data aset "${aset.nama}" telah dihapus.`);
  };

  const getStatusBadgeStyle = (st) => {
    switch (st) {
      case 'Tersedia':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'Pinjaman':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Dalam perbaikan':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'Hilang/Rusak':
        return 'bg-rose-100 text-rose-800 border-rose-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200">
        <div>
          <h3 className="font-bold text-slate-900">Inventaris & Status Aset BEM STIT</h3>
          <p className="text-xs text-slate-500">
            Total Valuasi Aset: <b className="text-slate-900">{formatRupiah(totalNilaiAset)}</b> • Otomatis terisi dari Pengajuan Pembelian Aset yang disetujui.
          </p>
        </div>
        {role === 'super_admin' && (
          <button
            onClick={() => setShowAdd(!showAdd)}
            className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> Tambah Aset Manual
          </button>
        )}
      </div>

      {showAdd && (
        <form onSubmit={handleAddAset} className="bg-white p-5 rounded-2xl border border-slate-300 shadow-sm grid grid-cols-1 md:grid-cols-5 gap-3 items-end">
          <div>
            <label className="text-xs font-semibold block mb-1">Nama Barang</label>
            <input type="text" required placeholder="Contoh: Proyektor Epson" value={nama} onChange={e => setNama(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="text-xs font-semibold block mb-1">Kepemilikan</label>
            <select value={kepemilikan} onChange={e => setKepemilikan(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm">
              <option>Aset Bersama BEM</option>
              <option>Divisi Humas & Media</option>
              <option>Divisi PSDM & Kaderisasi</option>
              <option>Divisi Pendidikan & Keagamaan</option>
              <option>Divisi Olahraga & Ekonomi</option>
              <option>Divisi Kemuslimahan</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold block mb-1">Status Aset</label>
            <select value={statusAset} onChange={e => setStatusAset(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm">
              <option>Tersedia</option>
              <option>Pinjaman</option>
              <option>Dalam perbaikan</option>
              <option>Hilang/Rusak</option>
            </select>
          </div>
          <div>
            <label className="text-xs font-semibold block mb-1">Nilai Perolehan (Rp)</label>
            <input type="number" required placeholder="1500000" value={nilai} onChange={e => setNilai(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm" />
          </div>
          <button type="submit" className="py-2.5 px-4 bg-emerald-600 text-white font-bold text-xs rounded-xl">Simpan Aset</button>
        </form>
      )}

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase text-slate-500">
                <th className="py-3.5 px-4">Kode Aset</th>
                <th className="py-3.5 px-4">Nama Barang & Kepemilikan</th>
                <th className="py-3.5 px-4 text-right">Nilai Aset</th>
                <th className="py-3.5 px-4 text-center">Status Aset</th>
                {role === 'super_admin' && <th className="py-3.5 px-4 text-center">Aksi</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {asetList.map((aset) => (
                <tr key={aset.id} className="hover:bg-slate-50">
                  <td className="py-3.5 px-4 font-mono text-xs font-bold text-slate-700 whitespace-nowrap">{aset.kode}</td>
                  <td className="py-3.5 px-4">
                    <p className="font-bold text-slate-900">{aset.nama}</p>
                    <div className="flex flex-wrap items-center gap-2 mt-1">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${
                        aset.kepemilikan === 'Aset Bersama BEM'
                          ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                          : 'bg-blue-100 text-blue-800 border border-blue-200'
                      }`}>
                        {aset.kepemilikan}
                      </span>
                      <span className="text-xs text-slate-500">• Lokasi: {aset.lokasi}</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-right font-semibold text-slate-800 whitespace-nowrap">{formatRupiah(aset.nilai)}</td>
                  <td className="py-3.5 px-4 text-center whitespace-nowrap">
                    <select
                      value={aset.statusAset}
                      onChange={(e) => handleUpdateStatusAset(aset.id, e.target.value)}
                      className={`text-xs font-bold px-3 py-1.5 rounded-xl border focus:outline-none ${getStatusBadgeStyle(aset.statusAset)}`}
                    >
                      <option value="Tersedia">Tersedia</option>
                      <option value="Pinjaman">Pinjaman</option>
                      <option value="Dalam perbaikan">Dalam perbaikan</option>
                      <option value="Hilang/Rusak">Hilang/Rusak</option>
                    </select>
                  </td>
                  {role === 'super_admin' && (
                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                      <button
                        onClick={() => handleDeleteAset(aset)}
                        title="Hapus Data Aset"
                        className="p-2 text-rose-600 hover:bg-rose-50 border border-rose-200 rounded-xl transition"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ============================================================================
// 9. MODUL STRUKTUR PENGURUS BADAN EKSEKUTIF MAHASISWA STIT
// ============================================================================

export default InventarisView;
