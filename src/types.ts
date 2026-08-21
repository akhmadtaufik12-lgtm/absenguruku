export type SchoolType = 'MTS' | 'SMK' | 'ALL';

export type TabType =
  | 'jurnal'
  | 'piket'
  | 'pejabat'
  | 'imam'
  | 'laporan'
  | 'pengaturan';

export interface SchoolInfo {
  id: 'MTS' | 'SMK';
  name: string;
  subName: string;
  foundation: string;
  npsn: string;
  address: string;
  contact: string;
  headmaster: string;
  headmasterNip: string;
  logoUrl?: string;
  accentColor: string;
  badgeText: string;
}

export type GuruStatus = 'HADIR' | 'IZIN' | 'SAKIT' | 'DINAS_LUAR' | 'BADAL';

export interface PresensiSiswa {
  total: number;
  hadir: number;
  sakit: number;
  izin: number;
  alpa: number;
  catatanSiswa?: string;
}

export interface AbsensiJurnalRecord {
  id: string;
  sekolah: 'MTS' | 'SMK';
  tanggal: string; // YYYY-MM-DD
  waktuInput: string; // HH:mm:ss
  namaGuru: string;
  nipNuptk?: string;
  kelas: string;
  jamKe: string; // e.g. "1-2" (07.15 - 08.35)
  mataPelajaran: string;
  statusGuru: GuruStatus;
  namaGuruPengganti?: string; // jika badal
  materiPembelajaran: string;
  catatanJurnal: string;
  presensiSiswa: PresensiSiswa;
  tandaTanganUrl?: string;
  fotoBuktiUrl?: string;
  createdAt: number;
}

export type PiketStatus = 'HADIR' | 'IZIN' | 'SAKIT' | 'DIGANTIKAN';

export interface PiketRecord {
  id: string;
  sekolah: 'MTS' | 'SMK';
  tanggal: string;
  waktuInput: string;
  namaGuru: string;
  status: PiketStatus;
  namaPengganti?: string;
  waktuAbsen: string;
  waktuPulang?: string;
  catatanPiket: string;
  siswaTerlambatCount?: number;
  guruTidakHadirCount?: number;
  fotoBuktiUrl?: string;
  tandaTanganUrl?: string;
  createdAt: number;
}

export type PejabatStatus = 'HADIR_KANTOR' | 'DINAS_LUAR' | 'IZIN' | 'SAKIT' | 'WFH';

export interface PejabatRecord {
  id: string;
  sekolah: 'MTS' | 'SMK';
  tanggal: string;
  waktuInput: string;
  namaGuru: string;
  jabatan: string;
  status: PejabatStatus;
  waktuAbsen: string;
  waktuPulang?: string;
  lokasiDinas?: string;
  catatanPejabat: string;
  fotoBuktiUrl?: string;
  tandaTanganUrl?: string;
  createdAt: number;
}

export type JenisSholat = 'DHUHA' | 'DZUHUR' | 'ASHAR' | 'JUMAT_ISTIGHOSAH';
export type ImamStatus = 'HADIR_MEMIMPIN' | 'DIGANTIKAN_BADAL' | 'IZIN_BERHALANGAN';

export interface ImamSholatRecord {
  id: string;
  sekolah: 'MTS' | 'SMK';
  tanggal: string;
  waktuInput: string;
  jenisSholat: JenisSholat;
  namaImam: string;
  status: ImamStatus;
  namaBadal?: string;
  namaMuadzin?: string;
  namaKultum?: string;
  temaKultum?: string;
  tempat: string; // e.g. "Masjid Manba'ul Islam", "Musholla Utama"
  waktuPelaksanaan: string;
  jamaahPutraCount?: number;
  jamaahPutriCount?: number;
  jamaahGuruCount?: number;
  catatan: string;
  fotoBuktiUrl?: string;
  createdAt: number;
}

export interface MasterGuru {
  id: string;
  nama: string;
  nipNuptk?: string;
  sekolah: 'MTS' | 'SMK' | 'KEDUANYA';
  mapelUtama: string;
  aktif: boolean;
}

export interface MasterKelas {
  id: string;
  sekolah: 'MTS' | 'SMK';
  tingkat: string; // e.g. "7", "8", "9" or "10", "11", "12"
  nama: string; // e.g. "VII-A", "X-TKJ-1"
  waliKelas?: string;
  jumlahSiswa: number;
}

export interface MasterMapel {
  id: string;
  sekolah: 'MTS' | 'SMK' | 'KEDUANYA';
  kode: string;
  nama: string;
  kelompok: string; // "Agama", "Umum", "Kejuruan", "Muatan Lokal"
}

export interface AppSettings {
  schools: Record<'MTS' | 'SMK', SchoolInfo>;
  honorPerJam: {
    MTS: number;
    SMK: number;
  };
  jamPelajaranList: {
    jamKe: string;
    waktu: string;
  }[];
  masterGuru: MasterGuru[];
  masterKelas: MasterKelas[];
  masterMapel: MasterMapel[];
  daftarJabatan: string[];
  lokasiSholatList: string[];
}
