import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/lib/auth';
import type { Subject, Unit, Topic } from '@/types';

// ============================================
// Database row types (snake_case from DB)
// ============================================
interface SubjectRow {
  id: string;
  user_id: string;
  name: string;
  code: string;
  semester: number;
  credits: number;
  status: string;
  description: string;
  color: string;
  units: Unit[];
  created_at: string;
}

interface AssignmentRow {
  id: string;
  user_id: string;
  subject_id: string | null;
  title: string;
  description: string;
  deadline: string;
  priority: string;
  status: string;
  max_marks: number;
  notes: string;
}

interface AssessmentMarkRow {
  id: string;
  user_id: string;
  subject_id: string;
  type: string;
  title: string;
  scored: number;
  max: number;
  date: string;
}

interface ExamScheduleRow {
  id: string;
  user_id: string;
  subject_id: string | null;
  title: string;
  date: string;
  time: string;
  type: string;
}

interface QuizAttemptRow {
  id: string;
  user_id: string;
  subject_id: string | null;
  topic: string;
  difficulty: string;
  score: number;
  total: number;
  date: string;
}

interface EvaluationReportRow {
  id: string;
  user_id: string;
  subject_id: string | null;
  exam_name: string;
  scored: number;
  total: number;
  status: string;
  date: string;
}

interface StudyNoteRow {
  id: string;
  user_id: string;
  subject_id: string | null;
  title: string;
  content: string;
  type: string;
  last_modified: string;
}

// ============================================
// Convert DB rows to app types
// ============================================
function toSubject(row: SubjectRow): Subject {
  return {
    id: row.id,
    name: row.name,
    code: row.code,
    semester: row.semester as 1|2|3|4|5|6,
    credits: row.credits,
    status: row.status as Subject['status'],
    description: row.description,
    color: row.color,
    units: row.units || [],
  };
}

// ============================================
// useSubjects hook
// ============================================
export function useSubjects() {
  const { user } = useAuth();
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!user) return;
    const { data, error } = await supabase
      .from('subjects')
      .select('*')
      .order('semester', { ascending: true });

    if (error) {
      setLoading(false);
      return;
    }
    setSubjects((data as SubjectRow[]).map(toSubject));
    setLoading(false);
  }, [user]);

  useEffect(() => { load(); }, [load]);

  const addSubject = async (subject: Omit<Subject, 'id'>) => {
    const { data, error } = await supabase
      .from('subjects')
      .insert({
        name: subject.name,
        code: subject.code,
        semester: subject.semester,
        credits: subject.credits,
        status: subject.status,
        description: subject.description,
        color: subject.color,
        units: subject.units,
      })
      .select('*')
      .maybeSingle();

    if (error) return { error: error.message };
    if (data) setSubjects(prev => [...prev, toSubject(data as SubjectRow)]);
    return { error: null };
  };

  const updateSubject = async (id: string, updates: Partial<Subject>) => {
    const dbUpdates: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (updates.name !== undefined) dbUpdates.name = updates.name;
    if (updates.code !== undefined) dbUpdates.code = updates.code;
    if (updates.semester !== undefined) dbUpdates.semester = updates.semester;
    if (updates.credits !== undefined) dbUpdates.credits = updates.credits;
    if (updates.status !== undefined) dbUpdates.status = updates.status;
    if (updates.description !== undefined) dbUpdates.description = updates.description;
    if (updates.color !== undefined) dbUpdates.color = updates.color;
    if (updates.units !== undefined) dbUpdates.units = updates.units;

    const { error } = await supabase.from('subjects').update(dbUpdates).eq('id', id);
    if (error) return { error: error.message };

    setSubjects(prev => prev.map(s => s.id === id ? { ...s, ...updates } : s));
    return { error: null };
  };

  const deleteSubject = async (id: string) => {
    const { error } = await supabase.from('subjects').delete().eq('id', id);
    if (error) return { error: error.message };
    setSubjects(prev => prev.filter(s => s.id !== id));
    return { error: null };
  };

  const updateTopicStatus = async (subjectId: string, unitId: string, topicId: string, status: Topic['status']) => {
    const subject = subjects.find(s => s.id === subjectId);
    if (!subject) return { error: 'Subject not found' };

    const newUnits = subject.units.map(u => {
      if (u.id !== unitId) return u;
      return {
        ...u,
        topics: u.topics.map(t => t.id === topicId ? { ...t, status } : t),
      };
    });

    return updateSubject(subjectId, { units: newUnits });
  };

  return { subjects, loading, reload: load, addSubject, updateSubject, deleteSubject, updateTopicStatus };
}

// ============================================
// useAssignments hook
// ============================================
export function useAssignments() {
  const { user } = useAuth();
  const [assignments, setAssignments] = useState<AssignmentRow[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!user) return;
    const { data, error } = await supabase
      .from('assignments')
      .select('*')
      .order('deadline', { ascending: true });

    if (error) {
      setLoading(false);
      return;
    }
    setAssignments(data as AssignmentRow[]);
    setLoading(false);
  }, [user]);

  useEffect(() => { load(); }, [load]);

  const addAssignment = async (a: {
    title: string;
    subject_id: string | null;
    description: string;
    deadline: string;
    priority: string;
    max_marks: number;
  }) => {
    const { data, error } = await supabase
      .from('assignments')
      .insert(a)
      .select('*')
      .maybeSingle();

    if (error) return { error: error.message };
    if (data) setAssignments(prev => [...prev, data as AssignmentRow]);
    return { error: null };
  };

  const updateAssignment = async (id: string, updates: Partial<AssignmentRow>) => {
    const dbUpdates: Record<string, unknown> = { updated_at: new Date().toISOString() };
    Object.assign(dbUpdates, updates);

    const { error } = await supabase.from('assignments').update(dbUpdates).eq('id', id);
    if (error) return { error: error.message };
    setAssignments(prev => prev.map(a => a.id === id ? { ...a, ...updates } : a));
    return { error: null };
  };

  const deleteAssignment = async (id: string) => {
    const { error } = await supabase.from('assignments').delete().eq('id', id);
    if (error) return { error: error.message };
    setAssignments(prev => prev.filter(a => a.id !== id));
    return { error: null };
  };

  return { assignments, loading, reload: load, addAssignment, updateAssignment, deleteAssignment };
}

// ============================================
// useAssessmentMarks hook
// ============================================
export function useAssessmentMarks() {
  const { user } = useAuth();
  const [marks, setMarks] = useState<AssessmentMarkRow[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!user) return;
    const { data, error } = await supabase
      .from('assessment_marks')
      .select('*')
      .order('date', { ascending: false });

    if (error) {
      setLoading(false);
      return;
    }
    setMarks(data as AssessmentMarkRow[]);
    setLoading(false);
  }, [user]);

  useEffect(() => { load(); }, [load]);

  const addMark = async (m: {
    subject_id: string;
    type: string;
    title: string;
    scored: number;
    max: number;
    date: string;
  }) => {
    const { data, error } = await supabase
      .from('assessment_marks')
      .insert(m)
      .select('*')
      .maybeSingle();

    if (error) return { error: error.message };
    if (data) setMarks(prev => [data as AssessmentMarkRow, ...prev]);
    return { error: null };
  };

  const updateMark = async (id: string, updates: Partial<AssessmentMarkRow>) => {
    const { error } = await supabase.from('assessment_marks').update(updates).eq('id', id);
    if (error) return { error: error.message };
    setMarks(prev => prev.map(m => m.id === id ? { ...m, ...updates } : m));
    return { error: null };
  };

  const deleteMark = async (id: string) => {
    const { error } = await supabase.from('assessment_marks').delete().eq('id', id);
    if (error) return { error: error.message };
    setMarks(prev => prev.filter(m => m.id !== id));
    return { error: null };
  };

  return { marks, loading, reload: load, addMark, updateMark, deleteMark };
}

// ============================================
// useExamSchedules hook
// ============================================
export function useExamSchedules() {
  const { user } = useAuth();
  const [exams, setExams] = useState<ExamScheduleRow[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!user) return;
    const { data, error } = await supabase
      .from('exam_schedules')
      .select('*')
      .order('date', { ascending: true });

    if (error) {
      setLoading(false);
      return;
    }
    setExams(data as ExamScheduleRow[]);
    setLoading(false);
  }, [user]);

  useEffect(() => { load(); }, [load]);

  const addExam = async (e: {
    subject_id: string | null;
    title: string;
    date: string;
    time: string;
    type: string;
  }) => {
    const { data, error } = await supabase
      .from('exam_schedules')
      .insert(e)
      .select('*')
      .maybeSingle();

    if (error) return { error: error.message };
    if (data) setExams(prev => [...prev, data as ExamScheduleRow]);
    return { error: null };
  };

  const deleteExam = async (id: string) => {
    const { error } = await supabase.from('exam_schedules').delete().eq('id', id);
    if (error) return { error: error.message };
    setExams(prev => prev.filter(e => e.id !== id));
    return { error: null };
  };

  return { exams, loading, reload: load, addExam, deleteExam };
}

// ============================================
// useQuizAttempts hook
// ============================================
export function useQuizAttempts() {
  const { user } = useAuth();
  const [quizzes, setQuizzes] = useState<QuizAttemptRow[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!user) return;
    const { data, error } = await supabase
      .from('quiz_attempts')
      .select('*')
      .order('date', { ascending: false });

    if (error) {
      setLoading(false);
      return;
    }
    setQuizzes(data as QuizAttemptRow[]);
    setLoading(false);
  }, [user]);

  useEffect(() => { load(); }, [load]);

  const addQuiz = async (q: {
    subject_id: string | null;
    topic: string;
    difficulty: string;
    score: number;
    total: number;
    date: string;
  }) => {
    const { data, error } = await supabase
      .from('quiz_attempts')
      .insert(q)
      .select('*')
      .maybeSingle();

    if (error) return { error: error.message };
    if (data) setQuizzes(prev => [data as QuizAttemptRow, ...prev]);
    return { error: null };
  };

  return { quizzes, loading, reload: load, addQuiz };
}

// ============================================
// useEvaluationReports hook
// ============================================
export function useEvaluationReports() {
  const { user } = useAuth();
  const [reports, setReports] = useState<EvaluationReportRow[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!user) return;
    const { data, error } = await supabase
      .from('evaluation_reports')
      .select('*')
      .order('date', { ascending: false });

    if (error) {
      setLoading(false);
      return;
    }
    setReports(data as EvaluationReportRow[]);
    setLoading(false);
  }, [user]);

  useEffect(() => { load(); }, [load]);

  const addReport = async (r: {
    subject_id: string | null;
    exam_name: string;
    scored: number;
    total: number;
    status: string;
    date: string;
  }) => {
    const { data, error } = await supabase
      .from('evaluation_reports')
      .insert(r)
      .select('*')
      .maybeSingle();

    if (error) return { error: error.message };
    if (data) setReports(prev => [data as EvaluationReportRow, ...prev]);
    return { error: null };
  };

  return { reports, loading, reload: load, addReport };
}

// ============================================
// useStudyNotes hook
// ============================================
export function useStudyNotes() {
  const { user } = useAuth();
  const [notes, setNotes] = useState<StudyNoteRow[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!user) return;
    const { data, error } = await supabase
      .from('study_notes')
      .select('*')
      .order('last_modified', { ascending: false });

    if (error) {
      setLoading(false);
      return;
    }
    setNotes(data as StudyNoteRow[]);
    setLoading(false);
  }, [user]);

  useEffect(() => { load(); }, [load]);

  const addNote = async (n: {
    subject_id: string | null;
    title: string;
    content: string;
    type: string;
  }) => {
    const { data, error } = await supabase
      .from('study_notes')
      .insert(n)
      .select('*')
      .maybeSingle();

    if (error) return { error: error.message };
    if (data) setNotes(prev => [data as StudyNoteRow, ...prev]);
    return { error: null };
  };

  const updateNote = async (id: string, updates: Partial<StudyNoteRow>) => {
    const dbUpdates: Record<string, unknown> = { last_modified: new Date().toISOString() };
    Object.assign(dbUpdates, updates);

    const { error } = await supabase.from('study_notes').update(dbUpdates).eq('id', id);
    if (error) return { error: error.message };
    setNotes(prev => prev.map(n => n.id === id ? { ...n, ...updates } as StudyNoteRow : n));
    return { error: null };
  };

  const deleteNote = async (id: string) => {
    const { error } = await supabase.from('study_notes').delete().eq('id', id);
    if (error) return { error: error.message };
    setNotes(prev => prev.filter(n => n.id !== id));
    return { error: null };
  };

  return { notes, loading, reload: load, addNote, updateNote, deleteNote };
}

// ============================================
// useStudySessions hook
// ============================================
interface StudySessionRow {
  id: string;
  user_id: string;
  subject_id: string | null;
  date: string;
  minutes: number;
  notes: string;
  created_at: string;
}

export function useStudySessions() {
  const { user } = useAuth();
  const [sessions, setSessions] = useState<StudySessionRow[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!user) return;
    const { data, error } = await supabase
      .from('study_sessions')
      .select('*')
      .order('date', { ascending: false });

    if (error) {
      setLoading(false);
      return;
    }
    setSessions(data as StudySessionRow[]);
    setLoading(false);
  }, [user]);

  useEffect(() => { load(); }, [load]);

  const addSession = async (s: {
    subject_id: string | null;
    date: string;
    minutes: number;
    notes: string;
  }) => {
    const { data, error } = await supabase
      .from('study_sessions')
      .insert(s)
      .select('*')
      .maybeSingle();

    if (error) return { error: error.message };
    if (data) setSessions(prev => [data as StudySessionRow, ...prev]);
    return { error: null };
  };

  const deleteSession = async (id: string) => {
    const { error } = await supabase.from('study_sessions').delete().eq('id', id);
    if (error) return { error: error.message };
    setSessions(prev => prev.filter(s => s.id !== id));
    return { error: null };
  };

  return { sessions, loading, reload: load, addSession, deleteSession };
}

// ============================================
// useFlashcards hook
// ============================================
interface FlashcardRow {
  id: string;
  user_id: string;
  subject_id: string | null;
  front: string;
  back: string;
  difficulty: string;
  known: boolean;
  created_at: string;
  updated_at: string;
}

export function useFlashcards() {
  const { user } = useAuth();
  const [cards, setCards] = useState<FlashcardRow[]>([]);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!user) return;
    const { data, error } = await supabase
      .from('flashcards')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      setLoading(false);
      return;
    }
    setCards(data as FlashcardRow[]);
    setLoading(false);
  }, [user]);

  useEffect(() => { load(); }, [load]);

  const addCard = async (c: {
    subject_id: string | null;
    front: string;
    back: string;
    difficulty: string;
  }) => {
    const { data, error } = await supabase
      .from('flashcards')
      .insert(c)
      .select('*')
      .maybeSingle();

    if (error) return { error: error.message };
    if (data) setCards(prev => [data as FlashcardRow, ...prev]);
    return { error: null };
  };

  const updateCard = async (id: string, updates: Partial<FlashcardRow>) => {
    const dbUpdates: Record<string, unknown> = { updated_at: new Date().toISOString() };
    Object.assign(dbUpdates, updates);

    const { error } = await supabase.from('flashcards').update(dbUpdates).eq('id', id);
    if (error) return { error: error.message };
    setCards(prev => prev.map(c => c.id === id ? { ...c, ...updates } as FlashcardRow : c));
    return { error: null };
  };

  const deleteCard = async (id: string) => {
    const { error } = await supabase.from('flashcards').delete().eq('id', id);
    if (error) return { error: error.message };
    setCards(prev => prev.filter(c => c.id !== id));
    return { error: null };
  };

  return { cards, loading, reload: load, addCard, updateCard, deleteCard };
}
