import {
  LayoutDashboard,
  GraduationCap,
  BookOpen,
  ClipboardList,
  Target,
  ScanLine,
  HelpCircle,
  FolderOpen,
  TrendingUp,
  Settings,
  Timer,
} from 'lucide-react';

export type PageKey =
  | 'dashboard'
  | 'records'
  | 'subjects'
  | 'assignments'
  | 'exams'
  | 'evaluator'
  | 'quiz'
  | 'notes'
  | 'progress'
  | 'profile'
  | 'focus';

export interface NavItem {
  key: PageKey;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string;
}

export const navItems: NavItem[] = [
  { key: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { key: 'records', label: 'My Academic Records', icon: GraduationCap },
  { key: 'subjects', label: 'BCA Subjects', icon: BookOpen },
  { key: 'assignments', label: 'Assignments', icon: ClipboardList },
  { key: 'exams', label: 'Exam Preparation', icon: Target },
  { key: 'evaluator', label: 'AI Answer Evaluator', icon: ScanLine },
  { key: 'quiz', label: 'Quiz Practice', icon: HelpCircle },
  { key: 'focus', label: 'Focus Timer', icon: Timer },
  { key: 'notes', label: 'Study Notes', icon: FolderOpen },
  { key: 'progress', label: 'Progress & Reports', icon: TrendingUp },
  { key: 'profile', label: 'Profile & Settings', icon: Settings },
];
