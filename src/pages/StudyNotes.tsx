import { useState } from 'react';
import { FolderOpen, Upload, FileText, Plus, Search, BookOpen, Sparkles, Trash2, Loader2, AlertCircle, Wand2 } from 'lucide-react';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { EmptyState, LoadingState } from '@/components/ui/EmptyState';
import { useSubjects, useStudyNotes } from '@/lib/hooks';
import { extractFileText, isPdf } from '@/lib/pdf';
import { generateQuizFromText } from '@/lib/quizGenerator';
import { setPendingQuiz } from '@/lib/quizStore';
import type { PageKey } from '@/components/layout/nav-config';

interface UploadProgress {
  fileName: string;
  status: 'extracting' | 'saving' | 'done' | 'error';
  error?: string;
}

interface StudyNotesProps {
  onNavigate: (page: PageKey) => void;
}

export function StudyNotes({ onNavigate }: StudyNotesProps) {
  const { subjects, loading: subjectsLoading } = useSubjects();
  const { notes, loading: notesLoading, addNote, updateNote, deleteNote } = useStudyNotes();
  const [search, setSearch] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editingNote, setEditingNote] = useState<string | null>(null);
  const [editContent, setEditContent] = useState('');
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<UploadProgress[]>([]);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [generatingQuizFor, setGeneratingQuizFor] = useState<string | null>(null);
  const [quizError, setQuizError] = useState<string | null>(null);

  const loading = subjectsLoading || notesLoading;
  if (loading) return <LoadingState message="Loading study notes..." />;

  const filtered = notes.filter(n => n.title.toLowerCase().includes(search.toLowerCase()));

  const handleAdd = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const subjectId = formData.get('subjectId') as string;
    await addNote({
      subject_id: subjectId || null,
      title: formData.get('title') as string,
      content: '',
      type: 'personal',
    });
    setShowAddForm(false);
    e.currentTarget.reset();
  };

  const handleSaveContent = async (id: string) => {
    await updateNote(id, { content: editContent });
    setEditingNote(null);
  };

  const handleGenerateQuiz = (noteId: string, title: string, content: string) => {
    setQuizError(null);
    setGeneratingQuizFor(noteId);

    setTimeout(() => {
      const questions = generateQuizFromText(content, 5);
      if (questions.length === 0) {
        setQuizError('Could not generate quiz questions from this note. The content may be too short or not contain enough distinct terms.');
        setGeneratingQuizFor(null);
        return;
      }
      setPendingQuiz({ questions, sourceTitle: title });
      setGeneratingQuizFor(null);
      onNavigate('quiz');
    }, 500);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;

    setUploading(true);
    setUploadError(null);
    setUploadProgress([]);

    const files = Array.from(fileList);

    for (const file of files) {
      const progressEntry: UploadProgress = { fileName: file.name, status: 'extracting' };
      setUploadProgress(prev => [...prev, progressEntry]);

      try {
        const text = await extractFileText(file);

        if (!text.trim()) {
          setUploadProgress(prev => prev.map(p =>
            p.fileName === file.name ? { ...p, status: 'error', error: 'No text could be extracted' } : p
          ));
          continue;
        }

        setUploadProgress(prev => prev.map(p =>
          p.fileName === file.name ? { ...p, status: 'saving' } : p
        ));

        const preview = text.slice(0, 200).replace(/\n+/g, ' ').trim();
        const subjectMatch = subjects.find(s =>
          file.name.toLowerCase().includes(s.name.toLowerCase().split(' ')[0])
        );

        const { error } = await addNote({
          subject_id: subjectMatch?.id || null,
          title: file.name.replace(/\.[^.]+$/, ''),
          content: text,
          type: 'uploaded',
        });

        if (error) {
          setUploadProgress(prev => prev.map(p =>
            p.fileName === file.name ? { ...p, status: 'error', error } : p
          ));
        } else {
          setUploadProgress(prev => prev.map(p =>
            p.fileName === file.name ? { ...p, status: 'done' } : p
          ));
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Failed to process file';
        setUploadProgress(prev => prev.map(p =>
          p.fileName === file.name ? { ...p, status: 'error', error: msg } : p
        ));
      }
    }

    setUploading(false);
    e.target.value = '';
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-extrabold text-ink-800">Study Notes & File Library</h2>
          <p className="text-sm text-ink-400">Upload PDFs and organize your study materials</p>
        </div>
        <Button size="sm" icon={<Plus className="w-4 h-4" />} onClick={() => setShowAddForm(!showAddForm)}>Add Note</Button>
      </div>

      {showAddForm && (
        <Card>
          <CardBody>
            <form onSubmit={handleAdd} className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <input name="title" placeholder="Note title" className="input-base" required />
              <select name="subjectId" className="input-base">
                <option value="">No subject</option>
                {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
              <div className="flex gap-2">
                <Button type="submit" size="sm">Save</Button>
                <Button type="button" variant="ghost" size="sm" onClick={() => setShowAddForm(false)}>Cancel</Button>
              </div>
            </form>
          </CardBody>
        </Card>
      )}

      {/* Upload zone */}
      <Card>
        <CardBody>
          <label className={`flex items-center justify-center gap-2 w-full p-8 rounded-xl border-2 border-dashed transition cursor-pointer ${
            uploading ? 'border-brand-400 bg-brand-50/50 opacity-60' : 'border-ink-200 hover:border-brand-400 hover:bg-brand-50/50'
          }`}>
            <div className="text-center">
              {uploading ? (
                <Loader2 className="w-8 h-8 text-brand-500 mx-auto mb-2 animate-spin" />
              ) : (
                <Upload className="w-8 h-8 text-ink-300 mx-auto mb-2" />
              )}
              <p className="text-sm font-medium text-ink-600">
                {uploading ? 'Processing files...' : 'Upload study materials'}
              </p>
              <p className="text-xs text-ink-400">PDF, TXT, MD · max 10MB per file</p>
              <input type="file" accept=".pdf,.txt,.md,.csv" multiple className="hidden" onChange={handleFileUpload} disabled={uploading} />
            </div>
          </label>

          {uploadProgress.length > 0 && (
            <div className="mt-4 space-y-2">
              {uploadProgress.map((p, i) => (
                <div key={i} className="flex items-center gap-3 p-3 rounded-xl border border-ink-100">
                  <FileText className="w-5 h-5 text-brand-500 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-ink-700 truncate">{p.fileName}</p>
                    {p.error && <p className="text-xs text-danger-600">{p.error}</p>}
                  </div>
                  {p.status === 'extracting' && <Loader2 className="w-4 h-4 text-brand-500 animate-spin" />}
                  {p.status === 'saving' && <Loader2 className="w-4 h-4 text-accent-500 animate-spin" />}
                  {p.status === 'done' && <Badge variant="accent">Saved</Badge>}
                  {p.status === 'error' && <Badge variant="danger">Failed</Badge>}
                </div>
              ))}
            </div>
          )}

          {uploadError && (
            <div className="mt-3 flex items-center gap-2 px-3 py-2.5 rounded-xl bg-danger-50 text-danger-700 text-sm">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{uploadError}</span>
            </div>
          )}
        </CardBody>
      </Card>

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-ink-400" />
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search notes..." className="input-base pl-10" />
      </div>

      {quizError && (
        <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-warning-50 text-warning-700 text-sm">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{quizError}</span>
        </div>
      )}

      {/* Notes list */}
      <Card>
        <CardHeader title="My Notes" subtitle={`${filtered.length} notes — click to read or edit`} icon={<FolderOpen className="w-4 h-4" />} />
        <CardBody>
          {filtered.length > 0 ? (
            <div className="space-y-3">
              {filtered.map(n => {
                const subject = subjects.find(s => s.id === n.subject_id);
                const contentPreview = n.content ? n.content.slice(0, 120).replace(/\n+/g, ' ').trim() + '...' : 'No content yet';
                return (
                  <div key={n.id}>
                    <div className="flex items-start gap-3 p-4 rounded-xl border border-ink-100 hover:bg-ink-50 transition cursor-pointer group" onClick={() => { setEditingNote(editingNote === n.id ? null : n.id); setEditContent(n.content || ''); }}>
                      <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-brand-50 text-brand-600 shrink-0">
                        <FileText className="w-5 h-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-semibold text-ink-700 truncate">{n.title}</p>
                        <p className="text-xs text-ink-400">{subject?.name || 'No subject'} · {n.last_modified?.slice(0, 10) || 'Recently'}</p>
                        <p className="text-xs text-ink-500 mt-1 line-clamp-2">{contentPreview}</p>
                      </div>
                      <Badge variant={n.type === 'personal' ? 'brand' : 'accent'}>{n.type}</Badge>
                      <button onClick={(e) => { e.stopPropagation(); deleteNote(n.id); }} className="text-ink-300 hover:text-danger-600 opacity-0 group-hover:opacity-100 transition">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                    {editingNote === n.id && (
                      <div className="mt-2 p-4 rounded-xl bg-ink-50 border border-ink-100">
                        <textarea
                          value={editContent}
                          onChange={e => setEditContent(e.target.value)}
                          placeholder="Write or review your note content here..."
                          className="input-base min-h-[200px] resize-y font-mono text-xs"
                          autoFocus
                        />
                        <div className="flex items-center justify-between mt-2 flex-wrap gap-2">
                          <span className="text-xs text-ink-400">{editContent.length.toLocaleString()} characters</span>
                          <div className="flex gap-2 flex-wrap">
                            {n.content && n.content.length > 100 && (
                              <Button
                                size="sm"
                                variant="secondary"
                                icon={generatingQuizFor === n.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wand2 className="w-4 h-4" />}
                                onClick={(e) => { e.stopPropagation(); handleGenerateQuiz(n.id, n.title, n.content); }}
                                disabled={generatingQuizFor !== null}
                              >
                                {generatingQuizFor === n.id ? 'Generating...' : 'Generate Quiz'}
                              </Button>
                            )}
                            <Button size="sm" onClick={(e) => { e.stopPropagation(); handleSaveContent(n.id); }}>Save</Button>
                            <Button variant="ghost" size="sm" onClick={(e) => { e.stopPropagation(); setEditingNote(null); }}>Close</Button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <EmptyState icon={<FolderOpen className="w-8 h-8" />} title="No notes found" message="Upload a PDF or create a personal note to get started." action={<Button size="sm" icon={<Plus className="w-4 h-4" />} onClick={() => setShowAddForm(true)}>Add Note</Button>} />
          )}
        </CardBody>
      </Card>
    </div>
  );
}
