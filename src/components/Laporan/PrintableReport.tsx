import React from 'react';
import {
  AppSettings,
  AbsensiJurnalRecord,
  PiketRecord,
  PejabatRecord,
  ImamSholatRecord,
  SchoolType,
} from '../../types';
import { Printer, ArrowLeft, Download } from 'lucide-react';

interface PrintableReportProps {
  settings: AppSettings;
  activeSchool: SchoolType;
  reportType: 'jurnal' | 'piket' | 'pejabat' | 'imam' | 'honorarium';
  startDate: string;
  endDate: string;
  jurnalRecords: AbsensiJurnalRecord[];
  piketRecords: PiketRecord[];
  pejabatRecords: PejabatRecord[];
  imamRecords: ImamSholatRecord[];
  onClose: () => void;
}

export const PrintableReport: React.FC<PrintableReportProps> = ({
  settings,
  activeSchool,
  reportType,
  startDate,
  endDate,
  jurnalRecords,
  piketRecords,
  pejabatRecords,
  imamRecords,
  onClose,
}) => {
  const schoolKey = activeSchool === 'SMK' ? 'SMK' : 'MTS';
  const schoolInfo = settings.schools[schoolKey];

  const handlePrint = () => {
    window.print();
  };

  const getReportTitle = () => {
    switch (reportType) {
      case 'jurnal':
        return 'REKAPITULASI JURNAL MENGAJAR & KEHADIRAN GURU';
      case 'piket':
        return 'LAPORAN REKAPITULASI ABSENSI & TUGAS GURU PIKET';
      case 'pejabat':
        return 'REKAPITULASI PRESENSI PEJABAT & STAF SEKOLAH';
      case 'imam':
        return 'REKAPITULASI PRESENSI IMAM & SHOLAT BERJAMAAH';
      case 'honorarium':
        return 'REKAPITULASI JAM MENGAJAR & ESTIMASI HONORARIUM GURU';
    }
  };

  const todayFormatted = new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  // Calculate teacher breakdown for honorarium
  const teacherStats = React.useMemo(() => {
    const map: Record<
      string,
      {
        nama: string;
        nip: string;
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
          hadirJam: 0,
          izinCount: 0,
          sakitCount: 0,
          badalCount: 0,
          totalJam: 0,
        };
      }

      // 1 record typically represents 2 jam pelajaran (e.g. 1-2)
      const jamMultiplier = 2;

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

  const ratePerJam = settings.honorPerJam[schoolKey] || 35000;

  return (
    <div id="printable-report-wrapper" className="min-h-screen bg-slate-100 p-4 sm:p-8">
      
      {/* Action Bar (hidden when printing) */}
      <div className="max-w-4xl mx-auto mb-6 flex items-center justify-between print:hidden">
        <button
          type="button"
          onClick={onClose}
          className="inline-flex items-center gap-2 px-4 py-2 bg-white border border-slate-300 rounded-xl text-xs font-semibold text-slate-700 hover:bg-slate-50 transition shadow-xs cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Dashboard</span>
        </button>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-2 px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-md transition cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Cetak Dokumen / Simpan PDF</span>
          </button>
        </div>
      </div>

      {/* PAPER CONTAINER (A4 Style) */}
      <div
        id="printable-paper-document"
        className="max-w-4xl mx-auto bg-white p-8 sm:p-12 shadow-lg border border-slate-200 print:shadow-none print:border-none print:p-0 print:m-0 text-slate-900"
      >
        
        {/* KOP SURAT RESMI SEKOLAH */}
        <div className="border-b-4 border-double border-slate-900 pb-3 mb-6">
          <div className="flex items-center justify-between gap-4 text-center">
            
            {/* Logo Left */}
            <div className="w-20 h-20 rounded-full border-2 border-slate-800 flex items-center justify-center font-bold text-xs p-1">
              <span className="text-center font-serif text-[10px] leading-tight">
                YAYASAN<br />TERPADU
              </span>
            </div>

            {/* School Header Text */}
            <div className="flex-1 space-y-0.5">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 font-serif">
                {schoolInfo.foundation}
              </h4>
              <h2 className="text-lg sm:text-xl font-extrabold uppercase text-slate-950 font-serif tracking-wide">
                {schoolInfo.name}
              </h2>
              <p className="text-xs font-medium text-slate-700">{schoolInfo.subName}</p>
              <p className="text-[11px] text-slate-600">
                NPSN: {schoolInfo.npsn} | {schoolInfo.address}
              </p>
              <p className="text-[10px] text-slate-500">{schoolInfo.contact}</p>
            </div>

            {/* Logo Right / Akreditasi */}
            <div className="w-20 h-20 rounded-full border-2 border-slate-800 flex items-center justify-center font-bold text-xs p-1">
              <span className="text-center font-serif text-[10px] leading-tight">
                TERAKREDITASI<br />A (UNGGUL)
              </span>
            </div>

          </div>
        </div>

        {/* REPORT HEADER */}
        <div className="text-center mb-6 space-y-1">
          <h3 className="text-sm sm:text-base font-bold underline uppercase tracking-wide">
            {getReportTitle()}
          </h3>
          <p className="text-xs text-slate-600">
            Periode: {startDate || 'Awal Semester'} s/d {endDate || 'Hari Ini'}
          </p>
          <p className="text-[11px] text-slate-500">
            Lembaga: {activeSchool === 'ALL' ? 'Gabungan MTs & SMK' : schoolInfo.name}
          </p>
        </div>

        {/* REPORT CONTENT TABLES */}

        {/* 1. JURNAL MENGAJAR TABLE */}
        {reportType === 'jurnal' && (
          <div className="overflow-x-auto">
            <table className="w-full text-[11px] border-collapse border border-slate-400">
              <thead>
                <tr className="bg-slate-100 text-slate-800 font-bold">
                  <th className="border border-slate-400 p-1.5 text-center w-8">No</th>
                  <th className="border border-slate-400 p-1.5 text-center">Tanggal</th>
                  <th className="border border-slate-400 p-1.5 text-center">Jam</th>
                  <th className="border border-slate-400 p-1.5 text-left">Nama Guru</th>
                  <th className="border border-slate-400 p-1.5 text-left">Kelas & Mapel</th>
                  <th className="border border-slate-400 p-1.5 text-left">Materi Pokok</th>
                  <th className="border border-slate-400 p-1.5 text-center">Presensi Siswa</th>
                  <th className="border border-slate-400 p-1.5 text-center">Status Guru</th>
                </tr>
              </thead>
              <tbody>
                {jurnalRecords.map((rec, index) => {
                  const p = rec.presensiSiswa || { hadir: 0, total: 0 };
                  return (
                    <tr key={rec.id} className="hover:bg-slate-50">
                      <td className="border border-slate-400 p-1.5 text-center">{index + 1}</td>
                      <td className="border border-slate-400 p-1.5 text-center whitespace-nowrap">{rec.tanggal}</td>
                      <td className="border border-slate-400 p-1.5 text-center">{rec.jamKe}</td>
                      <td className="border border-slate-400 p-1.5 font-semibold">{rec.namaGuru}</td>
                      <td className="border border-slate-400 p-1.5">
                        <div className="font-bold">{rec.kelas}</div>
                        <div className="text-[10px] text-slate-600">{rec.mataPelajaran}</div>
                      </td>
                      <td className="border border-slate-400 p-1.5">{rec.materiPembelajaran}</td>
                      <td className="border border-slate-400 p-1.5 text-center whitespace-nowrap">
                        H: {p.hadir}/{p.total} ({p.total > 0 ? Math.round((p.hadir / p.total) * 100) : 0}%)
                      </td>
                      <td className="border border-slate-400 p-1.5 text-center font-bold">
                        {rec.statusGuru}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* 2. PIKET TABLE */}
        {reportType === 'piket' && (
          <div className="overflow-x-auto">
            <table className="w-full text-[11px] border-collapse border border-slate-400">
              <thead>
                <tr className="bg-slate-100 text-slate-800 font-bold">
                  <th className="border border-slate-400 p-1.5 text-center w-8">No</th>
                  <th className="border border-slate-400 p-1.5 text-center">Tanggal</th>
                  <th className="border border-slate-400 p-1.5 text-left">Nama Guru Piket</th>
                  <th className="border border-slate-400 p-1.5 text-center">Waktu Tugas</th>
                  <th className="border border-slate-400 p-1.5 text-left">Laporan / Catatan Kejadian</th>
                  <th className="border border-slate-400 p-1.5 text-center">Siswa Terlambat</th>
                  <th className="border border-slate-400 p-1.5 text-center">Status</th>
                </tr>
              </thead>
              <tbody>
                {piketRecords.map((rec, index) => (
                  <tr key={rec.id} className="hover:bg-slate-50">
                    <td className="border border-slate-400 p-1.5 text-center">{index + 1}</td>
                    <td className="border border-slate-400 p-1.5 text-center whitespace-nowrap">{rec.tanggal}</td>
                    <td className="border border-slate-400 p-1.5 font-semibold">{rec.namaGuru}</td>
                    <td className="border border-slate-400 p-1.5 text-center">{rec.waktuAbsen} - {rec.waktuPulang || 'Selesai'}</td>
                    <td className="border border-slate-400 p-1.5">{rec.catatanPiket}</td>
                    <td className="border border-slate-400 p-1.5 text-center font-bold text-amber-700">
                      {rec.siswaTerlambatCount || 0} Siswa
                    </td>
                    <td className="border border-slate-400 p-1.5 text-center font-bold">{rec.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* 3. PEJABAT TABLE */}
        {reportType === 'pejabat' && (
          <div className="overflow-x-auto">
            <table className="w-full text-[11px] border-collapse border border-slate-400">
              <thead>
                <tr className="bg-slate-100 text-slate-800 font-bold">
                  <th className="border border-slate-400 p-1.5 text-center w-8">No</th>
                  <th className="border border-slate-400 p-1.5 text-center">Tanggal</th>
                  <th className="border border-slate-400 p-1.5 text-left">Nama Pejabat / Staf</th>
                  <th className="border border-slate-400 p-1.5 text-left">Jabatan</th>
                  <th className="border border-slate-400 p-1.5 text-center">Status Kehadiran</th>
                  <th className="border border-slate-400 p-1.5 text-left">Agenda / Kegiatan</th>
                </tr>
              </thead>
              <tbody>
                {pejabatRecords.map((rec, index) => (
                  <tr key={rec.id} className="hover:bg-slate-50">
                    <td className="border border-slate-400 p-1.5 text-center">{index + 1}</td>
                    <td className="border border-slate-400 p-1.5 text-center whitespace-nowrap">{rec.tanggal}</td>
                    <td className="border border-slate-400 p-1.5 font-semibold">{rec.namaGuru}</td>
                    <td className="border border-slate-400 p-1.5 font-bold">{rec.jabatan}</td>
                    <td className="border border-slate-400 p-1.5 text-center">{rec.status}</td>
                    <td className="border border-slate-400 p-1.5">{rec.catatanPejabat}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* 4. IMAM TABLE */}
        {reportType === 'imam' && (
          <div className="overflow-x-auto">
            <table className="w-full text-[11px] border-collapse border border-slate-400">
              <thead>
                <tr className="bg-slate-100 text-slate-800 font-bold">
                  <th className="border border-slate-400 p-1.5 text-center w-8">No</th>
                  <th className="border border-slate-400 p-1.5 text-center">Tanggal</th>
                  <th className="border border-slate-400 p-1.5 text-center">Jenis Sholat</th>
                  <th className="border border-slate-400 p-1.5 text-left">Nama Imam & Badal</th>
                  <th className="border border-slate-400 p-1.5 text-left">Kultum & Tema</th>
                  <th className="border border-slate-400 p-1.5 text-left">Tempat</th>
                  <th className="border border-slate-400 p-1.5 text-center">Total Jamaah</th>
                </tr>
              </thead>
              <tbody>
                {imamRecords.map((rec, index) => {
                  const total =
                    (rec.jamaahPutraCount || 0) +
                    (rec.jamaahPutriCount || 0) +
                    (rec.jamaahGuruCount || 0);
                  return (
                    <tr key={rec.id} className="hover:bg-slate-50">
                      <td className="border border-slate-400 p-1.5 text-center">{index + 1}</td>
                      <td className="border border-slate-400 p-1.5 text-center whitespace-nowrap">{rec.tanggal}</td>
                      <td className="border border-slate-400 p-1.5 text-center font-bold">{rec.jenisSholat}</td>
                      <td className="border border-slate-400 p-1.5 font-semibold">
                        {rec.namaImam}
                        {rec.namaBadal && <div className="text-[10px] text-purple-700">(Badal: {rec.namaBadal})</div>}
                      </td>
                      <td className="border border-slate-400 p-1.5">
                        {rec.namaKultum || '-'}
                        {rec.temaKultum && <div className="text-[10px] italic">"{rec.temaKultum}"</div>}
                      </td>
                      <td className="border border-slate-400 p-1.5">{rec.tempat}</td>
                      <td className="border border-slate-400 p-1.5 text-center font-bold">
                        {total} Orang
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* 5. HONORARIUM RECAPITULATION TABLE */}
        {reportType === 'honorarium' && (
          <div className="overflow-x-auto">
            <table className="w-full text-[11px] border-collapse border border-slate-400">
              <thead>
                <tr className="bg-slate-100 text-slate-800 font-bold">
                  <th className="border border-slate-400 p-1.5 text-center w-8">No</th>
                  <th className="border border-slate-400 p-1.5 text-left">Nama Guru</th>
                  <th className="border border-slate-400 p-1.5 text-center">NIP / NUPTK</th>
                  <th className="border border-slate-400 p-1.5 text-center">Jam Tatap Muka</th>
                  <th className="border border-slate-400 p-1.5 text-center">Izin / Sakit</th>
                  <th className="border border-slate-400 p-1.5 text-right">Tarif / Jam</th>
                  <th className="border border-slate-400 p-1.5 text-right">Estimasi Honorarium</th>
                  <th className="border border-slate-400 p-1.5 text-center w-24">Tanda Tangan</th>
                </tr>
              </thead>
              <tbody>
                {teacherStats.map((t, index) => {
                  const totalHonor = t.hadirJam * ratePerJam;
                  return (
                    <tr key={t.nama} className="hover:bg-slate-50">
                      <td className="border border-slate-400 p-1.5 text-center">{index + 1}</td>
                      <td className="border border-slate-400 p-1.5 font-bold">{t.nama}</td>
                      <td className="border border-slate-400 p-1.5 text-center">{t.nip}</td>
                      <td className="border border-slate-400 p-1.5 text-center font-bold text-emerald-800">
                        {t.hadirJam} JP
                      </td>
                      <td className="border border-slate-400 p-1.5 text-center">
                        {t.izinCount + t.sakitCount}x
                      </td>
                      <td className="border border-slate-400 p-1.5 text-right">
                        Rp {ratePerJam.toLocaleString('id-ID')}
                      </td>
                      <td className="border border-slate-400 p-1.5 text-right font-bold text-slate-900">
                        Rp {totalHonor.toLocaleString('id-ID')}
                      </td>
                      <td className="border border-slate-400 p-1.5 text-center text-slate-300">
                        {index + 1}. .........
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* TANDA TANGAN RESMI KEPALA SEKOLAH & PETUGAS */}
        <div className="mt-12 grid grid-cols-2 gap-8 text-xs text-center font-medium">
          <div>
            <p>Mengetahui,</p>
            <p className="font-bold">Kepala Sekolah {schoolInfo.name}</p>
            <div className="h-20 flex items-center justify-center text-slate-400 italic text-[11px]">
              ( Tanda Tangan & Stempel )
            </div>
            <p className="font-bold underline text-slate-900">{schoolInfo.headmaster}</p>
            <p className="text-[10px] text-slate-600">NIP. {schoolInfo.headmasterNip}</p>
          </div>

          <div>
            <p>Sukosari, {todayFormatted}</p>
            <p className="font-bold">Koordinator Kurikulum / Operator</p>
            <div className="h-20 flex items-center justify-center text-slate-400 italic text-[11px]">
              ( Tanda Tangan )
            </div>
            <p className="font-bold underline text-slate-900">Petugas Administrasi Sekolah</p>
            <p className="text-[10px] text-slate-600">NUPTK. .....................................</p>
          </div>
        </div>

      </div>

    </div>
  );
};
