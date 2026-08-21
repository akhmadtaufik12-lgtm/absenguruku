import React, { useState, useEffect } from 'react';
import { AppSettings, SchoolInfo, SchoolType, TabType } from '../types';
import {
  GraduationCap,
  Calendar,
  Clock,
  Building2,
  CheckCircle2,
  Sparkles,
  ChevronDown,
  Search,
  Layers,
  BookOpen,
  Shield,
  Briefcase,
  FileText,
  Settings as SettingsIcon,
} from 'lucide-react';

interface HeaderProps {
  settings: AppSettings;
  activeSchool: SchoolType;
  onSchoolChange: (school: SchoolType) => void;
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
}

export const Header: React.FC<HeaderProps> = ({
  settings,
  activeSchool,
  onSchoolChange,
  activeTab,
  onTabChange,
}) => {
  const [timeStr, setTimeStr] = useState<string>('');
  const [dateStr, setDateStr] = useState<string>('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const options: Intl.DateTimeFormatOptions = {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      };
      setDateStr(now.toLocaleDateString('id-ID', options));
      setTimeStr(
        now.toLocaleTimeString('id-ID', {
          hour: '2-digit',
          minute: '2-digit',
        }) + ' WIB'
      );
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  const currentSchoolInfo =
    activeSchool === 'ALL'
      ? {
          name: "Yayasan Manba'ul Islam & YAK 1",
          subName: 'Sistem Terpadu Jurnal & Presensi Digital',
          accentColor: 'orange',
          badgeText: 'Yayasan Terpadu',
        }
      : settings.schools[activeSchool];

  const primaryTabs: { id: TabType; label: string; icon: React.ReactNode }[] = [
    { id: 'jurnal', label: 'Jurnal & Absensi', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'piket', label: 'Guru Piket', icon: <Shield className="w-4 h-4" /> },
    { id: 'pejabat', label: 'Pejabat & Staf', icon: <Briefcase className="w-4 h-4" /> },
    { id: 'imam', label: 'Imam & Sholat', icon: <Sparkles className="w-4 h-4" /> },
  ];

  const utilityTabs: { id: TabType; label: string; icon: React.ReactNode }[] = [
    { id: 'laporan', label: 'Rekap & Cetak', icon: <FileText className="w-4 h-4" /> },
    { id: 'pengaturan', label: 'Settings', icon: <SettingsIcon className="w-4 h-4" /> },
  ];

  const allTabs = [...primaryTabs, ...utilityTabs];

  return (
    <header id="main-header" className="bg-[#111113] border-b border-white/10 sticky top-0 z-40">
      
      {/* Top Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20 gap-4">
          
          {/* Logo & Brand */}
          <div className="flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-[6px] bg-[#1A1A1C] border border-white/10 flex items-center justify-center text-[#E58D64] shadow-xs">
              {activeSchool === 'MTS' ? (
                <Building2 className="w-5 h-5" />
              ) : activeSchool === 'SMK' ? (
                <GraduationCap className="w-5 h-5" />
              ) : (
                <Layers className="w-5 h-5" />
              )}
            </div>

            <div>
              <div className="flex items-center gap-2">
                <span className="font-['Space_Grotesk'] font-bold text-base sm:text-lg text-[#F8F7F4] tracking-tight">
                  {activeSchool === 'MTS'
                    ? "MTs Manba'ul Islam"
                    : activeSchool === 'SMK'
                    ? 'SMK YAK 1'
                    : 'M.I & YAK 1'}
                </span>
                <span className="px-2 py-0.5 bg-[#E58D64]/10 text-[#E58D64] text-[10px] font-['Space_Grotesk'] uppercase tracking-wider rounded border border-[#E58D64]/20 hidden sm:inline-block">
                  {currentSchoolInfo.badgeText}
                </span>
              </div>
              <p className="text-[11px] text-[#F8F7F4]/50 hidden md:block">
                {currentSchoolInfo.subName}
              </p>
            </div>
          </div>

          {/* Search Pill */}
          <div className="hidden lg:flex items-center bg-[#1A1A1C] px-3.5 py-2 rounded-[6px] w-64 border border-white/10 focus-within:border-[#E58D64] transition-all">
            <Search className="w-4 h-4 text-[#F8F7F4]/40 mr-2" />
            <input
              type="text"
              placeholder="Cari guru, kelas, mapel..."
              className="bg-transparent outline-none text-xs w-full text-[#F8F7F4] placeholder:text-[#F8F7F4]/40"
            />
            <span className="text-[10px] font-['Space_Grotesk'] text-[#F8F7F4]/40 border border-white/10 rounded px-1.5 py-0.5 ml-1.5">
              ⌘K
            </span>
          </div>

          {/* Right Controls: School Switcher & User Profile */}
          <div className="flex items-center gap-3">
            
            {/* Live Clock & Date */}
            <div className="hidden sm:flex items-center gap-2 bg-[#1A1A1C] border border-white/10 px-3 py-1.5 rounded-[6px] text-xs text-[#F8F7F4]/70">
              <Calendar className="w-3.5 h-3.5 text-[#F8F7F4]/40" />
              <span className="font-medium text-[#F8F7F4]/80">{dateStr}</span>
              <span className="text-white/20">•</span>
              <Clock className="w-3.5 h-3.5 text-[#E58D64]" />
              <span className="font-['Space_Grotesk'] font-bold text-[#F8F7F4] tabular-nums">{timeStr}</span>
            </div>

            {/* School Switcher Dropdown */}
            <div className="relative">
              <button
                id="school-switcher-button"
                type="button"
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                className="flex items-center gap-2 px-3 py-2 rounded-[6px] border border-white/10 bg-[#1A1A1C] hover:border-white/20 text-xs font-['Space_Grotesk'] font-medium text-[#F8F7F4] transition cursor-pointer"
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    activeSchool === 'MTS'
                      ? 'bg-emerald-400'
                      : activeSchool === 'SMK'
                      ? 'bg-sky-400'
                      : 'bg-[#E58D64]'
                  }`}
                />
                <span className="hidden sm:inline">
                  {activeSchool === 'MTS'
                    ? 'MTs Manbaul Islam'
                    : activeSchool === 'SMK'
                    ? 'SMK YAK 1'
                    : 'Semua Lembaga'}
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-[#F8F7F4]/50" />
              </button>

              {isDropdownOpen && (
                <div
                  id="school-dropdown-menu"
                  className="absolute right-0 mt-2 w-64 bg-[#1A1A1C] border border-white/15 rounded-[6px] shadow-2xl p-2 z-50 animate-in fade-in zoom-in-95 duration-100"
                >
                  <div className="px-3 py-1.5 label">
                    Pilih Lembaga
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      onSchoolChange('MTS');
                      setIsDropdownOpen(false);
                    }}
                    className={`w-full text-left p-2.5 rounded-[4px] flex items-center justify-between text-xs transition cursor-pointer ${
                      activeSchool === 'MTS'
                        ? 'bg-white/10 text-[#F8F7F4] font-bold'
                        : 'text-[#F8F7F4]/70 hover:bg-white/5 hover:text-[#F8F7F4]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-400" />
                      <div>
                        <div className="font-bold">MTs Manba'ul Islam</div>
                        <div className="text-[10px] text-[#F8F7F4]/50 font-normal">Kemenag RI • Tsanawiyah</div>
                      </div>
                    </div>
                    {activeSchool === 'MTS' && <CheckCircle2 className="w-4 h-4 text-[#E58D64]" />}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      onSchoolChange('SMK');
                      setIsDropdownOpen(false);
                    }}
                    className={`w-full text-left p-2.5 rounded-[4px] flex items-center justify-between text-xs transition cursor-pointer ${
                      activeSchool === 'SMK'
                        ? 'bg-white/10 text-[#F8F7F4] font-bold'
                        : 'text-[#F8F7F4]/70 hover:bg-white/5 hover:text-[#F8F7F4]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="w-2 h-2 rounded-full bg-sky-400" />
                      <div>
                        <div className="font-bold">SMK YAK 1</div>
                        <div className="text-[10px] text-[#F8F7F4]/50 font-normal">Kemendikbud • Kejuruan</div>
                      </div>
                    </div>
                    {activeSchool === 'SMK' && <CheckCircle2 className="w-4 h-4 text-[#E58D64]" />}
                  </button>

                  <div className="my-1 border-t border-white/10" />

                  <button
                    type="button"
                    onClick={() => {
                      onSchoolChange('ALL');
                      setIsDropdownOpen(false);
                    }}
                    className={`w-full text-left p-2.5 rounded-[4px] flex items-center justify-between text-xs transition cursor-pointer ${
                      activeSchool === 'ALL'
                        ? 'bg-white/10 text-[#F8F7F4] font-bold'
                        : 'text-[#F8F7F4]/70 hover:bg-white/5 hover:text-[#F8F7F4]'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="w-2 h-2 rounded-full bg-[#E58D64]" />
                      <div>
                        <div className="font-bold">Gabungan (Yayasan)</div>
                        <div className="text-[10px] text-[#F8F7F4]/50 font-normal">Semua data sekolah</div>
                      </div>
                    </div>
                    {activeSchool === 'ALL' && <CheckCircle2 className="w-4 h-4 text-[#E58D64]" />}
                  </button>
                </div>
              )}
            </div>

            {/* User Profile Card */}
            <div className="card px-3 py-1.5 flex items-center gap-2.5 text-right">
              <div>
                <div className="label leading-none">Akhmad Taufik</div>
                <div className="text-xs font-semibold text-[#F8F7F4] mt-0.5">Guru / Operator</div>
              </div>
              <div className="w-7 h-7 rounded-[4px] bg-[#E58D64] text-[#111113] font-['Space_Grotesk'] font-bold text-xs flex items-center justify-center">
                AT
              </div>
            </div>

          </div>
        </div>

        {/* Horizontal Navigation Pills with Category separation */}
        <nav
          id="module-navigation-tabs"
          className="flex space-x-1 sm:space-x-2 overflow-x-auto py-2.5 border-t border-white/10 scrollbar-none"
        >
          {allTabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`tab-btn-${tab.id}`}
                type="button"
                onClick={() => onTabChange(tab.id)}
                className={`whitespace-nowrap px-3.5 py-1.5 rounded-[4px] text-xs font-['Space_Grotesk'] font-medium transition-all flex items-center gap-2 cursor-pointer ${
                  isActive
                    ? 'bg-[#1A1A1C] border border-[#E58D64] text-[#E58D64]'
                    : 'text-[#F8F7F4]/70 hover:text-[#F8F7F4] hover:bg-white/5 border border-transparent'
                }`}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

      </div>
    </header>
  );
};
