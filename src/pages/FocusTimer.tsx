import { useState, useEffect, useRef, useCallback } from 'react';
import {
  Timer,
  Play,
  Pause,
  RotateCcw,
  SkipForward,
  Coffee,
  Brain,
  Flame,
  Target,
  CheckCircle2,
  Settings as SettingsIcon,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { useSubjects, useStudySessions } from '@/lib/hooks';

type TimerMode = 'focus' | 'break';
type TimerState = 'idle' | 'running' | 'paused';

interface Preset {
  focus: number;
  break: number;
  label: string;
}

const PRESETS: Preset[] = [
  { focus: 25, break: 5, label: 'Classic' },
  { focus: 50, break: 10, label: 'Deep Work' },
  { focus: 15, break: 3, label: 'Quick Sprint' },
  { focus: 90, break: 20, label: 'Marathon' },
];

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

export function FocusTimer() {
  const { subjects, loading: subjectsLoading } = useSubjects();
  const { sessions, addSession, loading: sessionsLoading } = useStudySessions();

  const [preset, setPreset] = useState<Preset>(PRESETS[0]);
  const [mode, setMode] = useState<TimerMode>('focus');
  const [state, setState] = useState<TimerState>('idle');
  const [timeLeft, setTimeLeft] = useState(PRESETS[0].focus * 60);
  const [focusSubject, setFocusSubject] = useState('');
  const [completedFocusSessions, setCompletedFocusSessions] = useState(0);
  const [dailyGoalMinutes, setDailyGoalMinutes] = useState(120);
  const [showSettings, setShowSettings] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [sessionNote, setSessionNote] = useState('');
  const [autoLog, setAutoLog] = useState(true);

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const modeRef = useRef(mode);
  const focusSubjectRef = useRef(focusSubject);
  const presetRef = useRef(preset);
  const sessionNoteRef = useRef(sessionNote);
  const autoLogRef = useRef(autoLog);
  modeRef.current = mode;
  focusSubjectRef.current = focusSubject;
  presetRef.current = preset;
  sessionNoteRef.current = sessionNote;
  autoLogRef.current = autoLog;

  const totalDuration = (mode === 'focus' ? preset.focus : preset.break) * 60;
  const progress = ((totalDuration - timeLeft) / totalDuration) * 100;

  const playBeep = useCallback(() => {
    if (!soundEnabled) return;
    try {
      const ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
      const oscillator = ctx.createOscillator();
      const gainNode = ctx.createGain();
      oscillator.connect(gainNode);
      gainNode.connect(ctx.destination);
      oscillator.frequency.value = mode === 'focus' ? 800 : 600;
      oscillator.type = 'sine';
      gainNode.gain.setValueAtTime(0.3, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
      oscillator.start(ctx.currentTime);
      oscillator.stop(ctx.currentTime + 0.5);
    } catch {
      // Audio not available
    }
  }, [soundEnabled, mode]);

  const logFocusSession = useCallback(async (minutes: number) => {
    if (!autoLogRef.current || minutes < 1) return;
    await addSession({
      subject_id: focusSubjectRef.current || null,
      date: new Date().toISOString().slice(0, 10),
      minutes,
      notes: sessionNoteRef.current.trim() || `Focus session (${presetRef.current.label})`,
    });
  }, [addSession]);

  const handleTimerComplete = useCallback(() => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    playBeep();

    if (modeRef.current === 'focus') {
      logFocusSession(presetRef.current.focus);
      setCompletedFocusSessions((c) => c + 1);
      setMode('break');
      setTimeLeft(presetRef.current.break * 60);
    } else {
      setMode('focus');
      setTimeLeft(presetRef.current.focus * 60);
    }
    setState('idle');
  }, [playBeep, logFocusSession]);

  // Timer tick
  useEffect(() => {
    if (state !== 'running') {
      if (intervalRef.current) clearInterval(intervalRef.current);
      return;
    }

    intervalRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [state]);

  // Handle completion
  useEffect(() => {
    if (state === 'running' && timeLeft === 0) {
      handleTimerComplete();
    }
  }, [timeLeft, state, handleTimerComplete]);

  // Update page title with timer
  useEffect(() => {
    const original = document.title;
    if (state === 'running') {
      const emoji = mode === 'focus' ? 'Focus' : 'Break';
      document.title = `${formatTime(timeLeft)} - ${emoji} | StudyHub`;
    } else {
      document.title = original;
    }
    return () => { document.title = original; };
  }, [timeLeft, state, mode]);

  const handleStart = () => setState('running');
  const handlePause = () => setState('paused');
  const handleReset = () => {
    setState('idle');
    setTimeLeft(mode === 'focus' ? preset.focus * 60 : preset.break * 60);
  };

  const handleSkip = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    if (mode === 'focus' && state === 'running') {
      const elapsed = totalDuration - timeLeft;
      const elapsedMinutes = Math.round(elapsed / 60);
      if (elapsedMinutes >= 1) {
        logFocusSession(elapsedMinutes);
        setCompletedFocusSessions((c) => c + 1);
      }
    }
    setMode((m) => {
      const next: TimerMode = m === 'focus' ? 'break' : 'focus';
      setTimeLeft(next === 'focus' ? preset.focus * 60 : preset.break * 60);
      return next;
    });
    setState('idle');
  };

  const switchPreset = (p: Preset) => {
    setPreset(p);
    setMode('focus');
    setTimeLeft(p.focus * 60);
    setState('idle');
  };

  const switchMode = (m: TimerMode) => {
    if (state === 'running') return;
    setMode(m);
    setTimeLeft(m === 'focus' ? preset.focus * 60 : preset.break * 60);
  };

  if (subjectsLoading || sessionsLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-600" />
      </div>
    );
  }

  // Daily stats
  const today = new Date().toISOString().slice(0, 10);
  const todaySessions = sessions.filter((s) => s.date === today);
  const todayMinutes = todaySessions.reduce((sum, s) => sum + s.minutes, 0);
  const dailyProgress = Math.min(100, (todayMinutes / dailyGoalMinutes) * 100);

  // Streak calculation
  const sessionDates = new Set(sessions.map((s) => s.date));
  let streak = 0;
  const checkDate = new Date();
  // If no session today, start from yesterday
  if (!sessionDates.has(checkDate.toISOString().slice(0, 10))) {
    checkDate.setDate(checkDate.getDate() - 1);
  }
  while (sessionDates.has(checkDate.toISOString().slice(0, 10))) {
    streak++;
    checkDate.setDate(checkDate.getDate() - 1);
  }

  // Week data
  const now = new Date();
  const startOfWeek = new Date(now);
  startOfWeek.setDate(now.getDate() - now.getDay());
  startOfWeek.setHours(0, 0, 0, 0);
  const weekSessions = sessions.filter((s) => new Date(s.date + 'T00:00:00') >= startOfWeek);
  const weekMinutes = weekSessions.reduce((sum, s) => sum + s.minutes, 0);

  const isFocus = mode === 'focus';
  const accentColor = isFocus ? 'brand' : 'accent';
  const ringColor = isFocus ? 'text-brand-600' : 'text-accent-600';
  const bgGradient = isFocus
    ? 'from-brand-600 to-brand-800'
    : 'from-accent-500 to-accent-700';

  return (
    <div className="space-y-6 animate-fade-in max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-ink-800">Focus Timer</h2>
          <p className="text-sm text-ink-400">Stay focused with Pomodoro-style study sessions</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className="flex items-center justify-center w-10 h-10 rounded-xl bg-white border border-ink-200 text-ink-500 hover:bg-ink-50 transition"
            title={soundEnabled ? 'Mute notifications' : 'Unmute notifications'}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
          <button
            onClick={() => setShowSettings(!showSettings)}
            className="flex items-center justify-center w-10 h-10 rounded-xl bg-white border border-ink-200 text-ink-500 hover:bg-ink-50 transition"
            title="Settings"
          >
            <SettingsIcon className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-brand-50 text-brand-600">
              <Target className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xl font-extrabold text-ink-800">{Math.floor(todayMinutes / 60)}h {todayMinutes % 60}m</p>
              <p className="text-xs text-ink-400">Today</p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-accent-50 text-accent-600">
              <Flame className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xl font-extrabold text-ink-800">{streak}</p>
              <p className="text-xs text-ink-400">Day streak</p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-warning-50 text-warning-600">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xl font-extrabold text-ink-800">{completedFocusSessions}</p>
              <p className="text-xs text-ink-400">Sessions today</p>
            </div>
          </div>
        </Card>
        <Card className="p-4">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-danger-50 text-danger-600">
              <Timer className="w-5 h-5" />
            </div>
            <div>
              <p className="text-xl font-extrabold text-ink-800">{Math.floor(weekMinutes / 60)}h {weekMinutes % 60}m</p>
              <p className="text-xs text-ink-400">This week</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Settings panel */}
      {showSettings && (
        <Card>
          <CardHeader title="Timer Settings" subtitle="Customize your focus session" icon={<SettingsIcon className="w-4 h-4" />} />
          <CardBody>
            <div className="space-y-4">
              <div>
                <label className="text-xs font-medium text-ink-500 mb-1.5 block">Daily Study Goal (minutes)</label>
                <div className="flex gap-2 flex-wrap">
                  {[60, 120, 180, 240, 360].map((m) => (
                    <button
                      key={m}
                      onClick={() => setDailyGoalMinutes(m)}
                      className={`px-3 py-2 rounded-lg text-sm font-semibold transition ${
                        dailyGoalMinutes === m ? 'bg-brand-600 text-white' : 'bg-white text-ink-500 border border-ink-200'
                      }`}
                    >
                      {m < 60 ? `${m}m` : `${m / 60}h`}
                    </button>
                  ))}
                </div>
              </div>
              <div className="flex items-center justify-between p-3 rounded-xl bg-ink-50">
                <div>
                  <p className="text-sm font-medium text-ink-600">Auto-log sessions</p>
                  <p className="text-xs text-ink-400">Automatically save completed focus sessions</p>
                </div>
                <button
                  onClick={() => setAutoLog(!autoLog)}
                  className={`w-11 h-6 rounded-full transition relative ${autoLog ? 'bg-brand-600' : 'bg-ink-200'}`}
                >
                  <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition ${autoLog ? 'left-5' : 'left-0.5'}`} />
                </button>
              </div>
            </div>
          </CardBody>
        </Card>
      )}

      {/* Subject selector */}
      <Card className="p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="flex-1">
            <label className="text-xs font-medium text-ink-500 mb-1.5 block">What are you studying?</label>
            <select
              value={focusSubject}
              onChange={(e) => setFocusSubject(e.target.value)}
              className="input-base"
              disabled={state === 'running'}
            >
              <option value="">No specific subject</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </div>
          <div className="flex-1">
            <label className="text-xs font-medium text-ink-500 mb-1.5 block">Session note (optional)</label>
            <input
              type="text"
              value={sessionNote}
              onChange={(e) => setSessionNote(e.target.value)}
              placeholder="e.g. Chapter 3 review"
              className="input-base"
              disabled={state === 'running'}
            />
          </div>
        </div>
      </Card>

      {/* Main timer */}
      <Card className="overflow-hidden">
        <div className={`relative bg-gradient-to-br ${bgGradient} p-8 lg:p-12 text-white`}>
          <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full -translate-y-24 translate-x-24" />
          <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/5 rounded-full translate-y-16 -translate-x-16" />

          {/* Mode tabs */}
          <div className="relative flex justify-center gap-2 mb-8">
            <button
              onClick={() => switchMode('focus')}
              disabled={state === 'running'}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition ${
                isFocus ? 'bg-white text-brand-700' : 'bg-white/10 text-white/70 hover:bg-white/20'
              } disabled:cursor-not-allowed`}
            >
              <Brain className="w-4 h-4" />
              Focus
            </button>
            <button
              onClick={() => switchMode('break')}
              disabled={state === 'running'}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold transition ${
                !isFocus ? 'bg-white text-accent-700' : 'bg-white/10 text-white/70 hover:bg-white/20'
              } disabled:cursor-not-allowed`}
            >
              <Coffee className="w-4 h-4" />
              Break
            </button>
          </div>

          {/* Circular timer */}
          <div className="relative flex flex-col items-center justify-center">
            <div className="relative w-56 h-56 lg:w-64 lg:h-64">
              <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 256 256">
                <circle
                  cx="128"
                  cy="128"
                  r="120"
                  fill="none"
                  stroke="rgba(255,255,255,0.15)"
                  strokeWidth="8"
                />
                <circle
                  cx="128"
                  cy="128"
                  r="120"
                  fill="none"
                  stroke="white"
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={`${2 * Math.PI * 120}`}
                  strokeDashoffset={`${2 * Math.PI * 120 * (1 - progress / 100)}`}
                  className="transition-all duration-1000 ease-linear"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-5xl lg:text-6xl font-extrabold tabular-nums tracking-tight">
                  {formatTime(timeLeft)}
                </span>
                <span className="text-sm font-medium text-white/60 mt-2">
                  {isFocus ? 'Focus Time' : 'Break Time'}
                </span>
                {state === 'running' && (
                  <span className="text-xs text-white/50 mt-1 animate-pulse">In progress...</span>
                )}
              </div>
            </div>

            {/* Controls */}
            <div className="flex items-center gap-3 mt-8">
              <button
                onClick={handleReset}
                className="flex items-center justify-center w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 transition text-white"
                title="Reset"
              >
                <RotateCcw className="w-5 h-5" />
              </button>

              {state === 'idle' || state === 'paused' ? (
                <button
                  onClick={handleStart}
                  className="flex items-center justify-center w-16 h-16 rounded-full bg-white text-brand-700 hover:scale-105 transition shadow-lg"
                  title="Start"
                >
                  <Play className="w-7 h-7 ml-1" />
                </button>
              ) : (
                <button
                  onClick={handlePause}
                  className="flex items-center justify-center w-16 h-16 rounded-full bg-white text-brand-700 hover:scale-105 transition shadow-lg"
                  title="Pause"
                >
                  <Pause className="w-7 h-7" />
                </button>
              )}

              <button
                onClick={handleSkip}
                className="flex items-center justify-center w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 transition text-white"
                title="Skip"
              >
                <SkipForward className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Session count */}
          <div className="relative flex justify-center gap-1.5 mt-6">
            {Array.from({ length: Math.max(4, completedFocusSessions) }).slice(0, 8).map((_, i) => (
              <div
                key={i}
                className={`w-2 h-2 rounded-full transition ${i < completedFocusSessions ? 'bg-white' : 'bg-white/20'}`}
              />
            ))}
            {completedFocusSessions > 8 && (
              <span className="text-xs text-white/60 ml-1">+{completedFocusSessions - 8}</span>
            )}
          </div>
        </div>

        {/* Preset selector */}
        <div className="p-4 border-t border-ink-100 dark:border-ink-800">
          <p className="text-xs font-medium text-ink-500 mb-2">Preset</p>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
            {PRESETS.map((p) => (
              <button
                key={p.label}
                onClick={() => switchPreset(p)}
                disabled={state === 'running'}
                className={`p-3 rounded-xl text-center transition disabled:opacity-50 disabled:cursor-not-allowed ${
                  preset.label === p.label
                    ? 'bg-brand-50 border-2 border-brand-400 dark:bg-brand-500/15 dark:border-brand-500'
                    : 'bg-white border border-ink-200 hover:border-ink-300 dark:bg-ink-800 dark:border-ink-700'
                }`}
              >
                <p className="text-sm font-bold text-ink-800 dark:text-ink-100">{p.label}</p>
                <p className="text-xs text-ink-400 mt-0.5">{p.focus}m focus / {p.break}m break</p>
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* Daily goal progress */}
      <Card>
        <CardHeader
          title="Daily Study Goal"
          subtitle={`${Math.floor(todayMinutes / 60)}h ${todayMinutes % 60}m of ${Math.floor(dailyGoalMinutes / 60)}h ${dailyGoalMinutes % 60}m`}
          icon={<Target className="w-4 h-4" />}
          action={
            dailyProgress >= 100 ? (
              <Badge variant="accent" icon={<CheckCircle2 className="w-3 h-3" />}>Goal reached!</Badge>
            ) : undefined
          }
        />
        <CardBody>
          <ProgressBar value={dailyProgress} variant={dailyProgress >= 100 ? 'accent' : 'brand'} size="lg" />
          <div className="flex justify-between mt-2">
            <span className="text-xs text-ink-400">{todaySessions.length} session{todaySessions.length !== 1 ? 's' : ''} logged today</span>
            <span className="text-xs font-semibold text-ink-600">{Math.round(dailyProgress)}%</span>
          </div>
        </CardBody>
      </Card>

      {/* Today's sessions */}
      {todaySessions.length > 0 && (
        <Card>
          <CardHeader title="Today's Sessions" subtitle="Your logged study time today" icon={<Timer className="w-4 h-4" />} />
          <CardBody>
            <div className="space-y-2">
              {todaySessions.map((s) => {
                const subject = subjects.find((sub) => sub.id === s.subject_id);
                return (
                  <div key={s.id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-ink-50 transition">
                    <div className={`flex items-center justify-center w-9 h-9 rounded-lg ${accentColor === 'brand' ? 'bg-brand-50 text-brand-600' : 'bg-accent-50 text-accent-600'}`}>
                      <Brain className="w-4 h-4" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-ink-700 truncate">
                        {s.notes || 'Focus session'}
                      </p>
                      <p className="text-xs text-ink-400">{subject?.name || 'No subject'}</p>
                    </div>
                    <Badge variant="brand">{Math.floor(s.minutes / 60) > 0 ? `${Math.floor(s.minutes / 60)}h ` : ''}{s.minutes % 60}m</Badge>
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
