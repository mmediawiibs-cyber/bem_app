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

function PengajuanDanaView({ transaksi, setTransaksi, setDanaProgram, prokerList, setProkerList, asetList, setAsetList, units, getUnit, role, canTreasurer, loggedInUser, addLog, showToast }) {
  const [showModal, setShowModal] = useState(false);
  const [berkasModalTarget, setBerkasModalTarget] = useState(null); // { trx, activeDoc: 'proposal' | 'rab' | 'form' }

  const [tujuanDana, setTujuanDana] = useState('event'); // 'event' | 'aset'
  const [unitId, setUnitId] = useState('u-kemus');
  const [prokerId, setProkerId] = useState('prk-3');
  const [kepemilikanAset, setKepemilikanAset] = useState('bersama'); // 'bersama' | 'divisi'
  const [namaBarangAset, setNamaBarangAset] = useState('');
  const [deskripsi, setDeskripsi] = useState('');
  const [nominal, setNominal] = useState('');
  const [buktiFile, setBuktiFile] = useState('');

  // Tampilkan semua pengajuan dana ke kampus (baik yang sedang diproses maupun yang sudah cair dari kampus)
  const pengajuanList = transaksi.filter(t => t.tujuanDana === 'event' || t.tujuanDana === 'aset');
  const approvedRabProkers = prokerList.filter(p => p.rabStatus === 'approved');

  const handleCreatePengajuan = (e) => {
    e.preventDefault();
    const numNominal = Number(nominal);
    if (!deskripsi || numNominal <= 0) return;

    const unitObj = getUnit(unitId);
    const labelKepemilikan = kepemilikanAset === 'bersama' ? 'Aset Bersama BEM' : unitObj.nama;

    const newPengajuan = {
      id: `trx-${Date.now()}`,
      tanggal: new Date().toISOString().split('T')[0],
      jenis: 'keluar',
      tujuanDana,
      sumberKas: 'rekening_bem',
      unitId,
      prokerId: tujuanDana === 'event' ? prokerId : undefined,
      kepemilikanAset: tujuanDana === 'aset' ? labelKepemilikan : undefined,
      namaBarangAset: tujuanDana === 'aset' ? (namaBarangAset || deskripsi) : undefined,
      kategori: tujuanDana === 'event' ? 'Dana masuk berdasarkan proker' : 'Dana masuk untuk pengajuan aset',
      deskripsi,
      nominal: numNominal,
      approvalKetua: 'pending',
      status: 'pending_ketua',
      pengaju: loggedInUser?.nama || (role === 'ketua_bem' ? 'Abdullah Ibnul Mubarak' : role === 'super_admin' ? 'Super Admin' : 'Balqis Zerlinda Ciputri'),
      buktiFile: buktiFile || 'Lampiran_Pengajuan_Kampus.pdf'
    };

    setTransaksi([newPengajuan, ...transaksi]);
    addLog(`${unitObj.nama} membuat usulan pengajuan dana ${tujuanDana === 'event' ? 'Proker' : 'Aset'} (${formatRupiah(numNominal)}).`, 'dana');
    setShowModal(false);
    setDeskripsi('');
    setNamaBarangAset('');
    setNominal('');
    setBuktiFile('');
    showToast('Usulan pengajuan dibuat! Menunggu persetujuan (ACC) Ketua / Wakil BEM.');
  };

  // Tahap 1: Ketua / Wakil BEM hanya menyetujui (ACC) agar Bendahara bisa membuat & mencetak 3 berkas ke Kampus
  const handleApproveKetua = (trx) => {
    setTransaksi(transaksi.map(t => t.id === trx.id ? { ...t, approvalKetua: 'approved', status: 'approved_ketua' } : t));
    addLog(`Ketua BEM memberikan ACC untuk pengajuan "${trx.deskripsi}". Siap dicetak 3 berkas ke Kampus.`, 'dana');
    showToast('ACC Pimpinan diberikan! Bendahara kini dapat mencetak 3 berkas wajib untuk diajukan ke Kampus.');
  };

  // Tahap 2: Bendahara menandai 3 berkas sudah lengkap & diajukan ke pihak Kampus
  const handleAjukanKeKampus = (trx) => {
    setTransaksi(transaksi.map(t => t.id === trx.id ? { ...t, status: 'submitted_campus' } : t));
    addLog(`Bendahara mengajukan 3 berkas resmi "${trx.deskripsi}" ke pihak Kampus STIT.`, 'dana');
    showToast('Status diperbarui: Berkas resmi telah diajukan ke Kampus STIT!');
  };

  // Tahap 3: Dana dari Kampus Cair -> Otomatis mencatat Dana Masuk (Proker/Aset) di Buku Kas Umum & memasukkan Aset jika kategori aset
  const handleCatatDanaKampusCair = (trx) => {
    const today = new Date().toISOString().split('T')[0];
    const unitObj = getUnit(trx.unitId);

    // 1. Update status pengajuan menjadi 'approved' (sudah cair dari kampus) & buat entri Dana Masuk di BKU
    const danaMasukKampus = {
      id: `trx-in-${Date.now()}`,
      tanggal: today,
      jenis: 'masuk',
      tujuanDana: 'kas_umum',
      sumberKas: 'rekening_bem',
      unitId: trx.unitId,
      prokerId: trx.prokerId,
      kategori: trx.tujuanDana === 'event' ? 'Dana masuk berdasarkan proker' : 'Dana masuk untuk pengajuan aset',
      deskripsi: `Dana Cair dari Kampus: ${trx.deskripsi}`,
      nominal: trx.nominal,
      approvalKetua: 'approved',
      status: 'approved',
      pengaju: 'Rayya Rifkah Falihah',
      buktiFile: 'Bukti_Cair_Kampus.pdf'
    };

    setTransaksi([
      danaMasukKampus,
      ...transaksi.map(t => t.id === trx.id ? { ...t, status: 'approved' } : t)
    ]);
    if (trx.tujuanDana === 'event' && trx.prokerId) {
      setDanaProgram(prev => [{ id: `dp-${Date.now()}`, tanggal: today, prokerId: trx.prokerId, sumber: 'Dana Kampus', nominal: trx.nominal, status: 'approved', refId: danaMasukKampus.id, keterangan: `Pencairan dari Kampus STIT: ${trx.deskripsi}` }, ...prev]);
    }

    if (trx.tujuanDana === 'event' && trx.prokerId) {
      setProkerList(prokerList.map(p => {
        if (p.id !== trx.prokerId) return p;
        const updatedItems = [...p.items];
        if (updatedItems.length > 0) {
          updatedItems[0] = { ...updatedItems[0], terpakai: updatedItems[0].terpakai + trx.nominal };
        }
        return { ...p, items: updatedItems };
      }));
    }

    if (trx.tujuanDana === 'aset') {
      const newAset = {
        id: `ast-${Date.now()}`,
        kode: `BEM-STIT-00${asetList.length + 1}`,
        nama: trx.namaBarangAset || trx.deskripsi,
        kategori: 'Perlengkapan & Aset Baru',
        kepemilikan: trx.kepemilikanAset || 'Aset Bersama BEM',
        jumlah: 1,
        statusAset: 'Tersedia',
        lokasi: trx.kepemilikanAset === 'Aset Bersama BEM' ? 'Sekretariat BEM STIT' : trx.kepemilikanAset,
        nilai: trx.nominal,
        peminjam: null
      };
      setAsetList([newAset, ...asetList]);
      addLog(`Dana Kampus cair untuk pengadaan aset "${newAset.nama}" (${unitObj.nama}) & masuk ke Inventaris Aset.`, 'aset');
    } else {
      addLog(`Dana Kampus cair sebesar ${formatRupiah(trx.nominal)} (${trx.deskripsi}) tercatat di Buku Keuangan Program Kerja.`, 'kas');
    }

    showToast('Dana Kampus dicatat sebagai penerimaan di Buku Keuangan Program Kerja. Bendahara kini dapat membayar langsung atau menyalurkan uang muka ke PIC.');
  };

  return (
    <div className="space-y-5">
      {/* Banner Penjelasan Alur Kampus */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-5 rounded-2xl border border-slate-200">
        <div>
          <h3 className="font-bold text-slate-900">Pengajuan Dana ke Kampus STIT (3 Berkas Wajib)</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Alur: <b>1. Usulan Divisi</b> &rarr; <b>2. ACC Ketua/Waketum BEM</b> &rarr; <b>3. Bendahara Cetak 3 Berkas (Proposal, RAB, Form Pengajuan)</b> &rarr; <b>4. Ajukan ke Kampus &rarr; Dana Cair</b>.
          </p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl flex items-center gap-2 shadow-sm"
        >
          <Plus className="w-4 h-4" /> Buat Usulan Pengajuan Dana
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-[11px] uppercase tracking-wider text-slate-500">
                <th className="py-3.5 px-4">Tanggal & Jenis</th>
                <th className="py-3.5 px-4">Keperluan & Alokasi</th>
                <th className="py-3.5 px-4 text-right">Dana Diajukan</th>
                <th className="py-3.5 px-4 text-center">1. ACC Pimpinan BEM</th>
                <th className="py-3.5 px-4 text-center">2. 3 Berkas & Status Kampus</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {pengajuanList.map((item) => {
                const unit = getUnit(item.unitId);
                const linkedPrk = prokerList.find(p => p.id === item.prokerId);

                return (
                  <tr key={item.id} className="hover:bg-slate-50 align-top">
                    <td className="py-4 px-4 whitespace-nowrap">
                      <span className="text-xs text-slate-500 block">{item.tanggal}</span>
                      <span className={`mt-1 inline-block text-[10px] font-bold uppercase px-2 py-0.5 rounded-md ${
                        item.tujuanDana === 'event'
                          ? 'bg-indigo-100 text-indigo-800 border border-indigo-200'
                          : 'bg-teal-100 text-teal-800 border border-teal-200'
                      }`}>
                        {item.tujuanDana === 'event' ? 'Proker / Event' : 'Pengadaan Aset'}
                      </span>
                    </td>

                    <td className="py-4 px-4">
                      <p className="font-bold text-slate-900">{item.deskripsi}</p>
                      <div className="flex flex-wrap items-center gap-2 mt-1">
                        <span className={`text-[10px] px-2 py-0.5 rounded border font-medium ${unit.badge}`}>
                          {unit.nama}
                        </span>
                        {item.tujuanDana === 'event' && linkedPrk && (
                          <span className="text-[11px] font-semibold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded">
                            Proker: {linkedPrk.namaProker}
                          </span>
                        )}
                        {item.tujuanDana === 'aset' && (
                          <span className="text-[11px] font-semibold text-teal-700 bg-teal-50 px-2 py-0.5 rounded border border-teal-200">
                            Kepemilikan: {item.kepemilikanAset}
                          </span>
                        )}
                      </div>
                    </td>

                    <td className="py-4 px-4 text-right font-extrabold text-slate-900 whitespace-nowrap">
                      {formatRupiah(item.nominal)}
                    </td>

                    {/* Kolom 1: Wewenang Ketua/Wakil BEM (Hanya Menyetujui / ACC) */}
                    <td className="py-4 px-4 text-center whitespace-nowrap">
                      {item.approvalKetua === 'approved' ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                          <CheckCircle2 className="w-3.5 h-3.5" /> Disetujui Ketua BEM
                        </span>
                      ) : (role === 'ketua_bem' || role === 'super_admin') ? (
                        <button
                          onClick={() => handleApproveKetua(item)}
                          className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs rounded-lg shadow-sm"
                        >
                          Setujui (ACC Pimpinan)
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-slate-100 text-slate-600">
                          <Clock className="w-3.5 h-3.5" /> Menunggu ACC Ketua
                        </span>
                      )}
                    </td>

                    {/* Kolom 2: 3 Berkas Wajib & Proses ke Kampus oleh Bendahara */}
                    <td className="py-4 px-4 text-center whitespace-nowrap">
                      <div className="flex flex-col items-center gap-1.5 min-w-[200px]">
                        {item.approvalKetua === 'approved' ? (
                          <>
                            <button
                              onClick={() => setBerkasModalTarget({ trx: item, activeDoc: 'proposal' })}
                              className="w-full px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-[11px] rounded-lg inline-flex items-center justify-center gap-1.5"
                            >
                              <FileCheck2 className="w-3.5 h-3.5 text-emerald-400" /> Cetak 3 Berkas Kampus
                            </button>

                            {item.status === 'approved_ketua' && canTreasurer && (
                              <button
                                onClick={() => handleAjukanKeKampus(item)}
                                className="w-full px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[11px] rounded-lg inline-flex items-center justify-center gap-1.5"
                              >
                                <Send className="w-3 h-3" /> Tandai Diajukan ke Kampus
                              </button>
                            )}

                            {item.status === 'submitted_campus' && (
                              <>
                                <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200 w-full">
                                  Berkas Lengkap di Kampus
                                </span>
                                {canTreasurer && (
                                  <button
                                    onClick={() => handleCatatDanaKampusCair(item)}
                                    className="w-full px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] rounded-lg shadow-sm"
                                  >
                                    Catat Dana Kampus Cair
                                  </button>
                                )}
                              </>
                            )}

                            {item.status === 'approved' && (
                              <span className="inline-flex items-center justify-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-50 text-[#96600A] border border-emerald-200 w-full">
                                {item.tujuanDana === 'aset' ? 'Dana Cair & Aset Tercatat' : 'Dana Masuk Program Tercatat'}
                              </span>
                            )}
                          </>
                        ) : (
                          <span className="text-[11px] text-slate-400 italic">Menunggu ACC Ketua BEM dulu</span>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Form Usulan Pengajuan Dana */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-lg text-slate-900">Buat Usulan Pengajuan Dana ke Kampus</h3>
              <button onClick={() => setShowModal(false)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <form onSubmit={handleCreatePengajuan} className="space-y-4 mt-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1.5">Jenis Pengajuan Dana ke Kampus</label>
                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={() => setTujuanDana('event')}
                    className={`py-2.5 px-3 rounded-xl text-xs font-bold border text-center transition ${
                      tujuanDana === 'event'
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    Dana Berdasarkan Proker
                  </button>
                  <button
                    type="button"
                    onClick={() => setTujuanDana('aset')}
                    className={`py-2.5 px-3 rounded-xl text-xs font-bold border text-center transition ${
                      tujuanDana === 'aset'
                        ? 'bg-teal-600 text-white border-teal-600 shadow-sm'
                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    Dana Pengajuan Aset
                  </button>
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Divisi Pengaju</label>
                <select value={unitId} onChange={(e) => setUnitId(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm">
                  {units.map(u => <option key={u.id} value={u.id}>{u.nama}</option>)}
                </select>
              </div>

              {tujuanDana === 'event' && (
                <div className="p-3.5 rounded-xl bg-indigo-50/70 border border-indigo-200 space-y-2">
                  <label className="text-xs font-bold text-indigo-900 block">
                    Pilih Proker (Yang Sudah Memiliki RAB Disetujui)
                  </label>
                  <select value={prokerId} onChange={(e) => setProkerId(e.target.value)} required className="w-full border border-indigo-300 rounded-xl px-3 py-2 text-sm bg-white">
                    {approvedRabProkers.map(p => (
                      <option key={p.id} value={p.id}>{p.namaProker}</option>
                    ))}
                  </select>
                </div>
              )}

              {tujuanDana === 'aset' && (
                <div className="p-3.5 rounded-xl bg-teal-50/70 border border-teal-200 space-y-3">
                  <div>
                    <label className="text-xs font-bold text-teal-900 block mb-1.5">Status Kepemilikan Aset</label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setKepemilikanAset('bersama')}
                        className={`py-2 px-3 rounded-lg text-xs font-bold border ${
                          kepemilikanAset === 'bersama' ? 'bg-teal-700 text-white border-teal-700' : 'bg-white text-slate-700 border-teal-200'
                        }`}
                      >
                        Aset Bersama BEM
                      </button>
                      <button
                        type="button"
                        onClick={() => setKepemilikanAset('divisi')}
                        className={`py-2 px-3 rounded-lg text-xs font-bold border ${
                          kepemilikanAset === 'divisi' ? 'bg-teal-700 text-white border-teal-700' : 'bg-white text-slate-700 border-teal-200'
                        }`}
                      >
                        Aset Khusus Divisi
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-semibold text-teal-900 block mb-1">Nama Barang Aset</label>
                    <input
                      type="text"
                      required
                      placeholder="Contoh: Proyektor / Tripod Kamera"
                      value={namaBarangAset}
                      onChange={(e) => setNamaBarangAset(e.target.value)}
                      className="w-full border border-teal-300 rounded-xl px-3 py-2 text-sm bg-white"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Judul / Uraian Pengajuan ke Kampus</label>
                <input type="text" required placeholder="Jelaskan tujuan pengajuan dana..." value={deskripsi} onChange={(e) => setDeskripsi(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm" />
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Nominal Pengajuan (Rp)</label>
                <input type="number" required min="1000" placeholder="500000" value={nominal} onChange={(e) => setNominal(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm font-bold" />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 text-xs font-semibold text-slate-600">Batal</button>
                <button type="submit" className="px-5 py-2 bg-emerald-600 text-white text-xs font-bold rounded-xl">Kirim ke Ketua BEM untuk ACC</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL CETAK 3 BERKAS WAJIB KE KAMPUS (1. PROPOSAL PROKER/ASET, 2. RINCIAN RAB, 3. FORM PENGAJUAN KETUA & BENDAHARA) */}
      {berkasModalTarget && (() => {
        const { trx, activeDoc } = berkasModalTarget;
        const safeTrx = trx || {};
        const linkedPrk = prokerList.find(p => p && p.id === safeTrx.prokerId) || null;
        const unitObj = getUnit(safeTrx.unitId) || { nama: 'Divisi BEM STIT' };

        return (
          <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-3xl w-full p-6 md:p-8 shadow-2xl max-h-[92vh] overflow-y-auto">
              {/* Top Bar & Switcher 3 Dokumen */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-slate-200 print:hidden">
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    onClick={() => setBerkasModalTarget({ trx, activeDoc: 'proposal' })}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                      activeDoc === 'proposal' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    1. Proposal {trx.tujuanDana === 'event' ? 'Proker' : 'Aset'}
                  </button>
                  <button
                    onClick={() => setBerkasModalTarget({ trx, activeDoc: 'rab' })}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                      activeDoc === 'rab' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    2. Rincian RAB
                  </button>
                  <button
                    onClick={() => setBerkasModalTarget({ trx, activeDoc: 'form' })}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                      activeDoc === 'form' ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    3. Form Pengajuan (Ketua & Bendahara)
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => {
                      printBEMDocument('berkas');
                      showToast('Membuka dialog Cetak / Simpan PDF...');
                    }}
                    className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl inline-flex items-center gap-2"
                  >
                    <Printer className="w-4 h-4 text-emerald-400" /> Cetak Berkas Ini
                  </button>
                  <button onClick={() => setBerkasModalTarget(null)} className="p-2 text-slate-400 hover:text-slate-700">
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* KOP SURAT RESMI BEM STIT */}
              <div id="berkas-print" className="print-target mt-5 p-6 md:p-8 border-2 border-slate-800 rounded-lg bg-white text-slate-900 space-y-5 font-serif">
                <div className="print-kop border-b-2 border-slate-900 pb-3">
                  <img src={LOGO_BEM} alt="Logo BEM STIT" className="print-kop-logo w-[72px] h-[72px] object-contain" />
                  <div className="text-center">
                    <h2 className="text-base md:text-lg font-extrabold uppercase tracking-wide">BADAN EKSEKUTIF MAHASISWA (BEM)</h2>
                    <h3 className="text-sm font-bold uppercase">SEKOLAH TINGGI ILMU TARBIYAH (STIT)</h3>
                    <p className="text-[11px] text-slate-600 mt-0.5 font-sans">
                    {activeDoc === 'proposal' && 'BERKAS 1/3 — PROPOSAL KEGIATAN / PENGADAAN ORGANISASI'}
                    {activeDoc === 'rab' && 'BERKAS 2/3 — RENCANA ANGGARAN BIAYA (RAB)'}
                    {activeDoc === 'form' && 'BERKAS 3/3 — FORMULIR PENGAJUAN PENCAIRAN DANA KE KAMPUS'}
                    </p>
                  </div>
                  <div aria-hidden="true"></div>
                </div>

                {/* ISI DOKUMEN 1: PROPOSAL PROKER / ASET */}
                {activeDoc === 'proposal' && (
                  <div className="space-y-4 font-sans text-xs">
                    <h4 className="font-extrabold text-sm uppercase text-center underline">
                      PROPOSAL {trx.tujuanDana === 'event' ? 'PROGRAM KERJA' : 'PENGADAAN INVENTARIS ASET'}
                    </h4>
                    <div className="space-y-2">
                      <p><b>1. Nama Kegiatan / Pengadaan:</b> {linkedPrk ? linkedPrk.namaProker : trx.deskripsi}</p>
                      <p><b>2. Unit / Divisi Pelaksana:</b> {unitObj.nama}</p>
                      <p><b>3. Penanggung Jawab (PIC):</b> {linkedPrk ? linkedPrk.ketupel : trx.pengaju}</p>
                      <p><b>4. Waktu & Tempat:</b> {linkedPrk ? `${formatJadwalProker(linkedPrk)} di ${linkedPrk.lokasi}` : `${trx.tanggal} — Kampus STIT`}</p>
                      <p><b>5. Latar Belakang & Tujuan:</b></p>
                      <p className="p-3 bg-slate-50 border border-slate-200 rounded leading-relaxed">
                        {linkedPrk?.tujuanProposal || `Mendukung kelancaran operasional dan peningkatan kualitas program kerja ${unitObj.nama} BEM STIT melalui ${trx.deskripsi}.`}
                      </p>
                      <p><b>6. Estimasi Kebutuhan Dana:</b> <span className="font-extrabold">{formatRupiah(trx.nominal)}</span></p>
                    </div>
                  </div>
                )}

                {/* ISI DOKUMEN 2: RINCIAN RAB */}
                {activeDoc === 'rab' && (
                  <div className="space-y-4 font-sans text-xs">
                    <h4 className="font-extrabold text-sm uppercase text-center underline">
                      RENCANA ANGGARAN BIAYA (RAB)
                    </h4>
                    <p><b>Program / Keperluan:</b> {linkedPrk ? linkedPrk.namaProker : trx.deskripsi} ({unitObj.nama})</p>
                    <table className="w-full border-collapse border border-slate-400 text-xs">
                      <thead>
                        <tr className="bg-slate-100">
                          <th className="border border-slate-400 p-2 text-left">No</th>
                          <th className="border border-slate-400 p-2 text-left">Uraian Kebutuhan</th>
                          <th className="border border-slate-400 p-2 text-center">Volume</th>
                          <th className="border border-slate-400 p-2 text-right">Harga Satuan</th>
                          <th className="border border-slate-400 p-2 text-right">Jumlah</th>
                        </tr>
                      </thead>
                      <tbody>
                        {linkedPrk && Array.isArray(linkedPrk.items) && linkedPrk.items.length > 0 ? linkedPrk.items.map((it, idx) => (
                          <tr key={it.id}>
                            <td className="border border-slate-400 p-2 text-center">{idx + 1}</td>
                            <td className="border border-slate-400 p-2">{it.nama} ({it.kategori})</td>
                            <td className="border border-slate-400 p-2 text-center">{it.volume} {it.satuan}</td>
                            <td className="border border-slate-400 p-2 text-right">{formatRupiah(it.harga)}</td>
                            <td className="border border-slate-400 p-2 text-right font-bold">{formatRupiah(it.volume * it.harga)}</td>
                          </tr>
                        )) : (
                          <tr>
                            <td className="border border-slate-400 p-2 text-center">1</td>
                            <td className="border border-slate-400 p-2">{trx.namaBarangAset || trx.deskripsi}</td>
                            <td className="border border-slate-400 p-2 text-center">1 Paket</td>
                            <td className="border border-slate-400 p-2 text-right">{formatRupiah(trx.nominal)}</td>
                            <td className="border border-slate-400 p-2 text-right font-bold">{formatRupiah(trx.nominal)}</td>
                          </tr>
                        )}
                      </tbody>
                      <tfoot>
                        <tr className="bg-slate-100 font-extrabold">
                          <td colSpan="4" className="border border-slate-400 p-2 text-right">TOTAL ANGGARAN DIAJUKAN</td>
                          <td className="border border-slate-400 p-2 text-right">{formatRupiah(trx.nominal)}</td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                )}

                {/* ISI DOKUMEN 3: FORM PENGAJUAN RESMI KETUA & BENDAHARA BEM */}
                {activeDoc === 'form' && (
                  <div className="space-y-4 font-sans text-xs">
                    <h4 className="font-extrabold text-sm uppercase text-center underline">
                      FORMULIR PENGAJUAN DANA KE PIHAK KAMPUS STIT
                    </h4>
                    <div className="grid grid-cols-2 gap-y-2">
                      <div className="text-slate-500">Nomor Surat Pengajuan:</div>
                      <div className="font-bold">BEM-STIT/KEU/{String(trx.id || 'PENGAJUAN').toUpperCase()}</div>
                      <div className="text-slate-500">Tanggal Pengajuan:</div>
                      <div className="font-semibold">{trx.tanggal}</div>
                      <div className="text-slate-500">Divisi / Unit Pengusul:</div>
                      <div className="font-semibold">{unitObj.nama}</div>
                      <div className="text-slate-500">PIC / Penanggung Jawab:</div>
                      <div className="font-semibold">{trx.pengaju}</div>
                      <div className="text-slate-500">Lampiran Kelengkapan:</div>
                      <div className="font-semibold">1. Proposal &nbsp; 2. Rincian RAB</div>
                    </div>

                    <div className="border border-slate-400 rounded p-3.5 bg-slate-50">
                      <p className="text-[11px] uppercase text-slate-500 font-bold">Perihal Pengajuan Dana:</p>
                      <p className="text-sm font-bold text-slate-900 mt-1">{trx.deskripsi}</p>
                      <div className="mt-3 pt-3 border-t border-slate-300 flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-700">Nominal Dana yang Diajukan ke Kampus:</span>
                        <span className="text-lg font-extrabold text-slate-950">{formatRupiah(trx.nominal)}</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* KOLOM PENGESAHAN KETUA BEM & BENDAHARA BEM */}
                <div className="grid grid-cols-2 gap-6 pt-4 text-center text-xs font-sans border-t border-slate-200">
                  <div>
                    <p className="text-slate-600">Menyetujui,</p>
                    <p className="font-bold">Ketua BEM STIT</p>
                    <div className="my-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-50 border border-emerald-300 text-emerald-800 text-[10px] font-bold">
                      <CheckSquare className="w-3 h-3" /> DISETUJUI PIMPINAN BEM
                    </div>
                    <p className="font-bold underline">Abdullah Ibnul Mubarak</p>
                  </div>
                  <div>
                    <p className="text-slate-600">Dibuat & Diverifikasi Oleh,</p>
                    <p className="font-bold">Bendahara BEM STIT</p>
                    <div className="my-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded bg-blue-50 border border-blue-300 text-blue-800 text-[10px] font-bold">
                      <CheckSquare className="w-3 h-3" /> TERVERIFIKASI BENDAHARA
                    </div>
                    <p className="font-bold underline">Rayya Rifkah Falihah</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}

// ============================================================================
// 7. MODUL RAPAT & LIVE QR CODE PRESENSI
// ============================================================================

export default PengajuanDanaView;
