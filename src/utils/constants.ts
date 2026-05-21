export const KPM_GRADES_SPM = [
  { min: 90, max: 100, grade: 'A+', description: 'Cemerlang Tertinggi' },
  { min: 80, max: 89, grade: 'A', description: 'Cemerlang Tinggi' },
  { min: 70, max: 79, grade: 'A-', description: 'Cemerlang' },
  { min: 65, max: 69, grade: 'B+', description: 'Kepujian Tertinggi' },
  { min: 60, max: 64, grade: 'B', description: 'Kepujian Tinggi' },
  { min: 55, max: 59, grade: 'C+', description: 'Kepujian Atas' },
  { min: 50, max: 54, grade: 'C', description: 'Kepujian' },
  { min: 45, max: 49, grade: 'D', description: 'Lulus Atas' },
  { min: 40, max: 44, grade: 'E', description: 'Lulus' },
  { min: 0, max: 39, grade: 'G', description: 'Gagal' },
];

export const KPM_GRADES_UASA = [
  { min: 80, max: 100, grade: 'A' },
  { min: 70, max: 79, grade: 'B' },
  { min: 60, max: 69, grade: 'C' },
  { min: 50, max: 59, grade: 'D' },
  { min: 40, max: 49, grade: 'E' },
  { min: 0, max: 39, grade: 'F' },
];

export const LEVELS = {
  RENDAH: 'Menengah Rendah (T1-T3)',
  ATAS: 'Menengah Atas (T4-T5)'
};

export const CATEGORIES_RENDAH = ['PBD', 'UPSA', 'UASA'];
export const CATEGORIES_ATAS = ['Ujian Topikal', 'PPT', 'Peperiksaan Percubaan SPM'];
