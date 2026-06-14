import type { AppData } from '@/types';

const STORAGE_KEY = 'job_tracker_data';
const CURRENT_VERSION = 1;

const defaultData: AppData = {
  version: CURRENT_VERSION,
  jobs: [],
  jobStatusHistories: [],
  resumes: [],
  interviews: [],
  questions: [],
  tasks: [],
  favoriteJobs: [],
};

export function loadData(): AppData {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const data = JSON.parse(stored) as AppData;
      if (data.version !== CURRENT_VERSION) {
        return migrateData(data);
      }
      return data;
    }
  } catch (error) {
    console.error('Failed to load data from localStorage:', error);
  }
  return { ...defaultData };
}

export function saveData(data: AppData): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (error) {
    console.error('Failed to save data to localStorage:', error);
  }
}

export function clearData(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error('Failed to clear data from localStorage:', error);
  }
}

function migrateData(data: AppData): AppData {
  let migrated = { ...data };
  
  if (migrated.version < 1) {
    migrated = {
      ...defaultData,
      ...migrated,
      version: 1,
    };
  }
  
  return migrated;
}

export function exportData(): string {
  const data = loadData();
  return JSON.stringify(data, null, 2);
}

export function importData(jsonString: string): boolean {
  try {
    const data = JSON.parse(jsonString) as AppData;
    if (data && typeof data === 'object' && 'version' in data) {
      saveData(data);
      return true;
    }
    return false;
  } catch {
    return false;
  }
}
