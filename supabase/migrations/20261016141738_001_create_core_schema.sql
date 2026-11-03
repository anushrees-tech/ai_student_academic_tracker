/*
# BCA Smart Academic Assistant - Core Schema

## Overview
Creates the complete database schema for a BCA student academic assistant app with:
- User profiles linked to Supabase auth
- BCA subjects with editable syllabus units and topics
- Academic assessment marks
- Assignments with status tracking
- Exam schedules
- Quiz attempts
- Answer paper evaluation reports
- Study notes

All tables are multi-user (owner-scoped via user_id) with Row Level Security.
Each user can only access their own data.

## New Tables
1. `profiles` - Student profile info (name, university, semester, etc.)
2. `subjects` - BCA subjects with units/topics as JSONB
3. `assessment_marks` - Internal, assignment, practical, theory marks
4. `assignments` - Assignment tracking with status/priority
5. `exam_schedules` - Upcoming exam dates
6. `quiz_attempts` - Quiz score history
7. `evaluation_reports` - AI answer paper evaluation records
8. `study_notes` - Personal notes and uploaded references

## Security
- RLS enabled on ALL tables
- 4 policies per table (SELECT/INSERT/UPDATE/DELETE) scoped to authenticated owner
- All owner columns default to auth.uid()
*/

-- ============================================
-- 1. PROFILES
-- ============================================
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL DEFAULT '',
  email text NOT NULL DEFAULT '',
  roll_no text NOT NULL DEFAULT '',
  university text NOT NULL DEFAULT '',
  current_semester int NOT NULL DEFAULT 1,
  academic_year text NOT NULL DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_profile" ON profiles;
CREATE POLICY "select_own_profile" ON profiles FOR SELECT
  TO authenticated USING (auth.uid() = id);

DROP POLICY IF EXISTS "insert_own_profile" ON profiles;
CREATE POLICY "insert_own_profile" ON profiles FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "update_own_profile" ON profiles;
CREATE POLICY "update_own_profile" ON profiles FOR UPDATE
  TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "delete_own_profile" ON profiles;
CREATE POLICY "delete_own_profile" ON profiles FOR DELETE
  TO authenticated USING (auth.uid() = id);

-- ============================================
-- 2. SUBJECTS
-- ============================================
CREATE TABLE IF NOT EXISTS subjects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  name text NOT NULL,
  code text NOT NULL DEFAULT '',
  semester int NOT NULL DEFAULT 1,
  credits int NOT NULL DEFAULT 4,
  status text NOT NULL DEFAULT 'active',
  description text NOT NULL DEFAULT '',
  color text NOT NULL DEFAULT 'brand',
  units jsonb NOT NULL DEFAULT '[]'::jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE subjects ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_subjects" ON subjects;
CREATE POLICY "select_own_subjects" ON subjects FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_subjects" ON subjects;
CREATE POLICY "insert_own_subjects" ON subjects FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_subjects" ON subjects;
CREATE POLICY "update_own_subjects" ON subjects FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_subjects" ON subjects;
CREATE POLICY "delete_own_subjects" ON subjects FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- ============================================
-- 3. ASSESSMENT_MARKS
-- ============================================
CREATE TABLE IF NOT EXISTS assessment_marks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  subject_id uuid NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
  type text NOT NULL DEFAULT 'internal',
  title text NOT NULL,
  scored numeric NOT NULL DEFAULT 0,
  max numeric NOT NULL DEFAULT 100,
  date date NOT NULL DEFAULT CURRENT_DATE,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE assessment_marks ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_marks" ON assessment_marks;
CREATE POLICY "select_own_marks" ON assessment_marks FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_marks" ON assessment_marks;
CREATE POLICY "insert_own_marks" ON assessment_marks FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_marks" ON assessment_marks;
CREATE POLICY "update_own_marks" ON assessment_marks FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_marks" ON assessment_marks;
CREATE POLICY "delete_own_marks" ON assessment_marks FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- ============================================
-- 4. ASSIGNMENTS
-- ============================================
CREATE TABLE IF NOT EXISTS assignments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  subject_id uuid REFERENCES subjects(id) ON DELETE SET NULL,
  title text NOT NULL,
  description text NOT NULL DEFAULT '',
  deadline date NOT NULL DEFAULT CURRENT_DATE,
  priority text NOT NULL DEFAULT 'medium',
  status text NOT NULL DEFAULT 'not-started',
  max_marks int NOT NULL DEFAULT 10,
  notes text NOT NULL DEFAULT '',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE assignments ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_assignments" ON assignments;
CREATE POLICY "select_own_assignments" ON assignments FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_assignments" ON assignments;
CREATE POLICY "insert_own_assignments" ON assignments FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_assignments" ON assignments;
CREATE POLICY "update_own_assignments" ON assignments FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_assignments" ON assignments;
CREATE POLICY "delete_own_assignments" ON assignments FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- ============================================
-- 5. EXAM_SCHEDULES
-- ============================================
CREATE TABLE IF NOT EXISTS exam_schedules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  subject_id uuid REFERENCES subjects(id) ON DELETE SET NULL,
  title text NOT NULL,
  date date NOT NULL DEFAULT CURRENT_DATE,
  time text NOT NULL DEFAULT '10:00 AM',
  type text NOT NULL DEFAULT 'internal',
  created_at timestamptz DEFAULT now()
);

ALTER TABLE exam_schedules ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_exams" ON exam_schedules;
CREATE POLICY "select_own_exams" ON exam_schedules FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_exams" ON exam_schedules;
CREATE POLICY "insert_own_exams" ON exam_schedules FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_exams" ON exam_schedules;
CREATE POLICY "update_own_exams" ON exam_schedules FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_exams" ON exam_schedules;
CREATE POLICY "delete_own_exams" ON exam_schedules FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- ============================================
-- 6. QUIZ_ATTEMPTS
-- ============================================
CREATE TABLE IF NOT EXISTS quiz_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  subject_id uuid REFERENCES subjects(id) ON DELETE SET NULL,
  topic text NOT NULL DEFAULT '',
  difficulty text NOT NULL DEFAULT 'medium',
  score int NOT NULL DEFAULT 0,
  total int NOT NULL DEFAULT 10,
  date date NOT NULL DEFAULT CURRENT_DATE,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE quiz_attempts ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_quizzes" ON quiz_attempts;
CREATE POLICY "select_own_quizzes" ON quiz_attempts FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_quizzes" ON quiz_attempts;
CREATE POLICY "insert_own_quizzes" ON quiz_attempts FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_quizzes" ON quiz_attempts;
CREATE POLICY "update_own_quizzes" ON quiz_attempts FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_quizzes" ON quiz_attempts;
CREATE POLICY "delete_own_quizzes" ON quiz_attempts FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- ============================================
-- 7. EVALUATION_REPORTS
-- ============================================
CREATE TABLE IF NOT EXISTS evaluation_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  subject_id uuid REFERENCES subjects(id) ON DELETE SET NULL,
  exam_name text NOT NULL,
  scored numeric NOT NULL DEFAULT 0,
  total numeric NOT NULL DEFAULT 50,
  status text NOT NULL DEFAULT 'completed',
  date date NOT NULL DEFAULT CURRENT_DATE,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE evaluation_reports ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_evaluations" ON evaluation_reports;
CREATE POLICY "select_own_evaluations" ON evaluation_reports FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_evaluations" ON evaluation_reports;
CREATE POLICY "insert_own_evaluations" ON evaluation_reports FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_evaluations" ON evaluation_reports;
CREATE POLICY "update_own_evaluations" ON evaluation_reports FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_evaluations" ON evaluation_reports;
CREATE POLICY "delete_own_evaluations" ON evaluation_reports FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- ============================================
-- 8. STUDY_NOTES
-- ============================================
CREATE TABLE IF NOT EXISTS study_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  subject_id uuid REFERENCES subjects(id) ON DELETE SET NULL,
  title text NOT NULL,
  content text NOT NULL DEFAULT '',
  type text NOT NULL DEFAULT 'personal',
  last_modified timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE study_notes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_notes" ON study_notes;
CREATE POLICY "select_own_notes" ON study_notes FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_notes" ON study_notes;
CREATE POLICY "insert_own_notes" ON study_notes FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_notes" ON study_notes;
CREATE POLICY "update_own_notes" ON study_notes FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_notes" ON study_notes;
CREATE POLICY "delete_own_notes" ON study_notes FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- ============================================
-- INDEXES
-- ============================================
CREATE INDEX IF NOT EXISTS idx_subjects_user_id ON subjects(user_id);
CREATE INDEX IF NOT EXISTS idx_assessment_marks_user_id ON assessment_marks(user_id);
CREATE INDEX IF NOT EXISTS idx_assignments_user_id ON assignments(user_id);
CREATE INDEX IF NOT EXISTS idx_exam_schedules_user_id ON exam_schedules(user_id);
CREATE INDEX IF NOT EXISTS idx_quiz_attempts_user_id ON quiz_attempts(user_id);
CREATE INDEX IF NOT EXISTS idx_evaluation_reports_user_id ON evaluation_reports(user_id);
CREATE INDEX IF NOT EXISTS idx_study_notes_user_id ON study_notes(user_id);
