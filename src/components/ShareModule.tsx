import { useMemo, useState } from 'react';
import { AlertCircle, CheckCircle, FileDown, MessageCircle } from 'lucide-react';
import * as XLSX from 'xlsx';
import type { UploadRecord } from '../utils/db';
import { calculateGPMP } from '../utils/gradeCalculations';
import { getTeacherProfile } from '../utils/profile';
import { useLanguage } from '../contexts/LanguageContext';

interface ShareModuleProps {
  record: UploadRecord;
}

const gradeOrderSPM = ['A+', 'A', 'A-', 'B+', 'B', 'C+', 'C', 'D', 'E', 'G'];
const gradeOrderUASA = ['A', 'B', 'C', 'D', 'E', 'F'];
const tpOrder = ['TP1', 'TP2', 'TP3', 'TP4', 'TP5', 'TP6'];

function sanitizeFilenamePart(value: string, fallback: string) {
  const cleaned = value
    .trim()
    .replace(/[\\/:*?"<>|]+/g, '')
    .replace(/\s+/g, '_');

  return cleaned || fallback;
}

export default function ShareModule({ record }: ShareModuleProps) {
  const { t } = useLanguage();
  const [status, setStatus] = useState<{ type: 'success' | 'error'; message: string } | null>(null);
  const isPBD = record.category === 'PBD';
  const isSPM = record.level.includes('Atas');
  const subjectLabel = record.subject?.trim() || record.category || 'Subjek';

  const distribution = useMemo(() => {
    const counts: Record<string, number> = {};

    record.data.forEach(row => {
      const key = isPBD ? String(row.score).toUpperCase() : row.grade || 'N/A';
      counts[key] = (counts[key] || 0) + 1;
    });

    const order = isPBD ? tpOrder : isSPM ? gradeOrderSPM : gradeOrderUASA;
    return Object.keys(counts)
      .sort((a, b) => {
        const indexA = order.indexOf(a);
        const indexB = order.indexOf(b);
        if (indexA !== -1 && indexB !== -1) return indexA - indexB;
        if (indexA !== -1) return -1;
        if (indexB !== -1) return 1;
        return a.localeCompare(b);
      })
      .map(key => ({ label: key, count: counts[key] }));
  }, [isPBD, isSPM, record.data]);

  const gpmp = isPBD ? 'Tidak berkaitan' : calculateGPMP(record.data, record.level);

  const handleWhatsAppShare = async () => {
    const { cikguName, schoolName } = getTeacherProfile();
    const countsText = distribution.map(item => `- ${item.label}: ${item.count}`).join('\n');
    const message = [
      '*RUMUSAN BUKU MARKAH*',
      '',
      `Kelas: ${record.className}`,
      `Sekolah: ${schoolName}`,
      `Guru: ${cikguName}`,
      `Mata Pelajaran: ${subjectLabel}`,
      `Pentaksiran: ${record.category}`,
      `Jumlah Murid: ${record.data.length}`,
      `GPMP: ${gpmp}`,
      '',
      isPBD ? '*Taburan TP*' : '*Taburan Gred*',
      countsText || '- Tiada data',
    ].join('\n');

    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://api.whatsapp.com/send?text=${encodedMessage}`;
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');

    try {
      await navigator.clipboard.writeText(message);
      setStatus({ type: 'success', message: 'Rumusan telah disalin dan dibuka dalam WhatsApp.' });
    } catch {
      setStatus({ type: 'success', message: 'Rumusan telah dibuka dalam WhatsApp dengan teks tersedia.' });
    }
  };

  const handleExportCsv = () => {
    const scoreColumn = isPBD ? 'Skor / Tahap Penguasaan' : 'Markah Mentah (100)';
    const rows = [
      ['Nama Murid', 'Jantina', scoreColumn],
      ...record.data.map(row => [row.name, '', row.score]),
    ];
    const worksheet = XLSX.utils.aoa_to_sheet(rows);
    const csv = XLSX.utils.sheet_to_csv(worksheet);
    const fileClass = sanitizeFilenamePart(record.className, 'Kelas');
    const fileSubject = sanitizeFilenamePart(subjectLabel, 'Subjek');
    const blob = new Blob([`\uFEFF${csv}`], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = `Markah_${fileClass}_${fileSubject}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setStatus({ type: 'success', message: 'Fail CSV telah dijana dan sedia dibuka dalam Microsoft Excel.' });
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-blue-100 p-6 text-left">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
        <div>
          <p className="text-sm font-semibold text-blue-700 uppercase tracking-wide">{t('sharePanel')}</p>
          <h3 className="text-xl font-bold text-slate-900 mt-1">{t('shareTitle')}</h3>
          <p className="text-sm text-slate-500 mt-2 max-w-2xl">
            {t('shareHint')}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={handleWhatsAppShare}
            className="inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 px-4 rounded-lg shadow-sm transition-colors"
          >
            <MessageCircle className="w-5 h-5" /> {t('whatsappShare')}
          </button>
          <button
            onClick={handleExportCsv}
            className="inline-flex items-center justify-center gap-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold py-2.5 px-4 rounded-lg shadow-sm transition-colors"
          >
            <FileDown className="w-5 h-5" /> {t('csvDownload')}
          </button>
        </div>
      </div>

      {status && (
        <div className={`mt-5 flex items-center gap-2 rounded-lg border px-4 py-3 text-sm font-medium ${
          status.type === 'success'
            ? 'bg-green-50 border-green-100 text-green-700'
            : 'bg-red-50 border-red-100 text-red-700'
        }`}>
          {status.type === 'success' ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          {status.message}
        </div>
      )}
    </div>
  );
}
