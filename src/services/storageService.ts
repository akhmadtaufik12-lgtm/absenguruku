import {
  AppSettings,
  AbsensiJurnalRecord,
  PiketRecord,
  PejabatRecord,
  ImamSholatRecord,
} from '../types';
import {
  defaultSettings,
  sampleJurnalRecords,
  samplePiketRecords,
  samplePejabatRecords,
  sampleImamRecords,
} from '../data/defaultData';

const STORAGE_KEYS = {
  SETTINGS: 'absensi_app_settings_v1',
  JURNAL: 'absensi_jurnal_records_v1',
  PIKET: 'absensi_piket_records_v1',
  PEJABAT: 'absensi_pejabat_records_v1',
  IMAM: 'absensi_imam_records_v1',
  ACTIVE_SCHOOL: 'absensi_active_school_v1',
};

type Listener = () => void;
const listeners: Set<Listener> = new Set();

export const subscribeToStorage = (listener: Listener) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

const notifyListeners = () => {
  listeners.forEach((fn) => {
    try {
      fn();
    } catch (e) {
      console.error('Listener error:', e);
    }
  });
};

export const StorageService = {
  subscribe(listener: Listener) {
    return subscribeToStorage(listener);
  },

  getSettings(): AppSettings {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.SETTINGS);
      if (data) {
        return JSON.parse(data);
      }
    } catch (e) {
      console.warn('Failed to parse settings from storage:', e);
    }
    this.saveSettings(defaultSettings);
    return defaultSettings;
  },

  saveSettings(settings: AppSettings): void {
    try {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
      notifyListeners();
    } catch (e) {
      console.error('Failed to save settings:', e);
    }
  },

  getJurnalRecords(): AbsensiJurnalRecord[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.JURNAL);
      if (data) {
        return JSON.parse(data);
      }
    } catch (e) {
      console.warn('Failed to parse jurnal records:', e);
    }
    this.saveJurnalRecords(sampleJurnalRecords);
    return sampleJurnalRecords;
  },

  saveJurnalRecords(records: AbsensiJurnalRecord[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.JURNAL, JSON.stringify(records));
      notifyListeners();
    } catch (e) {
      console.error('Failed to save jurnal records:', e);
    }
  },

  addJurnalRecord(record: Omit<AbsensiJurnalRecord, 'id' | 'createdAt'>): AbsensiJurnalRecord {
    const list = this.getJurnalRecords();
    const newRecord: AbsensiJurnalRecord = {
      ...record,
      id: 'jur-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
      createdAt: Date.now(),
    };
    list.unshift(newRecord);
    this.saveJurnalRecords(list);
    return newRecord;
  },

  updateJurnalRecord(id: string, updatedData: Partial<AbsensiJurnalRecord>): boolean {
    const list = this.getJurnalRecords();
    const index = list.findIndex((r) => r.id === id);
    if (index === -1) return false;
    list[index] = { ...list[index], ...updatedData };
    this.saveJurnalRecords(list);
    return true;
  },

  deleteJurnalRecord(id: string): boolean {
    const list = this.getJurnalRecords();
    const filtered = list.filter((r) => r.id !== id);
    if (filtered.length === list.length) return false;
    this.saveJurnalRecords(filtered);
    return true;
  },

  // PIKET RECORDS
  getPiketRecords(): PiketRecord[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.PIKET);
      if (data) {
        return JSON.parse(data);
      }
    } catch (e) {
      console.warn('Failed to parse piket records:', e);
    }
    this.savePiketRecords(samplePiketRecords);
    return samplePiketRecords;
  },

  savePiketRecords(records: PiketRecord[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.PIKET, JSON.stringify(records));
      notifyListeners();
    } catch (e) {
      console.error('Failed to save piket records:', e);
    }
  },

  addPiketRecord(record: Omit<PiketRecord, 'id' | 'createdAt'>): PiketRecord {
    const list = this.getPiketRecords();
    const newRecord: PiketRecord = {
      ...record,
      id: 'pkt-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
      createdAt: Date.now(),
    };
    list.unshift(newRecord);
    this.savePiketRecords(list);
    return newRecord;
  },

  deletePiketRecord(id: string): boolean {
    const list = this.getPiketRecords();
    const filtered = list.filter((r) => r.id !== id);
    if (filtered.length === list.length) return false;
    this.savePiketRecords(filtered);
    return true;
  },

  // PEJABAT RECORDS
  getPejabatRecords(): PejabatRecord[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.PEJABAT);
      if (data) {
        return JSON.parse(data);
      }
    } catch (e) {
      console.warn('Failed to parse pejabat records:', e);
    }
    this.savePejabatRecords(samplePejabatRecords);
    return samplePejabatRecords;
  },

  savePejabatRecords(records: PejabatRecord[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.PEJABAT, JSON.stringify(records));
      notifyListeners();
    } catch (e) {
      console.error('Failed to save pejabat records:', e);
    }
  },

  addPejabatRecord(record: Omit<PejabatRecord, 'id' | 'createdAt'>): PejabatRecord {
    const list = this.getPejabatRecords();
    const newRecord: PejabatRecord = {
      ...record,
      id: 'pjb-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
      createdAt: Date.now(),
    };
    list.unshift(newRecord);
    this.savePejabatRecords(list);
    return newRecord;
  },

  deletePejabatRecord(id: string): boolean {
    const list = this.getPejabatRecords();
    const filtered = list.filter((r) => r.id !== id);
    if (filtered.length === list.length) return false;
    this.savePejabatRecords(filtered);
    return true;
  },

  // IMAM SHOLAT RECORDS
  getImamRecords(): ImamSholatRecord[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.IMAM);
      if (data) {
        return JSON.parse(data);
      }
    } catch (e) {
      console.warn('Failed to parse imam records:', e);
    }
    this.saveImamRecords(sampleImamRecords);
    return sampleImamRecords;
  },

  saveImamRecords(records: ImamSholatRecord[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.IMAM, JSON.stringify(records));
      notifyListeners();
    } catch (e) {
      console.error('Failed to save imam records:', e);
    }
  },

  addImamRecord(record: Omit<ImamSholatRecord, 'id' | 'createdAt'>): ImamSholatRecord {
    const list = this.getImamRecords();
    const newRecord: ImamSholatRecord = {
      ...record,
      id: 'shl-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
      createdAt: Date.now(),
    };
    list.unshift(newRecord);
    this.saveImamRecords(list);
    return newRecord;
  },

  deleteImamRecord(id: string): boolean {
    const list = this.getImamRecords();
    const filtered = list.filter((r) => r.id !== id);
    if (filtered.length === list.length) return false;
    this.saveImamRecords(filtered);
    return true;
  },

  // ACTIVE SCHOOL PREFERENCE
  getActiveSchool(): 'MTS' | 'SMK' | 'ALL' {
    try {
      const val = localStorage.getItem(STORAGE_KEYS.ACTIVE_SCHOOL);
      if (val === 'MTS' || val === 'SMK' || val === 'ALL') {
        return val;
      }
    } catch {
      // ignore
    }
    return 'MTS';
  },

  setActiveSchool(school: 'MTS' | 'SMK' | 'ALL'): void {
    try {
      localStorage.setItem(STORAGE_KEYS.ACTIVE_SCHOOL, school);
      notifyListeners();
    } catch (e) {
      console.error('Failed to set active school:', e);
    }
  },

  // BACKUP & RESTORE
  exportFullBackup(): string {
    const backupObj = {
      version: '1.0',
      exportedAt: new Date().toISOString(),
      settings: this.getSettings(),
      jurnal: this.getJurnalRecords(),
      piket: this.getPiketRecords(),
      pejabat: this.getPejabatRecords(),
      imam: this.getImamRecords(),
    };
    return JSON.stringify(backupObj, null, 2);
  },

  importFullBackup(jsonString: string): { success: boolean; message: string } {
    try {
      const data = JSON.parse(jsonString);
      if (data.settings) this.saveSettings(data.settings);
      if (Array.isArray(data.jurnal)) this.saveJurnalRecords(data.jurnal);
      if (Array.isArray(data.piket)) this.savePiketRecords(data.piket);
      if (Array.isArray(data.pejabat)) this.savePejabatRecords(data.pejabat);
      if (Array.isArray(data.imam)) this.saveImamRecords(data.imam);
      notifyListeners();
      return { success: true, message: 'Data cadangan (backup) berhasil dipulihkan!' };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Format JSON tidak valid';
      return { success: false, message: 'Gagal memulihkan data: ' + msg };
    }
  },

  resetToDefault(): void {
    this.saveSettings(defaultSettings);
    this.saveJurnalRecords(sampleJurnalRecords);
    this.savePiketRecords(samplePiketRecords);
    this.savePejabatRecords(samplePejabatRecords);
    this.saveImamRecords(sampleImamRecords);
    this.setActiveSchool('MTS');
    notifyListeners();
  },
};
