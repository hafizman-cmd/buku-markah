import { useRef, useState } from 'react';
import { Printer } from 'lucide-react';
import { useReactToPrint } from 'react-to-print';
import { ReportSlip } from './ReportSlip';
import type { GradeData } from '../utils/db';
import { getTeacherProfile } from '../utils/profile';
import { useLanguage } from '../contexts/LanguageContext';

interface StudentRosterProps {
  data: GradeData[];
  category: string;
  className: string;
  subject?: string;
}

export default function StudentRoster({ data, category, className, subject }: StudentRosterProps) {
  const { t } = useLanguage();
  const [sortMode, setSortMode] = useState<'abjad' | 'markah'>('abjad');
  const masterPrintRef = useRef<HTMLDivElement>(null);
  const { cikguName, schoolName, academicSession } = getTeacherProfile();
  const subjectLabel = subject?.trim() || 'Mata Pelajaran';

  const handlePrintAll = useReactToPrint({
    contentRef: masterPrintRef,
    documentTitle: `Senarai_Markah_${className.replace(/\s+/g, '_')}`,
  });

  const sortedData = [...data].sort((a, b) => {
    if (sortMode === 'abjad') {
      return a.name.localeCompare(b.name);
    }

    if (category === 'PBD') {
      return String(b.score).localeCompare(String(a.score));
    }

    return Number(b.score) - Number(a.score);
  });

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden text-left mt-8 relative">
      <div className="p-6 border-b border-slate-100 flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
          <h3 className="text-xl font-bold text-slate-800">{t('classList')}</h3>
          <button
            onClick={handlePrintAll}
            className="px-3 py-1.5 bg-indigo-100 text-indigo-700 hover:bg-indigo-200 text-sm font-bold rounded-md transition shadow-sm inline-flex items-center justify-center gap-1.5"
          >
            <Printer className="w-4 h-4" /> {t('printClassList')}
          </button>
        </div>

        <div className="flex bg-slate-100 p-1 rounded-lg">
          <button
            onClick={() => setSortMode('abjad')}
            className={`flex-1 sm:flex-none px-4 py-1.5 text-sm font-medium rounded-md transition-colors ${sortMode === 'abjad' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
          >
            {t('sortAlphabet')}
          </button>
          <button
            onClick={() => setSortMode('markah')}
            className={`flex-1 sm:flex-none px-4 py-1.5 text-sm font-medium rounded-md transition-colors ${sortMode === 'markah' ? 'bg-white text-blue-700 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
          >
            {t('sortMarks')}
          </button>
        </div>
      </div>

      <div className="max-h-[600px] overflow-y-auto">
        <table className="w-full text-sm text-left text-slate-600">
          <thead className="text-xs text-slate-500 uppercase bg-slate-50 sticky top-0 z-10">
            <tr>
              <th className="px-6 py-4 border-b border-slate-200">{t('studentName')}</th>
              <th className="px-6 py-4 border-b border-slate-200">{t('scoreMarks')}</th>
              {category !== 'PBD' && <th className="px-6 py-4 border-b border-slate-200">{t('grade')}</th>}
              <th className="px-6 py-4 border-b border-slate-200 text-right">{t('actions')}</th>
            </tr>
          </thead>
          <tbody>
            {sortedData.map((row, index) => (
              <StudentRow
                key={row.id || index}
                row={row}
                category={category}
                index={index}
                className={className}
                subject={subjectLabel}
              />
            ))}
          </tbody>
        </table>
      </div>

      <div className="absolute overflow-hidden h-0 w-0">
        <div ref={masterPrintRef} className="p-10 bg-white text-black w-[800px] font-sans">
          <div className="text-center mb-6 border-b-2 border-black pb-4">
            <h1 className="text-2xl font-bold uppercase">Senarai Markah Keseluruhan Kelas</h1>
            <p className="text-lg font-bold uppercase mt-1">{schoolName}</p>
            <p className="text-sm mt-2">Kelas: {className} | Sesi Akademik: {academicSession}</p>
            <p className="text-sm">Mata Pelajaran: {subjectLabel} | Kategori Pentaksiran: {category}</p>
          </div>

          <table className="w-full border-collapse border border-black text-sm text-left">
            <thead>
              <tr className="bg-gray-200">
                <th className="border border-black p-2 w-12 text-center">Bil</th>
                <th className="border border-black p-2">Nama Murid</th>
                <th className="border border-black p-2 text-center w-28">Markah/Skor</th>
                {category !== 'PBD' && <th className="border border-black p-2 text-center w-24">Gred</th>}
              </tr>
            </thead>
            <tbody>
              {sortedData.map((row, idx) => (
                <tr key={row.id || idx}>
                  <td className="border border-black p-2 text-center">{idx + 1}</td>
                  <td className="border border-black p-2 font-medium">{row.name}</td>
                  <td className="border border-black p-2 text-center">{row.score}</td>
                  {category !== 'PBD' && <td className="border border-black p-2 text-center font-bold">{row.grade || '-'}</td>}
                </tr>
              ))}
            </tbody>
          </table>

          <div className="mt-10 flex justify-between items-end">
            <div className="text-xs text-gray-700 max-w-[60%]">
              <p className="font-bold mb-1">* Petunjuk Skala Gred KPM:</p>
              {category === 'PBD' ? (
                <p>TP1-TP2: Perlu Bimbingan | TP3-TP4: Menguasai | TP5-TP6: Cemerlang</p>
              ) : (
                <p>A+ (90-100), A (80-89), A- (70-79), B+ (65-69), B (60-64), C+ (55-59), C (50-54), D (45-49), E (40-44), G (0-39)</p>
              )}
            </div>

            <div className="flex flex-col items-center w-56">
              <p className="mb-14 text-center">Disahkan Oleh:</p>
              <div className="border-b border-black w-full"></div>
              <p className="mt-2 font-semibold text-center uppercase">{cikguName}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StudentRow({
  row,
  category,
  index,
  className,
  subject,
}: {
  row: GradeData;
  category: string;
  index: number;
  className: string;
  subject: string;
}) {
  const { t } = useLanguage();
  const componentRef = useRef<HTMLDivElement>(null);

  const handlePrint = useReactToPrint({
    contentRef: componentRef,
    documentTitle: `Slip_Keputusan_${row.name.replace(/\s+/g, '_')}`,
  });

  return (
    <tr className={`border-b border-slate-50 hover:bg-slate-50 ${index % 2 === 0 ? 'bg-white' : 'bg-slate-50/30'}`}>
      <td className="px-6 py-4 font-medium text-slate-900">{row.name}</td>
      <td className="px-6 py-4 font-semibold text-blue-900">{row.score}</td>
      {category !== 'PBD' && (
        <td className="px-6 py-4">
          <span className="px-2.5 py-1 bg-blue-100 text-blue-800 rounded-md font-medium text-xs">
            {row.grade || '-'}
          </span>
        </td>
      )}
      <td className="px-6 py-4 text-right flex justify-end gap-2">
        <button
          onClick={handlePrint}
          className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-lg shadow-sm transition-colors"
        >
          {t('print')}
        </button>

        <ReportSlip
          ref={componentRef}
          studentName={row.name}
          className={className}
          subject={subject}
          mark={row.score}
          grade={row.grade || (category === 'PBD' ? 'Lulus PBD' : '-')}
          examType={category}
        />
      </td>
    </tr>
  );
}
