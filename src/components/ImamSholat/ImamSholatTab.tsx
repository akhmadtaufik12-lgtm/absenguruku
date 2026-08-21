import React, { useState, useMemo } from 'react';
import {
  AppSettings,
  ImamSholatRecord,
  SchoolType,
  JenisSholat,
  ImamStatus,
} from '../../types';
import { StorageService } from '../../services/storageService';
import { PhotoCapture } from '../PhotoCapture';
import {
  Sparkles,
  PlusCircle,
  Calendar,
  Clock,
  MapPin,
  Trash2,
  CheckCircle,
  X,
  Search,
  Users,
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface ImamSholatTabProps {
  settings: AppSettings;
  activeSchool: SchoolType;
  imamRecords: ImamSholatRecord[];
  onRefresh: () => void;
}

export const ImamSholatTab: React.FC<ImamSholatTabProps> = ({
  settings,
  activeSchool,
  imamRecords,
  onRefresh,
}) => {
  const [showForm, setShowForm] = useState(false);

  const initialSchool = activeSchool === 'ALL' ? 'MTS' : activeSchool;
  const [sekolah, setSekolah] = useState<'MTS' | 'SMK'>(initialSchool);
  const [tanggal, setTanggal] = useState<string>(new Date().toISOString().split('T')[0]);
  const [jenisSholat, setJenisSholat] = useState<JenisSholat>('DHUHA');
  const [namaImam, setNamaImam] = useState<string>('');
  const [status, setStatus] = useState<ImamStatus>('HADIR_MEMIMPIN');
  const [namaBadal, setNamaBadal] = useState<string>('');
  const [namaMuadzin, setNamaMuadzin] = useState<string>('');
  const [namaKultum, setNamaKultum] = useState<string>('');
  const [temaKultum, setTemaKultum] = useState<string>('');
  const [tempat, setTempat] = useState<string>(settings.lokasiSholatList[0] || "Masjid Jami' Manba'ul Islam");
  const [waktuPelaksanaan, setWaktuPelaksanaan] = useState<string>('07.00 - 07.25 WIB');
  const [jamaahPutraCount, setJamaahPutraCount] = useState<number>(140);
  const [jamaahPutriCount, setJamaahPutriCount] = useState<number>(130);
  const [jamaahGuruCount, setJamaahGuruCount] = useState<number>(18);
  const [catatan, setCatatan] = useState<string>('');
  const [fotoBuktiUrl, setFotoBuktiUrl] = useState<string | undefined>(undefined);

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterDate, setFilterDate] = useState<string>('');
  const [filterJenis, setFilterJenis] = useState<string>('ALL');

  const availableTeachers = useMemo(() => {
    return settings.masterGuru.filter(
      (g) => g.aktif && (g.sekolah === sekolah || g.sekolah === 'KEDUANYA')
    );
  }, [settings.masterGuru, sekolah]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!namaImam || !tempat) {
      alert('Mohon lengkapi Nama Imam dan Tempat Pelaksanaan Sholat.');
      return;
    }

    const now = new Date();
    const waktuInput = now.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });

    StorageService.addImamRecord({
      sekolah,
      tanggal,
      waktuInput,
      jenisSholat,
      namaImam,
      status,
      namaBadal: status === 'DIGANTIKAN_BADAL' ? namaBadal : undefined,
      namaMuadzin,
      namaKultum,
      temaKultum,
      tempat,
      waktuPelaksanaan,
      jamaahPutraCount,
      jamaahPutriCount,
      jamaahGuruCount,
      catatan,
      fotoBuktiUrl,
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

    alert('✅ Presensi imam dan sholat berjamaah berhasil dicatat!');
    setShowForm(false);
    resetForm();
    onRefresh();
  };

  const resetForm = () => {
    setNamaImam('');
    setStatus('HADIR_MEMIMPIN');
    setNamaBadal('');
    setNamaMuadzin('');
    setNamaKultum('');
    setTemaKultum('');
    setCatatan('');
    setFotoBuktiUrl(undefined);
  };

  const handleDelete = (id: string) => {
    if (confirm('Hapus catatan presensi sholat ini?')) {
      StorageService.deleteImamRecord(id);
      onRefresh();
    }
  };

  const filteredRecords = useMemo(() => {
    return imamRecords.filter((rec) => {
      if (activeSchool !== 'ALL' && rec.sekolah !== activeSchool) return false;
      if (filterDate && rec.tanggal !== filterDate) return false;
      if (filterJenis !== 'ALL' && rec.jenisSholat !== filterJenis) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        const matchImam = rec.namaImam.toLowerCase().includes(q);
        const matchBadal = rec.namaBadal?.toLowerCase().includes(q);
        const matchKultum = rec.namaKultum?.toLowerCase().includes(q);
        const matchTema = rec.temaKultum?.toLowerCase().includes(q);
        const matchCatatan = rec.catatan?.toLowerCase().includes(q);
        if (!matchImam && !matchBadal && !matchKultum && !matchTema && !matchCatatan) return false;
      }
      return true;
    });
  }, [imamRecords, activeSchool, filterDate, filterJenis, searchQuery]);

  const getJenisSholatBadge = (jenis: JenisSholat) => {
    switch (jenis) {
      case 'DHUHA':
        return <span className="bg-amber-400/10 text-amber-400 text-[10px] font-bold font-['Space_Grotesk'] uppercase tracking-wider px-2 py-0.5 rounded border border-amber-400/20">☀️ Sholat Dhuha</span>;
      case 'DZUHUR':
        return <span className="bg-emerald-400/10 text-emerald-400 text-[10px] font-bold font-['Space_Grotesk'] uppercase tracking-wider px-2 py-0.5 rounded border border-emerald-400/20">🕌 Sholat Dzuhur</span>;
      case 'ASHAR':
        return <span className="bg-sky-400/10 text-sky-400 text-[10px] font-bold font-['Space_Grotesk'] uppercase tracking-wider px-2 py-0.5 rounded border border-sky-400/20">🌤️ Sholat Ashar</span>;
      case 'JUMAT_ISTIGHOSAH':
        return <span className="bg-purple-400/10 text-purple-400 text-[10px] font-bold font-['Space_Grotesk'] uppercase tracking-wider px-2 py-0.5 rounded border border-purple-400/20">🤲 Sholat Jumat / Istighosah</span>;
      default:
        return null;
    }
  };

  return (
    <div id="imam-sholat-tab-container" className="space-y-6">
      
      {/* Action Header Card */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 card p-5">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold font-['Space_Grotesk'] text-[#F8F7F4]">
              Presensi Imam & Sholat Berjamaah
            </h2>
            <span className="text-xs font-bold font-['Space_Grotesk'] text-[#E58D64] bg-[#E58D64]/10 border border-[#E58D64]/20 px-2 py-0.5 rounded">
              {filteredRecords.length} Ibadah Terekam
            </span>
          </div>
          <p className="text-xs text-[#F8F7F4]/60 mt-0.5">
            Pencatatan imam terjadwal, badal/pengganti, muadzin, pengisi kultum 7 menit, dan estimasi jamaah.
          </p>
        </div>

        <button
          id="btn-tambah-imam"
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
              <span>+ Absensi Sholat Baru</span>
            </>
          )}
        </button>
      </div>

      {/* FORM INPUT IMAM */}
      {showForm && (
        <div className="card p-5 sm:p-6 border-[#E58D64]/40 animate-in fade-in slide-in-from-top-4 duration-150">
          <div className="border-b border-white/10 pb-3 mb-5 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold font-['Space_Grotesk'] text-[#F8F7F4] flex items-center gap-2">
                <span className="text-[#E58D64]">🕌</span>
                <span>Formulir Presensi Sholat Berjamaah & Petugas Ibadah</span>
              </h3>
              <p className="text-xs text-[#F8F7F4]/60 mt-0.5">Lengkapi data imam, muadzin, dan ringkasan kultum.</p>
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
                    setNamaImam('');
                  }}
                  className="w-full text-xs font-semibold px-3 py-2 border border-white/15 rounded-[6px] bg-[#141416] text-[#F8F7F4] focus:border-[#E58D64] outline-hidden"
                >
                  <option value="MTS">MTs Manba'ul Islam</option>
                  <option value="SMK">SMK YAK 1</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#F8F7F4]/80 mb-1 font-['Space_Grotesk']">
                  Tanggal Ibadah <span className="text-[#E58D64]">*</span>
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
                  Jenis Sholat / Ibadah <span className="text-[#E58D64]">*</span>
                </label>
                <select
                  value={jenisSholat}
                  onChange={(e) => {
                    const val = e.target.value as JenisSholat;
                    setJenisSholat(val);
                    if (val === 'DHUHA') setWaktuPelaksanaan('07.00 - 07.25 WIB');
                    if (val === 'DZUHUR') setWaktuPelaksanaan('11.50 - 12.20 WIB');
                    if (val === 'ASHAR') setWaktuPelaksanaan('15.15 - 15.45 WIB');
                    if (val === 'JUMAT_ISTIGHOSAH') setWaktuPelaksanaan('11.30 - 12.45 WIB');
                  }}
                  className="w-full text-xs font-bold px-3 py-2 border border-white/15 rounded-[6px] bg-[#141416] text-[#F8F7F4] focus:border-[#E58D64] outline-hidden"
                >
                  <option value="DHUHA">Sholat Dhuha Berjamaah</option>
                  <option value="DZUHUR">Sholat Dzuhur Berjamaah</option>
                  <option value="ASHAR">Sholat Ashar Berjamaah</option>
                  <option value="JUMAT_ISTIGHOSAH">Sholat Jumat / Istighosah Bersama</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#F8F7F4]/80 mb-1 font-['Space_Grotesk']">
                  Nama Imam Terjadwal <span className="text-[#E58D64]">*</span>
                </label>
                <input
                  type="text"
                  list="imam-teacher-suggestions"
                  value={namaImam}
                  onChange={(e) => setNamaImam(e.target.value)}
                  placeholder="Ketik atau pilih nama imam..."
                  className="w-full text-xs font-medium px-3 py-2 border border-white/15 rounded-[6px] bg-[#141416] text-[#F8F7F4] placeholder:text-[#F8F7F4]/30 focus:border-[#E58D64] outline-hidden"
                  required
                />
                <datalist id="imam-teacher-suggestions">
                  {availableTeachers.map((t) => (
                    <option key={t.id} value={t.nama} />
                  ))}
                </datalist>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#F8F7F4]/80 mb-1 font-['Space_Grotesk']">
                  Status Kehadiran Imam <span className="text-[#E58D64]">*</span>
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as ImamStatus)}
                  className="w-full text-xs font-bold px-3 py-2 border border-white/15 rounded-[6px] bg-[#141416] text-[#F8F7F4] focus:border-[#E58D64] outline-hidden"
                >
                  <option value="HADIR_MEMIMPIN">Hadir Memimpin Sholat</option>
                  <option value="DIGANTIKAN_BADAL">Digantikan Guru/Imam Badal</option>
                  <option value="IZIN_BERHALANGAN">Izin Berhalangan</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#F8F7F4]/80 mb-1 font-['Space_Grotesk']">
                  Waktu & Durasi Pelaksanaan
                </label>
                <input
                  type="text"
                  value={waktuPelaksanaan}
                  onChange={(e) => setWaktuPelaksanaan(e.target.value)}
                  placeholder="Contoh: 07.00 - 07.25 WIB"
                  className="w-full text-xs px-3 py-2 border border-white/15 rounded-[6px] bg-[#141416] text-[#F8F7F4] placeholder:text-[#F8F7F4]/30 focus:border-[#E58D64] outline-hidden"
                />
              </div>
            </div>

            {status === 'DIGANTIKAN_BADAL' && (
              <div className="p-3 bg-[#141416] border border-purple-500/40 rounded-[6px]">
                <label className="block text-xs font-bold text-purple-300 mb-1 font-['Space_Grotesk']">
                  Nama Guru / Imam Badal (Pengganti) <span className="text-[#E58D64]">*</span>
                </label>
                <input
                  type="text"
                  value={namaBadal}
                  onChange={(e) => setNamaBadal(e.target.value)}
                  placeholder="Masukkan nama imam pengganti..."
                  className="w-full text-xs px-3 py-2 border border-purple-400/30 rounded-[4px] bg-[#1A1A1C] text-[#F8F7F4] outline-hidden"
                  required
                />
              </div>
            )}

            {/* Muadzin, Kultum & Lokasi */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#F8F7F4]/80 mb-1 font-['Space_Grotesk']">
                  Petugas Muadzin / Bilal
                </label>
                <input
                  type="text"
                  value={namaMuadzin}
                  onChange={(e) => setNamaMuadzin(e.target.value)}
                  placeholder="Nama siswa/guru muadzin..."
                  className="w-full text-xs px-3 py-2 border border-white/15 rounded-[6px] bg-[#141416] text-[#F8F7F4] placeholder:text-[#F8F7F4]/30 focus:border-[#E58D64] outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#F8F7F4]/80 mb-1 font-['Space_Grotesk']">
                  Pengisi Kultum 7 Menit (Opsional)
                </label>
                <input
                  type="text"
                  value={namaKultum}
                  onChange={(e) => setNamaKultum(e.target.value)}
                  placeholder="Nama penceramah/ustadz..."
                  className="w-full text-xs px-3 py-2 border border-white/15 rounded-[6px] bg-[#141416] text-[#F8F7F4] placeholder:text-[#F8F7F4]/30 focus:border-[#E58D64] outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#F8F7F4]/80 mb-1 font-['Space_Grotesk']">
                  Lokasi / Tempat Sholat <span className="text-[#E58D64]">*</span>
                </label>
                <select
                  value={tempat}
                  onChange={(e) => setTempat(e.target.value)}
                  className="w-full text-xs font-medium px-3 py-2 border border-white/15 rounded-[6px] bg-[#141416] text-[#F8F7F4] focus:border-[#E58D64] outline-hidden"
                >
                  {settings.lokasiSholatList.map((loc) => (
                    <option key={loc} value={loc}>{loc}</option>
                  ))}
                </select>
              </div>
            </div>

            {namaKultum && (
              <div>
                <label className="block text-xs font-bold text-[#F8F7F4]/80 mb-1 font-['Space_Grotesk']">
                  Judul / Tema Kultum
                </label>
                <input
                  type="text"
                  value={temaKultum}
                  onChange={(e) => setTemaKultum(e.target.value)}
                  placeholder="Contoh: Keutamaan Adab Sebelum Ilmu, Menjaga Sholat 5 Waktu, dsb..."
                  className="w-full text-xs px-3 py-2 border border-white/15 rounded-[6px] bg-[#141416] text-[#F8F7F4] placeholder:text-[#F8F7F4]/30 focus:border-[#E58D64] outline-hidden"
                />
              </div>
            )}

            {/* Estimasi Jamaah */}
            <div className="bg-[#141416] border border-white/10 rounded-[6px] p-4 space-y-3">
              <div className="text-xs font-bold text-[#F8F7F4] flex items-center justify-between font-['Space_Grotesk']">
                <span>Estimasi Jumlah Jamaah Sholat</span>
                <span className="text-[#E58D64]">
                  Total: {jamaahPutraCount + jamaahPutriCount + jamaahGuruCount} Jamaah
                </span>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-[#1A1A1C] p-2 rounded-[4px] border border-white/10">
                  <label className="block text-[10px] font-bold text-[#F8F7F4]/50 uppercase font-['Space_Grotesk']">Siswa Putra</label>
                  <input
                    type="number"
                    min="0"
                    value={jamaahPutraCount}
                    onChange={(e) => setJamaahPutraCount(parseInt(e.target.value) || 0)}
                    className="w-full text-sm font-bold text-[#F8F7F4] bg-transparent border-0 outline-hidden"
                  />
                </div>
                <div className="bg-[#1A1A1C] p-2 rounded-[4px] border border-white/10">
                  <label className="block text-[10px] font-bold text-[#F8F7F4]/50 uppercase font-['Space_Grotesk']">Siswa Putri</label>
                  <input
                    type="number"
                    min="0"
                    value={jamaahPutriCount}
                    onChange={(e) => setJamaahPutriCount(parseInt(e.target.value) || 0)}
                    className="w-full text-sm font-bold text-[#F8F7F4] bg-transparent border-0 outline-hidden"
                  />
                </div>
                <div className="bg-[#1A1A1C] p-2 rounded-[4px] border border-white/10">
                  <label className="block text-[10px] font-bold text-[#F8F7F4]/50 uppercase font-['Space_Grotesk']">Guru & Staf</label>
                  <input
                    type="number"
                    min="0"
                    value={jamaahGuruCount}
                    onChange={(e) => setJamaahGuruCount(parseInt(e.target.value) || 0)}
                    className="w-full text-sm font-bold text-[#F8F7F4] bg-transparent border-0 outline-hidden"
                  />
                </div>
              </div>
            </div>

            {/* Catatan Ketertiban */}
            <div>
              <label className="block text-xs font-bold text-[#F8F7F4]/80 mb-1 font-['Space_Grotesk']">
                Catatan Ketertiban & Evaluasi Jamaah (Opsional)
              </label>
              <textarea
                rows={2}
                value={catatan}
                onChange={(e) => setCatatan(e.target.value)}
                placeholder="Catatan kedisiplinan saf sholat, kepatuhan wudhu, mukena siswa putri, dsb..."
                className="w-full text-xs p-3 border border-white/15 rounded-[6px] bg-[#141416] text-[#F8F7F4] placeholder:text-[#F8F7F4]/30 focus:border-[#E58D64] outline-hidden font-medium"
              />
            </div>

            {/* Foto Dokumentasi */}
            <div className="pt-2">
              <PhotoCapture
                label="Foto Dokumentasi Suasana Sholat Berjamaah"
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
                <span>Simpan Presensi Sholat</span>
              </button>
            </div>

          </form>
        </div>
      )}

      {/* FILTER CONTROLS */}
      <div className="card p-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#F8F7F4]/40 absolute left-3.5 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari imam, kultum, tema..."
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

          <div>
            <select
              value={filterJenis}
              onChange={(e) => setFilterJenis(e.target.value)}
              className="w-full text-xs px-3.5 py-2.5 border border-white/15 rounded-[6px] bg-[#141416] text-[#F8F7F4] focus:border-[#E58D64] outline-hidden font-medium"
            >
              <option value="ALL">Semua Jenis Sholat</option>
              <option value="DHUHA">Sholat Dhuha</option>
              <option value="DZUHUR">Sholat Dzuhur</option>
              <option value="ASHAR">Sholat Ashar</option>
              <option value="JUMAT_ISTIGHOSAH">Jumat / Istighosah</option>
            </select>
          </div>
        </div>
      </div>

      {/* IMAM RECORDS LIST */}
      {filteredRecords.length === 0 ? (
        <div className="card p-12 text-center border-dashed border-white/20">
          <Sparkles className="w-10 h-10 text-[#F8F7F4]/30 mx-auto mb-3" />
          <h3 className="text-base font-bold font-['Space_Grotesk'] text-[#F8F7F4]">Belum Ada Catatan Sholat</h3>
          <p className="text-xs text-[#F8F7F4]/50 max-w-md mx-auto mt-1">Klik "+ Absensi Sholat Baru" untuk menambahkan rekaman.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredRecords.map((record) => {
            const isMts = record.sekolah === 'MTS';
            const totalJamaah =
              (record.jamaahPutraCount || 0) +
              (record.jamaahPutriCount || 0) +
              (record.jamaahGuruCount || 0);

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
                    {getJenisSholatBadge(record.jenisSholat)}
                    <span className="text-xs font-semibold text-[#F8F7F4] flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5 text-[#F8F7F4]/40" />
                      {record.tanggal}
                    </span>
                    <span className="text-xs text-[#F8F7F4]/50 font-medium">
                      ({record.waktuPelaksanaan})
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[10px] font-bold font-['Space_Grotesk'] uppercase tracking-wider px-2 py-0.5 rounded ${
                        record.status === 'HADIR_MEMIMPIN'
                          ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                          : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                      }`}
                    >
                      {record.status === 'HADIR_MEMIMPIN'
                        ? 'Imam Hadir'
                        : record.status === 'DIGANTIKAN_BADAL'
                        ? `Badal (${record.namaBadal})`
                        : 'Izin'}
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

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <div className="label">Imam & Petugas:</div>
                    <div className="text-sm font-bold font-['Space_Grotesk'] text-[#F8F7F4]">{record.namaImam}</div>
                    {record.namaMuadzin && (
                      <div className="text-xs text-[#F8F7F4]/70 font-medium">
                        Muadzin: {record.namaMuadzin}
                      </div>
                    )}
                    <div className="text-xs text-[#E58D64] font-medium flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      {record.tempat}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="label">Kultum & Doa:</div>
                    {record.namaKultum ? (
                      <div>
                        <div className="text-xs font-bold text-[#F8F7F4]">{record.namaKultum}</div>
                        {record.temaKultum && (
                          <div className="text-xs text-sky-400 italic font-medium">
                            "{record.temaKultum}"
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="text-xs text-[#F8F7F4]/40 italic">Doa & Zikir Bersama</div>
                    )}
                  </div>

                  <div className="space-y-1 md:border-l md:border-white/10 md:pl-4">
                    <div className="label">Estimasi Jamaah:</div>
                    <div className="text-base font-bold font-['Space_Grotesk'] text-[#F8F7F4]">
                      {totalJamaah} Orang Total
                    </div>
                    <div className="text-xs text-[#F8F7F4]/50 font-medium">
                      Putra: {record.jamaahPutraCount} • Putri: {record.jamaahPutriCount} • Guru: {record.jamaahGuruCount}
                    </div>
                  </div>
                </div>

                {record.catatan && (
                  <p className="text-xs text-[#F8F7F4]/80 italic bg-[#141416] p-3 rounded-[4px] border border-white/10">
                    Catatan: {record.catatan}
                  </p>
                )}

                {record.fotoBuktiUrl && (
                  <div className="pt-3 border-t border-white/10 flex items-center gap-2 text-xs text-sky-400 font-bold font-['Space_Grotesk']">
                    <CheckCircle className="w-3.5 h-3.5" /> Foto Dokumentasi Ibadah Terlampir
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
