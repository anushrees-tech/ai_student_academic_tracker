import { useState } from 'react';
import { Plus, ClipboardList, AlertCircle, Calendar, Filter, Trash2 } from 'lucide-react';
import { Card, CardBody } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { EmptyState, LoadingState } from '@/components/ui/EmptyState';
import { useSubjects, useAssignments } from '@/lib/hooks';

type StatusFilter = 'all' | 'not-started' | 'in-progress' | 'submitted' | 'completed';

export function Assignments() {
  const { subjects, loading: subjectsLoading } = useSubjects();
  const { assignments, loading: assignmentsLoading, addAssignment, updateAssignment, deleteAssignment } = useAssignments();
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [showAddForm, setShowAddForm] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loading = subjectsLoading || assignmentsLoading;
  if (loading) return <LoadingState message="Loading assignments..." />;

  const filtered = assignments.filter(a => statusFilter === 'all' || a.status === statusFilter);
  const today = new Date().toISOString().slice(0, 10);
  const overdueAssignments = assignments.filter(a => a.status !== 'completed' && a.deadline < today);

  const statusBadge = (status: string) => {
    switch (status) {
      case 'not-started': return <Badge variant="neutral">Not Started</Badge>;
      case 'in-progress': return <Badge variant="warning">In Progress</Badge>;
      case 'submitted': return <Badge variant="info">Submitted</Badge>;
      case 'completed': return <Badge variant="accent">Completed</Badge>;
      default: return <Badge variant="neutral">{status}</Badge>;
    }
  };

  const handleAdd = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    const formData = new FormData(e.currentTarget);
    const subjectId = formData.get('subjectId') as string;
    const { error: err } = await addAssignment({
      title: formData.get('title') as string,
      subject_id: subjectId || null,
      description: formData.get('description') as string || '',
      deadline: formData.get('deadline') as string,
      priority: formData.get('priority') as string || 'medium',
      max_marks: parseInt(formData.get('maxMarks') as string) || 10,
    });
    if (err) { setError(err); return; }
    setShowAddForm(false);
    e.currentTarget.reset();
  };

  const cycleStatus = async (id: string, current: string) => {
    const next: Record<string, string> = { 'not-started': 'in-progress', 'in-progress': 'submitted', 'submitted': 'completed', 'completed': 'not-started' };
    await updateAssignment(id, { status: next[current] || 'not-started' });
  };

  const statusOptions: StatusFilter[] = ['all', 'not-started', 'in-progress', 'submitted', 'completed'];

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-extrabold text-ink-800">Assignment Manager</h2>
          <p className="text-sm text-ink-400">Track, filter, and manage all your assignments</p>
        </div>
        <Button size="sm" icon={<Plus className="w-4 h-4" />} onClick={() => setShowAddForm(!showAddForm)}>Add Assignment</Button>
      </div>

      {overdueAssignments.length > 0 && (
        <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-danger-50 text-danger-700 text-sm">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{overdueAssignments.length} assignment(s) are overdue. Please review and update their status.</span>
        </div>
      )}

      {error && <div className="px-4 py-3 rounded-xl bg-danger-50 text-danger-700 text-sm">{error}</div>}

      {showAddForm && (
        <Card>
          <CardBody>
            <form onSubmit={handleAdd} className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <input name="title" placeholder="Assignment title" className="input-base" required />
              <select name="subjectId" className="input-base">
                <option value="">No subject</option>
                {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
              <textarea name="description" placeholder="Description" className="input-base md:col-span-2" rows={2} />
              <input name="deadline" type="date" className="input-base" required />
              <select name="priority" className="input-base">
                <option value="low">Low Priority</option>
                <option value="medium" selected>Medium Priority</option>
                <option value="high">High Priority</option>
              </select>
              <input name="maxMarks" type="number" placeholder="Max marks" className="input-base" defaultValue={10} />
              <div className="flex gap-2">
                <Button type="submit" size="sm">Save</Button>
                <Button type="button" variant="ghost" size="sm" onClick={() => setShowAddForm(false)}>Cancel</Button>
              </div>
            </form>
          </CardBody>
        </Card>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'Total', value: assignments.length },
          { label: 'In Progress', value: assignments.filter(a => a.status === 'in-progress').length },
          { label: 'Completed', value: assignments.filter(a => a.status === 'completed').length },
          { label: 'Overdue', value: overdueAssignments.length },
        ].map(s => (
          <Card key={s.label} className="p-4">
            <p className="text-xs text-ink-400">{s.label}</p>
            <p className="text-2xl font-extrabold text-ink-800">{s.value}</p>
          </Card>
        ))}
      </div>

      {/* Filter bar */}
      <div className="flex items-center gap-2 flex-wrap">
        <Filter className="w-4 h-4 text-ink-400" />
        {statusOptions.map(opt => (
          <button
            key={opt}
            onClick={() => setStatusFilter(opt)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition ${
              statusFilter === opt ? 'bg-brand-600 text-white' : 'bg-white text-ink-500 border border-ink-200 hover:bg-ink-50'
            }`}
          >
            {opt.replace('-', ' ')}
          </button>
        ))}
      </div>

      {/* Assignment list */}
      {filtered.length > 0 ? (
        <div className="space-y-3">
          {filtered.map((a) => {
            const subject = subjects.find(s => s.id === a.subject_id);
            const daysLeft = Math.ceil((new Date(a.deadline + 'T00:00:00').getTime() - new Date(today).getTime()) / (1000 * 60 * 60 * 24));
            const overdue = a.status !== 'completed' && daysLeft < 0;
            return (
              <Card key={a.id} hoverable>
                <div className="flex items-start gap-4 p-5 group">
                  <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-brand-50 text-brand-600 shrink-0">
                    <ClipboardList className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1">
                      <h3 className="text-sm font-bold text-ink-800">{a.title}</h3>
                      <button onClick={() => cycleStatus(a.id, a.status)} title="Click to change status">
                        {statusBadge(a.status)}
                      </button>
                      <Badge variant={a.priority === 'high' ? 'danger' : a.priority === 'medium' ? 'warning' : 'neutral'}>{a.priority} priority</Badge>
                    </div>
                    <p className="text-xs text-ink-400 mb-2">{subject?.name || 'No subject'} · {a.max_marks} marks max</p>
                    {a.description && <p className="text-sm text-ink-600 mb-2">{a.description}</p>}
                    {a.notes && <p className="text-xs text-ink-400 italic mb-2">Note: {a.notes}</p>}
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-1.5">
                        <Calendar className="w-3.5 h-3.5 text-ink-400" />
                        <span className={`text-xs font-medium ${overdue ? 'text-danger-600' : daysLeft <= 3 ? 'text-warning-600' : 'text-ink-400'}`}>
                          {overdue ? `${Math.abs(daysLeft)} days overdue` : `Due in ${daysLeft} days · ${a.deadline}`}
                        </span>
                      </div>
                    </div>
                  </div>
                  <button onClick={() => deleteAssignment(a.id)} className="text-ink-300 hover:text-danger-600 opacity-0 group-hover:opacity-100 transition shrink-0">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </Card>
            );
          })}
        </div>
      ) : (
        <EmptyState
          icon={<ClipboardList className="w-8 h-8" />}
          title="No assignments found"
          message="No assignments match this filter. Try a different filter or add a new assignment."
          action={<Button size="sm" icon={<Plus className="w-4 h-4" />} onClick={() => setShowAddForm(true)}>Add Assignment</Button>}
        />
      )}
    </div>
  );
}
