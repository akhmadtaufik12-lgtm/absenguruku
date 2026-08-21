import React, { useState, useMemo } from 'react';
import {
  AppSettings,
  AbsensiJurnalRecord,
  SchoolType,
  GuruStatus,
} from '../../types';
import { StorageService } from '../../services/storageService';
import { SignaturePad } from '../SignaturePad';
import { PhotoCapture } from '../PhotoCapture';
import {
  PlusCircle,
  Search,
  BookOpen,
  Calendar,
  Clock,
  UserCheck,
  Trash2,
  CheckCircle,
  Users,
  AlertCircle,
  Eye,
  X,
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface JurnalGuruTabProps {
  settings: AppSettings;
  activeSchool: SchoolType;
  jurnalRecords: AbsensiJurnalRecord[];
  onRefresh: () => void;
}

export const JurnalGuruTab: React.FC<JurnalGuruTabProps> = ({
  settings,
  activeSchool,
  jurnalRecords,
  onRefresh,
}) => {
  const [showForm, setShowForm] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<AbsensiJurnalRecord | null>(null);

  // Form State
  const initialSchool = activeSchool === 'ALL' ? 'MTS' : activeSchool;
  const [sekolah, setSekolah] = useState<'MTS' | 'SMK'>(initialSchool);
  const [tanggal, setTanggal] = useState<string>(new Date().toISOString().split('T')[0]);
  const [namaGuru, setNamaGuru] = useState<string>('');
  const [nipNuptk, setNipNuptk] = useState<string>('');
  const [kelas, setKelas] = useState<string>('');
  const [jamKe, setJamKe] = useState<string>('1-2');
  const [mataPelajaran, setMataPelajaran] = useState<string>('');
  const [statusGuru, setStatusGuru] = useState<GuruStatus>('HADIR');
  const [namaGuruPengganti, setNamaGuruPengganti] = useState<string>('');
  const [materiPembelajaran, setMateriPembelajaran] = useState<string>('');
  const [catatanJurnal, setCatatanJurnal] = useState<string>('');

  // Presensi Siswa State
  const [totalSiswa, setTotalSiswa] = useState<number>(32);
  const [hadirSiswa, setHadirSiswa] = useState<number>(32);
  const [sakitSiswa, setSakitSiswa] = useState<number>(0);
  const [izinSiswa, setIzinSiswa] = useState<number>(0);
  const [alpaSiswa, setAlpaSiswa] = useState<number>(0);
  const [catatanPresensiSiswa, setCatatanPresensiSiswa] = useState<string>('');

  const [tandaTanganUrl, setTandaTanganUrl] = useState<string | undefined>(undefined);
  const [fotoBuktiUrl, setFotoBuktiUrl] = useState<string | undefined>(undefined);

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterDate, setFilterDate] = useState<string>('');
  const [filterKelas, setFilterKelas] = useState<string>('ALL');
  const [filterStatus, setFilterStatus] = useState<string>('ALL');

  // Filtered lists for dropdowns
  const availableTeachers = useMemo(() => {
    return settings.masterGuru.filter(
      (g) => g.aktif && (g.sekolah === sekolah || g.sekolah === 'KEDUANYA')
    );
  }, [settings.masterGuru, sekolah]);

  const availableClasses = useMemo(() => {
    return settings.masterKelas.filter((k) => k.sekolah === sekolah);
  }, [settings.masterKelas, sekolah]);

  const availableSubjects = useMemo(() => {
    return settings.masterMapel.filter(
      (m) => m.sekolah === sekolah || m.sekolah === 'KEDUANYA'
    );
  }, [settings.masterMapel, sekolah]);

  // Handle teacher selection to auto-fill subject & NIP
  const handleTeacherSelect = (teacherName: string) => {
    setNamaGuru(teacherName);
    const teacher = availableTeachers.find((t) => t.nama === teacherName);
    if (teacher) {
      if (teacher.nipNuptk) setNipNuptk(teacher.nipNuptk);
      if (teacher.mapelUtama) {
        const foundMapel = availableSubjects.find(
          (m) => m.nama.toLowerCase() === teacher.mapelUtama.toLowerCase()
        );
        if (foundMapel) {
          setMataPelajaran(foundMapel.nama);
        } else {
          setMataPelajaran(teacher.mapelUtama);
        }
      }
    }
  };

  // Handle class selection to auto-fill student count
  const handleClassSelect = (className: string) => {
    setKelas(className);
    const cls = availableClasses.find((k) => k.nama === className);
    if (cls) {
      setTotalSiswa(cls.jumlahSiswa);
      setHadirSiswa(cls.jumlahSiswa);
      setSakitSiswa(0);
      setIzinSiswa(0);
      setAlpaSiswa(0);
    }
  };

  // Keep student count in sync
  const handleSiswaChange = (type: 'sakit' | 'izin' | 'alpa', val: number) => {
    const num = Math.max(0, val);
    let s = sakitSiswa;
    let i = izinSiswa;
    let a = alpaSiswa;

    if (type === 'sakit') s = num;
    if (type === 'izin') i = num;
    if (type === 'alpa') a = num;

    const notPresent = s + i + a;
    const computedHadir = Math.max(0, totalSiswa - notPresent);

    setSakitSiswa(s);
    setIzinSiswa(i);
    setAlpaSiswa(a);
    setHadirSiswa(computedHadir);
  };

  const handleTotalSiswaChange = (val: number) => {
    const total = Math.max(1, val);
    setTotalSiswa(total);
    const notPresent = sakitSiswa + izinSiswa + alpaSiswa;
    setHadirSiswa(Math.max(0, total - notPresent));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!namaGuru || !kelas || !mataPelajaran || !materiPembelajaran) {
      alert('Mohon lengkapi Nama Guru, Kelas, Mata Pelajaran, dan Materi Pembelajaran.');
      return;
    }

    const now = new Date();
    const waktuInput = now.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });

    StorageService.addJurnalRecord({
      sekolah,
      tanggal,
      waktuInput,
      namaGuru,
      nipNuptk,
      kelas,
      jamKe,
      mataPelajaran,
      statusGuru,
      namaGuruPengganti: statusGuru === 'BADAL' ? namaGuruPengganti : undefined,
      materiPembelajaran,
      catatanJurnal,
      presensiSiswa: {
        total: totalSiswa,
        hadir: hadirSiswa,
        sakit: sakitSiswa,
        izin: izinSiswa,
        alpa: alpaSiswa,
        catatanSiswa: catatanPresensiSiswa,
      },
      tandaTanganUrl,
      fotoBuktiUrl,
    });

    try {
      confetti({
        particleCount: 70,
        spread: 60,
        origin: { y: 0.7 },
      });
    } catch {
      // ignore
    }

    alert('✅ Jurnal mengajar dan absensi guru berhasil disimpan!');
    setShowForm(false);
    resetForm();
    onRefresh();
  };

  const resetForm = () => {
    setNamaGuru('');
    setNipNuptk('');
    setKelas('');
    setMataPelajaran('');
    setStatusGuru('HADIR');
    setNamaGuruPengganti('');
    setMateriPembelajaran('');
    setCatatanJurnal('');
    setCatatanPresensiSiswa('');
    setTandaTanganUrl(undefined);
    setFotoBuktiUrl(undefined);
  };

  const handleDelete = (id: string) => {
    if (confirm('Apakah Anda yakin ingin menghapus catatan jurnal ini?')) {
      StorageService.deleteJurnalRecord(id);
      onRefresh();
    }
  };

  // Filtered records
  const filteredRecords = useMemo(() => {
    return jurnalRecords.filter((rec) => {
      // School filter
      if (activeSchool !== 'ALL' && rec.sekolah !== activeSchool) {
        return false;
      }
      // Date filter
      if (filterDate && rec.tanggal !== filterDate) {
        return false;
      }
      // Class filter
      if (filterKelas !== 'ALL' && rec.kelas !== filterKelas) {
        return false;
      }
      // Status filter
      if (filterStatus !== 'ALL' && rec.statusGuru !== filterStatus) {
        return false;
      }
      // Search query
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        const matchGuru = rec.namaGuru.toLowerCase().includes(q);
        const matchMapel = rec.mataPelajaran.toLowerCase().includes(q);
        const matchMateri = rec.materiPembelajaran.toLowerCase().includes(q);
        const matchKelas = rec.kelas.toLowerCase().includes(q);
        if (!matchGuru && !matchMapel && !matchMateri && !matchKelas) {
          return false;
        }
      }
      return true;
    });
  }, [jurnalRecords, activeSchool, filterDate, filterKelas, filterStatus, searchQuery]);

  // Statistics
  const stats = useMemo(() => {
    const schoolRecords =
      activeSchool === 'ALL'
        ? jurnalRecords
        : jurnalRecords.filter((r) => r.sekolah === activeSchool);

    const totalJurnal = schoolRecords.length;
    const hadirCount = schoolRecords.filter((r) => r.statusGuru === 'HADIR').length;
    const izinSakitCount = schoolRecords.filter(
      (r) => r.statusGuru === 'IZIN' || r.statusGuru === 'SAKIT'
    ).length;

    let totalSiswaSemua = 0;
    let totalHadirSiswaSemua = 0;
    schoolRecords.forEach((r) => {
      if (r.presensiSiswa) {
        totalSiswaSemua += r.presensiSiswa.total || 0;
        totalHadirSiswaSemua += r.presensiSiswa.hadir || 0;
      }
    });

    const studentAttendanceRate =
      totalSiswaSemua > 0
        ? Math.round((totalHadirSiswaSemua / totalSiswaSemua) * 100)
        : 100;

    return {
      totalJurnal,
      hadirCount,
      izinSakitCount,
      studentAttendanceRate,
    };
  }, [jurnalRecords, activeSchool]);

  const getStatusBadge = (status: GuruStatus) => {
    switch (status) {
      case 'HADIR':
        return <span className="bg-[#E58D64]/10 text-[#E58D64] text-[10px] font-bold font-['Space_Grotesk'] uppercase tracking-wider px-2 py-0.5 rounded border border-[#E58D64]/20">Hadir Mengajar</span>;
      case 'IZIN':
        return <span className="bg-amber-400/10 text-amber-400 text-[10px] font-bold font-['Space_Grotesk'] uppercase tracking-wider px-2 py-0.5 rounded border border-amber-400/20">Izin (Ada Tugas)</span>;
      case 'SAKIT':
        return <span className="bg-rose-400/10 text-rose-400 text-[10px] font-bold font-['Space_Grotesk'] uppercase tracking-wider px-2 py-0.5 rounded border border-rose-400/20">Sakit</span>;
      case 'DINAS_LUAR':
        return <span className="bg-sky-400/10 text-sky-400 text-[10px] font-bold font-['Space_Grotesk'] uppercase tracking-wider px-2 py-0.5 rounded border border-sky-400/20">Dinas Luar</span>;
      case 'BADAL':
        return <span className="bg-purple-400/10 text-purple-400 text-[10px] font-bold font-['Space_Grotesk'] uppercase tracking-wider px-2 py-0.5 rounded border border-purple-400/20">Guru Badal</span>;
      default:
        return null;
    }
  };

  return (
    <div id="jurnal-guru-tab" className="space-y-6">
      
      {/* Micro KPI Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="card p-5">
          <div className="flex items-center justify-between label mb-1">
            <span>Total Jurnal</span>
            <BookOpen className="w-4 h-4 text-[#E58D64]" />
          </div>
          <div className="text-2xl sm:text-3xl font-bold font-['Space_Grotesk'] text-[#F8F7F4]">{stats.totalJurnal}</div>
          <div className="text-[11px] text-[#F8F7F4]/50 mt-1">
            {activeSchool === 'ALL' ? 'Gabungan MTs & SMK' : activeSchool}
          </div>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between label mb-1">
            <span>Hadir Tatap Muka</span>
            <UserCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-bold font-['Space_Grotesk'] text-emerald-400">{stats.hadirCount}</div>
          <div className="text-[11px] text-[#F8F7F4]/50 mt-1">Sesi KBM reguler</div>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between label mb-1">
            <span>Izin / Sakit</span>
            <AlertCircle className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl sm:text-3xl font-bold font-['Space_Grotesk'] text-amber-400">{stats.izinSakitCount}</div>
          <div className="text-[11px] text-[#F8F7F4]/50 mt-1">Tugas mandiri siswa</div>
        </div>

        <div className="card p-5">
          <div className="flex items-center justify-between label mb-1">
            <span>Rerata Presensi</span>
            <Users className="w-4 h-4 text-[#E58D64]" />
          </div>
          <div className="text-2xl sm:text-3xl font-bold font-['Space_Grotesk'] text-[#E58D64]">{stats.studentAttendanceRate}%</div>
          <div className="text-[11px] text-[#F8F7F4]/50 mt-1">Kehadiran di kelas</div>
        </div>
      </div>

      {/* Action Header: Card with Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 card p-5">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-base font-bold font-['Space_Grotesk'] text-[#F8F7F4]">
              Jurnal Mengajar & Absensi Kelas
            </h2>
            <span className="text-xs font-bold font-['Space_Grotesk'] text-[#E58D64] bg-[#E58D64]/10 border border-[#E58D64]/20 px-2 py-0.5 rounded">
              {filteredRecords.length} Catatan
            </span>
          </div>
          <p className="text-xs text-[#F8F7F4]/60 mt-0.5">
            Pencatatan materi pelajaran, presensi kehadiran siswa, tanda tangan digital, dan dokumentasi foto.
          </p>
        </div>

        <button
          id="btn-tambah-jurnal"
          type="button"
          onClick={() => {
            setShowForm(!showForm);
            if (!showForm && activeSchool !== 'ALL') {
              setSekolah(activeSchool);
            }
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
              <span>+ Input Jurnal Guru</span>
            </>
          )}
        </button>
      </div>

      {/* FORM INPUT JURNAL */}
      {showForm && (
        <div id="form-input-jurnal-container" className="card p-5 sm:p-6 border-[#E58D64]/40 animate-in fade-in slide-in-from-top-4 duration-150">
          <div className="border-b border-white/10 pb-4 mb-5 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold font-['Space_Grotesk'] text-[#F8F7F4] flex items-center gap-2">
                <span className="text-[#E58D64]">✍️</span>
                <span>Formulir Jurnal Mengajar & Presensi Kelas</span>
              </h3>
              <p className="text-xs text-[#F8F7F4]/60 mt-0.5">Lengkapi data jam pelajaran dan materi yang disampaikan.</p>
            </div>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="text-[#F8F7F4]/50 hover:text-[#F8F7F4] p-1 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            
            {/* Row 1: Sekolah, Tanggal, Jam Ke */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#F8F7F4]/80 mb-1 font-['Space_Grotesk']">
                  Lembaga / Sekolah <span className="text-[#E58D64]">*</span>
                </label>
                <select
                  id="input-jurnal-sekolah"
                  value={sekolah}
                  onChange={(e) => {
                    const val = e.target.value as 'MTS' | 'SMK';
                    setSekolah(val);
                    setNamaGuru('');
                    setKelas('');
                    setMataPelajaran('');
                  }}
                  className="w-full text-xs font-medium px-3 py-2 border border-white/15 rounded-[6px] bg-[#141416] text-[#F8F7F4] focus:border-[#E58D64] outline-hidden"
                >
                  <option value="MTS">MTs Manba'ul Islam</option>
                  <option value="SMK">SMK YAK 1</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#F8F7F4]/80 mb-1 font-['Space_Grotesk']">
                  Tanggal Mengajar <span className="text-[#E58D64]">*</span>
                </label>
                <input
                  id="input-jurnal-tanggal"
                  type="date"
                  value={tanggal}
                  onChange={(e) => setTanggal(e.target.value)}
                  className="w-full text-xs font-medium px-3 py-2 border border-white/15 rounded-[6px] bg-[#141416] text-[#F8F7F4] focus:border-[#E58D64] outline-hidden"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#F8F7F4]/80 mb-1 font-['Space_Grotesk']">
                  Jam Pelajaran Ke- <span className="text-[#E58D64]">*</span>
                </label>
                <select
                  id="input-jurnal-jam"
                  value={jamKe}
                  onChange={(e) => setJamKe(e.target.value)}
                  className="w-full text-xs font-medium px-3 py-2 border border-white/15 rounded-[6px] bg-[#141416] text-[#F8F7F4] focus:border-[#E58D64] outline-hidden"
                >
                  {settings.jamPelajaranList.map((j) => (
                    <option key={j.jamKe} value={j.jamKe}>
                      Jam Ke-{j.jamKe} ({j.waktu})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Row 2: Nama Guru, NIP, Status Guru */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#F8F7F4]/80 mb-1 font-['Space_Grotesk']">
                  Nama Guru Pengajar <span className="text-[#E58D64]">*</span>
                </label>
                <input
                  id="input-jurnal-guru"
                  type="text"
                  list="teacher-suggestions"
                  value={namaGuru}
                  onChange={(e) => handleTeacherSelect(e.target.value)}
                  placeholder="Ketik atau pilih nama guru..."
                  className="w-full text-xs font-medium px-3 py-2 border border-white/15 rounded-[6px] bg-[#141416] text-[#F8F7F4] placeholder:text-[#F8F7F4]/30 focus:border-[#E58D64] outline-hidden"
                  required
                />
                <datalist id="teacher-suggestions">
                  {availableTeachers.map((t) => (
                    <option key={t.id} value={t.nama}>
                      {t.mapelUtama ? `[${t.mapelUtama}]` : ''}
                    </option>
                  ))}
                </datalist>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#F8F7F4]/80 mb-1 font-['Space_Grotesk']">
                  NIP / NUPTK (Opsional)
                </label>
                <input
                  id="input-jurnal-nip"
                  type="text"
                  value={nipNuptk}
                  onChange={(e) => setNipNuptk(e.target.value)}
                  placeholder="Nomor Identitas Pegawai"
                  className="w-full text-xs font-medium px-3 py-2 border border-white/15 rounded-[6px] bg-[#141416] text-[#F8F7F4] placeholder:text-[#F8F7F4]/30 focus:border-[#E58D64] outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#F8F7F4]/80 mb-1 font-['Space_Grotesk']">
                  Status Kehadiran Guru <span className="text-[#E58D64]">*</span>
                </label>
                <select
                  id="input-jurnal-status"
                  value={statusGuru}
                  onChange={(e) => setStatusGuru(e.target.value as GuruStatus)}
                  className="w-full text-xs font-bold px-3 py-2 border border-white/15 rounded-[6px] bg-[#141416] text-[#F8F7F4] focus:border-[#E58D64] outline-hidden"
                >
                  <option value="HADIR">Hadir Mengajar</option>
                  <option value="IZIN">Izin (Diberi Tugas)</option>
                  <option value="SAKIT">Sakit (Diberi Tugas)</option>
                  <option value="DINAS_LUAR">Tugas Luar / Dinas</option>
                  <option value="BADAL">Guru Pengganti (Badal)</option>
                </select>
              </div>
            </div>

            {statusGuru === 'BADAL' && (
              <div className="p-3 bg-[#141416] border border-purple-500/40 rounded-[6px]">
                <label className="block text-xs font-bold text-purple-300 mb-1 font-['Space_Grotesk']">
                  Nama Guru Pengganti (Badal) <span className="text-[#E58D64]">*</span>
                </label>
                <input
                  type="text"
                  value={namaGuruPengganti}
                  onChange={(e) => setNamaGuruPengganti(e.target.value)}
                  placeholder="Masukkan nama guru yang menggantikan jam KBM..."
                  className="w-full text-xs font-medium px-3 py-2 border border-purple-400/30 rounded-[4px] bg-[#1A1A1C] text-[#F8F7F4] outline-hidden"
                  required
                />
              </div>
            )}

            {/* Row 3: Kelas & Mata Pelajaran */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#F8F7F4]/80 mb-1 font-['Space_Grotesk']">
                  Kelas / Rombel <span className="text-[#E58D64]">*</span>
                </label>
                <input
                  id="input-jurnal-kelas"
                  type="text"
                  list="class-suggestions"
                  value={kelas}
                  onChange={(e) => handleClassSelect(e.target.value)}
                  placeholder="Pilih atau ketik kelas (contoh: VII-A, X TKJ)..."
                  className="w-full text-xs font-medium px-3 py-2 border border-white/15 rounded-[6px] bg-[#141416] text-[#F8F7F4] placeholder:text-[#F8F7F4]/30 focus:border-[#E58D64] outline-hidden"
                  required
                />
                <datalist id="class-suggestions">
                  {availableClasses.map((k) => (
                    <option key={k.id} value={k.nama}>
                      {k.waliKelas ? `Wali: ${k.waliKelas} (${k.jumlahSiswa} Siswa)` : ''}
                    </option>
                  ))}
                </datalist>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#F8F7F4]/80 mb-1 font-['Space_Grotesk']">
                  Mata Pelajaran <span className="text-[#E58D64]">*</span>
                </label>
                <input
                  id="input-jurnal-mapel"
                  type="text"
                  list="subject-suggestions"
                  value={mataPelajaran}
                  onChange={(e) => setMataPelajaran(e.target.value)}
                  placeholder="Pilih atau ketik mata pelajaran..."
                  className="w-full text-xs font-medium px-3 py-2 border border-white/15 rounded-[6px] bg-[#141416] text-[#F8F7F4] placeholder:text-[#F8F7F4]/30 focus:border-[#E58D64] outline-hidden"
                  required
                />
                <datalist id="subject-suggestions">
                  {availableSubjects.map((m) => (
                    <option key={m.id} value={m.nama}>
                      [{m.kelompok}]
                    </option>
                  ))}
                </datalist>
              </div>
            </div>

            {/* Presensi Siswa Card */}
            <div className="bg-[#141416] border border-white/10 rounded-[6px] p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="text-xs font-bold text-[#F8F7F4] flex items-center gap-1.5 font-['Space_Grotesk']">
                  <Users className="w-4 h-4 text-[#E58D64]" />
                  <span>Presensi & Kehadiran Siswa di Kelas</span>
                </div>
                <div className="text-xs font-bold font-['Space_Grotesk'] px-2.5 py-0.5 rounded bg-[#E58D64]/10 text-[#E58D64] border border-[#E58D64]/20">
                  Tingkat Kehadiran:{' '}
                  {totalSiswa > 0 ? Math.round((hadirSiswa / totalSiswa) * 100) : 0}%
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                <div className="bg-[#1A1A1C] p-2.5 rounded-[4px] border border-white/10">
                  <label className="block text-[10px] font-bold text-[#F8F7F4]/50 font-['Space_Grotesk'] uppercase">
                    Total Siswa
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={totalSiswa}
                    onChange={(e) => handleTotalSiswaChange(parseInt(e.target.value) || 0)}
                    className="w-full text-sm font-bold text-[#F8F7F4] bg-transparent border-0 outline-hidden"
                  />
                </div>

                <div className="bg-emerald-950/30 p-2.5 rounded-[4px] border border-emerald-500/30">
                  <label className="block text-[10px] font-bold text-emerald-400 font-['Space_Grotesk'] uppercase">
                    Hadir (Otomatis)
                  </label>
                  <input
                    type="number"
                    value={hadirSiswa}
                    readOnly
                    className="w-full text-sm font-bold text-emerald-400 bg-transparent border-0 outline-hidden cursor-default"
                  />
                </div>

                <div className="bg-rose-950/30 p-2.5 rounded-[4px] border border-rose-500/30">
                  <label className="block text-[10px] font-bold text-rose-400 font-['Space_Grotesk'] uppercase">
                    Sakit (S)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={sakitSiswa}
                    onChange={(e) => handleSiswaChange('sakit', parseInt(e.target.value) || 0)}
                    className="w-full text-sm font-bold text-rose-400 bg-transparent border-0 outline-hidden"
                  />
                </div>

                <div className="bg-amber-950/30 p-2.5 rounded-[4px] border border-amber-500/30">
                  <label className="block text-[10px] font-bold text-amber-400 font-['Space_Grotesk'] uppercase">
                    Izin (I)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={izinSiswa}
                    onChange={(e) => handleSiswaChange('izin', parseInt(e.target.value) || 0)}
                    className="w-full text-sm font-bold text-amber-400 bg-transparent border-0 outline-hidden"
                  />
                </div>

                <div className="bg-[#1A1A1C] p-2.5 rounded-[4px] border border-white/10">
                  <label className="block text-[10px] font-bold text-[#F8F7F4]/50 font-['Space_Grotesk'] uppercase">
                    Alpa (A)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={alpaSiswa}
                    onChange={(e) => handleSiswaChange('alpa', parseInt(e.target.value) || 0)}
                    className="w-full text-sm font-bold text-[#F8F7F4] bg-transparent border-0 outline-hidden"
                  />
                </div>
              </div>

              {(sakitSiswa > 0 || izinSiswa > 0 || alpaSiswa > 0) && (
                <div>
                  <label className="block text-[11px] font-medium text-[#F8F7F4]/70 mb-1">
                    Nama Siswa yang Berhalangan Hadir & Keterangan:
                  </label>
                  <input
                    type="text"
                    value={catatanPresensiSiswa}
                    onChange={(e) => setCatatanPresensiSiswa(e.target.value)}
                    placeholder="Contoh: Sakit: Rizky (Demam); Izin: Ahmad (Lomba LKS); Alpa: Dimas"
                    className="w-full text-xs px-3 py-1.5 border border-white/15 rounded-[4px] bg-[#1A1A1C] text-[#F8F7F4] outline-hidden"
                  />
                </div>
              )}
            </div>

            {/* Materi Pembelajaran & Catatan Jurnal */}
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#F8F7F4]/80 mb-1 font-['Space_Grotesk']">
                  Materi / Topik / Capaian Pembelajaran <span className="text-[#E58D64]">*</span>
                </label>
                <textarea
                  id="input-jurnal-materi"
                  rows={2}
                  value={materiPembelajaran}
                  onChange={(e) => setMateriPembelajaran(e.target.value)}
                  placeholder="Tuliskan pokok materi / kompetensi dasar yang diajarkan pada pertemuan ini..."
                  className="w-full text-xs font-medium p-3 border border-white/15 rounded-[6px] bg-[#141416] text-[#F8F7F4] placeholder:text-[#F8F7F4]/30 focus:border-[#E58D64] outline-hidden"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#F8F7F4]/80 mb-1 font-['Space_Grotesk']">
                  Catatan Guru / Perkembangan Kelas / Kejadian Khusus (Opsional)
                </label>
                <textarea
                  id="input-jurnal-catatan"
                  rows={2}
                  value={catatanJurnal}
                  onChange={(e) => setCatatanJurnal(e.target.value)}
                  placeholder="Catatan keaktifan siswa, kendala praktikum di lab, atau tindak lanjut pembelajaran..."
                  className="w-full text-xs font-medium p-3 border border-white/15 rounded-[6px] bg-[#141416] text-[#F8F7F4] placeholder:text-[#F8F7F4]/30 focus:border-[#E58D64] outline-hidden"
                />
              </div>
            </div>

            {/* Tanda Tangan & Foto Bukti */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-2">
              <SignaturePad
                label="Tanda Tangan Digital Guru Pengajar"
                initialValue={tandaTanganUrl}
                onSave={(url) => setTandaTanganUrl(url)}
                onClear={() => setTandaTanganUrl(undefined)}
              />

              <PhotoCapture
                label="Foto Dokumentasi / Suasana KBM"
                initialPhotoUrl={fotoBuktiUrl}
                onPhotoSelected={(url) => setFotoBuktiUrl(url)}
                onPhotoCleared={() => setFotoBuktiUrl(undefined)}
              />
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
              <button
                type="button"
                onClick={() => {
                  setShowForm(false);
                  resetForm();
                }}
                className="px-4 py-2.5 text-xs font-medium text-[#F8F7F4]/70 bg-[#1A1A1C] hover:bg-white/5 rounded-[6px] transition cursor-pointer"
              >
                Batal
              </button>

              <button
                id="btn-simpan-jurnal"
                type="submit"
                className="px-6 py-2.5 text-xs sm:text-sm font-bold font-['Space_Grotesk'] text-[#111113] bg-[#E58D64] hover:bg-[#d47c54] rounded-[6px] shadow-sm flex items-center gap-2 transition cursor-pointer"
              >
                <CheckCircle className="w-4 h-4" />
                <span>Simpan Jurnal & Absensi</span>
              </button>
            </div>

          </form>
        </div>
      )}

      {/* FILTER & SEARCH CONTROLS (Dark Card) */}
      <div className="card p-5 space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          
          {/* Search Input */}
          <div className="relative">
            <Search className="w-4 h-4 text-[#F8F7F4]/40 absolute left-3.5 top-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari guru, mapel, materi..."
              className="w-full text-xs pl-10 pr-3 py-2.5 border border-white/15 rounded-[6px] bg-[#141416] text-[#F8F7F4] placeholder:text-[#F8F7F4]/40 focus:border-[#E58D64] outline-hidden font-medium"
            />
          </div>

          {/* Date Filter */}
          <div className="relative">
            <Calendar className="w-4 h-4 text-[#F8F7F4]/40 absolute left-3.5 top-3" />
            <input
              type="date"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              className="w-full text-xs pl-10 pr-3 py-2.5 border border-white/15 rounded-[6px] bg-[#141416] text-[#F8F7F4] focus:border-[#E58D64] outline-hidden font-medium"
            />
          </div>

          {/* Class Filter */}
          <div>
            <select
              value={filterKelas}
              onChange={(e) => setFilterKelas(e.target.value)}
              className="w-full text-xs px-3.5 py-2.5 border border-white/15 rounded-[6px] bg-[#141416] text-[#F8F7F4] focus:border-[#E58D64] outline-hidden font-medium"
            >
              <option value="ALL">Semua Kelas</option>
              {settings.masterKelas.map((k) => (
                <option key={k.id} value={k.nama}>
                  [{k.sekolah}] {k.nama}
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full text-xs px-3.5 py-2.5 border border-white/15 rounded-[6px] bg-[#141416] text-[#F8F7F4] focus:border-[#E58D64] outline-hidden font-medium"
            >
              <option value="ALL">Semua Status Guru</option>
              <option value="HADIR">Hadir Mengajar</option>
              <option value="IZIN">Izin</option>
              <option value="SAKIT">Sakit</option>
              <option value="DINAS_LUAR">Dinas Luar</option>
              <option value="BADAL">Guru Badal</option>
            </select>
          </div>

        </div>

        {(searchQuery || filterDate || filterKelas !== 'ALL' || filterStatus !== 'ALL') && (
          <div className="flex items-center justify-between text-xs text-[#F8F7F4]/60 pt-1">
            <span>Filter aktif diterapkan</span>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setFilterDate('');
                setFilterKelas('ALL');
                setFilterStatus('ALL');
              }}
              className="text-[#E58D64] hover:underline font-bold cursor-pointer font-['Space_Grotesk']"
            >
              Reset Filter
            </button>
          </div>
        )}
      </div>

      {/* JURNAL RECORDS LIST / CARDS */}
      {filteredRecords.length === 0 ? (
        <div className="card p-12 text-center border-dashed border-white/20">
          <BookOpen className="w-10 h-10 text-[#F8F7F4]/30 mx-auto mb-3" />
          <h3 className="text-base font-bold font-['Space_Grotesk'] text-[#F8F7F4]">Belum Ada Catatan Jurnal</h3>
          <p className="text-xs text-[#F8F7F4]/50 max-w-md mx-auto mt-1">
            Tidak ada catatan yang cocok dengan filter. Klik tombol "+ Input Jurnal Guru" untuk menambahkan catatan baru.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filteredRecords.map((record) => {
            const isMts = record.sekolah === 'MTS';
            const presensi = record.presensiSiswa || { total: 0, hadir: 0, sakit: 0, izin: 0, alpa: 0 };
            const attendancePct =
              presensi.total > 0
                ? Math.round((presensi.hadir / presensi.total) * 100)
                : 100;

            return (
              <div
                key={record.id}
                id={`jurnal-card-${record.id}`}
                className="card p-5 sm:p-6 hover:border-[#E58D64]/50 transition-all space-y-4"
              >
                {/* Card Top: Institution, Date, Class, Status */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-3">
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

                    <span className="text-xs font-semibold text-[#F8F7F4] flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-[#F8F7F4]/40" />
                      {record.tanggal}
                    </span>

                    <span className="text-xs text-[#F8F7F4]/50 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-[#F8F7F4]/40" />
                      Jam Ke-{record.jamKe} ({record.waktuInput})
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {getStatusBadge(record.statusGuru)}
                    <button
                      type="button"
                      onClick={() => setSelectedRecord(record)}
                      className="p-1 text-[#F8F7F4]/50 hover:text-[#E58D64] transition cursor-pointer"
                      title="Lihat Rincian"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(record.id)}
                      className="p-1 text-[#F8F7F4]/50 hover:text-rose-400 transition cursor-pointer"
                      title="Hapus Catatan"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {/* Card Body: Guru, Mapel, Presensi & Materi */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-1">
                    <div className="label">Guru Pengajar</div>
                    <div className="text-sm font-bold font-['Space_Grotesk'] text-[#F8F7F4] flex items-center gap-1.5">
                      <UserCheck className="w-4 h-4 text-[#E58D64]" />
                      <span>{record.namaGuru}</span>
                    </div>
                    <div className="text-xs font-semibold text-[#E58D64]">
                      {record.mataPelajaran}
                    </div>
                    {record.nipNuptk && (
                      <div className="text-[10px] text-[#F8F7F4]/40 font-mono">
                        NIP: {record.nipNuptk}
                      </div>
                    )}
                    {record.statusGuru === 'BADAL' && record.namaGuruPengganti && (
                      <div className="text-[11px] text-purple-400 font-medium">
                        Badal: {record.namaGuruPengganti}
                      </div>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <div className="label">Kelas & Presensi Siswa</div>
                    <div className="text-xs font-bold font-['Space_Grotesk'] text-[#F8F7F4]">{record.kelas}</div>
                    <div className="flex items-center gap-2 text-xs">
                      <span className="text-emerald-400 font-bold">{presensi.hadir} Hadir</span>
                      {presensi.sakit > 0 && <span className="text-rose-400">({presensi.sakit} S)</span>}
                      {presensi.izin > 0 && <span className="text-amber-400">({presensi.izin} I)</span>}
                      {presensi.alpa > 0 && <span className="text-[#F8F7F4]/50">({presensi.alpa} A)</span>}
                      <span className="text-[10px] text-[#F8F7F4]/40">/ {presensi.total} Total</span>
                    </div>
                    <div className="w-full bg-white/10 rounded-full h-1.5 overflow-hidden">
                      <div
                        className="bg-[#E58D64] h-1.5 rounded-full"
                        style={{ width: `${attendancePct}%` }}
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5 md:border-l md:border-white/10 md:pl-4">
                    <div className="label">Materi Pembelajaran</div>
                    <p className="text-xs text-[#F8F7F4]/80 line-clamp-2 font-medium">
                      {record.materiPembelajaran}
                    </p>
                    {record.catatanJurnal && (
                      <p className="text-[11px] text-[#F8F7F4]/50 italic line-clamp-1">
                        Catatan: {record.catatanJurnal}
                      </p>
                    )}
                  </div>
                </div>

                {/* Card Footer: Signature & Photo indicators */}
                {(record.tandaTanganUrl || record.fotoBuktiUrl || presensi.catatanSiswa) && (
                  <div className="flex items-center justify-between pt-2 border-t border-white/10 text-[11px] text-[#F8F7F4]/50">
                    <div className="flex items-center gap-3">
                      {record.tandaTanganUrl && (
                        <span className="flex items-center gap-1 text-emerald-400 font-medium font-['Space_Grotesk']">
                          <CheckCircle className="w-3 h-3" /> TTD Terverifikasi
                        </span>
                      )}
                      {record.fotoBuktiUrl && (
                        <span className="flex items-center gap-1 text-sky-400 font-medium font-['Space_Grotesk']">
                          <CheckCircle className="w-3 h-3" /> Foto Dokumentasi
                        </span>
                      )}
                    </div>
                    {presensi.catatanSiswa && (
                      <span className="text-[#F8F7F4]/50 truncate max-w-xs">
                        Ket: {presensi.catatanSiswa}
                      </span>
                    )}
                  </div>
                )}

              </div>
            );
          })}
        </div>
      )}

      {/* DETAIL MODAL */}
      {selectedRecord && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="card max-w-2xl w-full p-6 space-y-4 max-h-[90vh] overflow-y-auto shadow-2xl border-white/20 animate-in zoom-in-95 duration-100">
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <div>
                <span className="text-[10px] font-bold font-['Space_Grotesk'] uppercase tracking-wider px-2 py-0.5 rounded bg-[#E58D64]/10 text-[#E58D64] border border-[#E58D64]/20">
                  {selectedRecord.sekolah === 'MTS' ? "MTs Manba'ul Islam" : 'SMK YAK 1'}
                </span>
                <h3 className="text-base font-bold font-['Space_Grotesk'] text-[#F8F7F4] mt-1">
                  Detail Jurnal & Absensi Mengajar
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRecord(null)}
                className="text-[#F8F7F4]/50 hover:text-[#F8F7F4] p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="bg-[#141416] p-2.5 rounded-[4px] border border-white/10">
                <span className="label block mb-1">Tanggal & Waktu</span>
                <p className="font-bold text-[#F8F7F4]">{selectedRecord.tanggal} (Pukul {selectedRecord.waktuInput})</p>
              </div>
              <div className="bg-[#141416] p-2.5 rounded-[4px] border border-white/10">
                <span className="label block mb-1">Jam Pelajaran</span>
                <p className="font-bold text-[#F8F7F4]">Jam Ke-{selectedRecord.jamKe}</p>
              </div>
              <div className="bg-[#141416] p-2.5 rounded-[4px] border border-white/10">
                <span className="label block mb-1">Guru Pengajar</span>
                <p className="font-bold text-[#F8F7F4]">{selectedRecord.namaGuru}</p>
                {selectedRecord.nipNuptk && <p className="text-[10px] text-[#F8F7F4]/40 font-mono">NIP: {selectedRecord.nipNuptk}</p>}
              </div>
              <div className="bg-[#141416] p-2.5 rounded-[4px] border border-white/10">
                <span className="label block mb-1">Kelas & Mapel</span>
                <p className="font-bold text-[#F8F7F4]">{selectedRecord.kelas} - {selectedRecord.mataPelajaran}</p>
              </div>
            </div>

            <div className="bg-[#141416] p-3 rounded-[4px] border border-white/10 space-y-1">
              <span className="label block mb-0.5">Materi Pembelajaran</span>
              <p className="text-xs font-semibold text-[#F8F7F4]">{selectedRecord.materiPembelajaran}</p>
            </div>

            {selectedRecord.catatanJurnal && (
              <div className="bg-[#141416] p-3 rounded-[4px] border border-white/10 space-y-1">
                <span className="label block mb-0.5">Catatan Guru</span>
                <p className="text-xs text-[#F8F7F4]/80 italic">{selectedRecord.catatanJurnal}</p>
              </div>
            )}

            {selectedRecord.presensiSiswa && (
              <div className="bg-[#141416] border border-emerald-500/30 p-3 rounded-[4px] text-xs space-y-1">
                <span className="font-bold font-['Space_Grotesk'] text-emerald-400">Rekap Presensi Siswa:</span>
                <div className="flex items-center gap-4 text-[#F8F7F4]/90 pt-1">
                  <span>Hadir: <b className="text-emerald-400">{selectedRecord.presensiSiswa.hadir}</b></span>
                  <span>Sakit: <b className="text-rose-400">{selectedRecord.presensiSiswa.sakit}</b></span>
                  <span>Izin: <b className="text-amber-400">{selectedRecord.presensiSiswa.izin}</b></span>
                  <span>Alpa: <b className="text-[#F8F7F4]/50">{selectedRecord.presensiSiswa.alpa}</b></span>
                  <span>Total: <b>{selectedRecord.presensiSiswa.total}</b></span>
                </div>
                {selectedRecord.presensiSiswa.catatanSiswa && (
                  <p className="text-[11px] text-[#F8F7F4]/60 mt-1">
                    Keterangan: {selectedRecord.presensiSiswa.catatanSiswa}
                  </p>
                )}
              </div>
            )}

            {/* Photos & Signature Preview in Modal */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {selectedRecord.tandaTanganUrl && (
                <div className="border border-white/10 rounded-[6px] p-2 bg-[#141416] text-center">
                  <span className="label block mb-1">
                    Tanda Tangan Guru
                  </span>
                  <img
                    src={selectedRecord.tandaTanganUrl}
                    alt="TTD Guru"
                    className="max-h-24 mx-auto object-contain"
                  />
                </div>
              )}

              {selectedRecord.fotoBuktiUrl && (
                <div className="border border-white/10 rounded-[6px] p-2 bg-[#141416] text-center">
                  <span className="label block mb-1">
                    Foto Dokumentasi
                  </span>
                  <img
                    src={selectedRecord.fotoBuktiUrl}
                    alt="Foto KBM"
                    className="max-h-36 mx-auto rounded object-contain"
                  />
                </div>
              )}
            </div>

            <div className="flex justify-end pt-3 border-t border-white/10">
              <button
                type="button"
                onClick={() => setSelectedRecord(null)}
                className="px-4 py-2 bg-white/10 hover:bg-white/20 text-[#F8F7F4] text-xs font-['Space_Grotesk'] font-bold rounded-[4px] transition cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
