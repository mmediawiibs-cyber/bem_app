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

function RabView({ prokerList, setProkerList, selectedProkerForRab, setSelectedProkerForRab, getUnit, role, todayStr, addLog, showToast, getProgramSummary, canOpenExpense, currentUnitId, onOpenExpense, pengeluaranProgram = [], uangMuka = [] }) {
  const [buildingRabProkerId, setBuildingRabProkerId] = useState(selectedProkerForRab || null);
  const [items, setItems] = useState([{ id: '1', kategori: 'Konsumsi', nama: '', volume: 1, satuan: 'Paket', harga: 0, terpakai: 0 }]);
  const [lampiranFile, setLampiranFile] = useState('');

  // State Modal LPJ & Evaluasi (hanya untuk acara yang sudah berlalu)
  const [lpjModalProker, setLpjModalProker] = useState(null);
  const [catatanLpj, setCatatanLpj] = useState('');
  const [evaluasiTeks, setEvaluasiTeks] = useState('');

  useEffect(() => {
    if (selectedProkerForRab) {
      setBuildingRabProkerId(selectedProkerForRab);
      setSelectedProkerForRab(null);
    }
  }, [selectedProkerForRab, setSelectedProkerForRab]);

  const eligibleProkersForNewRab = prokerList.filter(p => p.statusProker === 'approved' && p.rabStatus === 'none');
  const prokersWithRab = prokerList.filter(p => p.rabStatus !== 'none' && !p.isArchived);

  const handleAddItemRow = () => {
    setItems([...items, { id: String(Date.now()), kategori: 'Perlengkapan', nama: '', volume: 1, satuan: 'Paket', harga: 0, terpakai: 0 }]);
  };

  const handleUpdateItem = (id, field, val) => {
    setItems(items.map(it => it.id === id ? { ...it, [field]: field === 'volume' || field === 'harga' ? Number(val) : val } : it));
  };

  const handleSaveRab = (e) => {
    e.preventDefault();
    if (!buildingRabProkerId) return;
    const validItems = items.filter(i => i.nama.trim() !== '' && i.harga > 0);
    if (validItems.length === 0) return;

    setProkerList(prokerList.map(p => p.id === buildingRabProkerId ? {
      ...p,
      rabStatus: 'submitted',
      items: validItems,
      lampiranNama: lampiranFile || 'RAB_Proker_BEM.pdf'
    } : p));

    const targetPrk = prokerList.find(p => p.id === buildingRabProkerId);
    addLog(`RAB Proker "${targetPrk?.namaProker}" disusun & diajukan.`, 'rab');
    setBuildingRabProkerId(null);
    setItems([{ id: '1', kategori: 'Konsumsi', nama: '', volume: 1, satuan: 'Paket', harga: 0, terpakai: 0 }]);
    setLampiranFile('');
    showToast('RAB Proker berhasil disimpan & diajukan untuk persetujuan!');
  };

  const handleApproveRab = (prk) => {
    setProkerList(prokerList.map(p => p.id === prk.id ? { ...p, rabStatus: 'approved' } : p));
    addLog(`RAB Proker "${prk.namaProker}" disetujui & siap diajukan dana ke Kampus.`, 'rab');
    showToast('RAB Disetujui! Divisi kini dapat mengajukan pencairan dana ke Kampus.');
  };

  const handleDeleteRab = (prk) => {
    setProkerList(prokerList.map(p => p.id === prk.id ? { ...p, rabStatus: 'none', items: [], lampiranNama: '' } : p));
    addLog(`RAB Proker "${prk.namaProker}" dihapus.`, 'rab');
    showToast('Dokumen RAB dihapus dari Proker terkait.');
  };

  const openLpjModal = (prk) => {
    const summary = getProgramSummary(prk.id);
    if (summary.outstandingAdvance > 0 || summary.pendingValidations > 0) {
      showToast('LPJ belum dapat diselesaikan. Selesaikan validasi pengeluaran dan rekonsiliasi uang muka PIC terlebih dahulu.');
      return;
    }
    setLpjModalProker(prk);
    setCatatanLpj(prk.lpj?.catatan || '');
    setEvaluasiTeks(prk.evaluasi || '');
  };

  const getLpjExpenseRows = (prokerId) => {
    const directRows = pengeluaranProgram
      .filter(row => row.prokerId === prokerId && row.status === 'approved')
      .map(row => ({ id: row.id, nama: row.nama, nominal: Number(row.nominal || 0), sumber: 'Pengeluaran langsung', tanggal: row.tanggal }));
    const picRows = uangMuka
      .filter(row => row.prokerId === prokerId && row.laporanStatus === 'valid')
      .flatMap(row => (row.itemLaporan || []).map(item => ({ id: `${row.id}-${item.id}`, nama: item.nama, nominal: Number(item.nominal || 0), sumber: `Belanja PIC — ${row.pic}`, tanggal: row.laporanTanggal || row.tanggal })));
    return [...directRows, ...picRows].sort((a, b) => String(a.tanggal).localeCompare(String(b.tanggal)));
  };

  const handleSaveLpjAndEvaluasi = (e) => {
    e.preventDefault();
    if (!lpjModalProker) return;
    const summary = getProgramSummary(lpjModalProker.id);
    if (summary.outstandingAdvance > 0 || summary.pendingValidations > 0) {
      showToast('LPJ tertahan karena masih ada pengeluaran atau laporan PIC yang menunggu validasi, atau uang muka belum direkonsiliasi.');
      return;
    }
    const numRealisasi = summary.actual;
    const selisih = summary.rab - numRealisasi;
    const itemLuarArr = summary.outsideItems;

    setProkerList(prokerList.map(p => p.id === lpjModalProker.id ? {
      ...p,
      lpj: { realisasiAktual: numRealisasi, selisih, itemLuarRab: itemLuarArr, catatan: catatanLpj, tanggalLpj: todayStr },
      evaluasi: evaluasiTeks
    } : p));

    addLog(`LPJ & Evaluasi Proker "${lpjModalProker.namaProker}" telah diisi.`, 'lpj');
    setLpjModalProker(null);
    showToast('LPJ & Evaluasi Proker berhasil disimpan!');
  };

  const handleArchiveProker = (prk) => {
    const summary = getProgramSummary(prk.id);
    if (summary.outstandingAdvance > 0 || summary.pendingValidations > 0) {
      showToast('Program belum dapat diarsipkan. Selesaikan validasi pengeluaran dan seluruh pertanggungjawaban uang muka PIC terlebih dahulu.');
      return;
    }
    setProkerList(prokerList.map(p => p.id === prk.id ? { ...p, isArchived: true } : p));
    addLog(`Proker "${prk.namaProker}" dipindahkan ke Arsip Keseluruhan.`, 'arsip');
    showToast('Proker telah dipindahkan ke Arsip Keseluruhan!');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200">
        <div>
          <h3 className="font-bold text-slate-900">RAB Proker Divisi, LPJ & Evaluasi Kegiatan</h3>
          <p className="text-xs text-slate-500">
            RAB hanya dibuat dari Proker yang sudah disetujui. LPJ & Evaluasi terbuka otomatis setelah tanggal acara berlalu.
          </p>
          <p className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-100 rounded-lg px-3 py-2 mt-2">
            Catat setiap transaksi melalui tombol <b>Catat Pengeluaran Proker</b> pada kartu program kerja. Setelah divalidasi Bendahara, totalnya otomatis dihitung sebagai realisasi pada LPJ.
          </p>
        </div>
        {eligibleProkersForNewRab.length > 0 && (
          <button
            onClick={() => setBuildingRabProkerId(eligibleProkersForNewRab[0].id)}
            className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl flex items-center gap-2"
          >
            <Plus className="w-4 h-4" /> Susun RAB dari Proker Disetujui
          </button>
        )}
      </div>

      {/* Form Pembuat RAB Dinamis */}
      {buildingRabProkerId && (
        <form onSubmit={handleSaveRab} className="bg-white p-6 rounded-2xl border-2 border-emerald-500 shadow-lg space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h4 className="font-bold text-slate-900">Form Penyusunan RAB Proker Divisi</h4>
            <button type="button" onClick={() => setBuildingRabProkerId(null)}><X className="w-5 h-5 text-slate-400" /></button>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">Pilih Program Kerja (Wajib dari Proker Disetujui)</label>
            <select
              value={buildingRabProkerId}
              onChange={(e) => setBuildingRabProkerId(e.target.value)}
              className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm font-semibold bg-slate-50"
            >
              {eligibleProkersForNewRab.map(p => (
                <option key={p.id} value={p.id}>{p.namaProker} ({formatJadwalProker(p)})</option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 block">Rincian Item Anggaran</label>
            {items.map((it) => (
              <div key={it.id} className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                <select value={it.kategori} onChange={e => handleUpdateItem(it.id, 'kategori', e.target.value)} className="sm:col-span-2 border border-slate-300 rounded-lg px-2 py-1.5 text-xs bg-white">
                  <option>Konsumsi</option>
                  <option>Acara</option>
                  <option>Kesekretariatan</option>
                  <option>Perlengkapan</option>
                  <option>Pubdekdok</option>
                </select>
                <input type="text" required placeholder="Nama kebutuhan..." value={it.nama} onChange={e => handleUpdateItem(it.id, 'nama', e.target.value)} className="sm:col-span-4 border border-slate-300 rounded-lg px-2.5 py-1.5 text-xs bg-white" />
                <input type="number" min="1" required value={it.volume} onChange={e => handleUpdateItem(it.id, 'volume', e.target.value)} className="sm:col-span-2 border border-slate-300 rounded-lg px-2 py-1.5 text-xs bg-white" />
                <input type="text" placeholder="Satuan" value={it.satuan} onChange={e => handleUpdateItem(it.id, 'satuan', e.target.value)} className="sm:col-span-2 border border-slate-300 rounded-lg px-2 py-1.5 text-xs bg-white" />
                <input type="number" min="0" required placeholder="Harga" value={it.harga || ''} onChange={e => handleUpdateItem(it.id, 'harga', e.target.value)} className="sm:col-span-2 border border-slate-300 rounded-lg px-2 py-1.5 text-xs font-bold bg-white" />
              </div>
            ))}
            <button type="button" onClick={handleAddItemRow} className="text-xs font-bold text-[#96600A] hover:underline flex items-center gap-1 pt-1">
              <Plus className="w-3.5 h-3.5" /> Tambah Baris Item RAB
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
            <label className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border border-slate-300 bg-slate-50 text-xs font-semibold cursor-pointer hover:bg-slate-100">
              <Upload className="w-4 h-4 text-slate-600" />
              <span>{lampiranFile || 'Upload File Pendukung RAB (.pdf/.xlsx)'}</span>
              <input type="file" className="hidden" onChange={(e) => setLampiranFile(e.target.files?.[0]?.name || '')} />
            </label>

            <div className="text-right">
              <span className="text-xs text-slate-500 block">Total Pengajuan RAB:</span>
              <span className="text-lg font-extrabold text-slate-900">
                {formatRupiah(items.reduce((s, i) => s + i.volume * i.harga, 0))}
              </span>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
            <button type="button" onClick={() => setBuildingRabProkerId(null)} className="px-4 py-2 text-xs font-semibold text-slate-600">Batal</button>
            <button type="submit" className="px-5 py-2 bg-slate-900 text-white text-xs font-bold rounded-xl">Simpan & Ajukan RAB</button>
          </div>
        </form>
      )}

      {/* Daftar Kartu RAB Proker */}
      <div className="space-y-4">
        {prokersWithRab.map((prk) => {
          const unit = getUnit(prk.unitId);
          const totalRab = prk.items.reduce((s, i) => s + i.volume * i.harga, 0);
          const tanggalAkhirPelaksanaan = getAkhirPelaksanaanProker(prk);
          const isEventFinished = tanggalAkhirPelaksanaan < todayStr; // LPJ aktif setelah seluruh rangkaian pelaksanaan selesai

          return (
            <div key={prk.id} className="bg-white rounded-[22px] border border-slate-200/80 p-5 md:p-6 shadow-[0_8px_30px_rgba(15,23,42,0.045)] space-y-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span className={`text-[10px] px-2.5 py-0.5 rounded-lg border font-semibold ${unit.badge}`}>{unit.nama}</span>
                    <span className="text-xs text-slate-500 font-semibold">Jadwal: {formatJadwalProker(prk)}</span>
                    <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                      prk.rabStatus === 'approved' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {prk.rabStatus === 'approved' ? 'RAB Disetujui' : 'Menunggu Review RAB'}
                    </span>
                  </div>
                  <h4 className="font-bold text-slate-900 text-base">{prk.namaProker}</h4>
                  {prk.lampiranNama && (
                    <span className="inline-flex items-center gap-1 text-[11px] text-indigo-600 font-semibold mt-1">
                      <FileText className="w-3.5 h-3.5" /> Lampiran: {prk.lampiranNama}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <span className="text-[11px] text-slate-500 block">Total Anggaran RAB</span>
                    <span className="text-lg font-extrabold text-slate-900">{formatRupiah(totalRab)}</span>
                  </div>
                  {(role === 'super_admin' || role === 'ketua_bem' || role === 'kadiv') && (
                    <button onClick={() => handleDeleteRab(prk)} title="Hapus RAB" className="p-2 text-rose-600 hover:bg-rose-50 border border-rose-200 rounded-xl">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Tabel Item RAB */}
              <div className="overflow-x-auto border border-slate-100 rounded-xl">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500">
                    <tr>
                      <th className="py-2 px-3">Pos</th>
                      <th className="py-2 px-3">Uraian Item</th>
                      <th className="py-2 px-3 text-center">Vol</th>
                      <th className="py-2 px-3 text-right">Harga Satuan</th>
                      <th className="py-2 px-3 text-right">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {prk.items.map(it => (
                      <tr key={it.id}>
                        <td className="py-2 px-3 font-semibold text-slate-600">{it.kategori}</td>
                        <td className="py-2 px-3 font-medium text-slate-900">{it.nama}</td>
                        <td className="py-2 px-3 text-center">{it.volume} {it.satuan}</td>
                        <td className="py-2 px-3 text-right">{formatRupiah(it.harga)}</td>
                        <td className="py-2 px-3 text-right font-bold">{formatRupiah(it.volume * it.harga)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Ringkasan LPJ & Evaluasi Jika Sudah Diisi */}
              {prk.lpj && (
                <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-extrabold text-slate-900 flex items-center gap-1.5">
                      <ClipboardCheck className="w-4 h-4 text-[#B77A12]" /> Laporan Pertanggungjawaban (LPJ) Event
                    </span>
                    <span className={`font-bold px-2.5 py-0.5 rounded-full ${
                      getProgramSummary(prk.id).remaining >= 0 ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                    }`}>
                      {getProgramSummary(prk.id).remaining >= 0
                        ? `Sisa Anggaran: ${formatRupiah(getProgramSummary(prk.id).remaining)}`
                        : `Melebihi RAB: ${formatRupiah(Math.abs(getProgramSummary(prk.id).remaining))}`}
                    </span>
                  </div>
                  <p className="text-slate-600">
                    Realisasi Belanja Aktual: <b>{formatRupiah(getProgramSummary(prk.id).actual)}</b> • Catatan LPJ: {prk.lpj.catatan}
                  </p>
                  {getProgramSummary(prk.id).outsideItems.length > 0 && (
                    <p className="text-amber-800 bg-amber-50 px-2.5 py-1 rounded border border-amber-200">
                      <b>Item di Luar Anggaran RAB:</b> {getProgramSummary(prk.id).outsideItems.map(x => `${x.nama} (${formatRupiah(x.nominal)})`).join(', ')}
                    </p>
                  )}
                  {prk.evaluasi && (
                    <p className="text-indigo-900 bg-indigo-50 px-2.5 py-1.5 rounded border border-indigo-200">
                      <b>Evaluasi Proker:</b> {prk.evaluasi}
                    </p>
                  )}
                </div>
              )}

              {/* Tombol Aksi Alur: Setujui RAB -> Buat LPJ (Jika Acara Berlalu) -> Arsipkan */}
              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100">
                <div className="flex flex-wrap items-center gap-2">
                  {canOpenExpense && (role !== 'kadiv' || prk.unitId === currentUnitId) && (
                    <button
                      type="button"
                      onClick={() => onOpenExpense?.(prk.id)}
                      className="px-4 py-2 bg-[#005ACF] hover:bg-[#004FB6] text-white text-xs font-bold rounded-xl inline-flex items-center gap-1.5"
                    >
                      <FileCheck2 className="w-3.5 h-3.5" /> Catat Pengeluaran Proker
                    </button>
                  )}
                </div>
                <div className="flex flex-wrap items-center justify-end gap-2">
                {prk.rabStatus === 'submitted' && (role === 'ketua_bem' || role === 'super_admin') && (
                  <button onClick={() => handleApproveRab(prk)} className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl">
                    Setujui RAB Proker
                  </button>
                )}

                {prk.rabStatus === 'approved' && (
                  isEventFinished ? (
                    <button
                      onClick={() => openLpjModal(prk)}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl inline-flex items-center gap-1.5"
                    >
                      <ClipboardCheck className="w-3.5 h-3.5" /> {prk.lpj ? 'Edit LPJ & Evaluasi' : 'Buat LPJ & Evaluasi Event'}
                    </button>
                  ) : (
                    <span className="text-[11px] text-slate-400 italic">
                      Tombol LPJ aktif setelah seluruh rangkaian kegiatan berakhir ({formatTanggalProker(tanggalAkhirPelaksanaan)}).
                    </span>
                  )
                )}

                {prk.lpj && (role === 'super_admin' || role === 'ketua_bem') && (
                  <button
                    onClick={() => handleArchiveProker(prk)}
                    className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl inline-flex items-center gap-1.5"
                  >
                    <Archive className="w-3.5 h-3.5 text-emerald-400" /> Pindahkan ke Arsip Keseluruhan
                  </button>
                )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal Form LPJ & Evaluasi Event */}
      {lpjModalProker && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-base text-slate-900">Pertanggungjawaban (LPJ) & Evaluasi Proker</h3>
              <button onClick={() => setLpjModalProker(null)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <form onSubmit={handleSaveLpjAndEvaluasi} className="space-y-4 mt-4">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                <p className="font-bold text-slate-900">{lpjModalProker.namaProker}</p>
                <p className="text-slate-500 mt-0.5">
                  Pagu RAB Disetujui: <b>{formatRupiah(lpjModalProker.items.reduce((s, i) => s + i.volume * i.harga, 0))}</b>
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[11px] text-slate-500 block">Total Realisasi Aktual (otomatis)</span>
                  <strong className="text-lg text-slate-900">{formatRupiah(getProgramSummary(lpjModalProker.id).actual)}</strong>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                  <span className="text-[11px] text-slate-500 block">Sisa / Defisit terhadap RAB</span>
                  <strong className={`text-lg ${getProgramSummary(lpjModalProker.id).remaining >= 0 ? 'text-emerald-700' : 'text-rose-700'}`}>{formatRupiah(getProgramSummary(lpjModalProker.id).remaining)}</strong>
                </div>
              </div>

              <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold text-emerald-900">Rincian Pengeluaran yang Masuk LPJ</p>
                    <p className="text-[10px] text-emerald-800">Hanya transaksi yang sudah divalidasi Bendahara dan laporan PIC yang sudah disahkan.</p>
                  </div>
                  <span className="text-[10px] font-bold text-emerald-900">{getLpjExpenseRows(lpjModalProker.id).length} transaksi</span>
                </div>
                {getLpjExpenseRows(lpjModalProker.id).length === 0 ? (
                  <p className="text-[11px] text-slate-600 bg-white rounded-lg p-2">Belum ada pengeluaran tervalidasi. Catat pengeluaran dari tombol pada kartu proker sebelum menyelesaikan LPJ.</p>
                ) : (
                  <div className="overflow-x-auto bg-white rounded-lg border border-emerald-100">
                    <table className="w-full text-[11px]">
                      <thead className="bg-slate-50 text-slate-500"><tr><th className="p-2 text-left">Tanggal</th><th className="p-2 text-left">Uraian</th><th className="p-2 text-left">Sumber</th><th className="p-2 text-right">Nominal</th></tr></thead>
                      <tbody className="divide-y divide-slate-100">
                        {getLpjExpenseRows(lpjModalProker.id).map(row => (
                          <tr key={row.id}><td className="p-2 whitespace-nowrap">{row.tanggal || '—'}</td><td className="p-2">{row.nama}</td><td className="p-2">{row.sumber}</td><td className="p-2 text-right font-semibold whitespace-nowrap">{formatRupiah(row.nominal)}</td></tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
                <div className="flex justify-between border-t border-emerald-200 pt-2 text-xs"><b className="text-emerald-900">Total yang akan masuk ke LPJ</b><b className="text-emerald-900">{formatRupiah(getProgramSummary(lpjModalProker.id).actual)}</b></div>
              </div>

              <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200 space-y-2">
                <div>
                  <label className="text-xs font-bold text-amber-900 block">Item Pengeluaran di Luar Anggaran RAB</label>
                  <p className="text-[10px] text-amber-800/75 mt-0.5">Ditampilkan otomatis dari transaksi pengeluaran yang ditandai di luar RAB.</p>
                </div>
                {getProgramSummary(lpjModalProker.id).outsideItems.length === 0 ? (
                  <p className="text-[11px] text-amber-800">Tidak ada pengeluaran di luar RAB yang tercatat.</p>
                ) : getProgramSummary(lpjModalProker.id).outsideItems.map((item, index) => (
                  <div key={`${item.nama}-${index}`} className="bg-white rounded-lg border border-amber-200 px-3 py-2 flex items-start justify-between gap-3 text-xs">
                    <div><b className="text-slate-900">{item.nama}</b>{item.alasan && <p className="text-[10px] text-slate-500 mt-0.5">Alasan: {item.alasan}</p>}</div>
                    <b className="text-amber-800 whitespace-nowrap">{formatRupiah(item.nominal)}</b>
                  </div>
                ))}
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Catatan Pertanggungjawaban Keuangan (LPJ)</label>
                <textarea rows="2" required value={catatanLpj} onChange={e => setCatatanLpj(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs" />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Catatan Evaluasi Pelaksanaan Proker</label>
                <textarea rows="2" required placeholder="Tuliskan evaluasi jalannya acara untuk perbaikan periode berikutnya..." value={evaluasiTeks} onChange={e => setEvaluasiTeks(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-xs" />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button type="button" onClick={() => setLpjModalProker(null)} className="px-4 py-2 text-xs font-semibold text-slate-600">Batal</button>
                <button type="submit" className="px-5 py-2 bg-emerald-600 text-white text-xs font-bold rounded-xl">Simpan LPJ & Evaluasi</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 4. MODUL ARSIP KESELURUHAN PROKER BEM STIT
// ============================================================================

export default RabView;
