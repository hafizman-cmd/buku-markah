import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

export type Language = 'ms' | 'en';

const translations = {
  ms: {
    upload: 'Muat Naik',
    uploadFile: 'Muat Naik Fail',
    uploadMarks: 'Muat Naik Markah',
    updateUpload: 'Kemaskini / Muat Naik Baru',
    classList: 'Senarai Pelajar',
    print: 'Cetak Slip',
    printClassList: 'Cetak Senarai Kelas',
    settings: 'Tetapan',
    dashboard: 'Dashboard',
    analyticsDashboard: 'Dashboard Analitik',
    selectClass: 'Pilih Kelas',
    noClass: 'Tiada Kelas Tersimpan',
    noClassHint: 'Muat naik fail markah untuk membina dashboard kelas pertama.',
    backToDashboard: 'Kembali ke Dashboard',
    deleteClassData: 'Padam Data Kelas',
    cancel: 'Batal',
    confirmDelete: 'Ya, Padam Semua',
    deleting: 'Memadam...',
    uploadConfig: 'Konfigurasi Muat Naik',
    className: 'Nama Kelas',
    subject: 'Mata Pelajaran',
    level: 'Tingkatan (Level)',
    assessmentCategory: 'Kategori Pentaksiran',
    uploadDropzoneTitle: 'Klik atau seret fail markah',
    uploadDropzoneHint: 'Menyokong fail .xlsx dan .csv',
    fillClassSubject: 'Sila isi Nama Kelas dan Mata Pelajaran sebelum memilih fail.',
    studentName: 'Nama',
    scoreMarks: 'Skor / Markah',
    grade: 'Gred',
    actions: 'Tindakan',
    saveData: 'Simpan Data',
    dataSaved: 'Data berjaya disimpan',
    edit: 'Edit',
    confirm: 'Sahkan',
    sortAlphabet: 'Abjad (A-Z)',
    sortMarks: 'Markah (Tinggi > Rendah)',
    gpmpScore: 'Nilai GPMP',
    lowerBetter: 'Lebih rendah, lebih baik',
    excellentStudents: 'Pelajar Cemerlang',
    atRiskStudents: 'Pelajar Berisiko (GALUS)',
    gradeDistribution: 'Taburan Gred KPM',
    tpDistribution: 'Taburan Tahap Penguasaan (TP)',
    interventionWarning: 'Amaran Intervensi',
    sharePanel: 'Perkongsian Panitia',
    shareTitle: 'Kongsi rumusan atau fail kelas',
    shareHint: 'Semua data kekal di peranti cikgu. Modul ini membuka rumusan WhatsApp atau menjana fail CSV yang mesra Excel.',
    whatsappShare: 'Kongsi Rumusan ke WhatsApp',
    csvDownload: 'Muat Turun Fail Excel/CSV (.csv)',
  },
  en: {
    upload: 'Upload',
    uploadFile: 'Upload File',
    uploadMarks: 'Upload Marks',
    updateUpload: 'Update / New Upload',
    classList: 'Student List',
    print: 'Print Slip',
    printClassList: 'Print Class List',
    settings: 'Settings',
    dashboard: 'Dashboard',
    analyticsDashboard: 'Analytics Dashboard',
    selectClass: 'Select Class',
    noClass: 'No Saved Class',
    noClassHint: 'Upload a marks file to build your first class dashboard.',
    backToDashboard: 'Back to Dashboard',
    deleteClassData: 'Delete Class Data',
    cancel: 'Cancel',
    confirmDelete: 'Yes, Delete All',
    deleting: 'Deleting...',
    uploadConfig: 'Upload Configuration',
    className: 'Class Name',
    subject: 'Subject',
    level: 'Level',
    assessmentCategory: 'Assessment Category',
    uploadDropzoneTitle: 'Click or drag marks file here',
    uploadDropzoneHint: 'Supports .xlsx and .csv files',
    fillClassSubject: 'Please enter Class Name and Subject before choosing a file.',
    studentName: 'Name',
    scoreMarks: 'Score / Marks',
    grade: 'Grade',
    actions: 'Actions',
    saveData: 'Save Data',
    dataSaved: 'Data saved successfully',
    edit: 'Edit',
    confirm: 'Confirm',
    sortAlphabet: 'Alphabetical (A-Z)',
    sortMarks: 'Marks (High > Low)',
    gpmpScore: 'GPMP Score',
    lowerBetter: 'Lower is better',
    excellentStudents: 'Excellent Students',
    atRiskStudents: 'At-Risk Students',
    gradeDistribution: 'KPM Grade Distribution',
    tpDistribution: 'Mastery Level Distribution',
    interventionWarning: 'Intervention Alert',
    sharePanel: 'Department Sharing',
    shareTitle: 'Share summary or class file',
    shareHint: 'All data stays on this device. This module opens a WhatsApp summary or generates an Excel-friendly CSV file.',
    whatsappShare: 'Share Summary to WhatsApp',
    csvDownload: 'Download Excel/CSV File (.csv)',
  },
} as const;

type TranslationKey = keyof typeof translations.ms;

interface LanguageContextValue {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (key: TranslationKey) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>('ms');
  const value = useMemo(() => ({
    language,
    setLanguage,
    t: (key: TranslationKey) => translations[language][key],
  }), [language]);

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within LanguageProvider');
  }
  return context;
}
