import localforage from 'localforage';

export const db = localforage.createInstance({
  name: 'BukuMarkahDB',
  storeName: 'gradeSheets'
});

export interface GradeData {
  id: string; // row id or index
  name: string;
  score: string | number;
  grade?: string;
  isInvalid?: boolean;
}

export interface UploadRecord {
  id: string;
  timestamp: number;
  level: string;
  category: string;
  className: string;
  subject?: string;
  fileName: string;
  data: GradeData[];
}

function normalizeKeyPart(value: string, fallback: string) {
  const normalized = value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/gi, '-')
    .replace(/^-+|-+$/g, '');

  return normalized || fallback;
}

export function createUploadRecordId(className: string, subject: string) {
  return `record-${normalizeKeyPart(className, 'kelas')}-${normalizeKeyPart(subject, 'subjek')}`;
}

export async function saveUploadRecord(record: UploadRecord) {
  try {
    await db.setItem(record.id, record);
    return true;
  } catch (error) {
    console.error("Error saving to IndexedDB", error);
    return false;
  }
}

export async function getUploadRecords(): Promise<UploadRecord[]> {
  try {
    const keys = await db.keys();
    const records: UploadRecord[] = [];
    for (const key of keys) {
      const record = await db.getItem<UploadRecord>(key);
      if (record) records.push(record);
    }
    return records.sort((a, b) => b.timestamp - a.timestamp);
  } catch (error) {
    console.error("Error fetching from IndexedDB", error);
    return [];
  }
}

export async function deleteUploadRecord(id: string) {
  try {
    await db.removeItem(id);
    return true;
  } catch (error) {
    console.error("Error deleting record from IndexedDB", error);
    return false;
  }
}
