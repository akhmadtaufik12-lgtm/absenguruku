import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  SchoolType,
  TabType,
  AppSettings,
  AbsensiJurnalRecord,
  PiketRecord,
  PejabatRecord,
  ImamSholatRecord,
} from './types';
import { StorageService } from './services/storageService';
import { Header } from './components/Header';
import { JurnalGuruTab } from './components/JurnalGuru/JurnalGuruTab';
import { PiketTab } from './components/Piket/PiketTab';
import { PejabatTab } from './components/Pejabat/PejabatTab';
import { ImamSholatTab } from './components/ImamSholat/ImamSholatTab';
import { LaporanTab } from './components/Laporan/LaporanTab';
import { SettingsTab } from './components/Settings/SettingsTab';
import {
  BookOpen,
  Shield,
  Briefcase,
  Sparkles,
  FileText,
  Settings,
  ArrowRight,
  Clock,
  CheckCircle2,
  Calendar,
  AlertTriangle,
} from 'lucide-react';

export default function App() {
  const [activeSchool, setActiveSchool] = useState<SchoolType>('ALL');
  const [activeTab, setActiveTab] = useState<TabType>('jurnal');

  const [settings, setSettings] = useState<AppSettings>(() => StorageService.getSettings());
  const [jurnalRecords, setJurnalRecords] = useState<AbsensiJurnalRecord[]>(() =>
    StorageService.getJurnalRecords()
  );
  const [piketRecords, setPiketRecords] = useState<PiketRecord[]>(() =>
    StorageService.getPiketRecords()
  );
  const [pejabatRecords, setPejabatRecords] = useState<PejabatRecord[]>(() =>
    StorageService.getPejabatRecords()
  );
  const [imamRecords, setImamRecords] = useState<ImamSholatRecord[]>(() =>
    StorageService.getImamRecords()
  );

  const refreshAll = useCallback(() => {
    setSettings(StorageService.getSettings());
    setJurnalRecords(StorageService.getJurnalRecords());
    setPiketRecords(StorageService.getPiketRecords());
    setPejabatRecords(StorageService.getPejabatRecords());
    setImamRecords(StorageService.getImamRecords());
  }, []);

  useEffect(() => {
    const unsubscribe = StorageService.subscribe(() => {
      refreshAll();
    });
    return () => unsubscribe();
  }, [refreshAll]);

  const todayStr = useMemo(() => new Date().toISOString().split('T')[0], []);

  const stats = useMemo(() => {
    const todayJurnal = jurnalRecords.filter(
      (r) => (activeSchool === 'ALL' || r.sekolah === activeSchool) && r.tanggal === todayStr
    );
    const todayPiket = piketRecords.filter(
      (r) => (activeSchool === 'ALL' || r.sekolah === activeSchool) && r.tanggal === todayStr
    );
    const todayPejabat = pejabatRecords.filter(
      (r) => (activeSchool === 'ALL' || r.sekolah === activeSchool) && r.tanggal === todayStr
    );
    const todayImam = imamRecords.filter(
      (r) => (activeSchool === 'ALL' || r.sekolah === activeSchool) && r.tanggal === todayStr
    );

    const totalTerlambat = todayPiket.reduce(
      (acc, curr) => acc + (curr.siswaTerlambatCount || 0),
      0
    );

    let totalSiswa = 0;
    let hadirSiswa = 0;
    todayJurnal.forEach((j) => {
      if (j.presensiSiswa) {
        totalSiswa += j.presensiSiswa.total || 0;
        hadirSiswa += j.presensiSiswa.hadir || 0;
      }
    });

    const attendanceRate = totalSiswa > 0 ? Math.round((hadirSiswa / totalSiswa) * 100) : 97;

    const totalJamaah = todayImam.reduce(
      (acc, curr) =>
        acc +
        (curr.jamaahPutraCount || 0) +
        (curr.jamaahPutriCount || 0) +
        (curr.jamaahGuruCount || 0),
      0
    );

    return {
      jurnalCount: todayJurnal.length,
      piketCount: todayPiket.length,
      pejabatCount: todayPejabat.length,
      imamCount: todayImam.length,
      totalTerlambat,
      attendanceRate,
      totalJamaah,
    };
  }, [jurnalRecords, piketRecords, pejabatRecords, imamRecords, activeSchool, todayStr]);

  const recentJurnalLogs = useMemo(() => {
    return jurnalRecords
      .filter((r) => activeSchool === 'ALL' || r.sekolah === activeSchool)
      .slice(0, 4);
  }, [jurnalRecords, activeSchool]);

  return (
    <div className="min-h-screen bg-[#111113] text-[#F8F7F4] font-sans flex flex-col selection:bg-[#E58D64] selection:text-[#111113]">
      
      {/* HEADER */}
      <Header
        settings={settings}
        activeSchool={activeSchool}
        activeTab={activeTab}
        onSchoolChange={(sch) => setActiveSchool(sch)}
        onTabChange={(tab) => setActiveTab(tab)}
      />

      {/* MAIN CONTAINER */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* EXECUTIVE DASHBOARD HERO (from Design Variation) */}
        <section id="executive-dashboard-header" className="space-y-6 print:hidden">
          
          <header className="flex flex-col sm:flex-row justify-between sm:items-end gap-4 pb-2 border-b border-white/10">
            <div>
              <div className="label mb-1">Sistem Terpadu</div>
              <h1 className="text-3xl sm:text-4xl font-bold font-['Space_Grotesk'] text-[#F8F7F4] tracking-tight m-0">
                Admin Dashboard
              </h1>
              <p className="text-xs text-[#F8F7F4]/60 mt-1 font-light">
                {activeSchool === 'MTS'
                  ? "MTs Manba'ul Islam — Kemenag"
                  : activeSchool === 'SMK'
                  ? 'SMK YAK 1 Sukosari — Kemendikbud'
                  : "Yayasan Manba'ul Islam & SMK YAK 1"}
              </p>
            </div>

            <div className="flex items-center gap-3">
              <div className="card px-4 py-2.5 text-right hidden sm:block">
                <div className="label">Status Akademik</div>
                <div className="font-['Space_Grotesk'] font-bold text-sm text-[#E58D64]">
                  KBM Aktif ({todayStr})
                </div>
              </div>
            </div>
          </header>

          {/* Quick Metrics Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="card p-5 flex flex-col justify-between">
              <div className="label">Kehadiran Siswa</div>
              <div className="font-['Space_Grotesk'] font-bold text-4xl text-[#F8F7F4] my-2">
                {stats.attendanceRate}<span className="text-xl text-[#F8F7F4]/50">%</span>
              </div>
              <div className="text-[11px] text-[#F8F7F4]/50">Rata-rata presensi harian</div>
            </div>

            <div className="card p-5 flex flex-col justify-between">
              <div className="label">Sesi Jurnal Mengajar</div>
              <div className="font-['Space_Grotesk'] font-bold text-4xl text-[#F8F7F4] my-2">
                {stats.jurnalCount}
              </div>
              <div className="text-[11px] text-[#F8F7F4]/50">Terinput hari ini</div>
            </div>

            <div className="card p-5 flex flex-col justify-between">
              <div className="label">Status KBM</div>
              <div className="font-['Space_Grotesk'] font-bold text-2xl text-[#E58D64] my-2">
                Aktif
              </div>
              <div className="text-[11px] text-[#F8F7F4]/50">Semester berjalan</div>
            </div>

            <div className="card p-5 flex flex-col justify-between">
              <div className="label">Petugas & Sholat</div>
              <div className="font-['Space_Grotesk'] font-bold text-2xl text-[#F8F7F4] my-2">
                {stats.piketCount} Piket <span className="text-sm font-normal text-[#F8F7F4]/50">•</span> {stats.imamCount} Sholat
              </div>
              <div className="text-[11px] text-[#F8F7F4]/50">Monitoring ketertiban & ibadah</div>
            </div>
          </div>

          {/* Recent Jurnal Log Strip (Matching the Selected Design HTML) */}
          <div className="card p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="label">Log Jurnal Terbaru</div>
              <button
                type="button"
                onClick={() => setActiveTab('jurnal')}
                className="text-xs font-['Space_Grotesk'] font-medium text-[#E58D64] hover:underline flex items-center gap-1 cursor-pointer"
              >
                <span>Lihat Semua</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {recentJurnalLogs.length === 0 ? (
              <div className="py-6 text-center text-xs text-[#F8F7F4]/40 font-light">
                Belum ada data jurnal yang dimasukkan.
              </div>
            ) : (
              <div className="grid gap-3">
                {recentJurnalLogs.map((item) => (
                  <div
                    key={item.id}
                    className="grid grid-cols-1 md:grid-cols-3 items-center gap-2 border-b border-white/10 pb-3 last:border-0 last:pb-0 text-xs"
                  >
                    <div>
                      <strong className="text-[#F8F7F4] font-medium font-['Space_Grotesk'] text-sm">
                        {item.mataPelajaran} ({item.kelas})
                      </strong>
                      <div className="text-[11px] text-[#F8F7F4]/50">{item.namaGuru}</div>
                    </div>
                    <div className="text-[#F8F7F4]/80 line-clamp-1">
                      {item.materiPembelajaran || 'Materi pembelajaran standar'}
                    </div>
                    <div className="text-left md:text-right">
                      <span className="text-[#E58D64] font-['Space_Grotesk'] font-bold text-[11px] uppercase tracking-wider px-2 py-0.5 rounded bg-[#E58D64]/10 border border-[#E58D64]/20">
                        {item.statusGuru === 'HADIR' ? 'Hadir' : item.statusGuru}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* ACTIVE TAB MODULE */}
        <section id="active-tab-content" className="space-y-6">
          {activeTab === 'jurnal' && (
            <JurnalGuruTab
              settings={settings}
              activeSchool={activeSchool}
              jurnalRecords={jurnalRecords}
              onRefresh={refreshAll}
            />
          )}

          {activeTab === 'piket' && (
            <PiketTab
              settings={settings}
              activeSchool={activeSchool}
              piketRecords={piketRecords}
              onRefresh={refreshAll}
            />
          )}

          {activeTab === 'pejabat' && (
            <PejabatTab
              settings={settings}
              activeSchool={activeSchool}
              pejabatRecords={pejabatRecords}
              onRefresh={refreshAll}
            />
          )}

          {activeTab === 'imam' && (
            <ImamSholatTab
              settings={settings}
              activeSchool={activeSchool}
              imamRecords={imamRecords}
              onRefresh={refreshAll}
            />
          )}

          {activeTab === 'laporan' && (
            <LaporanTab
              settings={settings}
              activeSchool={activeSchool}
              jurnalRecords={jurnalRecords}
              piketRecords={piketRecords}
              pejabatRecords={pejabatRecords}
              imamRecords={imamRecords}
            />
          )}

          {activeTab === 'pengaturan' && (
            <SettingsTab
              settings={settings}
              activeSchool={activeSchool}
              onRefresh={refreshAll}
            />
          )}
        </section>

      </main>

      {/* FOOTER */}
      <footer className="mt-auto border-t border-white/10 bg-[#111113] py-8 text-center text-xs text-[#F8F7F4]/50 print:hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-2">
          <div className="flex items-center justify-center gap-2">
            <div className="w-5 h-5 rounded-[3px] bg-[#E58D64] flex items-center justify-center text-[#111113] font-['Space_Grotesk'] font-bold text-xs">
              M
            </div>
            <span className="font-['Space_Grotesk'] font-bold text-[#F8F7F4]">
              Manba'ul Islam & SMK YAK 1
            </span>
          </div>
          <p className="text-[11px] text-[#F8F7F4]/40 font-mono">
            Sistem Informasi Absensi & Jurnal Digital Yayasan Terpadu
          </p>
        </div>
      </footer>

    </div>
  );
}
