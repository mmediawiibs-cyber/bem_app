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

function KalenderView({ prokerList, setProkerList, units, getUnit, role, onJumpToCreateRab, addLog, showToast }) {
  const [showCreateProker, setShowCreateProker] = useState(false);
  // Filter dan pengurutan daftar proker untuk membantu pimpinan memantau seluruh divisi.
  const [filterJenisProker, setFilterJenisProker] = useState('semua');
  const [filterDivisiProker, setFilterDivisiProker] = useState('semua');
  const [searchProker, setSearchProker] = useState('');
  const [sortProker, setSortProker] = useState('tanggal_terdekat');
  const todayProker = tanggalKeISO(new Date());

  const getAnggaranProker = (proker) => (Array.isArray(proker?.items) ? proker.items : []).reduce(
    (total, item) => total + (Number(item?.volume || 0) * Number(item?.harga || 0)), 0
  );
  const getTanggalTerdekatProker = (proker) => {
    const jadwalMendatang = getTanggalPelaksanaanProker(
      proker, todayProker, getAkhirPelaksanaanProker(proker)
    );
    return jadwalMendatang[0] || '';
  };
  const daftarProkerAman = (Array.isArray(prokerList) ? prokerList : []).filter(proker => proker && typeof proker === 'object');
  const prokerAktifTersaring = daftarProkerAman.filter((proker) => {
    if (proker.isArchived) return false;
    const jenis = proker.jenisPelaksanaan === 'berulang' ? 'berulang' : 'sekali';
    if (filterJenisProker !== 'semua' && jenis !== filterJenisProker) return false;
    if (filterDivisiProker !== 'semua' && proker.unitId !== filterDivisiProker) return false;
    const kataKunci = searchProker.trim().toLocaleLowerCase('id-ID');
    if (kataKunci && !`${proker.namaProker || ''} ${proker.ketupel || ''} ${getUnit(proker.unitId).nama || ''}`.toLocaleLowerCase('id-ID').includes(kataKunci)) return false;
    return true;
  });
  const prokerTersusun = [...prokerAktifTersaring].sort((a, b) => {
    if (sortProker === 'anggaran_terbesar') return getAnggaranProker(b) - getAnggaranProker(a);
    if (sortProker === 'anggaran_terkecil') return getAnggaranProker(a) - getAnggaranProker(b);
    if (sortProker === 'nama_az') return String(a.namaProker || '').localeCompare(String(b.namaProker || ''), 'id');
    const tanggalA = getTanggalTerdekatProker(a);
    const tanggalB = getTanggalTerdekatProker(b);
    // Proker yang masih memiliki jadwal ke depan ditampilkan lebih dahulu.
    if (tanggalA && tanggalB) return tanggalA.localeCompare(tanggalB) || String(a.namaProker || '').localeCompare(String(b.namaProker || ''), 'id');
    if (tanggalA) return -1;
    if (tanggalB) return 1;
    // Untuk proker yang telah selesai, tampilkan yang paling baru selesai lebih dahulu.
    const akhirA = getAkhirPelaksanaanProker(a) || a.tanggalMulai || '';
    const akhirB = getAkhirPelaksanaanProker(b) || b.tanggalMulai || '';
    return akhirB.localeCompare(akhirA) || String(a.namaProker || '').localeCompare(String(b.namaProker || ''), 'id');
  });
  const [namaProker, setNamaProker] = useState('');
  const [unitId, setUnitId] = useState('u-psdm');
  const [ketupel, setKetupel] = useState('Balqis Zerlinda Ciputri');
  const [jenisPelaksanaan, setJenisPelaksanaan] = useState('sekali');
  const [tanggalMulai, setTanggalMulai] = useState('2027-01-15');
  const [tanggalSelesai, setTanggalSelesai] = useState('2027-01-15');
  const [polaBerulang, setPolaBerulang] = useState('pekanan');
  const [hariPekan, setHariPekan] = useState('5');
  const [tanggalBulanan, setTanggalBulanan] = useState('15');
  const [tanggalAkhirBerulang, setTanggalAkhirBerulang] = useState('');
  const [lokasi, setLokasi] = useState('Aula Kampus STIT');
  const [deskripsi, setDeskripsi] = useState('');
  const [tujuanProposal, setTujuanProposal] = useState('');

  const handleCreateProker = (e) => {
    e.preventDefault();
    if (!namaProker) return;
    const tanggalAkhir = jenisPelaksanaan === 'berulang' ? tanggalAkhirBerulang : tanggalSelesai;
    if (!tanggalMulai || !tanggalAkhir || tanggalAkhir < tanggalMulai) {
      showToast('Periksa tanggal: tanggal akhir harus sama dengan atau setelah tanggal mulai.');
      return;
    }
    const unitObj = getUnit(unitId);
    const newPrk = {
      id: `prk-${Date.now()}`,
      namaProker,
      unitId,
      ketupel,
      jenisPelaksanaan,
      tanggalMulai,
      tanggalSelesai: jenisPelaksanaan === 'sekali' ? tanggalSelesai : '',
      polaBerulang: jenisPelaksanaan === 'berulang' ? polaBerulang : '',
      hariPekan: jenisPelaksanaan === 'berulang' && polaBerulang === 'pekanan' ? Number(hariPekan) : null,
      tanggalBulanan: jenisPelaksanaan === 'berulang' && polaBerulang === 'bulanan' ? Number(tanggalBulanan) : null,
      tanggalAkhirBerulang: jenisPelaksanaan === 'berulang' ? tanggalAkhirBerulang : '',
      lokasi,
      deskripsi,
      tujuanProposal: tujuanProposal || deskripsi,
      statusProker: 'submitted',
      rabStatus: 'none',
      lampiranNama: '',
      items: [],
      lpj: null,
      evaluasi: '',
      isArchived: false
    };
    if (!getTanggalPelaksanaanProker(newPrk).length) {
      showToast('Tidak ada jadwal yang cocok dalam rentang tanggal tersebut. Periksa pola dan rentang pelaksanaan.');
      return;
    }
    setProkerList([newPrk, ...prokerList]);
    addLog(`${unitObj.nama} mengajukan Proposal Proker "${namaProker}" (${formatJadwalProker(newPrk)}).`, 'proker');
    setShowCreateProker(false);
    setNamaProker('');
    setDeskripsi('');
    setTujuanProposal('');
    setJenisPelaksanaan('sekali');
    setTanggalSelesai(tanggalMulai);
    setTanggalAkhirBerulang('');
    showToast('Usulan Proker & Proposal berhasil dibuat! Menunggu ACC Ketua/Wakil BEM.');
  };

  const handleApproveProker = (prk) => {
    setProkerList(prokerList.map(p => p.id === prk.id ? { ...p, statusProker: 'approved' } : p));
    addLog(`Pimpinan BEM menyetujui Proker "${prk.namaProker}". Divisi kini dapat membuat RAB.`, 'proker');
    showToast('Proker disetujui! Tombol "Buat RAB Proker" kini aktif.');
  };

  const handleDeleteProker = (prk) => {
    setProkerList(prokerList.filter(p => p.id !== prk.id));
    addLog(`Proker "${prk.namaProker}" dihapus.`, 'proker');
    showToast('Proker berhasil dihapus.');
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200">
        <div>
          <h3 className="font-bold text-slate-900">Proposal & Jadwal Program Kerja Divisi</h3>
          <p className="text-xs text-slate-500">
            Urutan: <b>1. Input Proposal Proker</b> &rarr; <b>2. ACC Ketua/Wakil BEM</b> &rarr; <b>3. Klik "Buat RAB Proker"</b>.
          </p>
        </div>
        {(role === 'kadiv' || role === 'super_admin' || role === 'ketua_bem') && (
          <button
            onClick={() => setShowCreateProker(true)}
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-xl flex items-center gap-2 shadow-sm"
          >
            <Plus className="w-4 h-4" /> Ajukan Proposal & Proker Baru
          </button>
        )}
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h4 className="text-sm font-extrabold text-[#03224A]">Filter & Urutkan Program Kerja</h4>
            <p className="text-[11px] text-slate-500">Pimpinan dapat memantau proker seluruh divisi berdasarkan jenis pelaksanaan, jadwal, dan anggaran.</p>
          </div>
          <span className="text-[11px] font-bold rounded-full bg-blue-50 text-[#005ACF] px-3 py-1.5">{prokerTersusun.length} dari {daftarProkerAman.filter(p => !p.isArchived).length} proker</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-2.5">
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Jenis Pelaksanaan</label>
            <select value={filterJenisProker} onChange={e => setFilterJenisProker(e.target.value)} className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-xs bg-white text-slate-700 focus:outline-none focus:border-[#005ACF]">
              <option value="semua">Semua jenis</option>
              <option value="sekali">Sekali</option>
              <option value="berulang">Berulang</option>
            </select>
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Divisi Terkait</label>
            <select value={filterDivisiProker} onChange={e => setFilterDivisiProker(e.target.value)} className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-xs bg-white text-slate-700 focus:outline-none focus:border-[#005ACF]">
              <option value="semua">Semua divisi</option>
              {units.map(unit => <option key={unit.id} value={unit.id}>{unit.nama}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Urutkan Daftar</label>
            <select value={sortProker} onChange={e => setSortProker(e.target.value)} className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-xs bg-white text-slate-700 focus:outline-none focus:border-[#005ACF]">
              <option value="tanggal_terdekat">Tanggal pelaksanaan terdekat</option>
              <option value="anggaran_terbesar">Anggaran terbesar</option>
              <option value="anggaran_terkecil">Anggaran terkecil</option>
              <option value="nama_az">Nama proker A–Z</option>
            </select>
          </div>
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Cari Proker / PIC</label>
            <input type="search" value={searchProker} onChange={e => setSearchProker(e.target.value)} placeholder="Nama kegiatan atau PIC..." className="w-full border border-slate-200 rounded-xl px-3 py-2.5 text-xs bg-white text-slate-700 focus:outline-none focus:border-[#005ACF]" />
          </div>
        </div>
        {(filterJenisProker !== 'semua' || filterDivisiProker !== 'semua' || searchProker || sortProker !== 'tanggal_terdekat') && (
          <div className="flex justify-end">
            <button type="button" onClick={() => { setFilterJenisProker('semua'); setFilterDivisiProker('semua'); setSearchProker(''); setSortProker('tanggal_terdekat'); }} className="text-[11px] font-bold text-[#005ACF] hover:underline">Reset filter</button>
          </div>
        )}
      </div>

      {prokerTersusun.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-slate-300 p-10 text-center">
          <CalendarIcon className="w-8 h-8 mx-auto text-slate-300 mb-2" />
          <p className="text-sm font-bold text-slate-700">Tidak ada program kerja yang sesuai</p>
          <p className="text-xs text-slate-500 mt-1">Ubah kata kunci atau reset filter untuk melihat daftar proker lainnya.</p>
          <button type="button" onClick={() => { setFilterJenisProker('semua'); setFilterDivisiProker('semua'); setSearchProker(''); setSortProker('tanggal_terdekat'); }} className="mt-3 text-xs font-bold text-[#005ACF]">Tampilkan semua proker</button>
        </div>
      ) : (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {prokerTersusun.map((prk) => {
          const unit = getUnit(prk.unitId);
          const totalAnggaran = getAnggaranProker(prk);
          const tanggalBerikutnya = getTanggalTerdekatProker(prk);
          return (
            <div key={prk.id} className="bg-white rounded-[22px] border border-slate-200/80 p-5 md:p-6 shadow-[0_8px_30px_rgba(15,23,42,0.045)] flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-start justify-between gap-2 mb-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className={`text-[10px] px-2.5 py-0.5 rounded-lg border font-semibold ${unit.badge}`}>{unit.nama}</span>
                    <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                      prk.statusProker === 'approved' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {prk.statusProker === 'approved' ? 'Proker Disetujui' : 'Menunggu ACC Proker'}
                    </span>
                  </div>
                  {(role === 'super_admin' || role === 'ketua_bem' || role === 'kadiv') && (
                    <button onClick={() => handleDeleteProker(prk)} className="p-1.5 text-rose-600 hover:bg-rose-50 border border-rose-200 rounded-lg">
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                <h4 className="font-bold text-slate-900 text-base">{prk.namaProker}</h4>
                <p className="text-xs text-slate-500 mt-1">
                  PIC: <b>{prk.ketupel}</b> • Jadwal: <b>{formatJadwalProker(prk)}</b> • {prk.lokasi}
                </p>
                <div className="flex flex-wrap items-center gap-2 mt-2 text-[10px]">
                  <span className="inline-flex items-center gap-1 rounded-lg bg-blue-50 text-[#03224A] border border-blue-100 px-2 py-1 font-semibold">
                    {prk.jenisPelaksanaan === 'berulang' ? 'Berulang' : 'Sekali'}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-lg bg-amber-50 text-amber-800 border border-amber-100 px-2 py-1 font-semibold">
                    Anggaran RAB: {totalAnggaran > 0 ? formatRupiah(totalAnggaran) : 'Belum disusun'}
                  </span>
                  {tanggalBerikutnya && <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 text-emerald-800 border border-emerald-100 px-2 py-1 font-semibold">Berikutnya: {formatTanggalProker(tanggalBerikutnya)}</span>}
                </div>
                <p className="text-xs text-slate-600 mt-2 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                  {prk.tujuanProposal || prk.deskripsi}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100">
                {prk.statusProker === 'submitted' && (role === 'ketua_bem' || role === 'super_admin') && (
                  <button
                    onClick={() => handleApproveProker(prk)}
                    className="w-full py-2 px-3 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl"
                  >
                    Setujui (ACC) Proposal Proker Ini
                  </button>
                )}

                {prk.statusProker === 'approved' && prk.rabStatus === 'none' && (
                  <button
                    onClick={() => onJumpToCreateRab(prk.id)}
                    className="w-full py-2 px-3 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl flex items-center justify-center gap-1.5"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5" /> Buat RAB Proker (Sync ke Menu RAB)
                  </button>
                )}

                {prk.rabStatus !== 'none' && (
                  <div className="w-full flex items-center justify-between text-xs">
                    <span className="text-slate-500">Status RAB:</span>
                    <span className={`font-bold px-2.5 py-1 rounded-full ${
                      prk.rabStatus === 'approved' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {prk.rabStatus === 'approved' ? 'RAB Disetujui' : 'RAB Menunggu Review'}
                    </span>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
      )}

      {/* Modal Ajukan Proker Baru */}
      {showCreateProker && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <h3 className="font-bold text-lg text-slate-900">Ajukan Proposal & Program Kerja Baru</h3>
              <button onClick={() => setShowCreateProker(false)}><X className="w-5 h-5 text-slate-400" /></button>
            </div>
            <form onSubmit={handleCreateProker} className="space-y-4 mt-4">
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Nama Program Kerja</label>
                <input type="text" required placeholder="Contoh: Seminar Nasional Pendidikan Islam" value={namaProker} onChange={e => setNamaProker(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Divisi Pelaksana</label>
                  <select value={unitId} onChange={e => setUnitId(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm">
                    {units.map(u => <option key={u.id} value={u.id}>{u.nama}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 block mb-1">Nama Ketua Pelaksana (PIC)</label>
                  <input type="text" required value={ketupel} onChange={e => setKetupel(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm" />
                </div>
              </div>
              <div className="space-y-3 rounded-xl border border-blue-100 bg-blue-50/50 p-3">
                <div>
                  <label className="text-xs font-bold text-slate-800 block mb-2">Jenis Pelaksanaan Program Kerja</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button type="button" onClick={() => setJenisPelaksanaan('sekali')} className={`rounded-xl border px-3 py-2.5 text-left transition ${jenisPelaksanaan === 'sekali' ? 'border-[#005ACF] bg-white text-[#03224A] shadow-sm' : 'border-slate-200 bg-slate-50 text-slate-600'}`}>
                      <span className="block text-xs font-bold">Sekali</span>
                      <span className="block text-[10px] mt-0.5 opacity-75">Satu hari atau beberapa hari berturut-turut</span>
                    </button>
                    <button type="button" onClick={() => setJenisPelaksanaan('berulang')} className={`rounded-xl border px-3 py-2.5 text-left transition ${jenisPelaksanaan === 'berulang' ? 'border-[#005ACF] bg-white text-[#03224A] shadow-sm' : 'border-slate-200 bg-slate-50 text-slate-600'}`}>
                      <span className="block text-xs font-bold">Berulang</span>
                      <span className="block text-[10px] mt-0.5 opacity-75">Dilaksanakan berkala dalam satu periode</span>
                    </button>
                  </div>
                </div>

                {jenisPelaksanaan === 'sekali' ? (
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="text-xs font-semibold text-slate-700 block mb-1">Tanggal Mulai</label>
                      <input type="date" required value={tanggalMulai} onChange={e => { setTanggalMulai(e.target.value); if (tanggalSelesai < e.target.value) setTanggalSelesai(e.target.value); }} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm bg-white" />
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-700 block mb-1">Tanggal Selesai</label>
                      <input type="date" required min={tanggalMulai} value={tanggalSelesai} onChange={e => setTanggalSelesai(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm bg-white" />
                    </div>
                    <p className="col-span-2 text-[10px] text-slate-500">Untuk kegiatan satu hari, isi tanggal mulai dan selesai dengan tanggal yang sama. Untuk kegiatan beberapa hari, isi tanggal selesai sesuai hari terakhir.</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-xs font-semibold text-slate-700 block mb-1">Mulai Periode</label>
                        <input type="date" required value={tanggalMulai} onChange={e => setTanggalMulai(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm bg-white" />
                      </div>
                      <div>
                        <label className="text-xs font-semibold text-slate-700 block mb-1">Akhir Periode</label>
                        <input type="date" required min={tanggalMulai} value={tanggalAkhirBerulang} onChange={e => setTanggalAkhirBerulang(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm bg-white" />
                      </div>
                    </div>
                    <div>
                      <label className="text-xs font-semibold text-slate-700 block mb-1">Pola Pengulangan</label>
                      <select value={polaBerulang} onChange={e => setPolaBerulang(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm bg-white">
                        <option value="pekanan">Pekanan (setiap minggu)</option>
                        <option value="bulanan">Bulanan (setiap bulan)</option>
                      </select>
                    </div>
                    {polaBerulang === 'pekanan' ? (
                      <div>
                        <label className="text-xs font-semibold text-slate-700 block mb-1">Dilaksanakan Setiap Hari</label>
                        <select value={hariPekan} onChange={e => setHariPekan(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm bg-white">
                          {NAMA_HARI_PROKER.map((hari, index) => <option key={hari} value={index}>{hari}</option>)}
                        </select>
                      </div>
                    ) : (
                      <div>
                        <label className="text-xs font-semibold text-slate-700 block mb-1">Tanggal Berulang Setiap Bulan</label>
                        <select value={tanggalBulanan} onChange={e => setTanggalBulanan(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm bg-white">
                          {Array.from({ length: 31 }, (_, index) => index + 1).map(hari => <option key={hari} value={hari}>Tanggal {hari}</option>)}
                        </select>
                      </div>
                    )}
                    <p className="text-[10px] leading-relaxed text-slate-500">Kalender akan membuat jadwal otomatis sesuai pola dalam periode yang dipilih. Jika tanggal bulanan tidak tersedia pada suatu bulan (misalnya tanggal 31), sistem menggunakan hari terakhir bulan tersebut.</p>
                  </div>
                )}
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Lokasi Kegiatan</label>
                <input type="text" required value={lokasi} onChange={e => setLokasi(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm" />
              </div>
              <div>
                <label className="text-xs font-semibold text-slate-700 block mb-1">Latar Belakang & Tujuan Proposal</label>
                <textarea rows="3" required placeholder="Tuliskan ringkasan proposal kegiatan untuk dicetak ke Kampus..." value={tujuanProposal} onChange={e => setTujuanProposal(e.target.value)} className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm" />
              </div>
              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button type="button" onClick={() => setShowCreateProker(false)} className="px-4 py-2 text-xs font-semibold text-slate-600">Batal</button>
                <button type="submit" className="px-5 py-2 bg-indigo-600 text-white text-xs font-bold rounded-xl">Simpan & Kirim Proposal</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 3. MODUL RAB PROKER DIVISI, LPJ (SAAT ACARA SELESAI/BERLALU), & EVALUASI
// ============================================================================

export default KalenderView;
