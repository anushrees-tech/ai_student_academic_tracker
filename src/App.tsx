import { useState } from 'react';
import { Sidebar, Header, useSidebarState } from '@/components/layout/Sidebar';
import type { PageKey } from '@/components/layout/nav-config';
import { Dashboard } from '@/pages/Dashboard';
import { AcademicRecords } from '@/pages/AcademicRecords';
import { Subjects } from '@/pages/Subjects';
import { Assignments } from '@/pages/Assignments';
import { ExamPrep } from '@/pages/ExamPrep';
import { AnswerEvaluator } from '@/pages/AnswerEvaluator';
import { QuizPractice } from '@/pages/QuizPractice';
import { StudyNotes } from '@/pages/StudyNotes';
import { FocusTimer } from '@/pages/FocusTimer';
import { ProgressReports } from '@/pages/ProgressReports';
import { ProfileSettings } from '@/pages/ProfileSettings';
import { AuthPage } from '@/pages/AuthPage';
import { useAuth } from '@/lib/auth';
import { LoadingState } from '@/components/ui/EmptyState';

const pageTitles: Record<PageKey, { title: string; subtitle: string }> = {
  dashboard: { title: 'Dashboard', subtitle: 'Your academic overview at a glance' },
  records: { title: 'Academic Records', subtitle: 'Marks, assessments, and performance history' },
  subjects: { title: 'BCA Subjects', subtitle: 'Full curriculum across all semesters' },
  assignments: { title: 'Assignments', subtitle: 'Track and manage your assignments' },
  exams: { title: 'Exam Preparation', subtitle: 'Study plans, syllabus tracking, and revision' },
  evaluator: { title: 'AI Answer Evaluator', subtitle: 'Upload and evaluate answer scripts' },
  quiz: { title: 'Quiz Practice', subtitle: 'Test your knowledge with practice quizzes' },
  focus: { title: 'Focus Timer', subtitle: 'Pomodoro-style study sessions with auto-logging' },
  notes: { title: 'Study Notes', subtitle: 'Notes, files, and study materials' },
  progress: { title: 'Progress & Reports', subtitle: 'Analyze performance and track growth' },
  profile: { title: 'Profile & Settings', subtitle: 'Account, preferences, and configuration' },
};

function App() {
  const { user, loading } = useAuth();
  const [page, setPage] = useState<PageKey>('dashboard');
  const { collapsed, setCollapsed, mobileOpen, setMobileOpen } = useSidebarState();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-ink-50 dark:bg-ink-950">
        <LoadingState message="Loading your academic workspace..." />
      </div>
    );
  }

  if (!user) {
    return <AuthPage />;
  }

  const handleNavigate = (p: PageKey) => setPage(p);

  const renderPage = () => {
    switch (page) {
      case 'dashboard': return <Dashboard onNavigate={handleNavigate} />;
      case 'records': return <AcademicRecords />;
      case 'subjects': return <Subjects />;
      case 'assignments': return <Assignments />;
      case 'exams': return <ExamPrep />;
      case 'evaluator': return <AnswerEvaluator />;
      case 'quiz': return <QuizPractice onNavigate={handleNavigate} />;
      case 'focus': return <FocusTimer />;
      case 'notes': return <StudyNotes onNavigate={handleNavigate} />;
      case 'progress': return <ProgressReports />;
      case 'profile': return <ProfileSettings />;
    }
  };

  const { title, subtitle } = pageTitles[page];

  return (
    <div className="flex min-h-screen bg-ink-50 dark:bg-ink-950">
      <Sidebar
        currentPage={page}
        onNavigate={handleNavigate}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed(!collapsed)}
        mobileOpen={mobileOpen}
        onMobileClose={() => setMobileOpen(false)}
      />
      <div className="flex-1 flex flex-col min-w-0">
        <Header
          onMobileMenuOpen={() => setMobileOpen(true)}
          title={title}
          subtitle={subtitle}
        />
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          {renderPage()}
        </main>
      </div>
    </div>
  );
}

export default App;
