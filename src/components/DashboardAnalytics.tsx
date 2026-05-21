import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, CartesianGrid } from 'recharts';
import { AlertTriangle, Award, Target, UserX } from 'lucide-react';
import type { UploadRecord } from '../utils/db';
import { calculateGPMP } from '../utils/gradeCalculations';
import StudentRoster from './StudentRoster';
import ShareModule from './ShareModule';
import { useLanguage } from '../contexts/LanguageContext';

interface DashboardProps {
  record: UploadRecord;
}

export default function DashboardAnalytics({ record }: DashboardProps) {
  const { t } = useLanguage();
  const { data, level, category } = record;
  const isPBD = category === 'PBD';
  const isSPM = level.includes('Atas');

  const distribution: Record<string, number> = {};
  
  let cemerlangCount = 0;
  let atRiskCount = 0;
  const atRiskStudents: string[] = [];

  if (isPBD) {
    data.forEach(row => {
      const tp = String(row.score).toUpperCase();
      distribution[tp] = (distribution[tp] || 0) + 1;
      if (tp === 'TP5' || tp === 'TP6') cemerlangCount++;
      if (tp === 'TP1' || tp === 'TP2') {
        atRiskCount++;
        atRiskStudents.push(row.name);
      }
    });
  } else {
    data.forEach(row => {
      if (row.grade && row.grade !== 'N/A') {
        distribution[row.grade] = (distribution[row.grade] || 0) + 1;
        if (isSPM) {
          if (['A+', 'A', 'A-'].includes(row.grade)) cemerlangCount++;
          if (['E', 'G'].includes(row.grade)) atRiskCount++;
        } else {
          if (row.grade === 'A') cemerlangCount++;
          if (['E', 'F'].includes(row.grade)) atRiskCount++;
        }
      }
    });
  }

  // Sort grades appropriately instead of alphabetically if it's UASA/SPM
  const gradeOrderSPM = ['A+', 'A', 'A-', 'B+', 'B', 'C+', 'C', 'D', 'E', 'G'];
  const gradeOrderUASA = ['A', 'B', 'C', 'D', 'E', 'F'];
  
  const chartData = Object.keys(distribution).sort((a, b) => {
      if (isPBD) return a.localeCompare(b);
      const order = isSPM ? gradeOrderSPM : gradeOrderUASA;
      const idxA = order.indexOf(a);
      const idxB = order.indexOf(b);
      if (idxA !== -1 && idxB !== -1) return idxA - idxB;
      return a.localeCompare(b);
  }).map(key => ({
    name: key,
    count: distribution[key]
  }));

  const gpmp = isPBD ? null : calculateGPMP(data, level);

  return (
    <div className="w-full space-y-6 animate-in fade-in duration-500">
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {!isPBD && (
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col justify-center items-center text-center">
            <Target className="w-8 h-8 text-blue-600 mb-2" />
            <h3 className="text-slate-500 font-medium mb-1">{t('gpmpScore')}</h3>
            <span className="text-4xl font-bold text-slate-800">{gpmp}</span>
            <p className="text-xs text-slate-400 mt-2">{t('lowerBetter')}</p>
          </div>
        )}
        
        <div className={`bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col justify-center items-center text-center ${isPBD ? 'col-span-1 md:col-span-2' : ''}`}>
          <Award className="w-8 h-8 text-green-500 mb-2" />
          <h3 className="text-slate-500 font-medium mb-1">{t('excellentStudents')}</h3>
          <span className="text-4xl font-bold text-slate-800">{cemerlangCount}</span>
          <p className="text-xs text-slate-400 mt-2">
            {isPBD ? 'Tahap Penguasaan 5 & 6' : isSPM ? 'Gred A+, A, A-' : 'Gred A'}
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200 flex flex-col justify-center items-center text-center">
          <UserX className="w-8 h-8 text-red-500 mb-2" />
          <h3 className="text-slate-500 font-medium mb-1">{t('atRiskStudents')}</h3>
          <span className="text-4xl font-bold text-slate-800">{atRiskCount}</span>
          <p className="text-xs text-slate-400 mt-2">
            {isPBD ? 'Tahap Penguasaan 1 & 2' : isSPM ? 'Gred E & G' : 'Gred E & F'}
          </p>
        </div>
      </div>

      {isPBD && atRiskCount > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-left shadow-sm">
          <div className="flex items-start gap-4">
            <div className="bg-red-100 p-3 rounded-full">
              <AlertTriangle className="w-6 h-6 text-red-600" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-red-800">{t('interventionWarning')} ({atRiskCount} Pelajar)</h3>
              <p className="text-red-700 mt-1 mb-3">Pelajar berikut berada di tahap TP1 atau TP2 dan memerlukan pemulihan segera:</p>
              <ul className="list-disc list-inside text-red-800 font-medium grid grid-cols-1 md:grid-cols-2 gap-1">
                {atRiskStudents.map((name, idx) => (
                  <li key={idx}>{name}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
        <h3 className="text-lg font-bold text-slate-800 text-left mb-6">
          {isPBD ? t('tpDistribution') : t('gradeDistribution')}
        </h3>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} />
              <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fill: '#64748b' }} />
              <Tooltip 
                cursor={{ fill: '#f1f5f9' }}
                contentStyle={{ borderRadius: '8px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }} 
              />
              <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                {chartData.map((_, index) => (
                  <Cell key={`cell-${index}`} fill="#2563eb" />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <StudentRoster
        data={data}
        category={category}
        className={record.className}
        subject={record.subject}
      />
      <ShareModule record={record} />
      
    </div>
  );
}
