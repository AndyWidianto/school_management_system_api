type Gender = string;

export interface ReportClassInfo {
  id: number;
  name: string;
  gradeLevel: string | number;
  academicYear: string;
}

export interface StudentByClassItem {
  studentId: number;
  nis: string;
  name: string;
  gender: Gender;
}

export interface StudentsByClassGroup {
  classInfo: ReportClassInfo;
  students: StudentByClassItem[];
}

export type StudentsByClassReport = StudentsByClassGroup[];

export interface TeacherByClassItem {
  teacherId: number;
  name: string;
  nip: string | null;
  status: "HOMEROOM_TEACHER" | "SUBJECT_TEACHER";
}

export interface TeachersByClassGroup {
  classInfo: ReportClassInfo;
  teachers: TeacherByClassItem[];
}

export type TeachersByClassReport = TeachersByClassGroup[];

export interface StudentWithHomeroomItem {
  studentId: number;
  nis: string;
  name: string;
  homeroomTeacherId: number | null;
  homeroomTeacherName: string | null;
}

export interface StudentsWithHomeroomGroup {
  classInfo: ReportClassInfo;
  students: StudentWithHomeroomItem[];
}

export type StudentsWithHomeroomReport = StudentsWithHomeroomGroup[];
