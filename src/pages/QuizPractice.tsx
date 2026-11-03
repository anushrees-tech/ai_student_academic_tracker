import { useState, useEffect, useRef } from 'react';
import { HelpCircle, Clock, Award, Play, ChevronRight, CheckCircle2, XCircle, Wand2, Sparkles, Timer, FolderOpen } from 'lucide-react';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { EmptyState, LoadingState } from '@/components/ui/EmptyState';
import { useSubjects, useQuizAttempts } from '@/lib/hooks';
import { useAuth } from '@/lib/auth';
import { getQuestionsForSubject, type QuizQuestion } from '@/lib/quizBank';
import { takePendingQuiz } from '@/lib/quizStore';
import type { PageKey } from '@/components/layout/nav-config';

type QuizPhase = 'setup' | 'active' | 'results';

interface QuizPracticeProps {
  onNavigate: (page: PageKey) => void;
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export function QuizPractice({ onNavigate }: QuizPracticeProps) {
  const { profile } = useAuth();
  const { subjects, loading: subjectsLoading } = useSubjects();
  const { quizzes, loading: quizzesLoading, addQuiz } = useQuizAttempts();
  const [phase, setPhase] = useState<QuizPhase>('setup');
  const [config, setConfig] = useState({
    semester: profile?.current_semester || 5,
    subjectId: '',
    difficulty: 'medium' as 'easy' | 'medium' | 'hard',
    numQuestions: 5,
    timed: false,
  });
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [generatedSource, setGeneratedSource] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const loading = subjectsLoading || quizzesLoading;

  // Check for pending generated quiz on mount (must run as effect, not during render)
  useEffect(() => {
    if (loading) return;
    const pending = takePendingQuiz();
    if (pending && phase === 'setup' && questions.length === 0) {
      setQuestions(pending.questions);
      setGeneratedSource(pending.sourceTitle);
      setPhase('active');
      setCurrentQ(0);
      setAnswers({});
      if (config.timed) {
        setTimeLeft(pending.questions.length * 60);
      }
    }
  }, [loading]); // eslint-disable-line react-hooks/exhaustive-deps

  // Timer effect
  useEffect(() => {
    if (phase === 'active' && config.timed && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            if (timerRef.current) clearInterval(timerRef.current);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
      return () => {
        if (timerRef.current) clearInterval(timerRef.current);
      };
    }
  }, [phase, config.timed, timeLeft === 0]); // eslint-disable-line react-hooks/exhaustive-deps

  // Auto-submit when time runs out
  useEffect(() => {
    if (phase === 'active' && config.timed && timeLeft === 0 && questions.length > 0) {
      finishQuiz();
    }
  }, [timeLeft]); // eslint-disable-line react-hooks/exhaustive-deps

  if (loading) return <LoadingState message="Loading quiz practice..." />;

  const currentSemesterSubjects = subjects.filter(s => s.semester === config.semester);

  const startQuiz = () => {
    const subject = subjects.find(s => s.id === config.subjectId);
    if (!subject) return;
    const qs = getQuestionsForSubject(subject.name, config.numQuestions, config.difficulty);
    setQuestions(qs);
    setGeneratedSource(null);
    setPhase('active');
    setCurrentQ(0);
    setAnswers({});
    if (config.timed) {
      setTimeLeft(config.numQuestions * 60);
    }
  };

  const selectAnswer = (qIdx: number, aIdx: number) => {
    setAnswers({ ...answers, [qIdx]: aIdx });
  };

  const finishQuiz = async () => {
    if (timerRef.current) clearInterval(timerRef.current);
    const correct = Object.entries(answers).filter(([qIdx, aIdx]) => {
      return questions[Number(qIdx)]?.correct === aIdx;
    }).length;
    const subject = subjects.find(s => s.id === config.subjectId);
    await addQuiz({
      subject_id: config.subjectId || null,
      topic: generatedSource || subject?.name || 'General',
      difficulty: config.difficulty,
      score: correct,
      total: questions.length,
      date: new Date().toISOString().slice(0, 10),
    });
    setPhase('results');
  };

  const resetToSetup = () => {
    setPhase('setup');
    setQuestions([]);
    setGeneratedSource(null);
    setAnswers({});
    setCurrentQ(0);
    setTimeLeft(0);
  };

  if (phase === 'setup') {
    return (
      <div className="space-y-6 animate-fade-in">
        <div>
          <h2 className="text-lg font-extrabold text-ink-800">Quiz Practice</h2>
          <p className="text-sm text-ink-400">Take subject-specific quizzes or auto-generated quizzes from your notes</p>
        </div>

        <Card>
          <CardHeader title="Quiz Settings" subtitle="Choose your subject and difficulty" icon={<HelpCircle className="w-4 h-4" />} />
          <CardBody>
            <div className="space-y-4">
              <div>
                <label className="text-xs font-medium text-ink-500 mb-1.5 block">Semester</label>
                <select value={config.semester} onChange={e => setConfig({ ...config, semester: Number(e.target.value), subjectId: '' })} className="input-base">
                  {[1,2,3,4,5,6].map(s => <option key={s} value={s}>Semester {s}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-ink-500 mb-1.5 block">Subject</label>
                <select value={config.subjectId} onChange={e => setConfig({ ...config, subjectId: e.target.value })} className="input-base">
                  <option value="">Select a subject</option>
                  {currentSemesterSubjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div>
                <label className="text-xs font-medium text-ink-500 mb-1.5 block">Difficulty</label>
                <div className="flex gap-2">
                  {(['easy', 'medium', 'hard'] as const).map(d => (
                    <button key={d} onClick={() => setConfig({ ...config, difficulty: d })}
                      className={`flex-1 py-2.5 rounded-xl text-sm font-semibold capitalize transition ${
                        config.difficulty === d ? d === 'easy' ? 'bg-accent-600 text-white' : d === 'medium' ? 'bg-warning-500 text-white' : 'bg-danger-600 text-white' : 'bg-white text-ink-500 border border-ink-200'
                      }`}>{d}</button>
                  ))}
                </div>
              </div>
              <div>
                <label className="text-xs font-medium text-ink-500 mb-1.5 block">Number of Questions</label>
                <div className="flex gap-2">
                  {[5, 10, 15, 20].map(n => (
                    <button key={n} onClick={() => setConfig({ ...config, numQuestions: n })}
                      className={`flex-1 py-2.5 rounded-xl text-sm font-semibold transition ${
                        config.numQuestions === n ? 'bg-brand-600 text-white' : 'bg-white text-ink-500 border border-ink-200'
                      }`}>{n}</button>
                  ))}
                </div>
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl bg-ink-50">
                <div className="flex items-center gap-2"><Clock className="w-4 h-4 text-ink-400" /><span className="text-sm font-medium text-ink-600">Timed Mode</span></div>
                <button onClick={() => setConfig({ ...config, timed: !config.timed })} className={`w-11 h-6 rounded-full transition ${config.timed ? 'bg-brand-600' : 'bg-ink-200'} relative`}>
                  <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition ${config.timed ? 'left-5' : 'left-0.5'}`} />
                </button>
              </div>
              {config.timed && (
                <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-brand-50 text-brand-700 text-sm">
                  <Timer className="w-4 h-4" />
                  <span>You'll get {config.numQuestions} minute{config.numQuestions > 1 ? 's' : ''} to complete the quiz.</span>
                </div>
              )}
            </div>
          </CardBody>
        </Card>

        <div className="flex justify-center">
          <Button size="lg" icon={<Play className="w-5 h-5" />} onClick={startQuiz} disabled={!config.subjectId}>Start Quiz</Button>
        </div>

        {/* AI quiz generation hint */}
        <Card className="p-5">
          <div className="flex items-start gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-accent-50 text-accent-600 shrink-0">
              <Wand2 className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <p className="text-sm font-bold text-ink-700">Generate Quizzes from Your Notes</p>
              <p className="text-xs text-ink-400 mt-1">Upload a PDF in Study Notes, open it, and click "Generate Quiz" to automatically create practice questions from the content.</p>
              <Button size="sm" variant="secondary" className="mt-3" onClick={() => onNavigate('notes')} icon={<FolderOpen className="w-4 h-4" />}>Go to Study Notes</Button>
            </div>
          </div>
        </Card>

        <Card>
          <CardHeader title="Recent Quiz Attempts" subtitle="Your quiz history" icon={<Award className="w-4 h-4" />} />
          <CardBody>
            {quizzes.length > 0 ? (
              <div className="space-y-2">
                {quizzes.slice(0, 10).map(q => {
                  const subject = subjects.find(s => s.id === q.subject_id);
                  const pct = q.total > 0 ? Math.round((q.score / q.total) * 100) : 0;
                  const isGenerated = !subjects.find(s => s.id === q.subject_id) && q.topic !== 'General';
                  return (
                    <div key={q.id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-ink-50 transition">
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-ink-700 truncate">{q.topic || 'Quiz'}</p>
                        <p className="text-xs text-ink-400">{subject?.name || 'No subject'} · {q.date}</p>
                      </div>
                      {isGenerated && <Badge variant="accent"><Sparkles className="w-3 h-3" /> AI</Badge>}
                      <Badge variant={q.difficulty === 'easy' ? 'accent' : q.difficulty === 'medium' ? 'warning' : 'danger'}>{q.difficulty}</Badge>
                      <div className="text-right"><p className="text-sm font-bold text-ink-800">{q.score}/{q.total}</p><p className={`text-xs font-semibold ${pct >= 70 ? 'text-accent-600' : pct >= 50 ? 'text-warning-600' : 'text-danger-600'}`}>{pct}%</p></div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <EmptyState title="No quiz attempts yet" message="Take your first quiz or generate one from your notes." />
            )}
          </CardBody>
        </Card>
      </div>
    );
  }

  if (phase === 'active' && questions.length > 0) {
    const q = questions[currentQ];
    const isLast = currentQ === questions.length - 1;
    const timeWarning = config.timed && timeLeft <= 30 && timeLeft > 0;
    const timeCritical = config.timed && timeLeft <= 10 && timeLeft > 0;
    return (
      <div className="space-y-6 animate-fade-in max-w-2xl mx-auto">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Badge variant="brand">Question {currentQ + 1} of {questions.length}</Badge>
            {generatedSource && <Badge variant="accent"><Sparkles className="w-3 h-3" /> From: {generatedSource}</Badge>}
          </div>
          {config.timed && (
            <div className={`flex items-center gap-2 font-bold tabular-nums transition ${
              timeCritical ? 'text-danger-600 scale-110' : timeWarning ? 'text-warning-600' : 'text-ink-600'
            }`}>
              <Clock className="w-4 h-4" />
              <span className="text-lg">{formatTime(timeLeft)}</span>
            </div>
          )}
        </div>
        <ProgressBar value={currentQ + 1} max={questions.length} variant="brand" size="md" />
        {config.timed && timeCritical && (
          <div className="text-center text-xs font-bold text-danger-600 animate-pulse">Time is almost up!</div>
        )}
        <Card>
          <CardBody>
            <h3 className="text-lg font-bold text-ink-800 mb-6 whitespace-pre-line">{q.q}</h3>
            <div className="space-y-3">
              {q.options.map((opt, i) => (
                <button key={i} onClick={() => selectAnswer(currentQ, i)}
                  className={`w-full flex items-center gap-3 p-4 rounded-xl border-2 transition text-left ${
                    answers[currentQ] === i ? 'border-brand-500 bg-brand-50' : 'border-ink-100 hover:border-ink-200 hover:bg-ink-50'
                  }`}>
                  <span className={`flex items-center justify-center w-8 h-8 rounded-lg text-sm font-bold shrink-0 ${
                    answers[currentQ] === i ? 'bg-brand-600 text-white' : 'bg-ink-100 text-ink-500'
                  }`}>{String.fromCharCode(65 + i)}</span>
                  <span className="text-sm text-ink-700">{opt}</span>
                </button>
              ))}
            </div>
          </CardBody>
        </Card>
        <div className="flex justify-between">
          <Button variant="ghost" onClick={() => setCurrentQ(Math.max(0, currentQ - 1))} disabled={currentQ === 0}>Previous</Button>
          {isLast ? <Button variant="success" onClick={finishQuiz}>Submit Quiz</Button> : <Button onClick={() => setCurrentQ(currentQ + 1)} disabled={answers[currentQ] === undefined}>Next <ChevronRight className="w-4 h-4" /></Button>}
        </div>
      </div>
    );
  }

  // Results
  if (phase === 'results' && questions.length > 0) {
    const correct = Object.entries(answers).filter(([qIdx, aIdx]) => {
      return questions[Number(qIdx)]?.correct === aIdx;
    }).length;
    const pct = Math.round((correct / questions.length) * 100);
    const subject = subjects.find(s => s.id === config.subjectId);

    return (
      <div className="space-y-6 animate-fade-in max-w-2xl mx-auto">
        <Card className="p-8 text-center">
          <div className={`flex items-center justify-center w-20 h-20 rounded-full mx-auto mb-4 ${pct >= 70 ? 'bg-accent-50' : pct >= 50 ? 'bg-warning-50' : 'bg-danger-50'}`}>
            <Award className={`w-10 h-10 ${pct >= 70 ? 'text-accent-500' : pct >= 50 ? 'text-warning-500' : 'text-danger-500'}`} />
          </div>
          <h2 className="text-2xl font-extrabold text-ink-800 mb-1">{correct}/{questions.length}</h2>
          <p className={`text-3xl font-extrabold mb-2 ${pct >= 70 ? 'text-accent-600' : pct >= 50 ? 'text-warning-600' : 'text-danger-600'}`}>{pct}%</p>
          <p className="text-sm text-ink-400">
            {generatedSource ? `From: ${generatedSource}` : (subject?.name || 'General')} · {config.difficulty} difficulty
          </p>
        </Card>

        <Card>
          <CardHeader title="Question Review" subtitle="See correct answers and explanations" icon={<HelpCircle className="w-4 h-4" />} />
          <CardBody>
            <div className="space-y-3">
              {questions.map((q, i) => {
                const userAns = answers[i];
                const isCorrect = userAns === q.correct;
                return (
                  <div key={i} className="p-4 rounded-xl border border-ink-100">
                    <div className="flex items-start gap-3 mb-2">
                      {isCorrect ? <CheckCircle2 className="w-5 h-5 text-accent-500 shrink-0 mt-0.5" /> : <XCircle className="w-5 h-5 text-danger-500 shrink-0 mt-0.5" />}
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-ink-800 mb-1 whitespace-pre-line">{i + 1}. {q.q}</p>
                        <p className="text-xs text-ink-400">Your answer: {userAns !== undefined ? q.options[userAns] : 'Not answered'}</p>
                        {!isCorrect && <p className="text-xs text-accent-600 mt-1">Correct answer: {q.options[q.correct]}</p>}
                        <p className="text-xs text-ink-500 mt-1.5 italic">{q.explanation}</p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardBody>
        </Card>

        <div className="flex justify-center gap-3 flex-wrap">
          <Button variant="secondary" onClick={resetToSetup}>Back to Quiz Setup</Button>
          {generatedSource ? (
            <Button onClick={() => onNavigate('notes')} icon={<FolderOpen className="w-4 h-4" />}>Back to Notes</Button>
          ) : (
            <Button onClick={() => { setPhase('active'); setCurrentQ(0); setAnswers({}); if (config.timed) setTimeLeft(config.numQuestions * 60); }}>Retake Quiz</Button>
          )}
        </div>
      </div>
    );
  }

  return null;
}
