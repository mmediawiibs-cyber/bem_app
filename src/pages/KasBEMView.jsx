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

function KasBEMView({ stats, transaksi, setTransaksi, anggota, setAnggota, role, canTreasurer, loggedInUser, addLog, showToast }) {
  const [filter, setFilter] = useState('Semua');
  const [showForm, setShowForm] = useState(false);
  const [jenis, setJenis] = useState('masuk');
  const [kategori, setKategori] = useState('Iuran Anggota');
  const [tanggal, setTanggal] = useState(new Date().toISOString().slice(0, 10));
  const [uraian, setUraian] = useState('');
  const [nominal, setNominal] = useState('');
  const [bukti, setBukti] = useState('');
  const [memberId, setMemberId] = useState('');
  const [bulanIuran, setBulanIuran] = useState('Desember 2026');

  const approved = transaksi.filter(t => t.status === 'approved');
  const masuk = approved.filter(t => t.jenis === 'masuk').reduce((s, t) => s + Number(t.nominal || 0), 0);
  const keluar = approved.filter(t => t.jenis === 'keluar').reduce((s, t) => s + Number(t.nominal || 0), 0);
  const saldo = masuk - keluar;
  const filtered = transaksi.filter(t => filter === 'Semua' || t.kategori === filter);

  const save = (e) => {
    e.preventDefault();
    const amount = Number(nominal);
    if (amount <= 0) return;
    if (kategori === 'Iuran Anggota' && jenis !== 'masuk') { showToast('Iuran anggota harus dicatat sebagai pemasukan.'); return; }
    const member = kategori === 'Iuran Anggota' ? anggota.find(a => a.id === memberId) : null;
    if (kategori === 'Iuran Anggota' && !member) { showToast('Pilih anggota yang membayar iuran.'); return; }
    if (kategori === 'Iuran Anggota' && transaksi.some(t => t.memberId === memberId && t.bulanIuran === bulanIuran && t.status === 'approved')) { showToast('Iuran anggota untuk bulan tersebut sudah tercatat.'); return; }
    const description = kategori === 'Iuran Anggota' ? `Iuran Bulanan ${member.nama} — ${bulanIuran}` : uraian.trim();
    if (kategori !== 'Iuran Anggota' && !uraian.trim()) return;
    const row = { id: `kas-${Date.now()}`, tanggal, jenis, kategori, deskripsi: description, nominal: amount, status: 'approved', buktiFile: bukti || '', refId: '', dicatatOleh: loggedInUser.nama, memberId: member?.id || '', memberName: member?.nama || '', bulanIuran: member ? bulanIuran : '' };
    setTransaksi(prev => [row, ...prev]);
    if (member) setAnggota(prev => prev.map(a => a.id === member.id ? { ...a, kasLunas: Math.min(a.totalBulan || 0, (a.kasLunas || 0) + 1) } : a));
    addLog(`${kategori} Kas BEM sebesar ${formatRupiah(amount)} dicatat oleh Bendahara.`, 'kas');
    showToast('Transaksi Kas BEM berhasil dicatat.');
    setShowForm(false); setUraian(''); setNominal(''); setBukti('');
  };

  return (
    <div className="space-y-5">
      <div className="stit-navy-gradient text-white rounded-2xl p-5 md:p-6 flex flex-wrap items-center justify-between gap-4">
        <div><p className="text-xs text-slate-300">Pembukuan Mandiri · Tidak digabung dengan dana program kerja</p><h3 className="text-xl font-extrabold mt-1">Kas BEM STIT</h3><p className="text-xs text-slate-300 mt-1">Sumber kas: iuran anggota dan pemasukan kas yang sah; pengeluaran hanya untuk kebutuhan internal BEM.</p></div>
        <div className="text-right"><p className="text-xs text-slate-300">Saldo Kas BEM</p><p className="text-2xl font-extrabold text-[#F1BD4A]">{formatRupiah(saldo)}</p></div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-white p-5 rounded-2xl border border-slate-200"><span className="text-xs text-slate-500">Total Iuran & Pemasukan Kas</span><p className="text-xl font-extrabold text-emerald-700 mt-1">{formatRupiah(masuk)}</p></div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200"><span className="text-xs text-slate-500">Pengeluaran Operasional</span><p className="text-xl font-extrabold text-slate-900 mt-1">{formatRupiah(approved.filter(t => t.kategori === 'Pengeluaran Operasional BEM').reduce((s,t)=>s+Number(t.nominal||0),0))}</p></div>
      </div>
      <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3">
        <div><h4 className="font-bold text-slate-900 text-sm">Buku Kas BEM</h4><p className="text-[11px] text-slate-500">Pembukuan Kas BEM berdiri sendiri dan tidak mencampur transaksi program kerja.</p></div>
        {canTreasurer && <button onClick={() => { setJenis('masuk'); setKategori('Iuran Anggota'); setMemberId(''); setUraian(''); setNominal(''); setTanggal(new Date().toISOString().slice(0,10)); setShowForm(true); }} className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-2"><Plus className="w-4 h-4"/>Catat Transaksi Kas</button>}
      </div>
      <div className="flex flex-wrap gap-2">
        {['Semua','Iuran Anggota','Pengeluaran Operasional BEM'].map(x => <button key={x} onClick={()=>setFilter(x)} className={`px-3 py-2 rounded-xl text-xs font-semibold ${filter===x?'bg-slate-900 text-white':'bg-white border border-slate-200 text-slate-600'}`}>{x}</button>)}
      </div>
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto"><table className="w-full text-left text-sm">
          <thead className="bg-slate-50 text-[10px] uppercase tracking-wider text-slate-500"><tr><th className="p-3">Tanggal</th><th className="p-3">Kategori & Uraian</th><th className="p-3">Referensi</th><th className="p-3 text-right">Nominal</th><th className="p-3 text-center">Status</th></tr></thead>
          <tbody className="divide-y divide-slate-100">{filtered.map(t=><tr key={t.id} className="hover:bg-slate-50"><td className="p-3 text-xs text-slate-500 whitespace-nowrap">{t.tanggal}</td><td className="p-3"><span className="text-[10px] font-bold text-slate-500">{t.kategori}</span><p className="font-semibold text-slate-900 text-xs mt-0.5">{t.deskripsi}</p>{t.memberName&&<p className="text-[10px] text-slate-400 mt-0.5">Anggota: {t.memberName} · Periode: {t.bulanIuran}</p>}{t.buktiFile&&<p className="text-[10px] text-slate-400 mt-1">Bukti: {t.buktiFile}</p>}</td><td className="p-3 text-xs text-slate-500">{t.refId||'—'}</td><td className={`p-3 text-right font-bold whitespace-nowrap ${t.jenis==='masuk'?'text-emerald-700':'text-rose-700'}`}>{t.jenis==='masuk'?'+':'−'}{formatRupiah(t.nominal)}</td><td className="p-3 text-center"><span className="px-2 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold">Tercatat</span></td></tr>)}{filtered.length===0&&<tr><td colSpan="5" className="p-8 text-center text-xs text-slate-400">Belum ada transaksi pada kategori ini.</td></tr>}</tbody>
        </table></div>
      </div>
      <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
        <div><h4 className="font-bold text-slate-900 text-sm">Rekap Iuran Anggota & Tunggakan</h4><p className="text-[11px] text-slate-500">Mengikuti data bulan lunas pada profil anggota. Pencatatan iuran baru akan memperbarui jumlah bulan lunas anggota.</p></div>
        <div className="overflow-x-auto"><table className="w-full text-xs"><thead className="bg-slate-50 text-[10px] uppercase text-slate-500"><tr><th className="p-2.5 text-left">Nama Anggota</th><th className="p-2.5 text-left">Jabatan</th><th className="p-2.5 text-center">Lunas</th><th className="p-2.5 text-center">Tunggakan</th></tr></thead><tbody className="divide-y">{anggota.map(a=>{const due=Math.max(0,Number(a.totalBulan||0)-Number(a.kasLunas||0));return <tr key={a.id}><td className="p-2.5 font-semibold">{a.nama}</td><td className="p-2.5 text-slate-500">{a.jabatan}</td><td className="p-2.5 text-center text-emerald-700 font-bold">{a.kasLunas}/{a.totalBulan}</td><td className="p-2.5 text-center"><span className={`px-2 py-1 rounded-full font-bold ${due>0?'bg-amber-50 text-amber-700':'bg-emerald-50 text-emerald-700'}`}>{due} bulan</span></td></tr>})}</tbody></table></div>
      </div>
      {showForm&&<div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4"><form onSubmit={save} className="bg-white rounded-2xl w-full max-w-lg p-6 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between"><h3 className="font-bold text-slate-900">Catat Transaksi Kas BEM</h3><button type="button" onClick={()=>setShowForm(false)}><X className="w-5 h-5 text-slate-400"/></button></div>
        <div className="grid grid-cols-2 gap-3"><div><label className="text-xs font-semibold block mb-1">Jenis</label><select value={jenis} onChange={e=>{setJenis(e.target.value);setKategori(e.target.value==='masuk'?'Iuran Anggota':'Pengeluaran Operasional BEM')}} className="w-full border rounded-xl p-2.5 text-xs"><option value="masuk">Pemasukan</option><option value="keluar">Pengeluaran</option></select></div><div><label className="text-xs font-semibold block mb-1">Tanggal</label><input type="date" value={tanggal} onChange={e=>setTanggal(e.target.value)} required className="w-full border rounded-xl p-2.5 text-xs"/></div></div>
        <div><label className="text-xs font-semibold block mb-1">Kategori</label><select value={kategori} onChange={e=>setKategori(e.target.value)} className="w-full border rounded-xl p-2.5 text-xs">{(jenis==='masuk'?['Iuran Anggota']:['Pengeluaran Operasional BEM']).map(x=><option key={x}>{x}</option>)}</select></div>
        {kategori==='Iuran Anggota'?<div className="grid grid-cols-2 gap-2"><div><label className="text-xs font-semibold block mb-1">Nama Anggota</label><select required value={memberId} onChange={e=>setMemberId(e.target.value)} className="w-full border rounded-xl p-2.5 text-xs"><option value="">Pilih anggota</option>{anggota.map(a=><option key={a.id} value={a.id}>{a.nama}</option>)}</select></div><div><label className="text-xs font-semibold block mb-1">Bulan Iuran</label><select value={bulanIuran} onChange={e=>setBulanIuran(e.target.value)} className="w-full border rounded-xl p-2.5 text-xs">{['2026','2027','2028'].flatMap(y=>['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'].map(m=><option key={`${m}-${y}`}>{m} {y}</option>))}</select></div></div>:<div><label className="text-xs font-semibold block mb-1">Uraian / Keterangan</label><input value={uraian} onChange={e=>setUraian(e.target.value)} required className="w-full border rounded-xl p-2.5 text-xs" placeholder="Contoh: ATK sekretariat atau konsumsi rapat"/></div>}
        <div><label className="text-xs font-semibold block mb-1">Nominal (Rp)</label><input type="number" min="1" value={nominal} onChange={e=>setNominal(e.target.value)} required className="w-full border rounded-xl p-2.5 text-xs font-bold"/></div>
        <div><label className="text-xs font-semibold block mb-1">Bukti Transaksi (opsional)</label><input type="text" value={bukti} onChange={e=>setBukti(e.target.value)} className="w-full border rounded-xl p-2.5 text-xs" placeholder="Nama file / nomor bukti"/></div>
        <div className="flex justify-end gap-2"><button type="button" onClick={()=>setShowForm(false)} className="px-4 py-2 text-xs">Batal</button><button className="px-5 py-2 rounded-xl bg-slate-900 text-white text-xs font-bold">Simpan Transaksi</button></div>
      </form></div>}
    </div>
  );
}

export default KasBEMView;
