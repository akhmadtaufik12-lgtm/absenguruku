import React, { useState } from 'react';
import {
  AppSettings,
  SchoolInfo,
  MasterGuru,
  MasterKelas,
  MasterMapel,
  SchoolType,
} from '../../types';
import { StorageService } from '../../services/storageService';
import {
  Building2,
  Users,
  GraduationCap,
  BookOpen,
  DollarSign,
  Download,
  Upload,
  RotateCcw,
  Plus,
  Trash2,
  Save,
  FileCode,
} from 'lucide-react';
import confetti from 'canvas-confetti';

interface SettingsTabProps {
  settings: AppSettings;
  activeSchool: SchoolType;
  onRefresh: () => void;
}

export const SettingsTab: React.FC<SettingsTabProps> = ({
  settings,
  activeSchool,
  onRefresh,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<
    'sekolah' | 'guru' | 'kelas' | 'mapel' | 'honor' | 'backup'
  >('sekolah');

  const [currentSettings, setCurrentSettings] = useState<AppSettings>(settings);

  // Sync if parent updates
  React.useEffect(() => {
    setCurrentSettings(settings);
  }, [settings]);

  // Handle school info edit
  const handleSchoolInfoChange = (
    schoolKey: 'MTS' | 'SMK',
    field: keyof SchoolInfo,
    value: string
  ) => {
    setCurrentSettings((prev) => ({
      ...prev,
      schools: {
        ...prev.schools,
        [schoolKey]: {
          ...prev.schools[schoolKey],
          [field]: value,
        },
      },
    }));
  };

  // Save all settings
  const handleSaveAll = () => {
    StorageService.saveSettings(currentSettings);
    try {
      confetti({ particleCount: 50, spread: 50 });
    } catch {
      // ignore
    }
    alert('✅ Seluruh pengaturan dan master data berhasil disimpan!');
    onRefresh();
  };

  // Master Guru Handlers
  const [newGuruNama, setNewGuruNama] = useState('');
  const [newGuruNip, setNewGuruNip] = useState('');
  const [newGuruSekolah, setNewGuruSekolah] = useState<'MTS' | 'SMK' | 'KEDUANYA'>('MTS');
  const [newGuruMapel, setNewGuruMapel] = useState('');

  const handleAddGuru = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGuruNama) return;
    const newGuru: MasterGuru = {
      id: 'g-custom-' + Date.now(),
      nama: newGuruNama,
      nipNuptk: newGuruNip,
      sekolah: newGuruSekolah,
      mapelUtama: newGuruMapel,
      aktif: true,
    };
    const updated = {
      ...currentSettings,
      masterGuru: [newGuru, ...currentSettings.masterGuru],
    };
    setCurrentSettings(updated);
    StorageService.saveSettings(updated);
    setNewGuruNama('');
    setNewGuruNip('');
    setNewGuruMapel('');
    onRefresh();
  };

  const handleDeleteGuru = (id: string) => {
    if (confirm('Hapus guru ini dari master data?')) {
      const updated = {
        ...currentSettings,
        masterGuru: currentSettings.masterGuru.filter((g) => g.id !== id),
      };
      setCurrentSettings(updated);
      StorageService.saveSettings(updated);
      onRefresh();
    }
  };

  // Master Kelas Handlers
  const [newKelasNama, setNewKelasNama] = useState('');
  const [newKelasTingkat, setNewKelasTingkat] = useState('7');
  const [newKelasSekolah, setNewKelasSekolah] = useState<'MTS' | 'SMK'>('MTS');
  const [newKelasWali, setNewKelasWali] = useState('');
  const [newKelasJumlah, setNewKelasJumlah] = useState(32);

  const handleAddKelas = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newKelasNama) return;
    const newKls: MasterKelas = {
      id: 'k-custom-' + Date.now(),
      nama: newKelasNama,
      tingkat: newKelasTingkat,
      sekolah: newKelasSekolah,
      waliKelas: newKelasWali,
      jumlahSiswa: newKelasJumlah,
    };
    const updated = {
      ...currentSettings,
      masterKelas: [...currentSettings.masterKelas, newKls],
    };
    setCurrentSettings(updated);
    StorageService.saveSettings(updated);
    setNewKelasNama('');
    setNewKelasWali('');
    onRefresh();
  };

  const handleDeleteKelas = (id: string) => {
    if (confirm('Hapus kelas ini?')) {
      const updated = {
        ...currentSettings,
        masterKelas: currentSettings.masterKelas.filter((k) => k.id !== id),
      };
      setCurrentSettings(updated);
      StorageService.saveSettings(updated);
      onRefresh();
    }
  };

  // Master Mapel Handlers
  const [newMapelNama, setNewMapelNama] = useState('');
  const [newMapelKode, setNewMapelKode] = useState('');
  const [newMapelSekolah, setNewMapelSekolah] = useState<'MTS' | 'SMK' | 'KEDUANYA'>('MTS');
  const [newMapelKelompok, setNewMapelKelompok] = useState('Umum');

  const handleAddMapel = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMapelNama) return;
    const newMpl: MasterMapel = {
      id: 'm-custom-' + Date.now(),
      nama: newMapelNama,
      kode: newMapelKode || 'MP-' + Math.floor(Math.random() * 90 + 10),
      sekolah: newMapelSekolah,
      kelompok: newMapelKelompok,
    };
    const updated = {
      ...currentSettings,
      masterMapel: [...currentSettings.masterMapel, newMpl],
    };
    setCurrentSettings(updated);
    StorageService.saveSettings(updated);
    setNewMapelNama('');
    setNewMapelKode('');
    onRefresh();
  };

  const handleDeleteMapel = (id: string) => {
    if (confirm('Hapus mata pelajaran ini?')) {
      const updated = {
        ...currentSettings,
        masterMapel: currentSettings.masterMapel.filter((m) => m.id !== id),
      };
      setCurrentSettings(updated);
      StorageService.saveSettings(updated);
      onRefresh();
    }
  };

  // Backup and Restore
  const handleDownloadBackup = () => {
    const jsonStr = StorageService.exportFullBackup();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Backup_Absensi_Sekolah_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDownloadSingleHTML = () => {
    const htmlContent = '<!doctype html>\n' + document.documentElement.outerHTML;
    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Sistem_Absensi_Sekolah_Standalone_${new Date().toISOString().split('T')[0]}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        const result = StorageService.importFullBackup(content);
        alert(result.message);
        if (result.success) onRefresh();
      }
    };
    reader.readAsText(file);
  };

  const handleResetToDefault = () => {
    if (
      confirm(
        '⚠️ PERINGATAN: Apakah Anda yakin ingin mereset seluruh data ke setelan awal default (MTs & SMK)?'
      )
    ) {
      StorageService.resetToDefault();
      alert('Data berhasil direset ke standar default.');
      onRefresh();
    }
  };

  return (
    <div id="settings-tab-container" className="space-y-6">
      
      {/* Top Banner */}
      <div className="card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-base sm:text-lg font-bold font-['Space_Grotesk'] text-[#F8F7F4]">
            Pengaturan Sistem & Master Data Sekolah
          </h2>
          <p className="text-xs text-[#F8F7F4]/60 mt-1 max-w-xl">
            Kelola profil kop surat sekolah, tarif honorarium per jam, master guru, kelas, mata pelajaran, dan pencadangan database.
          </p>
        </div>

        <button
          type="button"
          onClick={handleSaveAll}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#E58D64] hover:bg-[#d47c54] text-[#111113] rounded-[6px] text-xs sm:text-sm font-bold font-['Space_Grotesk'] shadow-xs transition cursor-pointer"
        >
          <Save className="w-4 h-4" />
          <span>Simpan Perubahan</span>
        </button>
      </div>

      {/* Sub Tab Navigation */}
      <div className="card p-2 flex space-x-1 sm:space-x-2 overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveSubTab('sekolah')}
          className={`px-3.5 sm:px-4 py-2 rounded-[6px] text-xs font-bold font-['Space_Grotesk'] transition flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
            activeSubTab === 'sekolah'
              ? 'bg-[#E58D64] text-[#111113]'
              : 'text-[#F8F7F4]/70 hover:bg-white/5'
          }`}
        >
          <Building2 className="w-4 h-4" />
          <span>Profil & Kop Surat</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('guru')}
          className={`px-3.5 sm:px-4 py-2 rounded-[6px] text-xs font-bold font-['Space_Grotesk'] transition flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
            activeSubTab === 'guru'
              ? 'bg-[#E58D64] text-[#111113]'
              : 'text-[#F8F7F4]/70 hover:bg-white/5'
          }`}
        >
          <Users className="w-4 h-4" />
          <span>Master Guru ({currentSettings.masterGuru.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('kelas')}
          className={`px-3.5 sm:px-4 py-2 rounded-[6px] text-xs font-bold font-['Space_Grotesk'] transition flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
            activeSubTab === 'kelas'
              ? 'bg-[#E58D64] text-[#111113]'
              : 'text-[#F8F7F4]/70 hover:bg-white/5'
          }`}
        >
          <GraduationCap className="w-4 h-4" />
          <span>Master Kelas ({currentSettings.masterKelas.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('mapel')}
          className={`px-3.5 sm:px-4 py-2 rounded-[6px] text-xs font-bold font-['Space_Grotesk'] transition flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
            activeSubTab === 'mapel'
              ? 'bg-[#E58D64] text-[#111113]'
              : 'text-[#F8F7F4]/70 hover:bg-white/5'
          }`}
        >
          <BookOpen className="w-4 h-4" />
          <span>Master Mapel ({currentSettings.masterMapel.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('honor')}
          className={`px-3.5 sm:px-4 py-2 rounded-[6px] text-xs font-bold font-['Space_Grotesk'] transition flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
            activeSubTab === 'honor'
              ? 'bg-[#E58D64] text-[#111113]'
              : 'text-[#F8F7F4]/70 hover:bg-white/5'
          }`}
        >
          <DollarSign className="w-4 h-4" />
          <span>Tarif Honor & Jam</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveSubTab('backup')}
          className={`px-3.5 sm:px-4 py-2 rounded-[6px] text-xs font-bold font-['Space_Grotesk'] transition flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
            activeSubTab === 'backup'
              ? 'bg-[#E58D64] text-[#111113]'
              : 'text-[#F8F7F4]/70 hover:bg-white/5'
          }`}
        >
          <Download className="w-4 h-4" />
          <span>Backup & Restore</span>
        </button>
      </div>

      {/* SUB-TAB 1: PROFIL KOP SURAT SEKOLAH */}
      {activeSubTab === 'sekolah' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* MTs Profile Card */}
          <div className="card p-5 border-emerald-500/30 space-y-4">
            <div className="flex items-center gap-2 border-b border-white/10 pb-3">
              <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded font-bold font-['Space_Grotesk'] text-xs">
                MTS
              </span>
              <div>
                <h3 className="font-bold text-sm font-['Space_Grotesk'] text-[#F8F7F4]">MTs Manba'ul Islam (Kemenag)</h3>
                <p className="text-[11px] text-[#F8F7F4]/50">Kop Surat & Data Lembaga Madrasah</p>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-[#F8F7F4]/80 mb-1 font-['Space_Grotesk']">Nama Yayasan</label>
                <input
                  type="text"
                  value={currentSettings.schools.MTS.foundation}
                  onChange={(e) => handleSchoolInfoChange('MTS', 'foundation', e.target.value)}
                  className="w-full text-xs p-2.5 border border-white/15 rounded-[6px] bg-[#141416] text-[#F8F7F4] focus:border-[#E58D64] outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#F8F7F4]/80 mb-1 font-['Space_Grotesk']">Nama Lembaga / Sekolah</label>
                <input
                  type="text"
                  value={currentSettings.schools.MTS.name}
                  onChange={(e) => handleSchoolInfoChange('MTS', 'name', e.target.value)}
                  className="w-full text-xs p-2.5 border border-white/15 rounded-[6px] bg-[#141416] text-[#F8F7F4] focus:border-[#E58D64] outline-hidden font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#F8F7F4]/80 mb-1 font-['Space_Grotesk']">Sub-Nama / Akreditasi</label>
                  <input
                    type="text"
                    value={currentSettings.schools.MTS.subName}
                    onChange={(e) => handleSchoolInfoChange('MTS', 'subName', e.target.value)}
                    className="w-full text-xs p-2.5 border border-white/15 rounded-[6px] bg-[#141416] text-[#F8F7F4] focus:border-[#E58D64] outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#F8F7F4]/80 mb-1 font-['Space_Grotesk']">NPSN</label>
                  <input
                    type="text"
                    value={currentSettings.schools.MTS.npsn}
                    onChange={(e) => handleSchoolInfoChange('MTS', 'npsn', e.target.value)}
                    className="w-full text-xs p-2.5 border border-white/15 rounded-[6px] bg-[#141416] text-[#F8F7F4] focus:border-[#E58D64] outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#F8F7F4]/80 mb-1 font-['Space_Grotesk']">Alamat Lengkap</label>
                <input
                  type="text"
                  value={currentSettings.schools.MTS.address}
                  onChange={(e) => handleSchoolInfoChange('MTS', 'address', e.target.value)}
                  className="w-full text-xs p-2.5 border border-white/15 rounded-[6px] bg-[#141416] text-[#F8F7F4] focus:border-[#E58D64] outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#F8F7F4]/80 mb-1 font-['Space_Grotesk']">Kontak & Email</label>
                <input
                  type="text"
                  value={currentSettings.schools.MTS.contact}
                  onChange={(e) => handleSchoolInfoChange('MTS', 'contact', e.target.value)}
                  className="w-full text-xs p-2.5 border border-white/15 rounded-[6px] bg-[#141416] text-[#F8F7F4] focus:border-[#E58D64] outline-hidden"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-white/10">
                <div>
                  <label className="block text-xs font-bold text-[#F8F7F4]/80 mb-1 font-['Space_Grotesk']">Nama Kepala Sekolah</label>
                  <input
                    type="text"
                    value={currentSettings.schools.MTS.headmaster}
                    onChange={(e) => handleSchoolInfoChange('MTS', 'headmaster', e.target.value)}
                    className="w-full text-xs p-2.5 border border-white/15 rounded-[6px] bg-[#141416] text-[#F8F7F4] focus:border-[#E58D64] outline-hidden font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#F8F7F4]/80 mb-1 font-['Space_Grotesk']">NIP / NUPTK</label>
                  <input
                    type="text"
                    value={currentSettings.schools.MTS.headmasterNip}
                    onChange={(e) => handleSchoolInfoChange('MTS', 'headmasterNip', e.target.value)}
                    className="w-full text-xs p-2.5 border border-white/15 rounded-[6px] bg-[#141416] text-[#F8F7F4] focus:border-[#E58D64] outline-hidden"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* SMK Profile Card */}
          <div className="card p-5 border-sky-500/30 space-y-4">
            <div className="flex items-center gap-2 border-b border-white/10 pb-3">
              <span className="px-2 py-0.5 bg-sky-500/10 text-sky-400 border border-sky-500/20 rounded font-bold font-['Space_Grotesk'] text-xs">
                SMK
              </span>
              <div>
                <h3 className="font-bold text-sm font-['Space_Grotesk'] text-[#F8F7F4]">SMK YAK 1 (Kemendikbudristek)</h3>
                <p className="text-[11px] text-[#F8F7F4]/50">Kop Surat & Data Lembaga Kejuruan</p>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-[#F8F7F4]/80 mb-1 font-['Space_Grotesk']">Nama Yayasan</label>
                <input
                  type="text"
                  value={currentSettings.schools.SMK.foundation}
                  onChange={(e) => handleSchoolInfoChange('SMK', 'foundation', e.target.value)}
                  className="w-full text-xs p-2.5 border border-white/15 rounded-[6px] bg-[#141416] text-[#F8F7F4] focus:border-[#E58D64] outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#F8F7F4]/80 mb-1 font-['Space_Grotesk']">Nama Lembaga / Sekolah</label>
                <input
                  type="text"
                  value={currentSettings.schools.SMK.name}
                  onChange={(e) => handleSchoolInfoChange('SMK', 'name', e.target.value)}
                  className="w-full text-xs p-2.5 border border-white/15 rounded-[6px] bg-[#141416] text-[#F8F7F4] focus:border-[#E58D64] outline-hidden font-bold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#F8F7F4]/80 mb-1 font-['Space_Grotesk']">Sub-Nama / Akreditasi</label>
                  <input
                    type="text"
                    value={currentSettings.schools.SMK.subName}
                    onChange={(e) => handleSchoolInfoChange('SMK', 'subName', e.target.value)}
                    className="w-full text-xs p-2.5 border border-white/15 rounded-[6px] bg-[#141416] text-[#F8F7F4] focus:border-[#E58D64] outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#F8F7F4]/80 mb-1 font-['Space_Grotesk']">NPSN</label>
                  <input
                    type="text"
                    value={currentSettings.schools.SMK.npsn}
                    onChange={(e) => handleSchoolInfoChange('SMK', 'npsn', e.target.value)}
                    className="w-full text-xs p-2.5 border border-white/15 rounded-[6px] bg-[#141416] text-[#F8F7F4] focus:border-[#E58D64] outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#F8F7F4]/80 mb-1 font-['Space_Grotesk']">Alamat Lengkap</label>
                <input
                  type="text"
                  value={currentSettings.schools.SMK.address}
                  onChange={(e) => handleSchoolInfoChange('SMK', 'address', e.target.value)}
                  className="w-full text-xs p-2.5 border border-white/15 rounded-[6px] bg-[#141416] text-[#F8F7F4] focus:border-[#E58D64] outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#F8F7F4]/80 mb-1 font-['Space_Grotesk']">Kontak & Email</label>
                <input
                  type="text"
                  value={currentSettings.schools.SMK.contact}
                  onChange={(e) => handleSchoolInfoChange('SMK', 'contact', e.target.value)}
                  className="w-full text-xs p-2.5 border border-white/15 rounded-[6px] bg-[#141416] text-[#F8F7F4] focus:border-[#E58D64] outline-hidden"
                />
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-white/10">
                <div>
                  <label className="block text-xs font-bold text-[#F8F7F4]/80 mb-1 font-['Space_Grotesk']">Nama Kepala Sekolah</label>
                  <input
                    type="text"
                    value={currentSettings.schools.SMK.headmaster}
                    onChange={(e) => handleSchoolInfoChange('SMK', 'headmaster', e.target.value)}
                    className="w-full text-xs p-2.5 border border-white/15 rounded-[6px] bg-[#141416] text-[#F8F7F4] focus:border-[#E58D64] outline-hidden font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#F8F7F4]/80 mb-1 font-['Space_Grotesk']">NIP / NUPTK</label>
                  <input
                    type="text"
                    value={currentSettings.schools.SMK.headmasterNip}
                    onChange={(e) => handleSchoolInfoChange('SMK', 'headmasterNip', e.target.value)}
                    className="w-full text-xs p-2.5 border border-white/15 rounded-[6px] bg-[#141416] text-[#F8F7F4] focus:border-[#E58D64] outline-hidden"
                  />
                </div>
              </div>
            </div>
          </div>

        </div>
      )}

      {/* SUB-TAB 2: MASTER GURU */}
      {activeSubTab === 'guru' && (
        <div className="space-y-6">
          
          {/* Add Guru Form */}
          <div className="card p-5">
            <h3 className="text-sm font-bold font-['Space_Grotesk'] text-[#F8F7F4] mb-3 flex items-center gap-2">
              <Plus className="w-4 h-4 text-[#E58D64]" />
              <span>Tambah Guru Baru</span>
            </h3>
            <form onSubmit={handleAddGuru} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div>
                <input
                  type="text"
                  value={newGuruNama}
                  onChange={(e) => setNewGuruNama(e.target.value)}
                  placeholder="Nama Lengkap & Gelar Guru..."
                  className="w-full text-xs p-2.5 border border-white/15 rounded-[6px] bg-[#141416] text-[#F8F7F4] placeholder:text-[#F8F7F4]/30 focus:border-[#E58D64] outline-hidden"
                  required
                />
              </div>

              <div>
                <input
                  type="text"
                  value={newGuruNip}
                  onChange={(e) => setNewGuruNip(e.target.value)}
                  placeholder="NIP / NUPTK (Opsional)..."
                  className="w-full text-xs p-2.5 border border-white/15 rounded-[6px] bg-[#141416] text-[#F8F7F4] placeholder:text-[#F8F7F4]/30 focus:border-[#E58D64] outline-hidden font-mono"
                />
              </div>

              <div>
                <select
                  value={newGuruSekolah}
                  onChange={(e) => setNewGuruSekolah(e.target.value as any)}
                  className="w-full text-xs p-2.5 border border-white/15 rounded-[6px] bg-[#141416] text-[#F8F7F4] focus:border-[#E58D64] outline-hidden font-semibold"
                >
                  <option value="MTS">MTs Manba'ul Islam</option>
                  <option value="SMK">SMK YAK 1</option>
                  <option value="KEDUANYA">Keduanya (MTs & SMK)</option>
                </select>
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={newGuruMapel}
                  onChange={(e) => setNewGuruMapel(e.target.value)}
                  placeholder="Mata Pelajaran Utama..."
                  className="w-full text-xs p-2.5 border border-white/15 rounded-[6px] bg-[#141416] text-[#F8F7F4] placeholder:text-[#F8F7F4]/30 focus:border-[#E58D64] outline-hidden"
                />
                <button
                  type="submit"
                  className="px-4 bg-[#E58D64] hover:bg-[#d47c54] text-[#111113] text-xs font-bold font-['Space_Grotesk'] rounded-[6px] transition whitespace-nowrap cursor-pointer"
                >
                  + Tambah
                </button>
              </div>
            </form>
          </div>

          {/* Master Guru List */}
          <div className="card overflow-hidden">
            <div className="p-4 border-b border-white/10 font-bold text-xs text-[#F8F7F4] font-['Space_Grotesk']">
              Daftar Guru Terdaftar ({currentSettings.masterGuru.length} Orang)
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-[#141416] text-[#F8F7F4]/70 font-bold border-b border-white/10 font-['Space_Grotesk']">
                  <tr>
                    <th className="p-3 text-center w-10">No</th>
                    <th className="p-3">Nama Guru</th>
                    <th className="p-3">NIP / NUPTK</th>
                    <th className="p-3">Lembaga</th>
                    <th className="p-3">Mata Pelajaran Utama</th>
                    <th className="p-3 text-center w-16">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {currentSettings.masterGuru.map((g, idx) => (
                    <tr key={g.id} className="hover:bg-white/5">
                      <td className="p-3 text-center text-[#F8F7F4]/40">{idx + 1}</td>
                      <td className="p-3 font-bold text-[#F8F7F4]">{g.nama}</td>
                      <td className="p-3 text-[#F8F7F4]/60 font-mono">{g.nipNuptk || '-'}</td>
                      <td className="p-3">
                        <span
                          className={`text-[10px] font-bold font-['Space_Grotesk'] uppercase tracking-wider px-2 py-0.5 rounded ${
                            g.sekolah === 'MTS'
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                              : g.sekolah === 'SMK'
                              ? 'bg-sky-500/10 text-sky-400 border border-sky-500/20'
                              : 'bg-purple-500/10 text-purple-400 border border-purple-500/20'
                          }`}
                        >
                          {g.sekolah}
                        </span>
                      </td>
                      <td className="p-3 text-[#F8F7F4]/80">{g.mapelUtama || '-'}</td>
                      <td className="p-3 text-center">
                        <button
                          type="button"
                          onClick={() => handleDeleteGuru(g.id)}
                          className="text-[#F8F7F4]/40 hover:text-rose-400 p-1 cursor-pointer transition"
                          title="Hapus"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      )}

      {/* SUB-TAB 3: MASTER KELAS */}
      {activeSubTab === 'kelas' && (
        <div className="space-y-6">
          <div className="card p-5">
            <h3 className="text-sm font-bold font-['Space_Grotesk'] text-[#F8F7F4] mb-3 flex items-center gap-2">
              <Plus className="w-4 h-4 text-[#E58D64]" />
              <span>Tambah Kelas / Rombel Baru</span>
            </h3>
            <form onSubmit={handleAddKelas} className="grid grid-cols-1 sm:grid-cols-5 gap-3">
              <div>
                <input
                  type="text"
                  value={newKelasNama}
                  onChange={(e) => setNewKelasNama(e.target.value)}
                  placeholder="Nama Kelas (Contoh: VII-D, XI TKJ-2)..."
                  className="w-full text-xs p-2.5 border border-white/15 rounded-[6px] bg-[#141416] text-[#F8F7F4] placeholder:text-[#F8F7F4]/30 focus:border-[#E58D64] outline-hidden"
                  required
                />
              </div>

              <div>
                <select
                  value={newKelasSekolah}
                  onChange={(e) => setNewKelasSekolah(e.target.value as any)}
                  className="w-full text-xs p-2.5 border border-white/15 rounded-[6px] bg-[#141416] text-[#F8F7F4] focus:border-[#E58D64] outline-hidden font-semibold"
                >
                  <option value="MTS">MTs Manba'ul Islam</option>
                  <option value="SMK">SMK YAK 1</option>
                </select>
              </div>

              <div>
                <input
                  type="text"
                  value={newKelasWali}
                  onChange={(e) => setNewKelasWali(e.target.value)}
                  placeholder="Nama Wali Kelas..."
                  className="w-full text-xs p-2.5 border border-white/15 rounded-[6px] bg-[#141416] text-[#F8F7F4] placeholder:text-[#F8F7F4]/30 focus:border-[#E58D64] outline-hidden"
                />
              </div>

              <div>
                <input
                  type="number"
                  min="1"
                  value={newKelasJumlah}
                  onChange={(e) => setNewKelasJumlah(parseInt(e.target.value) || 30)}
                  placeholder="Jumlah Siswa..."
                  className="w-full text-xs p-2.5 border border-white/15 rounded-[6px] bg-[#141416] text-[#F8F7F4] focus:border-[#E58D64] outline-hidden font-bold"
                />
              </div>

              <div>
                <button
                  type="submit"
                  className="w-full py-2.5 bg-[#E58D64] hover:bg-[#d47c54] text-[#111113] text-xs font-bold font-['Space_Grotesk'] rounded-[6px] transition cursor-pointer"
                >
                  + Tambah Kelas
                </button>
              </div>
            </form>
          </div>

          <div className="card overflow-hidden">
            <div className="p-4 border-b border-white/10 font-bold text-xs text-[#F8F7F4] font-['Space_Grotesk']">
              Daftar Kelas & Rombel ({currentSettings.masterKelas.length} Rombel)
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-[#141416] text-[#F8F7F4]/70 font-bold border-b border-white/10 font-['Space_Grotesk']">
                  <tr>
                    <th className="p-3 text-center w-10">No</th>
                    <th className="p-3">Nama Rombel / Kelas</th>
                    <th className="p-3">Sekolah</th>
                    <th className="p-3">Wali Kelas</th>
                    <th className="p-3 text-center">Jumlah Siswa</th>
                    <th className="p-3 text-center w-16">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {currentSettings.masterKelas.map((k, idx) => (
                    <tr key={k.id} className="hover:bg-white/5">
                      <td className="p-3 text-center text-[#F8F7F4]/40">{idx + 1}</td>
                      <td className="p-3 font-bold text-[#F8F7F4]">{k.nama}</td>
                      <td className="p-3">
                        <span
                          className={`text-[10px] font-bold font-['Space_Grotesk'] uppercase tracking-wider px-2 py-0.5 rounded ${
                            k.sekolah === 'MTS'
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                              : 'bg-sky-500/10 text-sky-400 border border-sky-500/20'
                          }`}
                        >
                          {k.sekolah}
                        </span>
                      </td>
                      <td className="p-3 text-[#F8F7F4]/70">{k.waliKelas || '-'}</td>
                      <td className="p-3 text-center font-bold text-[#F8F7F4]">{k.jumlahSiswa} Siswa</td>
                      <td className="p-3 text-center">
                        <button
                          type="button"
                          onClick={() => handleDeleteKelas(k.id)}
                          className="text-[#F8F7F4]/40 hover:text-rose-400 p-1 cursor-pointer transition"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 4: MASTER MAPEL */}
      {activeSubTab === 'mapel' && (
        <div className="space-y-6">
          <div className="card p-5">
            <h3 className="text-sm font-bold font-['Space_Grotesk'] text-[#F8F7F4] mb-3 flex items-center gap-2">
              <Plus className="w-4 h-4 text-[#E58D64]" />
              <span>Tambah Mata Pelajaran Baru</span>
            </h3>
            <form onSubmit={handleAddMapel} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div>
                <input
                  type="text"
                  value={newMapelNama}
                  onChange={(e) => setNewMapelNama(e.target.value)}
                  placeholder="Nama Mata Pelajaran..."
                  className="w-full text-xs p-2.5 border border-white/15 rounded-[6px] bg-[#141416] text-[#F8F7F4] placeholder:text-[#F8F7F4]/30 focus:border-[#E58D64] outline-hidden"
                  required
                />
              </div>

              <div>
                <select
                  value={newMapelSekolah}
                  onChange={(e) => setNewMapelSekolah(e.target.value as any)}
                  className="w-full text-xs p-2.5 border border-white/15 rounded-[6px] bg-[#141416] text-[#F8F7F4] focus:border-[#E58D64] outline-hidden font-semibold"
                >
                  <option value="MTS">MTs Manba'ul Islam</option>
                  <option value="SMK">SMK YAK 1</option>
                  <option value="KEDUANYA">Keduanya</option>
                </select>
              </div>

              <div>
                <select
                  value={newMapelKelompok}
                  onChange={(e) => setNewMapelKelompok(e.target.value)}
                  className="w-full text-xs p-2.5 border border-white/15 rounded-[6px] bg-[#141416] text-[#F8F7F4] focus:border-[#E58D64] outline-hidden"
                >
                  <option value="Agama">Kelompok Agama</option>
                  <option value="Umum">Kelompok Umum</option>
                  <option value="Kejuruan">Kelompok Kejuruan</option>
                  <option value="Muatan Lokal">Muatan Lokal</option>
                </select>
              </div>

              <div>
                <button
                  type="submit"
                  className="w-full py-2.5 bg-[#E58D64] hover:bg-[#d47c54] text-[#111113] text-xs font-bold font-['Space_Grotesk'] rounded-[6px] transition cursor-pointer"
                >
                  + Tambah Mapel
                </button>
              </div>
            </form>
          </div>

          <div className="card overflow-hidden">
            <div className="p-4 border-b border-white/10 font-bold text-xs text-[#F8F7F4] font-['Space_Grotesk']">
              Daftar Mata Pelajaran ({currentSettings.masterMapel.length} Mapel)
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-[#141416] text-[#F8F7F4]/70 font-bold border-b border-white/10 font-['Space_Grotesk']">
                  <tr>
                    <th className="p-3 text-center w-10">No</th>
                    <th className="p-3">Kode</th>
                    <th className="p-3">Nama Mata Pelajaran</th>
                    <th className="p-3">Sekolah</th>
                    <th className="p-3">Kelompok</th>
                    <th className="p-3 text-center w-16">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {currentSettings.masterMapel.map((m, idx) => (
                    <tr key={m.id} className="hover:bg-white/5">
                      <td className="p-3 text-center text-[#F8F7F4]/40">{idx + 1}</td>
                      <td className="p-3 font-mono font-bold text-[#E58D64]">{m.kode}</td>
                      <td className="p-3 font-bold text-[#F8F7F4]">{m.nama}</td>
                      <td className="p-3">
                        <span
                          className={`text-[10px] font-bold font-['Space_Grotesk'] uppercase tracking-wider px-2 py-0.5 rounded ${
                            m.sekolah === 'MTS'
                              ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                              : m.sekolah === 'SMK'
                              ? 'bg-sky-500/10 text-sky-400 border border-sky-500/20'
                              : 'bg-purple-500/10 text-purple-400 border border-purple-500/20'
                          }`}
                        >
                          {m.sekolah}
                        </span>
                      </td>
                      <td className="p-3 text-[#F8F7F4]/70">{m.kelompok}</td>
                      <td className="p-3 text-center">
                        <button
                          type="button"
                          onClick={() => handleDeleteMapel(m.id)}
                          className="text-[#F8F7F4]/40 hover:text-rose-400 p-1 cursor-pointer transition"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 5: TARIF HONOR & JAM */}
      {activeSubTab === 'honor' && (
        <div className="card p-6 space-y-6">
          <div>
            <h3 className="text-sm font-bold font-['Space_Grotesk'] text-[#F8F7F4] mb-1">
              Pengaturan Tarif Honorarium Mengajar per Jam Tatap Muka
            </h3>
            <p className="text-xs text-[#F8F7F4]/60">
              Digunakan untuk kalkulasi otomatis rekapitulasi honor mengajar guru pada tab Laporan.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div className="bg-[#141416] p-4 rounded-[6px] border border-emerald-500/30 space-y-2">
              <label className="block text-xs font-bold text-emerald-400 font-['Space_Grotesk']">
                Tarif Honor MTs Manba'ul Islam (Per Jam Pelajaran)
              </label>
              <div className="relative">
                <span className="absolute left-3 top-2 text-xs font-bold text-emerald-400">
                  Rp
                </span>
                <input
                  type="number"
                  min="0"
                  step="5000"
                  value={currentSettings.honorPerJam.MTS}
                  onChange={(e) =>
                    setCurrentSettings({
                      ...currentSettings,
                      honorPerJam: {
                        ...currentSettings.honorPerJam,
                        MTS: parseInt(e.target.value) || 0,
                      },
                    })
                  }
                  className="w-full text-sm font-bold text-[#F8F7F4] pl-10 pr-3 py-2 border border-white/15 rounded-[4px] bg-[#1A1A1C] focus:border-emerald-400 outline-hidden"
                />
              </div>
              <p className="text-[11px] text-[#F8F7F4]/50">Standar honor KBM reguler MTs.</p>
            </div>

            <div className="bg-[#141416] p-4 rounded-[6px] border border-sky-500/30 space-y-2">
              <label className="block text-xs font-bold text-sky-400 font-['Space_Grotesk']">
                Tarif Honor SMK YAK 1 (Per Jam Pelajaran)
              </label>
              <div className="relative">
                <span className="absolute left-3 top-2 text-xs font-bold text-sky-400">
                  Rp
                </span>
                <input
                  type="number"
                  min="0"
                  step="5000"
                  value={currentSettings.honorPerJam.SMK}
                  onChange={(e) =>
                    setCurrentSettings({
                      ...currentSettings,
                      honorPerJam: {
                        ...currentSettings.honorPerJam,
                        SMK: parseInt(e.target.value) || 0,
                      },
                    })
                  }
                  className="w-full text-sm font-bold text-[#F8F7F4] pl-10 pr-3 py-2 border border-white/15 rounded-[4px] bg-[#1A1A1C] focus:border-sky-400 outline-hidden"
                />
              </div>
              <p className="text-[11px] text-[#F8F7F4]/50">Standar honor KBM kejuruan & umum SMK.</p>
            </div>
          </div>
        </div>
      )}

      {/* SUB-TAB 6: BACKUP & RESTORE */}
      {activeSubTab === 'backup' && (
        <div className="card p-6 space-y-6">
          <div>
            <h3 className="text-sm font-bold font-['Space_Grotesk'] text-[#F8F7F4] mb-1">
              Cadangan & Pemulihan Data (Backup / Restore)
            </h3>
            <p className="text-xs text-[#F8F7F4]/60">
              Simpan seluruh database absensi, jurnal, piket, pejabat, dan setting ke dalam format file JSON offline.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            
            {/* Standalone HTML File */}
            <div className="p-5 border border-[#E58D64]/30 rounded-[6px] bg-[#141416] space-y-3 flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-[6px] bg-[#E58D64]/10 text-[#E58D64] border border-[#E58D64]/20 flex items-center justify-center mb-2">
                  <FileCode className="w-5 h-5" />
                </div>
                <h4 className="font-bold text-xs text-[#F8F7F4] font-['Space_Grotesk']">File HTML Tunggal (Single-File)</h4>
                <p className="text-[11px] text-[#F8F7F4]/50 mt-1">
                  Unduh seluruh sistem menjadi 1 file .html mandiri tanpa dependensi luar
                </p>
              </div>
              <button
                type="button"
                onClick={handleDownloadSingleHTML}
                className="w-full py-2.5 bg-[#E58D64] hover:bg-[#d47c54] text-[#111113] text-xs font-bold font-['Space_Grotesk'] rounded-[6px] transition cursor-pointer"
              >
                Unduh File HTML
              </button>
            </div>

            {/* Download Backup */}
            <div className="p-5 border border-white/10 rounded-[6px] bg-[#141416] space-y-3 flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-[6px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center mb-2">
                  <Download className="w-5 h-5" />
                </div>
                <h4 className="font-bold text-xs text-[#F8F7F4] font-['Space_Grotesk']">Unduh Cadangan JSON</h4>
                <p className="text-[11px] text-[#F8F7F4]/50 mt-1">
                  Download semua catatan dan data ke format .JSON
                </p>
              </div>
              <button
                type="button"
                onClick={handleDownloadBackup}
                className="w-full py-2.5 bg-white/10 hover:bg-white/20 text-[#F8F7F4] text-xs font-bold font-['Space_Grotesk'] rounded-[6px] transition cursor-pointer"
              >
                Unduh Data JSON
              </button>
            </div>

            {/* Restore from Backup */}
            <div className="p-5 border border-white/10 rounded-[6px] bg-[#141416] space-y-3 flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-[6px] bg-sky-500/10 text-sky-400 border border-sky-500/20 flex items-center justify-center mb-2">
                  <Upload className="w-5 h-5" />
                </div>
                <h4 className="font-bold text-xs text-[#F8F7F4] font-['Space_Grotesk']">Pulihkan Data JSON</h4>
                <p className="text-[11px] text-[#F8F7F4]/50 mt-1">
                  Upload file .JSON cadangan yang pernah Anda unduh sebelumnya
                </p>
              </div>
              <label className="w-full py-2.5 bg-white/10 hover:bg-white/20 text-[#F8F7F4] text-xs font-bold font-['Space_Grotesk'] rounded-[6px] text-center transition cursor-pointer block">
                <span>Pilih File JSON</span>
                <input
                  type="file"
                  accept=".json"
                  className="hidden"
                  onChange={handleImportBackup}
                />
              </label>
            </div>

            {/* Factory Reset */}
            <div className="p-5 border border-rose-500/30 rounded-[6px] bg-[#141416] space-y-3 flex flex-col justify-between">
              <div>
                <div className="w-10 h-10 rounded-[6px] bg-rose-500/10 text-rose-400 border border-rose-500/20 flex items-center justify-center mb-2">
                  <RotateCcw className="w-5 h-5" />
                </div>
                <h4 className="font-bold text-xs text-rose-400 font-['Space_Grotesk']">Reset Default</h4>
                <p className="text-[11px] text-[#F8F7F4]/50 mt-1">
                  Kembalikan database ke contoh awal MTs & SMK
                </p>
              </div>
              <button
                type="button"
                onClick={handleResetToDefault}
                className="w-full py-2.5 bg-rose-600/20 hover:bg-rose-600/40 text-rose-300 border border-rose-500/30 text-xs font-bold font-['Space_Grotesk'] rounded-[6px] transition cursor-pointer"
              >
                Reset Database
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
