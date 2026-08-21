import React, { useState, useMemo } from 'react';
import { AppSettings, PejabatRecord, SchoolType, PejabatStatus } from '../../types';
import { StorageService } from '../../services/storageService';
import { SignaturePad } from '../SignaturePad';
import { PhotoCapture } from '../PhotoCapture';
import {
  Briefcase,
  PlusCircle,
  Calendar,
  Clock,
  MapPin,
  Trash2,
  CheckCircle,
  X,
  Search,
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface PejabatTabProps {
  settings: AppSettings;
  activeSchool: SchoolType;
  pejabatRecords: PejabatRecord[];
  onRefresh: () => void;
}

export const PejabatTab: React.FC<PejabatTabProps> = ({
  settings,
  activeSchool,
  pejabatRecords,
  onRefresh,
}) => {
  const [showForm, setShowForm] = useState(false);

  const initialSchool = activeSchool === 'ALL' ? 'MTS' : activeSchool;
  const [sekolah, setSekolah] = useState<'MTS' | 'SMK'>(initialSchool);
  const [tanggal, setTanggal] = useState<string>(new Date().toISOString().split('T')[0]);
  const [namaGuru, setNamaGuru] = useState<string>('');
  const [jabatan, setJabatan] = useState<string>('Kepala Sekolah');
  const [status, setStatus] = useState<PejabatStatus>('HADIR_KANTOR');
  const [waktuAbsen, setWaktuAbsen] = useState<string>('06:50 WIB');
  const [waktuPulang, setWaktuPulang] = useState<string>('15:00 WIB');
  const [lokasiDinas, setLokasiDinas] = useState<string>('');
  const [catatanPejabat, setCatatanPejabat] = useState<string>('');
  const [fotoBuktiUrl, setFotoBuktiUrl] = useState<string | undefined>(undefined);
  const [tandaTanganUrl, setTandaTanganUrl] = useState<string | undefined>(undefined);

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterDate, setFilterDate] = useState<string>('');
  const [filterJabatan, setFilterJabatan] = useState<string>('ALL');

  const availableTeachers = useMemo(() => {
    return settings.masterGuru.filter(
      (g) => g.aktif && (g.sekolah === sekolah || g.sekolah === 'KEDUANYA')
    );
  }, [settings.masterGuru, sekolah]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!namaGuru || !catatanPejabat) {
      alert('Mohon lengkapi Nama Pejabat/Staf dan Uraian Agenda Kerja.');
      return;
    }

    const now = new Date();
    const waktuInput = now.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });

    StorageService.addPejabatRecord({
      sekolah,
      tanggal,
      waktuInput,
      namaGuru,
      jabatan,
      status,
      waktuAbsen,
      waktuPulang,
      lokasiDinas: status === 'DINAS_LUAR' ? lokasiDinas : undefined,
      catatanPejabat,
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

    alert('✅ Presensi dan agenda pejabat/staf berhasil disimpan!');
    setShowForm(false);
    resetForm();
    onRefresh();
  };

  const resetForm = () => {
    setNamaGuru('');
    setJabatan('Kepala Sekolah');
    setStatus('HADIR_KANTOR');
    setLokasiDinas('');
    setCatatanPejabat('');
    setFotoBuktiUrl(undefined);
    setTandaTanganUrl(undefined);
  };

  const handleDelete = (id: string) => {
    if (confirm('Hapus catatan presensi pejabat ini?')) {
      StorageService.deletePejabatRecord(id);
      onRefresh();
    }
  };

  const filteredRecords = useMemo(() => {
    return pejabatRecords.filter((rec) => {
      if (activeSchool !== 'ALL' && rec.sekolah !== activeSchool) return false;
      if (filterDate && rec.tanggal !== filterDate) return false;
      if (filterJabatan !== 'ALL' && rec.jabatan !== filterJabatan) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        const matchNama = rec.namaGuru.toLowerCase().includes(q);
        const matchJabatan = rec.jabatan.toLowerCase().includes(q);
        const matchCatatan = rec.catatanPejabat.toLowerCase().includes(q);
        if (!matchNama && !matchJabatan && !matchCatatan) return false;
      }
      return true;
    });
  }, [pejabatRecords, activeSchool, filterDate, filterJabatan, searchQuery]);

  const getStatusBadge = (st: PejabatStatus) => {
    switch (st) {
      case 'HADIR_KANTOR':
        return <span className="bg-emerald-400/10 text-emerald-400 text-[10px] font-bold font-['Space_Grotesk'] uppercase tracking-wider px-2 py-0.5 rounded border border-emerald-400/20">Hadir di Kantor</span>;
      case 'DINAS_LUAR':
        return <span className="bg-sky-400/10 text-sky-400 text-[10px] font-bold font-['Space_Grotesk'] uppercase tracking-wider px-2 py-0.5 rounded border border-sky-400/20">Dinas Luar</span>;
      case 'IZIN':
        return <span className="bg-amber-400/10 text-amber-400 text-[10px] font-bold font-['Space_Grotesk'] uppercase tracking-wider px-2 py-0.5 rounded border border-amber-400/20">Izin</span>;
      case 'SAKIT':
        return <span className="bg-rose-400/10 text-rose-400 text-[10px] font-bold font-['Space_Grotesk'] uppercase tracking-wider px-2 py-0.5 rounded border border-rose-400/20">Sakit</span>;
      case 'WFH':
        return <span className="bg-purple-400/10 text-purple-400 text-[10px] font-bold font-['Space_Grotesk'] uppercase tracking-wider px-2 py-0.5 rounded border border-purple-400/20">Kedinasan WFH</span>;
      default:
        return null;
    }
  };

  return (
    <div id="pejabat-tab-container" className="space-y-6">
      
      {/* Action Header Card */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 card p-5">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold font-['Space_Grotesk'] text-[#F8F7F4]">
              Presensi Pejabat & Staf Tata Usaha
            </h2>
            <span className="text-xs font-bold font-['Space_Grotesk'] text-[#E58D64] bg-[#E58D64]/10 border border-[#E58D64]/20 px-2 py-0.5 rounded">
              {filteredRecords.length} Catatan
            </span>
          </div>
          <p className="text-xs text-[#F8F7F4]/60 mt-0.5">
            Pencatatan kehadiran pimpinan sekolah, wakil kepala, kepala tata usaha, dan staf administrasi.
          </p>
        </div>

        <button
          id="btn-tambah-pejabat"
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
              <span>+ Absensi Pejabat Baru</span>
            </>
          )}
        </button>
      </div>

      {/* FORM INPUT PEJABAT */}
      {showForm && (
        <div className="card p-5 sm:p-6 border-[#E58D64]/40 animate-in fade-in slide-in-from-top-4 duration-150">
          <div className="border-b border-white/10 pb-3 mb-5 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold font-['Space_Grotesk'] text-[#F8F7F4] flex items-center gap-2">
                <span className="text-[#E58D64]">👔</span>
                <span>Formulir Presensi & Agenda Kerja Pejabat / Staf</span>
              </h3>
              <p className="text-xs text-[#F8F7F4]/60 mt-0.5">Catat kedatangan, status tugas, dan agenda harian.</p>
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
                  Tanggal Presensi <span className="text-[#E58D64]">*</span>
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
                  Jabatan / Posisi <span className="text-[#E58D64]">*</span>
                </label>
                <select
                  value={jabatan}
                  onChange={(e) => setJabatan(e.target.value)}
                  className="w-full text-xs font-bold px-3 py-2 border border-white/15 rounded-[6px] bg-[#141416] text-[#F8F7F4] focus:border-[#E58D64] outline-hidden"
                >
                  {settings.daftarJabatan.map((j) => (
                    <option key={j} value={j}>{j}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#F8F7F4]/80 mb-1 font-['Space_Grotesk']">
                  Nama Pejabat / Staf <span className="text-[#E58D64]">*</span>
                </label>
                <input
                  type="text"
                  list="pejabat-name-suggestions"
                  value={namaGuru}
                  onChange={(e) => setNamaGuru(e.target.value)}
                  placeholder="Ketik atau pilih nama..."
                  className="w-full text-xs font-medium px-3 py-2 border border-white/15 rounded-[6px] bg-[#141416] text-[#F8F7F4] placeholder:text-[#F8F7F4]/30 focus:border-[#E58D64] outline-hidden"
                  required
                />
                <datalist id="pejabat-name-suggestions">
                  {availableTeachers.map((t) => (
                    <option key={t.id} value={t.nama} />
                  ))}
                </datalist>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#F8F7F4]/80 mb-1 font-['Space_Grotesk']">
                  Status Kehadiran <span className="text-[#E58D64]">*</span>
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as PejabatStatus)}
                  className="w-full text-xs font-bold px-3 py-2 border border-white/15 rounded-[6px] bg-[#141416] text-[#F8F7F4] focus:border-[#E58D64] outline-hidden"
                >
                  <option value="HADIR_KANTOR">Hadir di Kantor / Ruang Kerja</option>
                  <option value="DINAS_LUAR">Dinas Luar / Rapat Eksternal</option>
                  <option value="IZIN">Izin</option>
                  <option value="SAKIT">Sakit</option>
                  <option value="WFH">Tugas Kedinasan Mandiri (WFH)</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-[10px] font-bold text-[#F8F7F4]/60 mb-1 font-['Space_Grotesk']">Jam Tiba</label>
                  <input
                    type="text"
                    value={waktuAbsen}
                    onChange={(e) => setWaktuAbsen(e.target.value)}
                    className="w-full text-xs p-2 border border-white/15 rounded-[4px] bg-[#141416] text-[#F8F7F4] outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-[#F8F7F4]/60 mb-1 font-['Space_Grotesk']">Jam Pulang</label>
                  <input
                    type="text"
                    value={waktuPulang}
                    onChange={(e) => setWaktuPulang(e.target.value)}
                    className="w-full text-xs p-2 border border-white/15 rounded-[4px] bg-[#141416] text-[#F8F7F4] outline-hidden"
                  />
                </div>
              </div>
            </div>

            {status === 'DINAS_LUAR' && (
              <div className="p-3 bg-[#141416] border border-sky-500/40 rounded-[6px]">
                <label className="block text-xs font-bold text-sky-300 mb-1 flex items-center gap-1 font-['Space_Grotesk']">
                  <MapPin className="w-3.5 h-3.5" />
                  Lokasi Dinas Luar / Instansi Tujuan <span className="text-[#E58D64]">*</span>
                </label>
                <input
                  type="text"
                  value={lokasiDinas}
                  onChange={(e) => setLokasiDinas(e.target.value)}
                  placeholder="Contoh: Kantor Kemenag Kab / Dinas Pendidikan Prov / Kampus Mitra..."
                  className="w-full text-xs px-3 py-2 border border-sky-400/30 rounded-[4px] bg-[#1A1A1C] text-[#F8F7F4] outline-hidden"
                  required
                />
              </div>
            )}

            {/* Agenda Kerja */}
            <div>
              <label className="block text-xs font-bold text-[#F8F7F4]/80 mb-1 font-['Space_Grotesk']">
                Uraian Kegiatan / Agenda Kerja / Realisasi Tugas Hari Ini <span className="text-[#E58D64]">*</span>
              </label>
              <textarea
                rows={3}
                value={catatanPejabat}
                onChange={(e) => setCatatanPejabat(e.target.value)}
                placeholder="Tuliskan agenda rapat, supervisi guru, pelayanan administrasi siswa, verifikasi data Dapodik/EMIS, dsb..."
                className="w-full text-xs p-3 border border-white/15 rounded-[6px] bg-[#141416] text-[#F8F7F4] placeholder:text-[#F8F7F4]/30 focus:border-[#E58D64] outline-hidden font-medium"
                required
              />
            </div>

            {/* TTD & Foto */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
              <SignaturePad
                label="Tanda Tangan Pejabat / Staf"
                initialValue={tandaTanganUrl}
                onSave={(url) => setTandaTanganUrl(url)}
                onClear={() => setTandaTanganUrl(undefined)}
              />

              <PhotoCapture
                label="Foto Kegiatan / Ruangan / Dinas"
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
                <span>Simpan Presensi Pejabat</span>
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
              placeholder="Cari pejabat, jabatan, agenda..."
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
              value={filterJabatan}
              onChange={(e) => setFilterJabatan(e.target.value)}
              className="w-full text-xs px-3.5 py-2.5 border border-white/15 rounded-[6px] bg-[#141416] text-[#F8F7F4] focus:border-[#E58D64] outline-hidden font-medium"
            >
              <option value="ALL">Semua Jabatan</option>
              {settings.daftarJabatan.map((j) => (
                <option key={j} value={j}>{j}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* PEJABAT LIST */}
      {filteredRecords.length === 0 ? (
        <div className="card p-12 text-center border-dashed border-white/20">
          <Briefcase className="w-10 h-10 text-[#F8F7F4]/30 mx-auto mb-3" />
          <h3 className="text-base font-bold font-['Space_Grotesk'] text-[#F8F7F4]">Belum Ada Presensi Pejabat</h3>
          <p className="text-xs text-[#F8F7F4]/50 max-w-md mx-auto mt-1">Klik "+ Absensi Pejabat Baru" untuk mencatat.</p>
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
                    {getStatusBadge(record.status)}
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
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-sm font-bold font-['Space_Grotesk'] text-[#F8F7F4]">{record.namaGuru}</span>
                    <span className="text-[10px] font-bold font-['Space_Grotesk'] text-[#E58D64] bg-[#E58D64]/10 border border-[#E58D64]/20 px-2 py-0.5 rounded">
                      {record.jabatan}
                    </span>
                  </div>

                  {record.lokasiDinas && (
                    <div className="text-xs text-sky-400 font-semibold flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      Lokasi Dinas: {record.lokasiDinas}
                    </div>
                  )}

                  <p className="text-xs text-[#F8F7F4]/80 font-medium leading-relaxed mt-1">
                    {record.catatanPejabat}
                  </p>
                </div>

                {(record.tandaTanganUrl || record.fotoBuktiUrl) && (
                  <div className="flex items-center gap-4 pt-3 border-t border-white/10 text-xs text-[#F8F7F4]/50">
                    {record.tandaTanganUrl && (
                      <span className="flex items-center gap-1 text-emerald-400 font-bold font-['Space_Grotesk']">
                        <CheckCircle className="w-3.5 h-3.5" /> TTD Terverifikasi
                      </span>
                    )}
                    {record.fotoBuktiUrl && (
                      <span className="flex items-center gap-1 text-sky-400 font-bold font-['Space_Grotesk']">
                        <CheckCircle className="w-3.5 h-3.5" /> Ada Foto Kegiatan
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
