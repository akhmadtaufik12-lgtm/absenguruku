import React, { useState, useMemo } from 'react';
import { AppSettings, PiketRecord, SchoolType, PiketStatus } from '../../types';
import { StorageService } from '../../services/storageService';
import { SignaturePad } from '../SignaturePad';
import { PhotoCapture } from '../PhotoCapture';
import {
  ShieldAlert,
  PlusCircle,
  Calendar,
  Clock,
  UserCheck,
  AlertTriangle,
  Users,
  Trash2,
  CheckCircle,
  X,
  Search,
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface PiketTabProps {
  settings: AppSettings;
  activeSchool: SchoolType;
  piketRecords: PiketRecord[];
  onRefresh: () => void;
}

export const PiketTab: React.FC<PiketTabProps> = ({
  settings,
  activeSchool,
  piketRecords,
  onRefresh,
}) => {
  const [showForm, setShowForm] = useState(false);

  // Form State
  const initialSchool = activeSchool === 'ALL' ? 'MTS' : activeSchool;
  const [sekolah, setSekolah] = useState<'MTS' | 'SMK'>(initialSchool);
  const [tanggal, setTanggal] = useState<string>(new Date().toISOString().split('T')[0]);
  const [namaGuru, setNamaGuru] = useState<string>('');
  const [status, setStatus] = useState<PiketStatus>('HADIR');
  const [namaPengganti, setNamaPengganti] = useState<string>('');
  const [waktuAbsen, setWaktuAbsen] = useState<string>('06:45 WIB');
  const [waktuPulang, setWaktuPulang] = useState<string>('14:00 WIB');
  const [siswaTerlambatCount, setSiswaTerlambatCount] = useState<number>(0);
  const [guruTidakHadirCount, setGuruTidakHadirCount] = useState<number>(0);
  const [catatanPiket, setCatatanPiket] = useState<string>('');
  const [fotoBuktiUrl, setFotoBuktiUrl] = useState<string | undefined>(undefined);
  const [tandaTanganUrl, setTandaTanganUrl] = useState<string | undefined>(undefined);

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterDate, setFilterDate] = useState<string>('');

  const availableTeachers = useMemo(() => {
    return settings.masterGuru.filter(
      (g) => g.aktif && (g.sekolah === sekolah || g.sekolah === 'KEDUANYA')
    );
  }, [settings.masterGuru, sekolah]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!namaGuru || !catatanPiket) {
      alert('Mohon lengkapi Nama Guru Piket dan Uraian Catatan/Laporan Piket.');
      return;
    }

    const now = new Date();
    const waktuInput = now.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });

    StorageService.addPiketRecord({
      sekolah,
      tanggal,
      waktuInput,
      namaGuru,
      status,
      namaPengganti: status === 'DIGANTIKAN' ? namaPengganti : undefined,
      waktuAbsen,
      waktuPulang,
      catatanPiket,
      siswaTerlambatCount,
      guruTidakHadirCount,
      fotoBuktiUrl,
      tandaTanganUrl,
    });

    try {
      confetti({
        particleCount: 60,
        spread: 55,
        origin: { y: 0.7 },
      });
    } catch {
      // ignore
    }

    alert('✅ Laporan absensi guru piket berhasil disimpan!');
    setShowForm(false);
    resetForm();
    onRefresh();
  };

  const resetForm = () => {
    setNamaGuru('');
    setStatus('HADIR');
    setNamaPengganti('');
    setCatatanPiket('');
    setSiswaTerlambatCount(0);
    setGuruTidakHadirCount(0);
    setFotoBuktiUrl(undefined);
    setTandaTanganUrl(undefined);
  };

  const handleDelete = (id: string) => {
    if (confirm('Hapus catatan piket ini?')) {
      StorageService.deletePiketRecord(id);
      onRefresh();
    }
  };

  const filteredRecords = useMemo(() => {
    return piketRecords.filter((rec) => {
      if (activeSchool !== 'ALL' && rec.sekolah !== activeSchool) return false;
      if (filterDate && rec.tanggal !== filterDate) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        const matchGuru = rec.namaGuru.toLowerCase().includes(q);
        const matchCatatan = rec.catatanPiket.toLowerCase().includes(q);
        if (!matchGuru && !matchCatatan) return false;
      }
      return true;
    });
  }, [piketRecords, activeSchool, filterDate, searchQuery]);

  const stats = useMemo(() => {
    const list =
      activeSchool === 'ALL'
        ? piketRecords
        : piketRecords.filter((r) => r.sekolah === activeSchool);

    const totalPiket = list.length;
    const totalTerlambat = list.reduce((acc, curr) => acc + (curr.siswaTerlambatCount || 0), 0);
    const totalGuruTidakHadir = list.reduce(
      (acc, curr) => acc + (curr.guruTidakHadirCount || 0),
      0
    );

    return { totalPiket, totalTerlambat, totalGuruTidakHadir };
  }, [piketRecords, activeSchool]);

  return (
    <div id="piket-tab-container" className="space-y-6">
      
      {/* Micro KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="card p-5">
          <div className="flex items-center justify-between label mb-1">
            <span>Catatan Piket</span>
            <ShieldAlert className="w-4 h-4 text-[#E58D64]" />
          </div>
          <div className="text-2xl sm:text-3xl font-bold font-['Space_Grotesk'] text-[#F8F7F4]">{stats.totalPiket}</div>
          <div className="text-[11px] text-[#F8F7F4]/50 mt-1">Laporan harian terekam</div>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between label mb-1">
            <span>Siswa Terlambat</span>
            <AlertTriangle className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-bold font-['Space_Grotesk'] text-amber-400">{stats.totalTerlambat} Siswa</div>
          <div className="text-[11px] text-[#F8F7F4]/50 mt-1">Diberikan pembinaan</div>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between label mb-1">
            <span>Guru Tidak Hadir</span>
            <Users className="w-4 h-4 text-rose-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-bold font-['Space_Grotesk'] text-rose-400">{stats.totalGuruTidakHadir} Kelas</div>
          <div className="text-[11px] text-[#F8F7F4]/50 mt-1">Ditangani guru piket/badal</div>
        </div>
      </div>

      {/* Action Header Card */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 card p-5">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold font-['Space_Grotesk'] text-[#F8F7F4]">
              Presensi & Buku Jurnal Piket Harian
            </h2>
            <span className="text-xs font-bold font-['Space_Grotesk'] text-[#E58D64] bg-[#E58D64]/10 border border-[#E58D64]/20 px-2 py-0.5 rounded">
              {filteredRecords.length} Laporan
            </span>
          </div>
          <p className="text-xs text-[#F8F7F4]/60 mt-0.5">
            Mencatat kedisiplinan gerbang, siswa terlambat, kelancaran KBM, dan pengawasan ketertiban sekolah.
          </p>
        </div>

        <button
          id="btn-tambah-piket"
          type="button"
          onClick={() => {
            setShowForm(!showForm);
            if (!showForm && activeSchool !== 'ALL') setSekolah(activeSchool);
          }}
          className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-[6px] font-bold font-['Space_Grotesk'] text-xs sm:text-sm shadow-xs transition cursor-pointer ${
            showForm
              ? 'bg-white/10 hover:bg-white/20 text-[#F8F7F4]'
              : 'bg-[#E58D64] hover:bg-[#d47c54] text-[#111113]'
          }`}
        >
          {showForm ? (
            <>
              <X className="w-4 h-4" />
              <span>Tutup Formulir</span>
            </>
          ) : (
            <>
              <PlusCircle className="w-4 h-4" />
              <span>+ Absen Piket Baru</span>
            </>
          )}
        </button>
      </div>

      {/* FORM INPUT PIKET */}
      {showForm && (
        <div className="card p-5 sm:p-6 border-[#E58D64]/40 animate-in fade-in slide-in-from-top-4 duration-150">
          <div className="border-b border-white/10 pb-3 mb-5 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold font-['Space_Grotesk'] text-[#F8F7F4] flex items-center gap-2">
                <span className="text-[#E58D64]">🛡️</span>
                <span>Formulir Jurnal & Absensi Guru Piket</span>
              </h3>
              <p className="text-xs text-[#F8F7F4]/60 mt-0.5">Isi rincian pengawasan dan kejadian piket hari ini.</p>
            </div>
            <button type="button" onClick={() => setShowForm(false)} className="text-[#F8F7F4]/50 hover:text-[#F8F7F4] p-1 cursor-pointer">
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#F8F7F4]/80 mb-1 font-['Space_Grotesk']">
                  Lembaga / Sekolah <span className="text-[#E58D64]">*</span>
                </label>
                <select
                  value={sekolah}
                  onChange={(e) => {
                    setSekolah(e.target.value as 'MTS' | 'SMK');
                    setNamaGuru('');
                  }}
                  className="w-full text-xs font-semibold px-3 py-2 border border-white/15 rounded-[6px] bg-[#141416] text-[#F8F7F4] focus:border-[#E58D64] outline-hidden"
                >
                  <option value="MTS">MTs Manba'ul Islam</option>
                  <option value="SMK">SMK YAK 1</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#F8F7F4]/80 mb-1 font-['Space_Grotesk']">
                  Tanggal Tugas Piket <span className="text-[#E58D64]">*</span>
                </label>
                <input
                  type="date"
                  value={tanggal}
                  onChange={(e) => setTanggal(e.target.value)}
                  className="w-full text-xs font-medium px-3 py-2 border border-white/15 rounded-[6px] bg-[#141416] text-[#F8F7F4] focus:border-[#E58D64] outline-hidden"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#F8F7F4]/80 mb-1 font-['Space_Grotesk']">
                  Status Petugas Piket <span className="text-[#E58D64]">*</span>
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as PiketStatus)}
                  className="w-full text-xs font-bold px-3 py-2 border border-white/15 rounded-[6px] bg-[#141416] text-[#F8F7F4] focus:border-[#E58D64] outline-hidden"
                >
                  <option value="HADIR">Hadir Bertugas</option>
                  <option value="IZIN">Izin</option>
                  <option value="SAKIT">Sakit</option>
                  <option value="DIGANTIKAN">Digantikan Guru Lain</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#F8F7F4]/80 mb-1 font-['Space_Grotesk']">
                  Nama Guru Piket <span className="text-[#E58D64]">*</span>
                </label>
                <input
                  type="text"
                  list="piket-teacher-suggestions"
                  value={namaGuru}
                  onChange={(e) => setNamaGuru(e.target.value)}
                  placeholder="Ketik atau pilih nama guru piket..."
                  className="w-full text-xs font-medium px-3 py-2 border border-white/15 rounded-[6px] bg-[#141416] text-[#F8F7F4] placeholder:text-[#F8F7F4]/30 focus:border-[#E58D64] outline-hidden"
                  required
                />
                <datalist id="piket-teacher-suggestions">
                  {availableTeachers.map((t) => (
                    <option key={t.id} value={t.nama} />
                  ))}
                </datalist>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#F8F7F4]/80 mb-1 font-['Space_Grotesk']">
                  Waktu Kedatangan / Mulai Piket
                </label>
                <input
                  type="text"
                  value={waktuAbsen}
                  onChange={(e) => setWaktuAbsen(e.target.value)}
                  placeholder="Contoh: 06:40 WIB"
                  className="w-full text-xs px-3 py-2 border border-white/15 rounded-[6px] bg-[#141416] text-[#F8F7F4] placeholder:text-[#F8F7F4]/30 focus:border-[#E58D64] outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#F8F7F4]/80 mb-1 font-['Space_Grotesk']">
                  Waktu Selesai / Kepulangan
                </label>
                <input
                  type="text"
                  value={waktuPulang}
                  onChange={(e) => setWaktuPulang(e.target.value)}
                  placeholder="Contoh: 14:00 WIB"
                  className="w-full text-xs px-3 py-2 border border-white/15 rounded-[6px] bg-[#141416] text-[#F8F7F4] placeholder:text-[#F8F7F4]/30 focus:border-[#E58D64] outline-hidden"
                />
              </div>
            </div>

            {status === 'DIGANTIKAN' && (
              <div className="p-3 bg-[#141416] border border-purple-500/40 rounded-[6px]">
                <label className="block text-xs font-bold text-purple-300 mb-1 font-['Space_Grotesk']">
                  Nama Guru Pengganti Piket <span className="text-[#E58D64]">*</span>
                </label>
                <input
                  type="text"
                  value={namaPengganti}
                  onChange={(e) => setNamaPengganti(e.target.value)}
                  placeholder="Masukkan nama guru pengganti tugas piket..."
                  className="w-full text-xs px-3 py-2 border border-purple-400/30 rounded-[4px] bg-[#1A1A1C] text-[#F8F7F4] outline-hidden"
                  required
                />
              </div>
            )}

            {/* Quick Counters: Siswa Terlambat & Guru Tidak Hadir */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#141416] p-4 rounded-[6px] border border-white/10">
              <div>
                <label className="block text-xs font-bold text-[#F8F7F4]/80 mb-1 font-['Space_Grotesk']">
                  Jumlah Siswa Terlambat (Orang)
                </label>
                <input
                  type="number"
                  min="0"
                  value={siswaTerlambatCount}
                  onChange={(e) => setSiswaTerlambatCount(parseInt(e.target.value) || 0)}
                  className="w-full text-sm font-bold text-amber-400 p-2 border border-white/15 rounded-[4px] bg-[#1A1A1C] outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#F8F7F4]/80 mb-1 font-['Space_Grotesk']">
                  Jumlah Guru Tidak Hadir / Kelas Kosong (Rombel)
                </label>
                <input
                  type="number"
                  min="0"
                  value={guruTidakHadirCount}
                  onChange={(e) => setGuruTidakHadirCount(parseInt(e.target.value) || 0)}
                  className="w-full text-sm font-bold text-rose-400 p-2 border border-white/15 rounded-[4px] bg-[#1A1A1C] outline-hidden"
                />
              </div>
            </div>

            {/* Catatan Piket */}
            <div>
              <label className="block text-xs font-bold text-[#F8F7F4]/80 mb-1 font-['Space_Grotesk']">
                Laporan & Catatan Kejadian Harian Piket <span className="text-[#E58D64]">*</span>
              </label>
              <textarea
                rows={3}
                value={catatanPiket}
                onChange={(e) => setCatatanPiket(e.target.value)}
                placeholder="Tuliskan laporan kedisiplinan gerbang, penanganan siswa terlambat, izin keluar sekolah, kebersihan, atau kejadian penting lainnya..."
                className="w-full text-xs p-3 border border-white/15 rounded-[6px] bg-[#141416] text-[#F8F7F4] placeholder:text-[#F8F7F4]/30 focus:border-[#E58D64] outline-hidden font-medium"
                required
              />
            </div>

            {/* TTD & Foto */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
              <SignaturePad
                label="Tanda Tangan Guru Piket"
                initialValue={tandaTanganUrl}
                onSave={(url) => setTandaTanganUrl(url)}
                onClear={() => setTandaTanganUrl(undefined)}
              />

              <PhotoCapture
                label="Foto Dokumentasi Piket (Gerbang / Situasi)"
                initialPhotoUrl={fotoBuktiUrl}
                onPhotoSelected={(url) => setFotoBuktiUrl(url)}
                onPhotoCleared={() => setFotoBuktiUrl(undefined)}
              />
            </div>

            <div className="flex justify-end gap-3 pt-3 border-t border-white/10">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-4 py-2.5 text-xs font-semibold text-[#F8F7F4]/70 bg-[#1A1A1C] hover:bg-white/5 rounded-[6px] transition cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-6 py-2.5 text-xs sm:text-sm font-bold font-['Space_Grotesk'] text-[#111113] bg-[#E58D64] hover:bg-[#d47c54] rounded-[6px] shadow-sm flex items-center gap-2 transition cursor-pointer"
              >
                <CheckCircle className="w-4 h-4" />
                <span>Simpan Laporan Piket</span>
              </button>
            </div>

          </form>
        </div>
      )}

      {/* FILTER CONTROLS */}
      <div className="card p-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#F8F7F4]/40 absolute left-3.5 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari guru piket atau isi laporan..."
              className="w-full text-xs pl-10 pr-3 py-2.5 border border-white/15 rounded-[6px] bg-[#141416] text-[#F8F7F4] placeholder:text-[#F8F7F4]/40 focus:border-[#E58D64] outline-hidden font-medium"
            />
          </div>

          <div className="relative">
            <Calendar className="w-4 h-4 text-[#F8F7F4]/40 absolute left-3.5 top-3" />
            <input
              type="date"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              className="w-full text-xs pl-10 pr-3 py-2.5 border border-white/15 rounded-[6px] bg-[#141416] text-[#F8F7F4] focus:border-[#E58D64] outline-hidden font-medium"
            />
          </div>
        </div>
      </div>

      {/* PIKET LIST */}
      {filteredRecords.length === 0 ? (
        <div className="card p-12 text-center border-dashed border-white/20">
          <ShieldAlert className="w-10 h-10 text-[#F8F7F4]/30 mx-auto mb-3" />
          <h3 className="text-base font-bold font-['Space_Grotesk'] text-[#F8F7F4]">Belum Ada Catatan Piket</h3>
          <p className="text-xs text-[#F8F7F4]/50 max-w-md mx-auto mt-1">Silakan klik "+ Absen Piket Baru" untuk memulai.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredRecords.map((record) => {
            const isMts = record.sekolah === 'MTS';
            return (
              <div
                key={record.id}
                className="card p-5 sm:p-6 hover:border-[#E58D64]/50 transition-all space-y-4"
              >
                <div className="flex items-center justify-between border-b border-white/10 pb-3">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span
                      className={`text-[10px] font-bold font-['Space_Grotesk'] uppercase tracking-wider px-2 py-0.5 rounded ${
                        isMts
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          : 'bg-sky-500/10 text-sky-400 border border-sky-500/20'
                      }`}
                    >
                      {isMts ? "MTs Manba'ul Islam" : 'SMK YAK 1'}
                    </span>
                    <span className="text-xs font-semibold text-[#F8F7F4] flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#F8F7F4]/40" />
                      {record.tanggal}
                    </span>
                    <span className="text-xs text-[#F8F7F4]/50 font-medium">
                      ({record.waktuAbsen} - {record.waktuPulang || 'Selesai'})
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[10px] font-bold font-['Space_Grotesk'] uppercase tracking-wider px-2 py-0.5 rounded ${
                        record.status === 'HADIR'
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                      }`}
                    >
                      {record.status === 'HADIR'
                        ? 'Hadir Bertugas'
                        : record.status === 'DIGANTIKAN'
                        ? `Digantikan (${record.namaPengganti})`
                        : record.status}
                    </span>

                    <button
                      type="button"
                      onClick={() => handleDelete(record.id)}
                      className="p-1.5 text-[#F8F7F4]/40 hover:text-rose-400 transition cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="label">Petugas Piket</div>
                  <div className="text-sm font-bold font-['Space_Grotesk'] text-[#F8F7F4]">{record.namaGuru}</div>
                  <p className="text-xs text-[#F8F7F4]/80 font-medium leading-relaxed">
                    {record.catatanPiket}
                  </p>
                </div>

                {/* Terlambat & Guru tidak hadir badge */}
                <div className="flex items-center gap-3 text-xs pt-1">
                  {(record.siswaTerlambatCount ?? 0) > 0 && (
                    <span className="px-2.5 py-1 bg-amber-400/10 border border-amber-400/20 text-amber-400 rounded font-bold font-['Space_Grotesk'] flex items-center gap-1.5">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      {record.siswaTerlambatCount} Siswa Terlambat
                    </span>
                  )}
                  {(record.guruTidakHadirCount ?? 0) > 0 && (
                    <span className="px-2.5 py-1 bg-rose-400/10 border border-rose-400/20 text-rose-400 rounded font-bold font-['Space_Grotesk'] flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5" />
                      {record.guruTidakHadirCount} Guru Izin/Kosong
                    </span>
                  )}
                </div>

                {/* Footer preview */}
                {(record.tandaTanganUrl || record.fotoBuktiUrl) && (
                  <div className="flex items-center gap-4 pt-3 border-t border-white/10 text-xs text-[#F8F7F4]/50">
                    {record.tandaTanganUrl && (
                      <span className="flex items-center gap-1 text-emerald-400 font-bold font-['Space_Grotesk']">
                        <CheckCircle className="w-3.5 h-3.5" /> TTD Piket Terverifikasi
                      </span>
                    )}
                    {record.fotoBuktiUrl && (
                      <span className="flex items-center gap-1 text-sky-400 font-bold font-['Space_Grotesk']">
                        <CheckCircle className="w-3.5 h-3.5" /> Foto Dokumentasi
                      </span>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

    </div>
  );
};
