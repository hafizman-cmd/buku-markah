export interface TeacherProfile {
  cikguName: string;
  schoolName: string;
  academicSession: string;
}

function readProfileValue(key: string, fallback: string) {
  if (typeof window === 'undefined') return fallback;
  return window.localStorage.getItem(key)?.trim() || fallback;
}

export function getTeacherProfile(): TeacherProfile {
  return {
    cikguName: readProfileValue('cikguName', 'Guru Mata Pelajaran').toUpperCase(),
    schoolName: readProfileValue('schoolName', 'Nama Sekolah'),
    academicSession: readProfileValue('academicSession', 'Sesi Semasa'),
  };
}
