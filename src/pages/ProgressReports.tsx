import { TrendingUp, Award, Target, BookOpen, Clock, Download } from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { LoadingState } from '@/components/ui/EmptyState';
import { useAuth } from '@/lib/auth';
import {
  useSubjects,
  useAssessmentMarks,
  useQuizAttempts,
  useStudySessions,
} from '@/lib/hooks';

export function ProgressReports() {
  const { profile } = useAuth();
  const { subjects, loading: sLoading } = useSubjects();
  const { marks, loading: mLoading } = useAssessmentMarks();
  const { quizzes, loading: qLoading } = useQuizAttempts();
  const { sessions, loading: ssLoading } = useStudySessions();

  const loading = sLoading || mLoading || qLoading || ssLoading;
  if (loading) return <LoadingState message="Loading progress reports..." />;

  const currentSem = profile?.current_semester || 5;

  // Subject performance
  const subjectPerformance = subjects
    .filter(s => s.status !== 'upcoming')
    .map(s => {
      const subjectMarks = marks.filter(m => m.subject_id === s.id);
      const scored = subjectMarks.reduce((sum, m) => sum + Number(m.scored), 0);
      const max = subjectMarks.reduce((sum, m) => sum + Number(m.max), 0);
      return {
        name: s.name.split(' ').slice(0, 2).join(' '),
        percentage: max > 0 ? Math.round((scored / max) * 100) : 0,
      };
    });

  // Quiz trend
  const quizTrend = [...quizzes].reverse().map((q, i) => ({
    attempt: `Q${i + 1}`,
    score: q.total > 0 ? Math.round((q.score / q.total) * 100) : 0,
  }));

  // Study hours distribution by subject
  const studyBySubject = subjects
    .filter(s => s.semester === currentSem)
    .map(s => {
      const subjectSessions = sessions.filter(ss => ss.subject_id === s.id);
      const totalMinutes = subjectSessions.reduce((sum, ss) => sum + ss.minutes, 0);
      return { name: s.name.split(' ').slice(0, 2).join(' '), hours: Math.round(totalMinutes / 60 * 10) / 10 };
    })
    .filter(d => d.hours > 0);

  // Total study hours
  const totalMinutes = sessions.reduce((sum, s) => sum + s.minutes, 0);
  const totalHours = Math.round(totalMinutes / 60 * 10) / 10;

  // This week's study hours
  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);
  const weekSessions = sessions.filter(s => new Date(s.date) >= weekAgo);
  const weekMinutes = weekSessions.reduce((sum, s) => sum + s.minutes, 0);
  const weekHours = Math.round(weekMinutes / 60 * 10) / 10;

  const pieColors = ['#2563eb', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

  // Overall stats
  const totalAssessments = marks.length;
  const scoredSubjects = subjectPerformance.filter(p => p.percentage > 0);
  const avgScore = scoredSubjects.length > 0
    ? Math.round(scoredSubjects.reduce((s, p) => s + p.percentage, 0) / scoredSubjects.length)
    : 0;
  const totalQuizzes = quizzes.length;
  const quizAvg = quizzes.length > 0
    ? Math.round(quizzes.reduce((s, q) => s + (q.total > 0 ? (q.score / q.total) * 100 : 0), 0) / quizzes.length)
    : 0;

  const weakSubjects = subjectPerformance.filter(p => p.percentage < 60 && p.percentage > 0);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-extrabold text-ink-800">Progress & Reports</h2>
          <p className="text-sm text-ink-400">Analyze your academic performance and study habits</p>
        </div>
        <Button variant="secondary" size="sm" icon={<Download className="w-4 h-4" />}>Download Report</Button>
      </div>

      {/* Overview stats */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <Card className="p-5">
          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-brand-50 text-brand-600 mb-2"><Award className="w-5 h-5" /></div>
          <p className="text-2xl font-extrabold text-ink-800">{avgScore}%</p>
          <p className="text-xs text-ink-400">Avg Assessment</p>
        </Card>
        <Card className="p-5">
          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-accent-50 text-accent-600 mb-2"><Target className="w-5 h-5" /></div>
          <p className="text-2xl font-extrabold text-ink-800">{quizAvg}%</p>
          <p className="text-xs text-ink-400">Avg Quiz</p>
        </Card>
        <Card className="p-5">
          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-warning-50 text-warning-600 mb-2"><BookOpen className="w-5 h-5" /></div>
          <p className="text-2xl font-extrabold text-ink-800">{totalAssessments}</p>
          <p className="text-xs text-ink-400">Assessments</p>
        </Card>
        <Card className="p-5">
          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-danger-50 text-danger-600 mb-2"><TrendingUp className="w-5 h-5" /></div>
          <p className="text-2xl font-extrabold text-ink-800">{totalQuizzes}</p>
          <p className="text-xs text-ink-400">Quiz Attempts</p>
        </Card>
        <Card className="p-5">
          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-brand-50 text-brand-600 mb-2"><Clock className="w-5 h-5" /></div>
          <p className="text-2xl font-extrabold text-ink-800">{totalHours}h</p>
          <p className="text-xs text-ink-400">Total Study ({weekHours}h this week)</p>
        </Card>
      </div>

      {/* Subject performance bar chart */}
      {subjectPerformance.length > 0 && (
        <Card>
          <CardHeader title="Subject-wise Performance" subtitle="Percentage scores across all subjects" icon={<BarChart className="w-4 h-4" />} />
          <CardBody>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={subjectPerformance} margin={{ top: 5, right: 10, bottom: 5, left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#eceef2" vertical={false} />
                <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#7b88a1' }} axisLine={false} tickLine={false} angle={-15} height={50} textAnchor="end" />
                <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#7b88a1' }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #eceef2', fontSize: '12px', boxShadow: '0 8px 24px rgba(15,18,23,0.08)' }} />
                <Bar dataKey="percentage" radius={[6, 6, 0, 0]}>
                  {subjectPerformance.map((entry, i) => (
                    <Cell key={i} fill={entry.percentage >= 70 ? '#10b981' : entry.percentage >= 50 ? '#f59e0b' : '#ef4444'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardBody>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Quiz score trend */}
        {quizTrend.length > 0 && (
          <Card>
            <CardHeader title="Quiz Score Trend" subtitle="Performance over time" icon={<TrendingUp className="w-4 h-4" />} />
            <CardBody>
              <ResponsiveContainer width="100%" height={240}>
                <LineChart data={quizTrend} margin={{ top: 5, right: 10, bottom: 5, left: -20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#eceef2" vertical={false} />
                  <XAxis dataKey="attempt" tick={{ fontSize: 10, fill: '#7b88a1' }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fontSize: 10, fill: '#7b88a1' }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #eceef2', fontSize: '12px' }} />
                  <Line type="monotone" dataKey="score" stroke="#2563eb" strokeWidth={2} dot={{ r: 4, fill: '#2563eb' }} />
                </LineChart>
              </ResponsiveContainer>
            </CardBody>
          </Card>
        )}

        {/* Study hours distribution */}
        {studyBySubject.length > 0 && (
          <Card>
            <CardHeader title="Study Hours by Subject" subtitle={`Semester ${currentSem} — total ${totalHours}h`} icon={<Clock className="w-4 h-4" />} />
            <CardBody>
              <ResponsiveContainer width="100%" height={240}>
                <PieChart>
                  <Pie data={studyBySubject} dataKey="hours" nameKey="name" cx="50%" cy="50%" outerRadius={80} innerRadius={40} paddingAngle={2}>
                    {studyBySubject.map((_, i) => (<Cell key={i} fill={pieColors[i % pieColors.length]} />))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: '12px', border: '1px solid #eceef2', fontSize: '12px' }} />
                  <Legend wrapperStyle={{ fontSize: '10px' }} />
                </PieChart>
              </ResponsiveContainer>
            </CardBody>
          </Card>
        )}
      </div>

      {/* Weak subjects */}
      {weakSubjects.length > 0 && (
        <Card>
          <CardHeader title="Subjects Needing Attention" subtitle="Below 60% average — focus your revision here" icon={<Target className="w-4 h-4" />} />
          <CardBody>
            <div className="space-y-3">
              {weakSubjects.map(s => (
                <div key={s.name} className="flex items-center gap-3">
                  <span className="text-sm font-medium text-ink-600 w-32 truncate">{s.name}</span>
                  <div className="flex-1"><ProgressBar value={s.percentage} variant="danger" size="md" showLabel /></div>
                </div>
              ))}
            </div>
          </CardBody>
        </Card>
      )}

      {/* Recent study sessions */}
      {sessions.length > 0 && (
        <Card>
          <CardHeader title="Recent Study Sessions" subtitle={`${sessions.length} sessions logged`} icon={<Clock className="w-4 h-4" />} />
          <CardBody>
            <div className="space-y-2">
              {sessions.slice(0, 8).map(s => {
                const subject = subjects.find(sub => sub.id === s.subject_id);
                return (
                  <div key={s.id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-ink-50 transition">
                    <Clock className="w-4 h-4 text-ink-400" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-ink-700">{subject?.name || 'General Study'}</p>
                      {s.notes && <p className="text-xs text-ink-400 truncate">{s.notes}</p>}
                    </div>
                    <span className="text-sm font-bold text-brand-600">{Math.round(s.minutes / 60 * 10) / 10}h</span>
                    <span className="text-xs text-ink-400">{s.date}</span>
                  </div>
                );
              })}
            </div>
          </CardBody>
        </Card>
      )}
    </div>
  );
}
