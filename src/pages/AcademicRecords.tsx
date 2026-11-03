import { useState } from 'react';
import { Plus, Award, Trash2 } from 'lucide-react';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { EmptyState, LoadingState } from '@/components/ui/EmptyState';
import { useSubjects, useAssessmentMarks } from '@/lib/hooks';
import type { Subject } from '@/types';

export function AcademicRecords() {
  const { subjects, loading: subjectsLoading } = useSubjects();
  const { marks, loading: marksLoading, addMark, deleteMark } = useAssessmentMarks();
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loading = subjectsLoading || marksLoading;

  const getSubjectMarks = (subjectId: string) => marks.filter(m => m.subject_id === subjectId);

  const calcPercentage = (subjectId: string) => {
    const sm = getSubjectMarks(subjectId);
    if (sm.length === 0) return 0;
    const totalScored = sm.reduce((sum, m) => sum + Number(m.scored), 0);
    const totalMax = sm.reduce((sum, m) => sum + Number(m.max), 0);
    return totalMax > 0 ? Math.round((totalScored / totalMax) * 100) : 0;
  };

  const typeColors: Record<string, 'brand' | 'accent' | 'warning' | 'neutral'> = {
    internal: 'brand',
    assignment: 'accent',
    practical: 'warning',
    theory: 'neutral',
  };

  const handleAddMark = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    const form = e.currentTarget;
    const formData = new FormData(form);
    const subjectId = selectedSubject!.id;
    const type = formData.get('type') as string;
    const title = formData.get('title') as string;
    const scored = parseFloat(formData.get('scored') as string);
    const max = parseFloat(formData.get('max') as string);
    const date = formData.get('date') as string || new Date().toISOString().slice(0, 10);

    if (!title || isNaN(scored) || isNaN(max)) return;
    if (scored < 0 || scored > max) {
      setError(`Scored marks must be between 0 and ${max}`);
      return;
    }

    const { error: err } = await addMark({ subject_id: subjectId, type, title, scored, max, date });
    if (err) { setError(err); return; }
    setShowAddForm(false);
    form.reset();
  };

  const handleDeleteMark = async (id: string) => {
    await deleteMark(id);
  };

  if (loading) return <LoadingState message="Loading academic records..." />;

  if (selectedSubject) {
    const subjectMarks = getSubjectMarks(selectedSubject.id);
    const pct = calcPercentage(selectedSubject.id);
    const totalScored = subjectMarks.reduce((s, m) => s + Number(m.scored), 0);
    const totalMax = subjectMarks.reduce((s, m) => s + Number(m.max), 0);

    return (
      <div className="space-y-6 animate-fade-in">
        <div className="flex items-center justify-between">
          <div>
            <button onClick={() => setSelectedSubject(null)} className="text-sm text-brand-600 hover:text-brand-700 font-medium mb-2">
              ← Back to Records
            </button>
            <h2 className="text-xl font-extrabold text-ink-800">{selectedSubject.name}</h2>
            <p className="text-sm text-ink-400">{selectedSubject.code} · Semester {selectedSubject.semester}</p>
          </div>
          <Button variant="secondary" size="sm" icon={<Plus className="w-4 h-4" />} onClick={() => setShowAddForm(!showAddForm)}>Add Mark</Button>
        </div>

        {error && <div className="px-4 py-3 rounded-xl bg-danger-50 text-danger-700 text-sm">{error}</div>}

        {showAddForm && (
          <Card>
            <CardBody>
              <form onSubmit={handleAddMark} className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <select name="type" className="input-base" required>
                  <option value="internal">Internal Assessment</option>
                  <option value="assignment">Assignment</option>
                  <option value="practical">Practical</option>
                  <option value="theory">Theory Exam</option>
                </select>
                <input name="title" placeholder="Assessment title" className="input-base" required />
                <input name="date" type="date" className="input-base" />
                <input name="scored" type="number" step="0.5" placeholder="Marks scored" className="input-base" required />
                <input name="max" type="number" step="0.5" placeholder="Maximum marks" className="input-base" required />
                <div className="flex gap-2">
                  <Button type="submit" size="sm">Save</Button>
                  <Button type="button" variant="ghost" size="sm" onClick={() => setShowAddForm(false)}>Cancel</Button>
                </div>
              </form>
            </CardBody>
          </Card>
        )}

        <div className="grid grid-cols-3 gap-4">
          <Card className="p-4">
            <p className="text-xs text-ink-400 mb-1">Total Marks</p>
            <p className="text-2xl font-extrabold text-ink-800">{totalScored}/{totalMax}</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-ink-400 mb-1">Percentage</p>
            <p className={`text-2xl font-extrabold ${pct >= 70 ? 'text-accent-600' : pct >= 50 ? 'text-warning-600' : 'text-danger-600'}`}>{pct}%</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs text-ink-400 mb-1">Assessments</p>
            <p className="text-2xl font-extrabold text-ink-800">{subjectMarks.length}</p>
          </Card>
        </div>

        <Card>
          <CardHeader title="Assessment Records" subtitle="All marks for this subject" icon={<Award className="w-4 h-4" />} />
          <CardBody>
            {subjectMarks.length > 0 ? (
              <div className="space-y-2">
                {subjectMarks.map((m) => (
                  <div key={m.id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-ink-50 transition group">
                    <Badge variant={typeColors[m.type] || 'neutral'}>{m.type}</Badge>
                    <p className="text-sm font-medium text-ink-700 flex-1">{m.title}</p>
                    <span className="text-sm font-bold text-ink-800">{m.scored}/{m.max}</span>
                    <div className="w-20 hidden md:block">
                      <ProgressBar value={Number(m.scored)} max={Number(m.max)} size="sm" variant={Number(m.scored) / Number(m.max) >= 0.5 ? 'accent' : 'danger'} />
                    </div>
                    <span className="text-xs text-ink-400 w-20 text-right">{m.date}</span>
                    <button onClick={() => handleDeleteMark(m.id)} className="text-ink-300 hover:text-danger-600 opacity-0 group-hover:opacity-100 transition">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <EmptyState title="No marks recorded" message="Add your first assessment mark to start tracking performance." />
            )}
          </CardBody>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="text-lg font-extrabold text-ink-800">Academic Records</h2>
        <p className="text-sm text-ink-400">Track marks, percentages, and subject-wise performance</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {subjects.map((s) => {
          const sm = getSubjectMarks(s.id);
          const pct = calcPercentage(s.id);
          return (
            <Card key={s.id} hoverable className="p-5 cursor-pointer" onClick={() => setSelectedSubject(s)}>
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="text-sm font-bold text-ink-800">{s.name}</h3>
                  <p className="text-xs text-ink-400">{s.code} · Sem {s.semester}</p>
                </div>
                <Badge variant={s.status === 'completed' ? 'accent' : s.status === 'active' ? 'brand' : 'neutral'}>{s.status}</Badge>
              </div>
              {sm.length > 0 ? (
                <>
                  <div className="flex items-baseline gap-2 mb-2">
                    <span className="text-2xl font-extrabold text-ink-800">{pct}%</span>
                    <span className="text-xs text-ink-400">{sm.length} assessments</span>
                  </div>
                  <ProgressBar value={pct} variant={pct >= 70 ? 'accent' : pct >= 50 ? 'warning' : 'danger'} size="md" />
                </>
              ) : (
                <p className="text-sm text-ink-300 py-2">No marks recorded yet</p>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}
