export type Semester = 1 | 2 | 3 | 4 | 5 | 6;

export type SubjectStatus = 'active' | 'completed' | 'upcoming';

export interface Topic {
  id: string;
  name: string;
  status: 'not-started' | 'learning' | 'revised';
}

export interface Unit {
  id: string;
  name: string;
  topics: Topic[];
}

export interface Subject {
  id: string;
  name: string;
  code: string;
  semester: Semester;
  credits: number;
  status: SubjectStatus;
  description: string;
  units: Unit[];
  color: string;
}

export interface AssessmentMark {
  id: string;
  subjectId: string;
  type: 'internal' | 'assignment' | 'practical' | 'theory';
  title: string;
  scored: number;
  max: number;
  date: string;
}

export interface Assignment {
  id: string;
  title: string;
  subjectId: string;
  description: string;
  deadline: string;
  priority: 'low' | 'medium' | 'high';
  status: 'not-started' | 'in-progress' | 'submitted' | 'completed';
  maxMarks: number;
  notes: string;
}

export interface ExamSchedule {
  id: string;
  title: string;
  subjectId: string;
  date: string;
  time: string;
  type: 'internal' | 'practical' | 'theory' | 'external';
}

export interface QuizAttempt {
  id: string;
  subjectId: string;
  date: string;
  score: number;
  total: number;
  difficulty: 'easy' | 'medium' | 'hard';
  topic: string;
}

export interface EvaluationReport {
  id: string;
  subjectId: string;
  examName: string;
  date: string;
  scored: number;
  total: number;
  status: 'completed' | 'reviewed';
}

export interface StudyNote {
  id: string;
  title: string;
  subjectId: string;
  type: 'personal' | 'uploaded';
  lastModified: string;
}

export interface StudentProfile {
  name: string;
  email: string;
  rollNo: string;
  university: string;
  currentSemester: Semester;
  academicYear: string;
  avatarColor: string;
}
