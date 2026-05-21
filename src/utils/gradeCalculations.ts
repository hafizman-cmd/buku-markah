import { KPM_GRADES_SPM, KPM_GRADES_UASA } from './constants';
import type { GradeData } from './db';

export function getSPMGrade(score: number): string {
  if (score < 0 || score > 100 || isNaN(score)) return 'N/A';
  const match = KPM_GRADES_SPM.find(g => score >= g.min && score <= g.max);
  return match ? match.grade : 'N/A';
}

export function getUASAGrade(score: number): string {
  if (score < 0 || score > 100 || isNaN(score)) return 'N/A';
  const match = KPM_GRADES_UASA.find(g => score >= g.min && score <= g.max);
  return match ? match.grade : 'N/A';
}

export function isValidPBDScore(score: string | number): boolean {
  if (!score) return false;
  return /^TP[1-6]$/i.test(score.toString().trim());
}

export function formatPBDScore(score: string | number): string {
  if (!score) return '';
  return score.toString().trim().toUpperCase();
}

const SPM_POINTS: Record<string, number> = {
  'A+': 0, 'A': 1, 'A-': 2, 'B+': 3, 'B': 4, 'C+': 5, 'C': 6, 'D': 7, 'E': 8, 'G': 9
};

const UASA_POINTS: Record<string, number> = {
  'A': 1, 'B': 2, 'C': 3, 'D': 4, 'E': 5, 'F': 6
};

export function calculateGPMP(data: GradeData[], level: string): string {
  if (!data || data.length === 0) return '0.00';
  
  let totalPoints = 0;
  let validCount = 0;

  data.forEach(student => {
    if (student.grade && student.grade !== 'N/A') {
      if (level.includes('Atas') && SPM_POINTS[student.grade] !== undefined) {
        totalPoints += SPM_POINTS[student.grade];
        validCount++;
      } else if (!level.includes('Atas') && UASA_POINTS[student.grade] !== undefined) {
        totalPoints += UASA_POINTS[student.grade];
        validCount++;
      }
    }
  });

  if (validCount === 0) return '0.00';
  return (totalPoints / validCount).toFixed(2);
}
