import * as XLSX from 'xlsx';
import { getSPMGrade, getUASAGrade, isValidPBDScore, formatPBDScore } from './gradeCalculations';
import type { GradeData } from './db';

const NAME_KEYWORDS = ['nama', 'name', 'pelajar', 'murid'];
const SCORE_KEYWORDS = ['markah', 'skor', 'score', 'tp', 'grade', 'gred'];

export interface ParseResult {
  data: GradeData[];
  nameCol?: string;
  scoreCol?: string;
  headers: string[];
  needsManualMapping: boolean;
}

export function parseExcelBuffer(buffer: ArrayBuffer, level: string, category: string): ParseResult {
  const workbook = XLSX.read(buffer, { type: 'array' });
  const firstSheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[firstSheetName];
  
  const rawData: any[][] = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: '' });
  
  if (rawData.length < 2) {
    return { data: [], headers: [], needsManualMapping: true };
  }

  let headerRowIndex = 0;
  for (let i = 0; i < Math.min(5, rawData.length); i++) {
    if (rawData[i].filter(cell => typeof cell === 'string' && String(cell).trim() !== '').length >= 2) {
      headerRowIndex = i;
      break;
    }
  }

  const headers: string[] = rawData[headerRowIndex].map(h => String(h).trim());
  
  let nameCol = headers.find(h => NAME_KEYWORDS.some(k => h.toLowerCase().includes(k)));
  let scoreCol = headers.find(h => SCORE_KEYWORDS.some(k => h.toLowerCase().includes(k)));

  if (!scoreCol) {
    for (let i = 0; i < headers.length; i++) {
      if (headers[i] === nameCol) continue;
      const cellVal = String(rawData[headerRowIndex + 1]?.[i] || '');
      if (/^\d+(\.\d+)?$/.test(cellVal) || /^TP[1-6]$/i.test(cellVal)) {
        scoreCol = headers[i];
        break;
      }
    }
  }

  const needsManualMapping = !nameCol || !scoreCol;
  const data: GradeData[] = [];
  
  if (!needsManualMapping && nameCol && scoreCol) {
    const nameIndex = headers.indexOf(nameCol);
    const scoreIndex = headers.indexOf(scoreCol);

    for (let i = headerRowIndex + 1; i < rawData.length; i++) {
      const row = rawData[i];
      const rawName = String(row[nameIndex] || '').trim();
      const rawScore = row[scoreIndex];

      if (!rawName) continue;

      const isPBD = category === 'PBD';
      let isInvalid = false;
      let finalScore: string | number = rawScore;
      let finalGrade = '';

      if (isPBD) {
        if (!isValidPBDScore(String(rawScore))) {
          isInvalid = true;
        } else {
          finalScore = formatPBDScore(String(rawScore));
        }
      } else {
        const numScore = Number(rawScore);
        if (isNaN(numScore) || numScore < 0 || numScore > 100 || String(rawScore).trim() === '') {
          isInvalid = true;
        } else {
          finalScore = numScore;
          finalGrade = level.includes('Atas') ? getSPMGrade(numScore) : getUASAGrade(numScore);
        }
      }

      data.push({
        id: `row-${i}`,
        name: rawName,
        score: finalScore,
        grade: finalGrade,
        isInvalid
      });
    }
  }

  return {
    data,
    nameCol,
    scoreCol,
    headers,
    needsManualMapping
  };
}

export function processMappedData(buffer: ArrayBuffer, nameCol: string, scoreCol: string, level: string, category: string): GradeData[] {
  const workbook = XLSX.read(buffer, { type: 'array' });
  const firstSheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[firstSheetName];
  
  const rawData: any[][] = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: '' });
  
  let headerRowIndex = 0;
  for (let i = 0; i < Math.min(5, rawData.length); i++) {
    if (rawData[i].filter(cell => typeof cell === 'string' && String(cell).trim() !== '').length >= 2) {
      headerRowIndex = i;
      break;
    }
  }

  const headers: string[] = rawData[headerRowIndex].map(h => String(h).trim());
  const nameIndex = headers.indexOf(nameCol);
  const scoreIndex = headers.indexOf(scoreCol);

  const data: GradeData[] = [];
  
  if (nameIndex !== -1 && scoreIndex !== -1) {
    for (let i = headerRowIndex + 1; i < rawData.length; i++) {
      const row = rawData[i];
      const rawName = String(row[nameIndex] || '').trim();
      const rawScore = row[scoreIndex];

      if (!rawName) continue;

      const isPBD = category === 'PBD';
      let isInvalid = false;
      let finalScore: string | number = rawScore;
      let finalGrade = '';

      if (isPBD) {
        if (!isValidPBDScore(String(rawScore))) {
          isInvalid = true;
        } else {
          finalScore = formatPBDScore(String(rawScore));
        }
      } else {
        const numScore = Number(rawScore);
        if (isNaN(numScore) || numScore < 0 || numScore > 100 || String(rawScore).trim() === '') {
          isInvalid = true;
        } else {
          finalScore = numScore;
          finalGrade = level.includes('Atas') ? getSPMGrade(numScore) : getUASAGrade(numScore);
        }
      }

      data.push({
        id: `row-${i}`,
        name: rawName,
        score: finalScore,
        grade: finalGrade,
        isInvalid
      });
    }
  }

  return data;
}

export function revalidateRow(row: GradeData, level: string, category: string): GradeData {
    const isPBD = category === 'PBD';
    let isInvalid = false;
    let finalGrade = '';
    let finalScore = row.score;

    if (isPBD) {
        if (!isValidPBDScore(String(row.score))) {
            isInvalid = true;
        } else {
            finalScore = formatPBDScore(String(row.score));
        }
    } else {
        const numScore = Number(row.score);
        if (isNaN(numScore) || numScore < 0 || numScore > 100 || String(row.score).trim() === '') {
            isInvalid = true;
        } else {
            finalScore = numScore;
            finalGrade = level.includes('Atas') ? getSPMGrade(numScore) : getUASAGrade(numScore);
        }
    }

    return {
        ...row,
        score: finalScore,
        grade: finalGrade,
        isInvalid
    };
}
