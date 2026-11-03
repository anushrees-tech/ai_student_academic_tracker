import { useState } from 'react';
import { BookOpen, ChevronRight, Plus, CheckCircle2, Clock, AlertCircle, Trash2 } from 'lucide-react';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { Button } from '@/components/ui/Button';
import { LoadingState } from '@/components/ui/EmptyState';
import { useSubjects } from '@/lib/hooks';
import { useAuth } from '@/lib/auth';
import type { Subject, Unit } from '@/types';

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

export function Subjects() {
  const { subjects, loading, updateTopicStatus, addSubject, deleteSubject } = useSubjects();
  const { profile } = useAuth();
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const [selectedUnit, setSelectedUnit] = useState<Unit | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);

  const currentSem = profile?.current_semester || 5;

  // Sync selected subject with updated data
  const liveSubject = selectedSubject ? subjects.find(s => s.id === selectedSubject.id) || null : null;

  if (loading) return <LoadingState message="Loading subjects..." />;

  if (liveSubject && selectedUnit) {
    return (
      <div className="space-y-6 animate-fade-in">
        <div>
          <button onClick={() => setSelectedUnit(null)} className="text-sm text-brand-600 hover:text-brand-700 font-medium mb-2">
            ← Back to {liveSubject.name}
          </button>
          <h2 className="text-xl font-extrabold text-ink-800">{selectedUnit.name}</h2>
          <p className="text-sm text-ink-400">{liveSubject.name}</p>
        </div>

        <Card>
          <CardHeader title="Topics" subtitle={`${selectedUnit.topics.length} topics — click status to cycle`} icon={<BookOpen className="w-4 h-4" />} />
          <CardBody>
            <div className="space-y-3">
              {selectedUnit.topics.map((t) => {
                const config = statusConfig[t.status];
                const Icon = config.icon;
                return (
                  <div key={t.id} className="flex items-center gap-3 p-3 rounded-xl border border-ink-100 hover:bg-ink-50 transition">
                    <Icon className={`w-5 h-5 ${config.color}`} />
                    <p className="text-sm font-medium text-ink-700 flex-1">{t.name}</p>
                    <button
                      onClick={() => updateTopicStatus(liveSubject.id, selectedUnit.id, t.id, nextStatus[t.status])}
                      className="cursor-pointer transition active:scale-95"
                      title="Click to change status"
                    >
                      <Badge variant={config.variant}>{config.label}</Badge>
                    </button>
                  </div>
                );
              })}
            </div>
          </CardBody>
        </Card>
      </div>
    );
  }

  if (liveSubject) {
    const allTopics = liveSubject.units.flatMap(u => u.topics);
    const revised = allTopics.filter(t => t.status === 'revised').length;
    const learning = allTopics.filter(t => t.status === 'learning').length;
    const progress = allTopics.length > 0 ? Math.round(((revised * 100 + learning * 50) / (allTopics.length * 100)) * 100) : 0;

    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <button onClick={() => setSelectedSubject(null)} className="text-sm text-brand-600 hover:text-brand-700 font-medium mb-2">
              ← Back to Subjects
            </button>
            <h2 className="text-xl font-extrabold text-ink-800">{liveSubject.name}</h2>
            <p className="text-sm text-ink-400">{liveSubject.code} · Semester {liveSubject.semester} · {liveSubject.credits} credits</p>
          </div>
          <Button variant="danger" size="sm" icon={<Trash2 className="w-4 h-4" />} onClick={async () => { await deleteSubject(liveSubject.id); setSelectedSubject(null); }}>
            Delete
          </Button>
        </div>

        <p className="text-sm text-ink-600">{liveSubject.description}</p>

        <Card className="p-4">
          <div className="flex items-center gap-6">
            <div className="flex flex-col items-center justify-center w-20 h-20 rounded-full border-4 border-ink-100 shrink-0">
              <span className="text-xl font-extrabold text-ink-800">{progress}%</span>
              <span className="text-[10px] text-ink-400">Progress</span>
            </div>
            <div className="flex-1 grid grid-cols-3 gap-4">
              <div><p className="text-xs text-ink-400">Revised</p><p className="text-lg font-bold text-accent-600">{revised}</p></div>
              <div><p className="text-xs text-ink-400">Learning</p><p className="text-lg font-bold text-warning-600">{learning}</p></div>
              <div><p className="text-xs text-ink-400">Not Started</p><p className="text-lg font-bold text-ink-400">{allTopics.length - revised - learning}</p></div>
            </div>
          </div>
        </Card>

        <div className="space-y-3">
          {liveSubject.units.map((u, i) => {
            const unitTopics = u.topics;
            const unitRevised = unitTopics.filter(t => t.status === 'revised').length;
            const unitProgress = unitTopics.length > 0 ? Math.round((unitRevised / unitTopics.length) * 100) : 0;
            return (
              <Card key={u.id} hoverable className="cursor-pointer" onClick={() => setSelectedUnit(u)}>
                <div className="flex items-center gap-4 p-5">
                  <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-brand-50 text-brand-700 font-extrabold text-sm shrink-0">{i + 1}</div>
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-bold text-ink-800">{u.name}</h3>
                    <p className="text-xs text-ink-400">{unitTopics.length} topics · {unitProgress}% complete</p>
                  </div>
                  <div className="w-24 hidden md:block"><ProgressBar value={unitProgress} variant="brand" size="sm" /></div>
                  <ChevronRight className="w-4 h-4 text-ink-300" />
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    );
  }

  const semesters = [1, 2, 3, 4, 5, 6] as const;

  const handleAddSubject = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    await addSubject({
      name: formData.get('name') as string,
      code: formData.get('code') as string || '',
      semester: Number(formData.get('semester')) as 1|2|3|4|5|6,
      credits: Number(formData.get('credits')) || 4,
      status: 'active' as const,
      description: formData.get('description') as string || '',
      color: 'brand',
      units: [],
    });
    setShowAddForm(false);
    e.currentTarget.reset();
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-extrabold text-ink-800">BCA Subjects</h2>
          <p className="text-sm text-ink-400">Full curriculum across all 6 semesters</p>
        </div>
        <Button size="sm" icon={<Plus className="w-4 h-4" />} onClick={() => setShowAddForm(!showAddForm)}>Add Subject</Button>
      </div>

      <div className="text-xs bg-brand-50 text-brand-700 px-4 py-3 rounded-xl flex items-center gap-2">
        <AlertCircle className="w-4 h-4 shrink-0" />
        <span>BCA curricula vary by university. Edit subjects, units, and topics to match your actual syllabus.</span>
      </div>

      {showAddForm && (
        <Card>
          <CardBody>
            <form onSubmit={handleAddSubject} className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <input name="name" placeholder="Subject name" className="input-base" required />
              <input name="code" placeholder="Subject code (e.g. BCA-501)" className="input-base" />
              <select name="semester" className="input-base" required>
                {[1,2,3,4,5,6].map(s => <option key={s} value={s}>Semester {s}</option>)}
              </select>
              <input name="credits" type="number" placeholder="Credits" className="input-base" defaultValue={4} />
              <input name="description" placeholder="Description" className="input-base md:col-span-2" />
              <div className="flex gap-2">
                <Button type="submit" size="sm">Save</Button>
                <Button type="button" variant="ghost" size="sm" onClick={() => setShowAddForm(false)}>Cancel</Button>
              </div>
            </form>
          </CardBody>
        </Card>
      )}

      {semesters.map((sem) => {
        const semSubjects = subjects.filter(s => s.semester === sem);
        if (semSubjects.length === 0) return null;
        const isCurrent = sem === currentSem;
        return (
          <div key={sem}>
            <div className="flex items-center gap-2 mb-3">
              <h3 className="text-sm font-bold text-ink-700">Semester {sem}</h3>
              {isCurrent && <Badge variant="brand">Current</Badge>}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {semSubjects.map((s) => (
                <Card key={s.id} hoverable className="p-5 cursor-pointer" onClick={() => setSelectedSubject(s)}>
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-brand-50 text-brand-600">
                      <BookOpen className="w-5 h-5" />
                    </div>
                    <Badge variant={s.status === 'completed' ? 'accent' : s.status === 'active' ? 'brand' : 'neutral'}>{s.status}</Badge>
                  </div>
                  <h3 className="text-sm font-bold text-ink-800 mb-1">{s.name}</h3>
                  <p className="text-xs text-ink-400 mb-3">{s.code} · {s.units.length} units · {s.credits} credits</p>
                  <p className="text-xs text-ink-500 line-clamp-2">{s.description}</p>
                </Card>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}
