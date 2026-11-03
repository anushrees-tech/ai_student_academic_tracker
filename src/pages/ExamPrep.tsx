import { useState } from 'react';
import { Target, Calendar, CheckCircle2, Clock, AlertCircle, Plus, BookOpen, Trash2 } from 'lucide-react';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { LoadingState } from '@/components/ui/EmptyState';
import { useSubjects, useExamSchedules } from '@/lib/hooks';
import { useAuth } from '@/lib/auth';
import type { Topic } from '@/types';
import { FlashcardsSection } from '@/components/FlashcardsSection';

const statusConfig = {
  'revised': { label: 'Revised', icon: CheckCircle2, color: 'text-accent-500', variant: 'accent' as const },
  'learning': { label: 'Learning', icon: Clock, color: 'text-warning-500', variant: 'warning' as const },
  'not-started': { label: 'Not Started', icon: AlertCircle, color: 'text-ink-300', variant: 'neutral' as const },
};

const nextStatus: Record<string, 'not-started' | 'learning' | 'revised'> = {
  'not-started': 'learning',
  'learning': 'revised',
  'revised': 'not-started',
};

export function ExamPrep() {
  const { profile } = useAuth();
  const { subjects, loading: subjectsLoading, updateTopicStatus } = useSubjects();
  const { exams, loading: examsLoading, addExam, deleteExam } = useExamSchedules();
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('');
  const [showAddExam, setShowAddExam] = useState(false);

  const loading = subjectsLoading || examsLoading;
  const currentSem = profile?.current_semester || 5;
  const currentSemesterSubjects = subjects.filter(s => s.semester === currentSem);

  const selectedSubjectIdResolved = selectedSubjectId || currentSemesterSubjects[0]?.id || '';
  const selectedSubject = subjects.find(s => s.id === selectedSubjectIdResolved);

  if (loading) return <LoadingState message="Loading exam preparation..." />;

  if (!selectedSubject) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div>
          <h2 className="text-lg font-extrabold text-ink-800">Exam Preparation Center</h2>
          <p className="text-sm text-ink-400">No subjects for semester {currentSem}. Add subjects first.</p>
        </div>
      </div>
    );
  }

  const subjectExams = exams.filter(e => e.subject_id === selectedSubject.id);
  const allTopics = selectedSubject.units.flatMap(u => u.topics);
  const revised = allTopics.filter(t => t.status === 'revised').length;
  const learning = allTopics.filter(t => t.status === 'learning').length;
  const progress = allTopics.length > 0 ? Math.round(((revised * 100 + learning * 50) / (allTopics.length * 100)) * 100) : 0;

  const handleAddExam = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    await addExam({
      subject_id: selectedSubject.id,
      title: formData.get('title') as string,
      date: formData.get('date') as string,
      time: formData.get('time') as string || '10:00 AM',
      type: formData.get('type') as string || 'internal',
    });
    setShowAddExam(false);
    e.currentTarget.reset();
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="text-lg font-extrabold text-ink-800">Exam Preparation Center</h2>
        <p className="text-sm text-ink-400">Organize your study plan, track topic completion, and prepare for exams</p>
      </div>

      {/* Subject selector */}
      <div className="flex items-center gap-2 flex-wrap">
        {currentSemesterSubjects.map(s => (
          <button
            key={s.id}
            onClick={() => setSelectedSubjectId(s.id)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${
              selectedSubjectIdResolved === s.id ? 'bg-brand-600 text-white' : 'bg-white text-ink-600 border border-ink-200 hover:bg-ink-50'
            }`}
          >
            {s.name}
          </button>
        ))}
      </div>

      {/* Subject progress summary */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="p-5">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs text-ink-400">Overall Progress</span>
            <Target className="w-4 h-4 text-brand-500" />
          </div>
          <div className="flex items-center gap-4">
            <div className="flex flex-col items-center justify-center w-16 h-16 rounded-full border-4 border-ink-100">
              <span className="text-lg font-extrabold text-ink-800">{progress}%</span>
            </div>
            <ProgressBar value={progress} variant="brand" size="lg" />
          </div>
        </Card>
        <Card className="p-5">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs text-ink-400 flex items-center gap-1"><Calendar className="w-4 h-4" /> Upcoming Exams</span>
            <Button variant="ghost" size="sm" icon={<Plus className="w-3 h-3" />} onClick={() => setShowAddExam(!showAddExam)}>Add</Button>
          </div>
          {showAddExam && (
            <form onSubmit={handleAddExam} className="space-y-2 mb-2">
              <input name="title" placeholder="Exam title" className="input-base" required />
              <input name="date" type="date" className="input-base" required />
              <input name="time" placeholder="Time (e.g. 10:00 AM)" className="input-base" />
              <select name="type" className="input-base">
                <option value="internal">Internal</option>
                <option value="practical">Practical</option>
                <option value="theory">Theory</option>
                <option value="external">External</option>
              </select>
              <Button type="submit" size="sm">Save</Button>
            </form>
          )}
          {subjectExams.length > 0 ? (
            <div className="space-y-2">
              {subjectExams.map(e => (
                <div key={e.id} className="flex items-center justify-between group">
                  <div>
                    <span className="text-sm font-medium text-ink-700">{e.title}</span>
                    <p className="text-xs text-ink-400">{e.date} · {e.time}</p>
                  </div>
                  <button onClick={() => deleteExam(e.id)} className="text-ink-300 hover:text-danger-600 opacity-0 group-hover:opacity-100 transition">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-ink-300">No exams scheduled</p>
          )}
        </Card>
        <Card className="p-5">
          <div className="grid grid-cols-3 gap-2">
            <div className="text-center"><p className="text-lg font-extrabold text-accent-600">{revised}</p><p className="text-[10px] text-ink-400">Revised</p></div>
            <div className="text-center"><p className="text-lg font-extrabold text-warning-600">{learning}</p><p className="text-[10px] text-ink-400">Learning</p></div>
            <div className="text-center"><p className="text-lg font-extrabold text-ink-400">{allTopics.length - revised - learning}</p><p className="text-[10px] text-ink-400">Not Started</p></div>
          </div>
        </Card>
      </div>

      {/* Syllabus checklist */}
      <Card>
        <CardHeader title="Syllabus Checklist" subtitle={`${selectedSubject.name} — click any topic status to cycle`} icon={<BookOpen className="w-4 h-4" />} />
        <CardBody>
          <div className="space-y-4">
            {selectedSubject.units.map((unit, i) => (
              <div key={unit.id}>
                <div className="flex items-center gap-2 mb-2">
                  <span className="flex items-center justify-center w-6 h-6 rounded-lg bg-brand-50 text-brand-700 text-xs font-extrabold">{i + 1}</span>
                  <h3 className="text-sm font-bold text-ink-700">{unit.name}</h3>
                </div>
                <div className="space-y-1.5 pl-8">
                  {unit.topics.map((topic: Topic) => {
                    const config = statusConfig[topic.status];
                    const Icon = config.icon;
                    return (
                      <div key={topic.id} className="flex items-center gap-2 py-1.5 px-2 rounded-lg hover:bg-ink-50 transition">
                        <Icon className={`w-4 h-4 ${config.color}`} />
                        <span className="text-sm text-ink-600 flex-1">{topic.name}</span>
                        <button onClick={() => updateTopicStatus(selectedSubject.id, unit.id, topic.id, nextStatus[topic.status])} className="cursor-pointer transition active:scale-95">
                          <Badge variant={config.variant}>{config.label}</Badge>
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </CardBody>
      </Card>

      {/* Flashcards */}
      <FlashcardsSection subjectId={selectedSubject.id} subjectName={selectedSubject.name} />
    </div>
  );
}
