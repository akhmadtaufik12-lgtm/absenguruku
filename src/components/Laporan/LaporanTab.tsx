import React, { useState, useMemo } from 'react';
import {
  AppSettings,
  AbsensiJurnalRecord,
  PiketRecord,
  PejabatRecord,
  ImamSholatRecord,
  SchoolType,
} from '../../types';
import { PrintableReport } from './PrintableReport';
import {
  FileText,
  Printer,
  Download,
  Calendar,
  DollarSign,
  BookOpen,
  Shield,
  Briefcase,
  Sparkles,
} from 'lucide-react';

interface LaporanTabProps {
  settings: AppSettings;
  activeSchool: SchoolType;
  jurnalRecords: AbsensiJurnalRecord[];
  piketRecords: PiketRecord[];
  pejabatRecords: PejabatRecord[];
  imamRecords: ImamSholatRecord[];
}

export const LaporanTab: React.FC<LaporanTabProps> = ({
  settings,
  activeSchool,
  jurnalRecords,
  piketRecords,
  pejabatRecords,
  imamRecords,
}) => {
  const [reportType, setReportType] = useState<
    'jurnal' | 'piket' | 'pejabat' | 'imam' | 'honorarium'
  >('jurnal');

  const [dateRange, setDateRange] = useState<'today' | 'week' | 'month' | 'custom'>('month');
  const [startDate, setStartDate] = useState<string>('');
  const [endDate, setEndDate] = useState<string>('');
  const [isPrintMode, setIsPrintMode] = useState(false);

  // Initialize date defaults
  React.useEffect(() => {
    const now = new Date();
    const today = now.toISOString().split('T')[0];

    if (dateRange === 'today') {
      setStartDate(today);
      setEndDate(today);
    } else if (dateRange === 'week') {
      const pastWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000)
        .toISOString()
        .split('T')[0];
      setStartDate(pastWeek);
      setEndDate(today);
    } else if (dateRange === 'month') {
      const year = now.getFullYear();
      const month = String(now.getMonth() + 1).padStart(2, '0');
      setStartDate(`${year}-${month}-01`);
      setEndDate(today);
    }
  }, [dateRange]);

  // Export to CSV Function
  const exportToCSV = () => {
    let csvContent = 'data:text/csv;charset=utf-8,';
    let filename = `Laporan_${reportType}_${new Date().toISOString().split('T')[0]}.csv`;

    if (reportType === 'jurnal') {
      csvContent += 'No,Tanggal,Waktu,Lembaga,Guru,NIP,Kelas,Jam_Ke,Mapel,Status_Guru,Materi,Siswa_Total,Siswa_Hadir,Siswa_Sakit,Siswa_Izin,Siswa_Alpa,Catatan\n';
      jurnalRecords.forEach((r, idx) => {
        const p = r.presensiSiswa || { total: 0, hadir: 0, sakit: 0, izin: 0, alpa: 0 };
        const cleanMateri = `"${(r.materiPembelajaran || '').replace(/"/g, '""')}"`;
        const cleanCatatan = `"${(r.catatanJurnal || '').replace(/"/g, '""')}"`;
        csvContent += `${idx + 1},${r.tanggal},${r.waktuInput},${r.sekolah},"${r.namaGuru}","${r.nipNuptk || ''}","${r.kelas}",${r.jamKe},"${r.mataPelajaran}",${r.statusGuru},${cleanMateri},${p.total},${p.hadir},${p.sakit},${p.izin},${p.alpa},${cleanCatatan}\n`;
      });
    } else if (reportType === 'honorarium') {
      csvContent += 'No,Nama_Guru,NIP_NUPTK,Jam_Tatap_Muka,Tarif_Per_Jam,Estimasi_Honorarium\n';
      const schoolKey = activeSchool === 'SMK' ? 'SMK' : 'MTS';
      const rate = settings.honorPerJam[schoolKey] || 35000;
      teacherHonorStats.forEach((t, idx) => {
        csvContent += `${idx + 1},"${t.nama}","${t.nip}",${t.hadirJam},${rate},${t.hadirJam * rate}\n`;
      });
    } else if (reportType === 'piket') {
      csvContent += 'No,Tanggal,Lembaga,Nama_Guru_Piket,Status,Waktu_Tugas,Siswa_Terlambat,Guru_Kosong,Catatan\n';
      piketRecords.forEach((r, idx) => {
        const cleanCat = `"${(r.catatanPiket || '').replace(/"/g, '""')}"`;
        csvContent += `${idx + 1},${r.tanggal},${r.sekolah},"${r.namaGuru}",${r.status},"${r.waktuAbsen} - ${r.waktuPulang || ''}",${r.siswaTerlambatCount || 0},${r.guruTidakHadirCount || 0},${cleanCat}\n`;
      });
    } else if (reportType === 'pejabat') {
      csvContent += 'No,Tanggal,Lembaga,Nama,Jabatan,Status,Jam_Absen,Lokasi_Dinas,Agenda\n';
      pejabatRecords.forEach((r, idx) => {
        const cleanAgenda = `"${(r.catatanPejabat || '').replace(/"/g, '""')}"`;
        csvContent += `${idx + 1},${r.tanggal},${r.sekolah},"${r.namaGuru}","${r.jabatan}",${r.status},"${r.waktuAbsen} - ${r.waktuPulang || ''}","${r.lokasiDinas || ''}",${cleanAgenda}\n`;
      });
    } else if (reportType === 'imam') {
      csvContent += 'No,Tanggal,Lembaga,Jenis_Sholat,Imam,Badal,Muadzin,Kultum,Tema,Tempat,Total_Jamaah\n';
      imamRecords.forEach((r, idx) => {
        const total = (r.jamaahPutraCount || 0) + (r.jamaahPutriCount || 0) + (r.jamaahGuruCount || 0);
        csvContent += `${idx + 1},${r.tanggal},${r.sekolah},${r.jenisSholat},"${r.namaImam}","${r.namaBadal || ''}","${r.namaMuadzin || ''}","${r.namaKultum || ''}","${r.temaKultum || ''}","${r.tempat}",${total}\n`;
      });
    }

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Teacher stats for honorarium
  const teacherHonorStats = useMemo(() => {
    const map: Record<
      string,
      {
        nama: string;
        nip: string;
        sekolah: 'MTS' | 'SMK';
        hadirJam: number;
        izinCount: number;
        sakitCount: number;
        badalCount: number;
        totalJam: number;
      }
    > = {};

    jurnalRecords.forEach((rec) => {
      if (activeSchool !== 'ALL' && rec.sekolah !== activeSchool) return;
      if (startDate && rec.tanggal < startDate) return;
      if (endDate && rec.tanggal > endDate) return;

      const key = rec.namaGuru;
      if (!map[key]) {
        map[key] = {
          nama: rec.namaGuru,
          nip: rec.nipNuptk || '-',
          sekolah: rec.sekolah,
          hadirJam: 0,
          izinCount: 0,
          sakitCount: 0,
          badalCount: 0,
          totalJam: 0,
        };
      }

      const jamMultiplier = 2; // e.g. Jam 1-2 = 2 JP

      if (rec.statusGuru === 'HADIR') {
        map[key].hadirJam += jamMultiplier;
        map[key].totalJam += jamMultiplier;
      } else if (rec.statusGuru === 'IZIN') {
        map[key].izinCount += 1;
      } else if (rec.statusGuru === 'SAKIT') {
        map[key].sakitCount += 1;
      } else if (rec.statusGuru === 'BADAL') {
        map[key].badalCount += 1;
      }
    });

    return Object.values(map);
  }, [jurnalRecords, activeSchool, startDate, endDate]);

  if (isPrintMode) {
    return (
      <PrintableReport
        settings={settings}
        activeSchool={activeSchool}
        reportType={reportType}
        startDate={startDate}
        endDate={endDate}
        jurnalRecords={jurnalRecords}
        piketRecords={piketRecords}
        pejabatRecords={pejabatRecords}
        imamRecords={imamRecords}
        onClose={() => setIsPrintMode(false)}
      />
    );
  }

  const schoolKey = activeSchool === 'SMK' ? 'SMK' : 'MTS';
  const currentRate = settings.honorPerJam[schoolKey] || 35000;
  const totalHonorAll = teacherHonorStats.reduce(
    (acc, curr) => acc + curr.hadirJam * currentRate,
    0
  );
  const totalJamAll = teacherHonorStats.reduce((acc, curr) => acc + curr.hadirJam, 0);

  return (
    <div id="laporan-tab-container" className="space-y-6">
      
      {/* Top Action Banner */}
      <div className="card p-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-base sm:text-lg font-bold font-['Space_Grotesk'] text-[#F8F7F4]">
                Pusat Rekapitulasi & Laporan Administrasi
              </h2>
            </div>
            <p className="text-xs text-[#F8F7F4]/60 mt-1 max-w-xl">
              Pilih kategori laporan, rentang tanggal, lakukan perhitungan jam tatap muka/honorarium guru, dan cetak dokumen resmi ber-Kop Surat.
            </p>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <button
              type="button"
              id="btn-export-csv"
              onClick={exportToCSV}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#141416] border border-white/15 rounded-[6px] text-xs font-bold font-['Space_Grotesk'] text-[#F8F7F4] hover:bg-white/5 transition cursor-pointer"
            >
              <Download className="w-4 h-4 text-[#E58D64]" />
              <span>Ekspor CSV / Excel</span>
            </button>

            <button
              type="button"
              id="btn-open-print-preview"
              onClick={() => setIsPrintMode(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#E58D64] hover:bg-[#d47c54] text-[#111113] rounded-[6px] text-xs font-bold font-['Space_Grotesk'] transition cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Format Cetak PDF (Kop)</span>
            </button>
          </div>
        </div>
      </div>

      {/* FILTER & CATEGORY SELECTORS */}
      <div className="card p-6 space-y-5">
        
        {/* Module / Report Type Buttons */}
        <div>
          <label className="block label mb-2.5">
            Pilih Modul Laporan:
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
            <button
              type="button"
              onClick={() => setReportType('jurnal')}
              className={`p-3 rounded-[6px] border text-xs font-bold font-['Space_Grotesk'] flex flex-col items-center gap-1.5 transition cursor-pointer ${
                reportType === 'jurnal'
                  ? 'bg-[#E58D64]/10 border-[#E58D64] text-[#E58D64]'
                  : 'border-white/10 bg-[#141416] hover:bg-white/5 text-[#F8F7F4]/70'
              }`}
            >
              <BookOpen className={`w-4 h-4 ${reportType === 'jurnal' ? 'text-[#E58D64]' : 'text-[#F8F7F4]/40'}`} />
              <span>Jurnal Mengajar</span>
            </button>

            <button
              type="button"
              onClick={() => setReportType('honorarium')}
              className={`p-3 rounded-[6px] border text-xs font-bold font-['Space_Grotesk'] flex flex-col items-center gap-1.5 transition cursor-pointer ${
                reportType === 'honorarium'
                  ? 'bg-[#E58D64]/10 border-[#E58D64] text-[#E58D64]'
                  : 'border-white/10 bg-[#141416] hover:bg-white/5 text-[#F8F7F4]/70'
              }`}
            >
              <DollarSign className={`w-4 h-4 ${reportType === 'honorarium' ? 'text-[#E58D64]' : 'text-[#F8F7F4]/40'}`} />
              <span>Jam & Honor Guru</span>
            </button>

            <button
              type="button"
              onClick={() => setReportType('piket')}
              className={`p-3 rounded-[6px] border text-xs font-bold font-['Space_Grotesk'] flex flex-col items-center gap-1.5 transition cursor-pointer ${
                reportType === 'piket'
                  ? 'bg-[#E58D64]/10 border-[#E58D64] text-[#E58D64]'
                  : 'border-white/10 bg-[#141416] hover:bg-white/5 text-[#F8F7F4]/70'
              }`}
            >
              <Shield className={`w-4 h-4 ${reportType === 'piket' ? 'text-[#E58D64]' : 'text-[#F8F7F4]/40'}`} />
              <span>Guru Piket</span>
            </button>

            <button
              type="button"
              onClick={() => setReportType('pejabat')}
              className={`p-3 rounded-[6px] border text-xs font-bold font-['Space_Grotesk'] flex flex-col items-center gap-1.5 transition cursor-pointer ${
                reportType === 'pejabat'
                  ? 'bg-[#E58D64]/10 border-[#E58D64] text-[#E58D64]'
                  : 'border-white/10 bg-[#141416] hover:bg-white/5 text-[#F8F7F4]/70'
              }`}
            >
              <Briefcase className={`w-4 h-4 ${reportType === 'pejabat' ? 'text-[#E58D64]' : 'text-[#F8F7F4]/40'}`} />
              <span>Pejabat & Staf</span>
            </button>

            <button
              type="button"
              onClick={() => setReportType('imam')}
              className={`p-3 rounded-[6px] border text-xs font-bold font-['Space_Grotesk'] flex flex-col items-center gap-1.5 transition cursor-pointer ${
                reportType === 'imam'
                  ? 'bg-[#E58D64]/10 border-[#E58D64] text-[#E58D64]'
                  : 'border-white/10 bg-[#141416] hover:bg-white/5 text-[#F8F7F4]/70'
              }`}
            >
              <Sparkles className={`w-4 h-4 ${reportType === 'imam' ? 'text-[#E58D64]' : 'text-[#F8F7F4]/40'}`} />
              <span>Imam & Sholat</span>
            </button>
          </div>
        </div>

        {/* Date Filter Range */}
        <div className="pt-4 border-t border-white/10 grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
          <div>
            <label className="block text-xs font-bold text-[#F8F7F4]/80 mb-1 font-['Space_Grotesk']">
              Rentang Waktu Laporan:
            </label>
            <select
              value={dateRange}
              onChange={(e) => setDateRange(e.target.value as any)}
              className="w-full text-xs font-medium px-3.5 py-2.5 border border-white/15 rounded-[6px] bg-[#141416] text-[#F8F7F4] focus:border-[#E58D64] outline-hidden"
            >
              <option value="today">Hari Ini</option>
              <option value="week">7 Hari Terakhir</option>
              <option value="month">Bulan Ini (Berjalan)</option>
              <option value="custom">Pilih Tanggal Manual</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#F8F7F4]/60 mb-1 font-['Space_Grotesk']">
              Dari Tanggal:
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);
                setDateRange('custom');
              }}
              className="w-full text-xs px-3.5 py-2.5 border border-white/15 rounded-[6px] bg-[#141416] text-[#F8F7F4] focus:border-[#E58D64] outline-hidden font-medium"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#F8F7F4]/60 mb-1 font-['Space_Grotesk']">
              Sampai Tanggal:
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => {
                setEndDate(e.target.value);
                setDateRange('custom');
              }}
              className="w-full text-xs px-3.5 py-2.5 border border-white/15 rounded-[6px] bg-[#141416] text-[#F8F7F4] focus:border-[#E58D64] outline-hidden font-medium"
            />
          </div>
        </div>

      </div>

      {/* SUMMARY DISPLAY BASED ON SELECTED MODULE */}

      {/* 1. HONORARIUM & JAM MENGAJAR SUMMARY */}
      {reportType === 'honorarium' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="card p-5">
              <div className="label mb-1">Total Guru Mengajar</div>
              <div className="text-2xl sm:text-3xl font-bold font-['Space_Grotesk'] text-[#F8F7F4]">{teacherHonorStats.length} Guru</div>
              <div className="text-[11px] text-[#F8F7F4]/50 mt-1">Pada periode terpilih</div>
            </div>

            <div className="card p-5">
              <div className="label mb-1">Total Jam Tatap Muka</div>
              <div className="text-2xl sm:text-3xl font-bold font-['Space_Grotesk'] text-[#E58D64]">{totalJamAll} JP</div>
              <div className="text-[11px] text-[#F8F7F4]/50 mt-1">Akumulasi jam pelajaran KBM</div>
            </div>

            <div className="card p-5">
              <div className="label mb-1">Estimasi Total Honorarium</div>
              <div className="text-2xl sm:text-3xl font-bold font-['Space_Grotesk'] text-emerald-400">
                Rp {totalHonorAll.toLocaleString('id-ID')}
              </div>
              <div className="text-[11px] text-[#F8F7F4]/50 mt-1">
                Tarif: Rp {currentRate.toLocaleString('id-ID')} / JP
              </div>
            </div>
          </div>

          <div className="card overflow-hidden">
            <div className="p-5 border-b border-white/10 font-bold text-xs text-[#F8F7F4] font-['Space_Grotesk']">
              Daftar Rincian Jam Tatap Muka & Estimasi Honor Per Guru:
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-[#141416] text-[#F8F7F4]/70 font-bold border-b border-white/10 font-['Space_Grotesk']">
                  <tr>
                    <th className="p-3.5 text-center w-10">No</th>
                    <th className="p-3.5">Nama Guru</th>
                    <th className="p-3.5">NIP / NUPTK</th>
                    <th className="p-3.5 text-center">Jam Hadir (JP)</th>
                    <th className="p-3.5 text-center">Izin / Sakit</th>
                    <th className="p-3.5 text-right">Tarif / Jam</th>
                    <th className="p-3.5 text-right">Total Honorarium</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {teacherHonorStats.map((t, idx) => (
                    <tr key={t.nama} className="hover:bg-white/5 transition">
                      <td className="p-3.5 text-center text-[#F8F7F4]/40 font-medium">{idx + 1}</td>
                      <td className="p-3.5 font-bold text-[#F8F7F4]">{t.nama}</td>
                      <td className="p-3.5 text-[#F8F7F4]/60 font-mono text-[11px]">{t.nip}</td>
                      <td className="p-3.5 text-center font-bold text-[#E58D64]">{t.hadirJam} JP</td>
                      <td className="p-3.5 text-center text-[#F8F7F4]/60">{t.izinCount + t.sakitCount}x</td>
                      <td className="p-3.5 text-right text-[#F8F7F4]/60">
                        Rp {currentRate.toLocaleString('id-ID')}
                      </td>
                      <td className="p-3.5 text-right font-bold text-emerald-400 font-['Space_Grotesk']">
                        Rp {(t.hadirJam * currentRate).toLocaleString('id-ID')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 2. JURNAL MENGAJAR RECAP PREVIEW */}
      {reportType === 'jurnal' && (
        <div className="card overflow-hidden">
          <div className="p-5 border-b border-white/10 flex items-center justify-between">
            <span className="font-bold text-xs text-[#F8F7F4] font-['Space_Grotesk']">
              Tabel Jurnal Mengajar ({jurnalRecords.length} Catatan)
            </span>
            <span className="text-xs text-[#F8F7F4]/50 font-medium">
              Klik "Format Cetak PDF" untuk Kop Surat Resmi
            </span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#141416] text-[#F8F7F4]/70 font-bold border-b border-white/10 font-['Space_Grotesk']">
                <tr>
                  <th className="p-3 text-center w-10">No</th>
                  <th className="p-3">Tanggal</th>
                  <th className="p-3">Guru & Mapel</th>
                  <th className="p-3">Kelas & Jam</th>
                  <th className="p-3">Materi Pokok</th>
                  <th className="p-3 text-center">Presensi Siswa</th>
                  <th className="p-3 text-center">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {jurnalRecords.map((r, idx) => {
                  const p = r.presensiSiswa || { total: 0, hadir: 0 };
                  return (
                    <tr key={r.id} className="hover:bg-white/5">
                      <td className="p-3 text-center text-[#F8F7F4]/40">{idx + 1}</td>
                      <td className="p-3 whitespace-nowrap font-medium text-[#F8F7F4]">{r.tanggal}</td>
                      <td className="p-3">
                        <div className="font-bold text-[#F8F7F4]">{r.namaGuru}</div>
                        <div className="text-[11px] text-[#E58D64]">{r.mataPelajaran}</div>
                      </td>
                      <td className="p-3">
                        <div className="font-semibold text-[#F8F7F4]">{r.kelas}</div>
                        <div className="text-[10px] text-[#F8F7F4]/40">Jam Ke-{r.jamKe}</div>
                      </td>
                      <td className="p-3 max-w-xs truncate text-[#F8F7F4]/80">{r.materiPembelajaran}</td>
                      <td className="p-3 text-center whitespace-nowrap font-semibold text-emerald-400">
                        {p.hadir}/{p.total} ({p.total > 0 ? Math.round((p.hadir / p.total) * 100) : 0}%)
                      </td>
                      <td className="p-3 text-center font-bold text-[#E58D64]">
                        {r.statusGuru}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3. PIKET PREVIEW */}
      {reportType === 'piket' && (
        <div className="card overflow-hidden">
          <div className="p-4 border-b border-white/10 font-bold text-xs text-[#F8F7F4] font-['Space_Grotesk']">
            Tabel Rekapitulasi Guru Piket ({piketRecords.length} Catatan)
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#141416] text-[#F8F7F4]/70 font-bold border-b border-white/10 font-['Space_Grotesk']">
                <tr>
                  <th className="p-3 text-center w-10">No</th>
                  <th className="p-3">Tanggal</th>
                  <th className="p-3">Guru Piket</th>
                  <th className="p-3">Waktu Tugas</th>
                  <th className="p-3">Laporan Piket</th>
                  <th className="p-3 text-center">Siswa Terlambat</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {piketRecords.map((r, idx) => (
                  <tr key={r.id} className="hover:bg-white/5">
                    <td className="p-3 text-center text-[#F8F7F4]/40">{idx + 1}</td>
                    <td className="p-3 whitespace-nowrap text-[#F8F7F4]">{r.tanggal}</td>
                    <td className="p-3 font-bold text-[#F8F7F4]">{r.namaGuru}</td>
                    <td className="p-3 text-[#F8F7F4]/60">{r.waktuAbsen} - {r.waktuPulang || 'Selesai'}</td>
                    <td className="p-3 max-w-sm truncate text-[#F8F7F4]/80">{r.catatanPiket}</td>
                    <td className="p-3 text-center font-bold text-amber-400">
                      {r.siswaTerlambatCount || 0} Siswa
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 4. PEJABAT PREVIEW */}
      {reportType === 'pejabat' && (
        <div className="card overflow-hidden">
          <div className="p-4 border-b border-white/10 font-bold text-xs text-[#F8F7F4] font-['Space_Grotesk']">
            Tabel Presensi Pejabat & Staf ({pejabatRecords.length} Catatan)
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#141416] text-[#F8F7F4]/70 font-bold border-b border-white/10 font-['Space_Grotesk']">
                <tr>
                  <th className="p-3 text-center w-10">No</th>
                  <th className="p-3">Tanggal</th>
                  <th className="p-3">Nama Pejabat / Staf</th>
                  <th className="p-3">Jabatan</th>
                  <th className="p-3 text-center">Status</th>
                  <th className="p-3">Agenda Kerja</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {pejabatRecords.map((r, idx) => (
                  <tr key={r.id} className="hover:bg-white/5">
                    <td className="p-3 text-center text-[#F8F7F4]/40">{idx + 1}</td>
                    <td className="p-3 whitespace-nowrap text-[#F8F7F4]">{r.tanggal}</td>
                    <td className="p-3 font-bold text-[#F8F7F4]">{r.namaGuru}</td>
                    <td className="p-3 font-semibold text-[#E58D64]">{r.jabatan}</td>
                    <td className="p-3 text-center font-bold text-emerald-400">{r.status}</td>
                    <td className="p-3 max-w-sm truncate text-[#F8F7F4]/80">{r.catatanPejabat}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 5. IMAM PREVIEW */}
      {reportType === 'imam' && (
        <div className="card overflow-hidden">
          <div className="p-4 border-b border-white/10 font-bold text-xs text-[#F8F7F4] font-['Space_Grotesk']">
            Tabel Presensi Imam & Sholat Berjamaah ({imamRecords.length} Catatan)
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="bg-[#141416] text-[#F8F7F4]/70 font-bold border-b border-white/10 font-['Space_Grotesk']">
                <tr>
                  <th className="p-3 text-center w-10">No</th>
                  <th className="p-3">Tanggal</th>
                  <th className="p-3">Jenis Sholat</th>
                  <th className="p-3">Imam & Badal</th>
                  <th className="p-3">Kultum & Tema</th>
                  <th className="p-3 text-center">Total Jamaah</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {imamRecords.map((r, idx) => {
                  const total =
                    (r.jamaahPutraCount || 0) +
                    (r.jamaahPutriCount || 0) +
                    (r.jamaahGuruCount || 0);
                  return (
                    <tr key={r.id} className="hover:bg-white/5">
                      <td className="p-3 text-center text-[#F8F7F4]/40">{idx + 1}</td>
                      <td className="p-3 whitespace-nowrap text-[#F8F7F4]">{r.tanggal}</td>
                      <td className="p-3 font-bold text-[#E58D64]">{r.jenisSholat}</td>
                      <td className="p-3 font-bold text-[#F8F7F4]">{r.namaImam}</td>
                      <td className="p-3 text-[#F8F7F4]/70">{r.namaKultum ? `${r.namaKultum} ("${r.temaKultum || ''}")` : '-'}</td>
                      <td className="p-3 text-center font-bold text-emerald-400">{total} Orang</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
};
