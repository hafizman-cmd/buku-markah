import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Bell, BookOpen, Filter, Menu, Settings, Trash2, UploadCloud, X } from 'lucide-react';
import FileUpload from './components/FileUpload';
import DashboardAnalytics from './components/DashboardAnalytics';
import Onboarding from './components/Onboarding';
import { deleteUploadRecord, getUploadRecords } from './utils/db';
import type { UploadRecord } from './utils/db';
import { useLanguage, type Language } from './contexts/LanguageContext';

function App() {
  const { language, setLanguage, t } = useLanguage();
  const [selectedRecordId, setSelectedRecordId] = useState('');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [showUpload, setShowUpload] = useState(true);
  const [needsOnboarding, setNeedsOnboarding] = useState(() => (
    typeof window !== 'undefined' ? !window.localStorage.getItem('cikguName') : false
  ));
  const [showResetConfirm, setShowResetConfirm] = useState(false);
  const [isResetting, setIsResetting] = useState(false);
  const [records, setRecords] = useState<UploadRecord[]>([]);

  const activeRecord = useMemo(
    () => records.find(record => record.id === selectedRecordId) || null,
    [records, selectedRecordId]
  );

  const fetchRecords = async () => {
    const data = await getUploadRecords();
    setRecords(data);
    return data;
  };

  useEffect(() => {
    setNeedsOnboarding(!window.localStorage.getItem('cikguName'));
    fetchRecords();
  }, []);

  useEffect(() => {
    if (records.length === 0) {
      setSelectedRecordId('');
      setShowUpload(true);
      return;
    }

    if (!selectedRecordId || !records.some(record => record.id === selectedRecordId)) {
      setSelectedRecordId(records[0].id);
      setShowUpload(false);
    }
  }, [records, selectedRecordId]);

  const handleUploadSuccess = async (record: UploadRecord) => {
    await fetchRecords();
    setSelectedRecordId(record.id);
    setShowUpload(false);
  };

  const handleRecordSelect = (recordId: string) => {
    setSelectedRecordId(recordId);
    setShowUpload(false);
    setIsMobileMenuOpen(false);
  };

  const handleResetClassData = async () => {
    if (!activeRecord) return;

    setIsResetting(true);
    const success = await deleteUploadRecord(activeRecord.id);
    if (success) {
      const remainingRecords = records.filter(record => record.id !== activeRecord.id);
      setRecords(remainingRecords);
      setSelectedRecordId(remainingRecords[0]?.id || '');
      setShowUpload(remainingRecords.length === 0);
      setShowResetConfirm(false);
      await fetchRecords();
    } else {
      alert('Data kelas tidak dapat dipadam. Sila cuba lagi.');
    }
    setIsResetting(false);
  };

  const recordLabel = (record: UploadRecord) => `${record.className} - ${record.subject || record.category}`;

  const LanguageToggle = () => (
    <div className="flex items-center rounded-lg bg-blue-900/50 border border-blue-700 p-1">
      {(['ms', 'en'] as Language[]).map(option => (
        <button
          key={option}
          onClick={() => setLanguage(option)}
          className={`px-2.5 py-1 text-xs font-bold rounded-md transition-colors ${
            language === option ? 'bg-white text-blue-800 shadow-sm' : 'text-blue-100 hover:text-white'
          }`}
          type="button"
        >
          {option === 'ms' ? 'BM' : 'EN'}
        </button>
      ))}
    </div>
  );

  const RecordSelect = ({ compact = false }: { compact?: boolean }) => (
    <div className="relative flex items-center">
      {!compact && <Filter className="absolute left-3 h-4 w-4 text-blue-200" />}
      <select
        value={selectedRecordId}
        onChange={(event) => handleRecordSelect(event.target.value)}
        className={`bg-blue-900/50 border border-blue-700 text-white text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block cursor-pointer hover:bg-blue-900 transition-colors ${
          compact ? 'w-36 px-3 py-1.5' : 'w-64 pl-10 p-2'
        }`}
      >
        <option value="" disabled className="bg-white text-slate-900">
          {t('selectClass')}
        </option>
        {records.map(record => (
          <option key={record.id} value={record.id} className="bg-white text-slate-900">
            {recordLabel(record)}
          </option>
        ))}
      </select>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {needsOnboarding && <Onboarding onComplete={() => setNeedsOnboarding(false)} />}

      <header className="bg-blue-800 text-white shadow-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <div className="bg-white/20 p-2 rounded-lg">
                <BookOpen className="h-6 w-6 text-white" />
              </div>
              <span className="font-bold text-xl tracking-tight hidden sm:block">
                Buku Markah
              </span>
            </div>

            <div className="hidden md:flex items-center gap-4">
              {records.length > 0 && <RecordSelect />}
              <button
                onClick={() => setShowUpload(true)}
                className="bg-white text-blue-800 hover:bg-blue-50 font-semibold py-2 px-4 rounded-lg transition-colors flex items-center gap-2 shadow-sm"
                type="button"
              >
                <UploadCloud className="w-4 h-4" /> {t('upload')}
              </button>
              <LanguageToggle />

              <div className="flex items-center gap-3">
                <button className="p-2 hover:bg-blue-700 rounded-full transition-colors relative" aria-label="Notifications" type="button">
                  <Bell className="h-5 w-5" />
                  <span className="absolute top-2 right-2 h-2 w-2 bg-red-500 rounded-full"></span>
                </button>
                <button className="p-2 hover:bg-blue-700 rounded-full transition-colors" aria-label={t('settings')} type="button">
                  <Settings className="h-5 w-5" />
                </button>
                <div className="h-8 w-8 rounded-full bg-blue-300 border-2 border-white flex items-center justify-center text-blue-900 font-bold text-sm">
                  C
                </div>
              </div>
            </div>

            <div className="md:hidden flex items-center gap-3">
              {records.length > 0 && <RecordSelect compact />}
              <LanguageToggle />
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="p-2 rounded-md text-blue-200 hover:text-white hover:bg-blue-700 focus:outline-none"
                type="button"
              >
                <Menu className="h-6 w-6" />
              </button>
            </div>
          </div>
        </div>

        {isMobileMenuOpen && (
          <div className="md:hidden bg-blue-900 border-t border-blue-800 px-4 pt-2 pb-4 space-y-2 shadow-inner">
            <button
              onClick={() => {
                setShowUpload(true);
                setIsMobileMenuOpen(false);
              }}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-md text-base font-medium text-white bg-blue-800"
              type="button"
            >
              <UploadCloud className="w-4 h-4" /> {t('upload')}
            </button>
            <button className="w-full text-left px-3 py-2 rounded-md text-base font-medium text-blue-200 hover:text-white hover:bg-blue-700" type="button">
              {t('settings')}
            </button>
          </div>
        )}
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center flex flex-col min-h-[60vh]">
          {showUpload ? (
            <div className="w-full">
              <div className="flex justify-between items-center mb-6 w-full max-w-4xl mx-auto">
                <h2 className="text-2xl font-bold text-slate-800 text-left">{t('uploadMarks')}</h2>
                {activeRecord && (
                  <button onClick={() => setShowUpload(false)} className="text-blue-600 hover:text-blue-800 font-medium text-sm" type="button">
                    {t('backToDashboard')}
                  </button>
                )}
              </div>
              <FileUpload onUploadSuccess={handleUploadSuccess} />
            </div>
          ) : activeRecord ? (
            <div className="w-full">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
                <div className="text-left">
                  <h2 className="text-2xl font-bold text-slate-800">{t('analyticsDashboard')}: {recordLabel(activeRecord)}</h2>
                  <p className="text-slate-500 mt-1">
                    {activeRecord.category} | {new Date(activeRecord.timestamp).toLocaleDateString('ms-MY')}
                  </p>
                </div>
                <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
                  <button
                    onClick={() => setShowUpload(true)}
                    className="bg-blue-100 text-blue-700 hover:bg-blue-200 font-medium py-2 px-4 rounded-lg transition-colors flex items-center justify-center gap-2"
                    type="button"
                  >
                    <UploadCloud className="w-4 h-4" /> {t('updateUpload')}
                  </button>
                  <button
                    onClick={() => setShowResetConfirm(true)}
                    className="bg-red-50 text-red-700 border border-red-200 hover:bg-red-100 font-medium py-2 px-4 rounded-lg transition-colors flex items-center justify-center gap-2"
                    type="button"
                  >
                    <Trash2 className="w-4 h-4" /> {t('deleteClassData')}
                  </button>
                </div>
              </div>
              <DashboardAnalytics record={activeRecord} />
            </div>
          ) : (
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 sm:p-10 flex-1 flex flex-col items-center justify-center">
              <div className="space-y-4 text-slate-500">
                <Filter className="h-12 w-12 mx-auto text-slate-300 mb-4" />
                <h2 className="text-xl font-medium text-slate-700">{t('noClass')}</h2>
                <p>{t('noClassHint')}</p>
                <button
                  onClick={() => setShowUpload(true)}
                  className="inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 px-4 rounded-lg shadow-sm transition-colors"
                  type="button"
                >
                  <UploadCloud className="w-4 h-4" /> {t('uploadFile')}
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      {showResetConfirm && activeRecord && (
        <div className="fixed inset-0 z-[90] bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-2xl shadow-2xl border border-red-100 text-left overflow-hidden">
            <div className="p-5 border-b border-slate-100 flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-red-50 text-red-600">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900">{t('deleteClassData')}</h3>
                  <p className="text-sm text-slate-500 mt-1">{recordLabel(activeRecord)}</p>
                </div>
              </div>
              <button
                onClick={() => setShowResetConfirm(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                aria-label="Tutup modal"
                type="button"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6">
              <p className="text-slate-700 leading-relaxed">
                Adakah anda pasti mahu memadam semua rekod kelas ini? Tindakan ini tidak boleh dipulihkan.
              </p>
            </div>
            <div className="px-6 pb-6 flex flex-col-reverse sm:flex-row sm:justify-end gap-3">
              <button
                onClick={() => setShowResetConfirm(false)}
                disabled={isResetting}
                className="px-4 py-2 rounded-lg border border-slate-200 text-slate-700 font-medium hover:bg-slate-50 transition-colors disabled:opacity-60"
                type="button"
              >
                {t('cancel')}
              </button>
              <button
                onClick={handleResetClassData}
                disabled={isResetting}
                className="px-4 py-2 rounded-lg bg-red-600 text-white font-semibold hover:bg-red-700 transition-colors shadow-sm disabled:opacity-60"
                type="button"
              >
                {isResetting ? t('deleting') : t('confirmDelete')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
