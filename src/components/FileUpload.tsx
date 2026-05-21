import React, { useRef, useState } from 'react';
import { AlertCircle, CheckCircle, Edit2, FileSpreadsheet, Save, Settings, UploadCloud } from 'lucide-react';
import { LEVELS, CATEGORIES_RENDAH, CATEGORIES_ATAS } from '../utils/constants';
import { parseExcelBuffer, processMappedData, revalidateRow } from '../utils/parser';
import type { ParseResult } from '../utils/parser';
import { createUploadRecordId, saveUploadRecord } from '../utils/db';
import type { GradeData, UploadRecord } from '../utils/db';
import { useLanguage } from '../contexts/LanguageContext';

interface FileUploadProps {
  onUploadSuccess: (record: UploadRecord) => void;
}

export default function FileUpload({ onUploadSuccess }: FileUploadProps) {
  const { t } = useLanguage();
  const [className, setClassName] = useState('');
  const [subject, setSubject] = useState('');
  const [level, setLevel] = useState<string>(LEVELS.RENDAH);
  const [category, setCategory] = useState<string>(CATEGORIES_RENDAH[0]);
  const [file, setFile] = useState<File | null>(null);
  const [uploadError, setUploadError] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [parseResult, setParseResult] = useState<ParseResult | null>(null);
  const [manualNameCol, setManualNameCol] = useState('');
  const [manualScoreCol, setManualScoreCol] = useState('');
  const [data, setData] = useState<GradeData[]>([]);
  const [editingRowId, setEditingRowId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState<string>('');
  const [saved, setSaved] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const resetUpload = () => {
    setFile(null);
    setParseResult(null);
    setData([]);
    setSaved(false);
    setUploadError('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleLevelChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newLevel = e.target.value;
    setLevel(newLevel);
    setCategory(newLevel === LEVELS.RENDAH ? CATEGORIES_RENDAH[0] : CATEGORIES_ATAS[0]);
    resetUpload();
  };

  const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setCategory(e.target.value);
    resetUpload();
  };

  const validateMetadata = () => {
    if (!className.trim() || !subject.trim()) {
      setUploadError(t('fillClassSubject'));
      return false;
    }

    return true;
  };

  const handleFile = async (selectedFile: File) => {
    setUploadError('');

    if (!validateMetadata()) return;

    const fileName = selectedFile.name.toLowerCase();
    const isSupportedFile = fileName.endsWith('.xlsx') || fileName.endsWith('.xls') || fileName.endsWith('.csv');
    if (!isSupportedFile) {
      setUploadError(t('uploadDropzoneHint'));
      return;
    }

    setFile(selectedFile);
    const buffer = await selectedFile.arrayBuffer();
    const result = parseExcelBuffer(buffer, level, category);
    setParseResult(result);

    if (!result.needsManualMapping) {
      setData(result.data);
    } else if (result.headers.length > 0) {
      setManualNameCol(result.headers[0] || '');
      setManualScoreCol(result.headers[1] || '');
    }
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const onDragLeave = () => setIsDragging(false);

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const applyManualMapping = async () => {
    if (!file) return;
    const buffer = await file.arrayBuffer();
    const mappedData = processMappedData(buffer, manualNameCol, manualScoreCol, level, category);
    setData(mappedData);
    setParseResult({
      ...parseResult!,
      needsManualMapping: false,
      data: mappedData,
    });
  };

  const handleEditSave = (id: string) => {
    const updated = data.map(row => {
      if (row.id === id) {
        return revalidateRow({ ...row, score: editValue }, level, category);
      }
      return row;
    });
    setData(updated);
    setEditingRowId(null);
  };

  const saveToDB = async () => {
    const trimmedClassName = className.trim();
    const trimmedSubject = subject.trim();
    const invalidCount = data.filter(d => d.isInvalid).length;

    if (!trimmedClassName || !trimmedSubject) {
      setUploadError(t('fillClassSubject'));
      return;
    }

    if (invalidCount > 0) {
      setUploadError('Sila betulkan markah yang bermasalah sebelum menyimpan.');
      return;
    }

    if (!file) return;

    const record: UploadRecord = {
      id: createUploadRecordId(trimmedClassName, trimmedSubject),
      timestamp: Date.now(),
      level,
      category,
      className: trimmedClassName,
      subject: trimmedSubject,
      fileName: file.name,
      data,
    };

    const success = await saveUploadRecord(record);
    if (success) {
      setSaved(true);
      setTimeout(() => {
        onUploadSuccess(record);
      }, 1200);
    }
  };

  const invalidRows = data.filter(r => r.isInvalid);

  return (
    <div className="w-full max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-blue-100 text-left">
        <h3 className="text-lg font-semibold text-blue-900 mb-4 flex items-center gap-2">
          <Settings className="w-5 h-5 text-blue-600" />
          {t('uploadConfig')}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">{t('className')}</label>
            <input
              type="text"
              required
              value={className}
              onChange={(e) => setClassName(e.target.value)}
              placeholder="Cth: 5 Amanah"
              className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-lg focus:ring-blue-500 focus:border-blue-500 p-2.5"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">{t('subject')}</label>
            <input
              type="text"
              required
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Cth: Sejarah"
              className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-lg focus:ring-blue-500 focus:border-blue-500 p-2.5"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">{t('level')}</label>
            <select value={level} onChange={handleLevelChange} className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-lg focus:ring-blue-500 focus:border-blue-500 p-2.5">
              <option value={LEVELS.RENDAH}>{LEVELS.RENDAH}</option>
              <option value={LEVELS.ATAS}>{LEVELS.ATAS}</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">{t('assessmentCategory')}</label>
            <select value={category} onChange={handleCategoryChange} className="w-full bg-slate-50 border border-slate-200 text-slate-900 rounded-lg focus:ring-blue-500 focus:border-blue-500 p-2.5">
              {(level === LEVELS.RENDAH ? CATEGORIES_RENDAH : CATEGORIES_ATAS).map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {!file && (
        <div className="space-y-4">
          <div
            onDragOver={onDragOver}
            onDragLeave={onDragLeave}
            onDrop={onDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer transition-all duration-200 ${
              isDragging ? 'border-blue-500 bg-blue-50' : 'border-slate-300 hover:border-blue-400 hover:bg-slate-50 bg-white'
            }`}
          >
            <input type="file" ref={fileInputRef} className="hidden" accept=".xlsx, .xls, .csv" onChange={(e) => e.target.files && handleFile(e.target.files[0])} />
            <UploadCloud className={`mx-auto h-12 w-12 mb-4 ${isDragging ? 'text-blue-500' : 'text-slate-400'}`} />
            <h3 className="text-lg font-medium text-slate-900">{t('uploadDropzoneTitle')}</h3>
            <p className="text-slate-500 mt-1">{t('uploadDropzoneHint')}</p>
          </div>

          {uploadError && (
            <div className="bg-red-50 border border-red-100 text-red-700 rounded-xl px-4 py-3 text-sm font-medium flex items-center gap-2">
              <AlertCircle className="w-4 h-4" /> {uploadError}
            </div>
          )}
        </div>
      )}

      {parseResult?.needsManualMapping && (
        <div className="bg-yellow-50 border border-yellow-200 p-6 rounded-2xl text-left shadow-sm">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-6 h-6 text-yellow-600 mt-0.5" />
            <div className="flex-1">
              <h3 className="text-lg font-medium text-yellow-800">Mana satu kolum Nama Murid dan Markah?</h3>
              <p className="text-yellow-700 mt-1 mb-4">Kami tidak dapat mengesan secara automatik. Sila pilih kolum yang betul untuk fail <strong>{file?.name}</strong>.</p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                <div>
                  <label className="block text-sm font-medium text-yellow-800 mb-1">Kolum Nama</label>
                  <select value={manualNameCol} onChange={e => setManualNameCol(e.target.value)} className="w-full bg-white border border-yellow-300 rounded-lg p-2 text-slate-800">
                    {parseResult.headers.map(h => <option key={h} value={h}>{h}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-yellow-800 mb-1">Kolum Markah/TP</label>
                  <select value={manualScoreCol} onChange={e => setManualScoreCol(e.target.value)} className="w-full bg-white border border-yellow-300 rounded-lg p-2 text-slate-800">
                    {parseResult.headers.map(h => <option key={h} value={h}>{h}</option>)}
                  </select>
                </div>
              </div>

              <button onClick={applyManualMapping} className="bg-yellow-600 hover:bg-yellow-700 text-white font-medium py-2 px-6 rounded-lg transition-colors" type="button">
                Teruskan
              </button>
            </div>
          </div>
        </div>
      )}

      {data.length > 0 && !parseResult?.needsManualMapping && (
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden text-left">
          <div className="p-4 border-b border-slate-200 flex justify-between items-center bg-slate-50">
            <div className="flex items-center gap-3">
              <FileSpreadsheet className="w-5 h-5 text-blue-600" />
              <span className="font-medium text-slate-800">{file?.name} ({data.length} murid)</span>
            </div>
            {!saved && (
              <button onClick={resetUpload} className="text-sm text-slate-500 hover:text-red-500 font-medium" type="button">{t('cancel')}</button>
            )}
          </div>

          {invalidRows.length > 0 && !saved && (
            <div className="bg-red-50 p-4 border-b border-red-100 flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-red-500" />
              <span className="text-red-800 font-medium">Ada {invalidRows.length} baris yang bermasalah. Sila betulkan di bawah.</span>
            </div>
          )}

          {uploadError && (
            <div className="bg-red-50 p-4 border-b border-red-100 flex items-center gap-3">
              <AlertCircle className="w-5 h-5 text-red-500" />
              <span className="text-red-800 font-medium">{uploadError}</span>
            </div>
          )}

          <div className="max-h-[500px] overflow-y-auto">
            <table className="w-full text-sm text-left text-slate-600">
              <thead className="text-xs text-slate-500 uppercase bg-slate-50 sticky top-0 z-10">
                <tr>
                  <th className="px-6 py-3 border-b border-slate-200">{t('studentName')}</th>
                  <th className="px-6 py-3 border-b border-slate-200">{t('scoreMarks')}</th>
                  {category !== 'PBD' && <th className="px-6 py-3 border-b border-slate-200">{t('grade')}</th>}
                  <th className="px-6 py-3 border-b border-slate-200 text-right">{t('actions')}</th>
                </tr>
              </thead>
              <tbody>
                {data.map(row => (
                  <tr key={row.id} className={`border-b border-slate-100 ${row.isInvalid ? 'bg-red-50/70 hover:bg-red-50' : 'bg-white hover:bg-slate-50'}`}>
                    <td className="px-6 py-4 font-medium text-slate-900">{row.name}</td>
                    <td className="px-6 py-4">
                      {editingRowId === row.id ? (
                        <input
                          autoFocus
                          type="text"
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          onKeyDown={(e) => e.key === 'Enter' && handleEditSave(row.id)}
                          className="w-24 px-2 py-1 border border-blue-400 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white text-slate-900"
                        />
                      ) : (
                        <span className={row.isInvalid ? 'text-red-600 font-bold' : ''}>{row.score}</span>
                      )}
                    </td>
                    {category !== 'PBD' && (
                      <td className="px-6 py-4">
                        {row.grade ? <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded font-medium text-xs">{row.grade}</span> : '-'}
                      </td>
                    )}
                    <td className="px-6 py-4 text-right">
                      {editingRowId === row.id ? (
                        <button onClick={() => handleEditSave(row.id)} className="text-green-600 hover:text-green-800 font-medium text-sm flex items-center gap-1 justify-end w-full" type="button">
                          <CheckCircle className="w-4 h-4" /> {t('confirm')}
                        </button>
                      ) : (
                        !saved && (
                          <button onClick={() => { setEditingRowId(row.id); setEditValue(String(row.score)); }} className="text-blue-600 hover:text-blue-800 font-medium text-sm flex items-center gap-1 justify-end w-full" type="button">
                            <Edit2 className="w-4 h-4" /> {t('edit')}
                          </button>
                        )
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="p-4 border-t border-slate-200 bg-slate-50 flex justify-end">
            {saved ? (
              <div className="flex items-center gap-2 text-green-600 font-medium">
                <CheckCircle className="w-5 h-5" /> {t('dataSaved')}
              </div>
            ) : (
              <button
                onClick={saveToDB}
                disabled={invalidRows.length > 0}
                className={`flex items-center gap-2 font-medium py-2 px-6 rounded-lg transition-colors ${invalidRows.length > 0 ? 'bg-slate-300 text-slate-500 cursor-not-allowed' : 'bg-blue-600 hover:bg-blue-700 text-white shadow-sm'}`}
                type="button"
              >
                <Save className="w-5 h-5" /> {t('saveData')}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
