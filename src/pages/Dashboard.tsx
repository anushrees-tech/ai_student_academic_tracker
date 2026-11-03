import {
  BookOpen,
  ClipboardList,
  Target,
  Upload,
  HelpCircle,
  TrendingUp,
  ScanLine,
  CalendarClock,
  Award,
  ChevronRight,
  Clock,
  CheckCircle2,
  AlertCircle,
  Timer,
  Plus,
} from 'lucide-react';
import { useState } from 'react';
import {
  AreaChart,
  Area,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Badge } from '@/components/ui/Badge';
import { LoadingState } from '@/components/ui/EmptyState';
import type { PageKey } from '@/components/layout/nav-config';
import { useAuth } from '@/lib/auth';
import {
  useSubjects,
  useAssignments,
  useExamSchedules,
  useQuizAttempts,
  useEvaluationReports,
  useStudySessions,
} from '@/lib/hooks';

interface DashboardProps {
  onNavigate: (page: PageKey) => void;
}

const subjectColorMap: Record<string, string> = {
  brand: '#2563eb',
  accent: '#10b981',
  warning: '#f59e0b',
  danger: '#ef4444',
};

export function Dashboard({ onNavigate }: DashboardProps) {
  const { profile } = useAuth();
  const { subjects, loading: subjectsLoading } = useSubjects();
  const { assignments, loading: assignmentsLoading } = useAssignments();
  const { exams, loading: examsLoading } = useExamSchedules();
  const { quizzes, loading: quizzesLoading } = useQuizAttempts();
  const { reports, loading: reportsLoading } = useEvaluationReports();
  const { sessions, addSession, loading: sessionsLoading } = useStudySessions();

  // Log study session form state — must be before any early return (rules of hooks)
  const [showStudyForm, setShowStudyForm] = useState(false);
  const [studySubject, setStudySubject] = useState('');
  const [studyDate, setStudyDate] = useState(new Date().toISOString().slice(0, 10));
  const [studyMinutes, setStudyMinutes] = useState('60');
  const [studyNotes, setStudyNotes] = useState('');
  const [studySaving, setStudySaving] = useState(false);
  const [studyError, setStudyError] = useState<string | null>(null);

  const loading = subjectsLoading || assignmentsLoading || examsLoading || quizzesLoading || reportsLoading || sessionsLoading;

  if (loading) {
    return <LoadingState message="Loading your dashboard..." />;
  }

  const currentSem = profile?.current_semester || 5;
  const currentSemSubjects = subjects.filter(s => s.semester === currentSem);
  const pendingAssignments = assignments.filter(a => a.status !== 'completed');
  const today = new Date().toISOString().slice(0, 10);
  const upcomingExams = exams
    .filter(e => e.date >= today)
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 4);
  const recentQuizzes = quizzes.slice(0, 5);
  const recentEvaluations = reports.slice(0, 3);

  // Study progress per subject
  const studyProgress = currentSemSubjects.map(s => {
    const allTopics = s.units.flatMap(u => u.topics);
    const revised = allTopics.filter(t => t.status === 'revised').length;
    const learning = allTopics.filter(t => t.status === 'learning').length;
    return {
      name: s.name.split(' ').slice(0, 2).join(' '),
      progress: allTopics.length > 0 ? ((revised * 100 + learning * 50) / (allTopics.length * 100)) * 100 : 0,
      color: subjectColorMap[s.color] || '#2563eb',
    };
  });

  const quizTrend = [...quizzes].reverse().map(q => ({
    name: q.date.slice(5),
    score: q.total > 0 ? (q.score / q.total) * 100 : 0,
  }));

  const allTopics = currentSemSubjects.flatMap(s => s.units.flatMap(u => u.topics));
  const revisedCount = allTopics.filter(t => t.status === 'revised').length;
  const learningCount = allTopics.filter(t => t.status === 'learning').length;
  const overallProgress = allTopics.length > 0
    ? Math.round(((revisedCount * 100 + learningCount * 50) / (allTopics.length * 100)) * 100)
    : 0;

  const stats = [
    { label: 'Current Subjects', value: currentSemSubjects.length, icon: BookOpen, color: 'brand', page: 'subjects' as PageKey },
    { label: 'Pending Assignments', value: pendingAssignments.length, icon: ClipboardList, color: 'warning', page: 'assignments' as PageKey },
    { label: 'Upcoming Exams', value: upcomingExams.length, icon: Target, color: 'danger', page: 'exams' as PageKey },
    { label: 'Study Progress', value: `${overallProgress}%`, icon: TrendingUp, color: 'accent', page: 'progress' as PageKey },
  ];

  const statColorMap: Record<string, { bg: string; text: string }> = {
    brand: { bg: 'bg-brand-50', text: 'text-brand-600' },
    warning: { bg: 'bg-warning-50', text: 'text-warning-600' },
    danger: { bg: 'bg-danger-50', text: 'text-danger-600' },
    accent: { bg: 'bg-accent-50', text: 'text-accent-600' },
  };

  const quickActions = [
    { label: 'Upload Answer Script', icon: Upload, page: 'evaluator' as PageKey, color: 'brand' },
    { label: 'Start a Quiz', icon: HelpCircle, page: 'quiz' as PageKey, color: 'accent' },
    { label: 'Add Assignment', icon: ClipboardList, page: 'assignments' as PageKey, color: 'warning' },
    { label: 'View Subjects', icon: BookOpen, page: 'subjects' as PageKey, color: 'danger' },
  ];

  const statusBadge = (status: string) => {
    switch (status) {
      case 'not-started': return <Badge variant="neutral">Not Started</Badge>;
      case 'in-progress': return <Badge variant="warning">In Progress</Badge>;
      case 'submitted': return <Badge variant="info">Submitted</Badge>;
      case 'completed': return <Badge variant="accent">Completed</Badge>;
      default: return <Badge variant="neutral">{status}</Badge>;
    }
  };

  const firstName = profile?.full_name?.split(' ')[0] || 'Student';

  // Study hours calculations
  const now = new Date();
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - now.getDay());
  startOfWeek.setHours(0, 0, 0, 0);
  const weekSessions = sessions.filter(s => new Date(s.date + 'T00:00:00') >= startOfWeek);
  const weekMinutes = weekSessions.reduce((sum, s) => sum + s.minutes, 0);
  const totalMinutes = sessions.reduce((sum, s) => sum + s.minutes, 0);
  const weekHours = (weekMinutes / 60).toFixed(1);
  const totalHours = (totalMinutes / 60).toFixed(1);

  const handleLogStudy = async () => {
    setStudyError(null);
    const mins = parseInt(studyMinutes, 10);
    if (isNaN(mins) || mins <= 0) {
      setStudyError('Please enter a valid number of minutes.');
      return;
    }
    setStudySaving(true);
    const { error } = await addSession({
      subject_id: studySubject || null,
      date: studyDate,
      minutes: mins,
      notes: studyNotes.trim(),
    });
    setStudySaving(false);
    if (error) {
      setStudyError(error);
      return;
    }
    setShowStudyForm(false);
    setStudySubject('');
    setStudyMinutes('60');
    setStudyNotes('');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Welcome banner */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-700 via-brand-600 to-brand-800 p-6 lg:p-8 text-white shadow-glow">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-32 translate-x-32" />
        <div className="absolute bottom-0 right-12 w-32 h-32 bg-white/5 rounded-full translate-y-16" />
        <div className="relative">
          <div className="flex items-center gap-2 mb-2">
            <Badge variant="info" icon={<CalendarClock className="w-3 h-3" />}>
              Academic Year {profile?.academic_year || '2025-2026'}
            </Badge>
          </div>
          <h1 className="text-2xl lg:text-3xl font-extrabold mb-1">Welcome back, {firstName}</h1>
          <p className="text-white/70 text-sm">
            Semester {currentSem} · {profile?.university || 'Your University'}{profile?.roll_no ? ` · Roll No: ${profile.roll_no}` : ''}
          </p>
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          const colors = statColorMap[stat.color];
          return (
            <Card
              key={stat.label}
              hoverable
              onClick={() => onNavigate(stat.page)}
              className="p-5 cursor-pointer group"
            >
              <div className="flex items-start justify-between mb-3">
                <div className={`flex items-center justify-center w-10 h-10 rounded-xl ${colors.bg} ${colors.text}`}>
                  <Icon className="w-5 h-5" />
                </div>
                <ChevronRight className="w-4 h-4 text-ink-300 group-hover:text-ink-500 transition" />
              </div>
              <p className="text-2xl font-extrabold text-ink-800">{stat.value}</p>
              <p className="text-xs text-ink-400 mt-1">{stat.label}</p>
            </Card>
          );
        })}
      </div>

      {/* Study hours summary + log session */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="p-5">
          <div className="flex items-center gap-3 mb-2">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-brand-50 text-brand-600">
              <Timer className="w-5 h-5" />
            </div>
            <div>
              <p className="text-2xl font-extrabold text-ink-800">{weekHours}h</p>
              <p className="text-xs text-ink-400">This week</p>
            </div>
          </div>
        </Card>
        <Card className="p-5">
          <div className="flex items-center gap-3 mb-2">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-accent-50 text-accent-600">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <p className="text-2xl font-extrabold text-ink-800">{totalHours}h</p>
              <p className="text-xs text-ink-400">All time</p>
            </div>
          </div>
        </Card>
        <Card className="p-5 flex flex-col justify-center">
          {!showStudyForm ? (
            <button
              onClick={() => setShowStudyForm(true)}
              className="flex items-center justify-center gap-2 w-full py-2.5 rounded-xl bg-brand-600 text-white text-sm font-semibold hover:bg-brand-700 transition"
            >
              <Plus className="w-4 h-4" />
              Log Study Session
            </button>
          ) : (
            <div className="space-y-2">
              <select
                value={studySubject}
                onChange={e => setStudySubject(e.target.value)}
                className="input-base text-sm"
              >
                <option value="">No specific subject</option>
                {subjects.map(s => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
              <div className="flex gap-2">
                <input
                  type="date"
                  value={studyDate}
                  onChange={e => setStudyDate(e.target.value)}
                  className="input-base text-sm flex-1"
                />
                <input
                  type="number"
                  value={studyMinutes}
                  onChange={e => setStudyMinutes(e.target.value)}
                  min={1}
                  placeholder="Min"
                  className="input-base text-sm w-20"
                />
              </div>
              <input
                type="text"
                value={studyNotes}
                onChange={e => setStudyNotes(e.target.value)}
                placeholder="Notes (optional)"
                className="input-base text-sm"
              />
              {studyError && <p className="text-xs text-danger-600">{studyError}</p>}
              <div className="flex gap-2">
                <button
                  onClick={handleLogStudy}
                  disabled={studySaving}
                  className="flex-1 py-2 rounded-lg bg-brand-600 text-white text-xs font-semibold hover:bg-brand-700 transition disabled:opacity-50"
                >
                  {studySaving ? 'Saving...' : 'Save'}
                </button>
                <button
                  onClick={() => { setShowStudyForm(false); setStudyError(null); }}
                  className="flex-1 py-2 rounded-lg bg-ink-100 text-ink-600 text-xs font-semibold hover:bg-ink-200 transition"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </Card>
      </div>

      {/* Quick actions */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {quickActions.map((action) => {
          const Icon = action.icon;
          const colors = statColorMap[action.color];
          return (
            <button
              key={action.label}
              onClick={() => onNavigate(action.page)}
              className="card-base card-hover p-4 flex items-center gap-3 text-left group cursor-pointer"
            >
              <div className={`flex items-center justify-center w-10 h-10 rounded-xl ${colors.bg} ${colors.text} shrink-0`}>
                <Icon className="w-5 h-5" />
              </div>
              <span className="text-sm font-semibold text-ink-700 group-hover:text-ink-900">{action.label}</span>
            </button>
          );
        })}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Study progress by subject */}
        <Card>
          <CardHeader title="Study Progress by Subject" subtitle={`Semester ${currentSem}`} icon={<TrendingUp className="w-4 h-4" />} />
          <CardBody>
            {studyProgress.length > 0 ? (
              <div className="space-y-4">
                {studyProgress.map((item) => (
                  <div key={item.name}>
                    <div className="flex justify-between mb-1.5">
                      <span className="text-xs font-medium text-ink-600">{item.name}</span>
                      <span className="text-xs font-semibold text-ink-700">{Math.round(item.progress)}%</span>
                    </div>
                    <div className="w-full h-2.5 bg-ink-100 rounded-full overflow-hidden">
                      <div
                        className="h-2.5 rounded-full transition-all duration-500"
                        style={{ width: `${item.progress}%`, backgroundColor: item.color }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-ink-400 text-center py-8">No subjects for this semester yet.</p>
            )}
          </CardBody>
        </Card>

        {/* Quiz score trend */}
        <Card>
          <CardHeader title="Quiz Performance Trend" subtitle="Recent quiz scores (%)" icon={<Award className="w-4 h-4" />} />
          <CardBody>
            {quizTrend.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <AreaChart data={quizTrend} margin={{ top: 5, right: 10, bottom: 0, left: -20 }}>
                  <defs>
                    <linearGradient id="quizGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#10b981" stopOpacity={0.3} />
                      <stop offset="100%" stopColor="#10b981" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#eceef2" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#7b88a1' }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#7b88a1' }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: '12px',
                      border: '1px solid #eceef2',
                      fontSize: '12px',
                      boxShadow: '0 8px 24px rgba(15,18,23,0.08)',
                    }}
                  />
                  <Area type="monotone" dataKey="score" stroke="#10b981" strokeWidth={2} fill="url(#quizGradient)" />
                </AreaChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-sm text-ink-400 text-center py-8">No quiz data yet. Take your first quiz to see progress.</p>
            )}
          </CardBody>
        </Card>
      </div>

      {/* Pending assignments + Upcoming exams */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader
            title="Pending Assignments"
            subtitle={`${pendingAssignments.length} assignments remaining`}
            icon={<ClipboardList className="w-4 h-4" />}
            action={<button onClick={() => onNavigate('assignments')} className="text-xs font-semibold text-brand-600 hover:text-brand-700">View all</button>}
          />
          <CardBody>
            <div className="space-y-3">
              {pendingAssignments.slice(0, 4).map((a) => {
                const subject = subjects.find(s => s.id === a.subject_id);
                const daysLeft = Math.ceil((new Date(a.deadline).getTime() - new Date(today).getTime()) / (1000 * 60 * 60 * 24));
                const overdue = daysLeft < 0;
                return (
                  <div key={a.id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-ink-50 transition cursor-pointer" onClick={() => onNavigate('assignments')}>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-ink-700 truncate">{a.title}</p>
                      <p className="text-xs text-ink-400">{subject?.name || 'No subject'}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {overdue ? (
                        <Badge variant="danger" icon={<AlertCircle className="w-3 h-3" />}>{Math.abs(daysLeft)}d overdue</Badge>
                      ) : (
                        <span className={`text-xs font-medium ${daysLeft <= 3 ? 'text-warning-600' : 'text-ink-400'}`}>{daysLeft}d left</span>
                      )}
                      {statusBadge(a.status)}
                    </div>
                  </div>
                );
              })}
              {pendingAssignments.length === 0 && (
                <p className="text-sm text-ink-400 text-center py-6">All assignments completed.</p>
              )}
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            title="Upcoming Examinations"
            subtitle="Next scheduled exams"
            icon={<Target className="w-4 h-4" />}
            action={<button onClick={() => onNavigate('exams')} className="text-xs font-semibold text-brand-600 hover:text-brand-700">View all</button>}
          />
          <CardBody>
            <div className="space-y-3">
              {upcomingExams.map((e) => {
                const subject = subjects.find(s => s.id === e.subject_id);
                return (
                  <div key={e.id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-ink-50 transition">
                    <div className="flex flex-col items-center justify-center w-12 h-12 rounded-xl bg-brand-50 text-brand-700 shrink-0">
                      <span className="text-xs font-bold">{new Date(e.date + 'T00:00:00').toLocaleDateString('en', { month: 'short' })}</span>
                      <span className="text-lg font-extrabold leading-none">{new Date(e.date + 'T00:00:00').getDate()}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-ink-700 truncate">{e.title}</p>
                      <p className="text-xs text-ink-400">{subject?.name || 'No subject'} · {e.time}</p>
                    </div>
                    <Badge variant="neutral">{e.type}</Badge>
                  </div>
                );
              })}
              {upcomingExams.length === 0 && (
                <p className="text-sm text-ink-400 text-center py-6">No upcoming exams scheduled.</p>
              )}
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Recent evaluations + Recent quiz scores */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader
            title="Recent Evaluation Reports"
            subtitle="AI answer paper evaluations"
            icon={<ScanLine className="w-4 h-4" />}
            action={<button onClick={() => onNavigate('evaluator')} className="text-xs font-semibold text-brand-600 hover:text-brand-700">View all</button>}
          />
          <CardBody>
            <div className="space-y-3">
              {recentEvaluations.map((r) => {
                const subject = subjects.find(s => s.id === r.subject_id);
                const pct = r.total > 0 ? Math.round((Number(r.scored) / Number(r.total)) * 100) : 0;
                return (
                  <div key={r.id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-ink-50 transition cursor-pointer" onClick={() => onNavigate('evaluator')}>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-ink-700 truncate">{r.exam_name}</p>
                      <p className="text-xs text-ink-400">{subject?.name || 'No subject'} · {r.date}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-sm font-bold text-ink-800">{r.scored}/{r.total}</p>
                      <p className={`text-xs font-semibold ${pct >= 70 ? 'text-accent-600' : pct >= 50 ? 'text-warning-600' : 'text-danger-600'}`}>{pct}%</p>
                    </div>
                    {r.status === 'reviewed' ? <CheckCircle2 className="w-4 h-4 text-accent-500 shrink-0" /> : <Clock className="w-4 h-4 text-ink-300 shrink-0" />}
                  </div>
                );
              })}
              {recentEvaluations.length === 0 && (
                <p className="text-sm text-ink-400 text-center py-6">No evaluations yet. Upload your first answer script to get started.</p>
              )}
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            title="Recent Quiz Scores"
            subtitle="Latest quiz attempts"
            icon={<Award className="w-4 h-4" />}
            action={<button onClick={() => onNavigate('quiz')} className="text-xs font-semibold text-brand-600 hover:text-brand-700">View all</button>}
          />
          <CardBody>
            <div className="space-y-3">
              {recentQuizzes.map((q) => {
                const subject = subjects.find(s => s.id === q.subject_id);
                const pct = q.total > 0 ? Math.round((q.score / q.total) * 100) : 0;
                return (
                  <div key={q.id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-ink-50 transition">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-ink-700 truncate">{q.topic || 'Quiz'}</p>
                      <p className="text-xs text-ink-400">{subject?.name || 'No subject'} · {q.date}</p>
                    </div>
                    <Badge variant={q.difficulty === 'easy' ? 'accent' : q.difficulty === 'medium' ? 'warning' : 'danger'}>{q.difficulty}</Badge>
                    <div className="text-right shrink-0">
                      <p className="text-sm font-bold text-ink-800">{q.score}/{q.total}</p>
                      <p className={`text-xs font-semibold ${pct >= 70 ? 'text-accent-600' : pct >= 50 ? 'text-warning-600' : 'text-danger-600'}`}>{pct}%</p>
                    </div>
                  </div>
                );
              })}
              {recentQuizzes.length === 0 && (
                <p className="text-sm text-ink-400 text-center py-6">No quizzes taken yet. Start a quiz to see your scores here.</p>
              )}
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Overall semester progress */}
      {allTopics.length > 0 && (
        <Card>
          <CardHeader title={`Semester ${currentSem} Overall Progress`} subtitle="Across all current subjects" icon={<TrendingUp className="w-4 h-4" />} />
          <CardBody>
            <div className="flex items-center gap-6">
              <div className="flex flex-col items-center justify-center w-24 h-24 rounded-full border-4 border-ink-100 shrink-0">
                <span className="text-2xl font-extrabold text-ink-800">{overallProgress}%</span>
                <span className="text-[10px] text-ink-400">Complete</span>
              </div>
              <div className="flex-1">
                <div className="grid grid-cols-3 gap-4 mb-4">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <CheckCircle2 className="w-4 h-4 text-accent-500" />
                      <span className="text-xs text-ink-400">Revised</span>
                    </div>
                    <p className="text-lg font-bold text-ink-800">{revisedCount}</p>
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Clock className="w-4 h-4 text-warning-500" />
                      <span className="text-xs text-ink-400">Learning</span>
                    </div>
                    <p className="text-lg font-bold text-ink-800">{learningCount}</p>
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <AlertCircle className="w-4 h-4 text-ink-300" />
                      <span className="text-xs text-ink-400">Not Started</span>
                    </div>
                    <p className="text-lg font-bold text-ink-800">{allTopics.length - revisedCount - learningCount}</p>
                  </div>
                </div>
                <ProgressBar value={overallProgress} variant="brand" size="lg" />
              </div>
            </div>
          </CardBody>
        </Card>
      )}
    </div>
  );
}
