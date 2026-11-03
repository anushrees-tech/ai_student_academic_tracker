import { useState } from 'react';
import {
  ScanLine,
  Upload,
  FileText,
  CheckCircle2,
  ChevronRight,
  AlertCircle,
  Loader2,
  TrendingUp,
  Lightbulb,
  RotateCcw,
} from 'lucide-react';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { EmptyState, LoadingState } from '@/components/ui/EmptyState';
import { useSubjects, useEvaluationReports } from '@/lib/hooks';
import { extractFileText, isPdf } from '@/lib/pdf';
import { EVALUATOR_SAMPLES, type EvaluatorSample } from '@/data/evaluatorSamples';

type Step = 1 | 2 | 3 | 4 | 5;

interface UploadedFile {
  id: string;
  name: string;
  type: 'question-paper' | 'answer-script' | 'answer-key';
  fileType: string;
  size: string;
  status: 'uploaded' | 'extracting' | 'extracted' | 'error';
  error?: string;
  text?: string;
  file: File;
}

interface ExtractedQuestion {
  number: number;
  text: string;
  answer: string;
  marksAwarded: number;
  maxMarks: number;
  feedback: string;
  keywords: string[];
  matchedKeywords: string[];
}

interface EvaluationResult {
  questions: ExtractedQuestion[];
  totalScored: number;
  totalMarks: number;
  percentage: number;
  strengths: string[];
  weaknesses: string[];
  tips: string[];
}

function parseQuestions(text: string): string[] {
  const lines = text.split(/\n+/).map(l => l.trim()).filter(Boolean);
  const questions: string[] = [];

  // Strategy 1: Look for explicit question markers like "Q1.", "Question 1)", "1."
  for (const line of lines) {
    const match = line.match(/^(?:Q(?:uestion)?\.?\s*(\d+)[.):]\s*|(\d+)[.):]\s*)(.+)/i);
    if (match) {
      questions.push(match[3] || match[2] || line);
    }
  }

  if (questions.length > 0) return questions;

  // Strategy 2: Split on double-newlines (paragraph breaks)
  const paragraphs = text.split(/\n\s*\n/).filter(p => p.trim().length > 15);
  if (paragraphs.length > 0) {
    return paragraphs.slice(0, 15).map(p => p.trim());
  }

  // Strategy 3: Split on sentence boundaries
  const sentences = text.split(/[.!?]+/).filter(s => s.trim().length > 20);
  return sentences.slice(0, 15).map(s => s.trim());
}

function parseAnswers(text: string): string[] {
  const lines = text.split(/\n+/).map(l => l.trim()).filter(Boolean);
  const answers: string[] = [];

  // Strategy 1: Look for explicit answer markers like "Ans1.", "Answer 1)", "1."
  for (const line of lines) {
    const match = line.match(/^(?:Ans(?:wer)?\.?\s*(\d+)[.):]\s*|(\d+)[.):]\s*)(.+)/i);
    if (match) {
      answers.push(match[3] || match[2] || line);
    }
  }

  if (answers.length > 0) return answers;

  // Strategy 2: Split on double-newlines (paragraph breaks)
  const paragraphs = text.split(/\n\s*\n/).filter(p => p.trim().length > 20);
  if (paragraphs.length > 0) {
    return paragraphs.slice(0, 15).map(p => p.trim());
  }

  // Strategy 3: Split on single newlines if each line looks like a separate answer
  // (heuristic: lines longer than 30 chars that aren't just headers)
  const longLines = lines.filter(l => l.length > 30);
  if (longLines.length >= 2) {
    return longLines.slice(0, 15);
  }

  // Strategy 4: Split on sentence boundaries as last resort
  const sentences = text.split(/(?<=[.!?])\s+(?=[A-Z0-9])/).filter(s => s.trim().length > 20);
  return sentences.slice(0, 15).map(s => s.trim());
}

function extractKeywords(text: string): string[] {
  const stopWords = new Set([
    'the', 'a', 'an', 'is', 'are', 'was', 'were', 'be', 'been', 'being',
    'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could',
    'should', 'may', 'might', 'must', 'can', 'this', 'that', 'these',
    'those', 'i', 'you', 'he', 'she', 'it', 'we', 'they', 'what', 'which',
    'who', 'when', 'where', 'why', 'how', 'all', 'each', 'every', 'both',
    'few', 'more', 'most', 'other', 'some', 'such', 'no', 'nor', 'not',
    'only', 'own', 'same', 'so', 'than', 'too', 'very', 'just', 'but',
    'and', 'or', 'if', 'then', 'else', 'for', 'of', 'to', 'in', 'on',
    'at', 'by', 'with', 'from', 'as', 'about', 'into', 'through', 'during',
    'before', 'after', 'above', 'below', 'up', 'down', 'out', 'off',
    'over', 'under', 'again', 'further', 'here', 'there', 'question',
    'answer', 'explain', 'describe', 'define', 'discuss', 'write', 'list',
    'give', 'state', 'draw', 'what', 'how', 'why', 'name',
  ]);

  const words = text.toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter(w => w.length > 3 && !stopWords.has(w));

  const freq: Record<string, number> = {};
  for (const word of words) {
    freq[word] = (freq[word] || 0) + 1;
  }

  return Object.entries(freq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 15)
    .map(([word]) => word);
}

function evaluateAnswer(question: string, answer: string, maxMarks: number, answerKeyText?: string): {
  marksAwarded: number;
  feedback: string;
  keywords: string[];
  matchedKeywords: string[];
} {
  const keywords = extractKeywords(question + ' ' + (answerKeyText || question));
  const answerLower = answer.toLowerCase();
  const matchedKeywords = keywords.filter(k => answerLower.includes(k));
  const keywordScore = keywords.length > 0 ? matchedKeywords.length / keywords.length : 0;

  const answerWords = answer.split(/\s+/).filter(Boolean).length;
  const lengthScore = Math.min(answerWords / 50, 1);

  const score = keywordScore * 0.6 + lengthScore * 0.4;
  const marksAwarded = Math.round(score * maxMarks);

  let feedback: string;
  if (score >= 0.7) {
    feedback = 'Good answer. Covers most key concepts from the question.';
  } else if (score >= 0.4) {
    feedback = 'Partial answer. Some relevant content but missing key points.';
  } else if (answerWords < 10) {
    feedback = 'Answer is too brief. Expand with more detail and examples.';
  } else {
    feedback = 'Answer needs significant improvement. Review the topic and key terms.';
  }

  return { marksAwarded, feedback, keywords, matchedKeywords };
}

function runEvaluation(
  questionText: string,
  answerText: string,
  answerKeyText: string | undefined,
  totalMarks: number,
): EvaluationResult {
  const questions = parseQuestions(questionText);
  let answers = parseAnswers(answerText);

  // If we got fewer answers than questions, and the answer text is non-empty,
  // try to redistribute the full answer text across questions as a fallback.
  if (answers.length < questions.length && answerText.trim().length > 20) {
    if (answers.length === 0) {
      // No structured answers found — use the entire answer text for each question
      // so at least keyword matching can work against the full response.
      answers = questions.map(() => answerText.trim());
    } else if (answers.length === 1) {
      // Single answer block for multiple questions — split by sentences and distribute
      const sentences = answers[0].split(/(?<=[.!?])\s+(?=[A-Z0-9])/).filter(s => s.trim().length > 15);
      if (sentences.length >= questions.length) {
        const perQ = Math.ceil(sentences.length / questions.length);
        answers = questions.map((_, i) =>
          sentences.slice(i * perQ, (i + 1) * perQ).join(' ').trim()
        );
      }
    }
  }

  const perQuestionMarks = questions.length > 0 ? Math.floor(totalMarks / questions.length) : totalMarks;

  const evaluated: ExtractedQuestion[] = questions.map((q, i) => {
    const answer = answers[i] || '';
    const maxMarks = perQuestionMarks;
    const { marksAwarded, feedback, keywords, matchedKeywords } = evaluateAnswer(
      q, answer, maxMarks, answerKeyText,
    );
    return {
      number: i + 1,
      text: q,
      answer: answer || '(No answer detected for this question)',
      marksAwarded,
      maxMarks,
      feedback,
      keywords,
      matchedKeywords,
    };
  });

  const totalScored = evaluated.reduce((sum, e) => sum + e.marksAwarded, 0);
  const percentage = totalMarks > 0 ? Math.round((totalScored / totalMarks) * 100) : 0;

  const strengths: string[] = [];
  const weaknesses: string[] = [];
  const tips: string[] = [];

  const goodAnswers = evaluated.filter(e => e.marksAwarded / e.maxMarks >= 0.7);
  const weakAnswers = evaluated.filter(e => e.marksAwarded / e.maxMarks < 0.4);

  if (goodAnswers.length > 0) {
    strengths.push(`Strong performance on ${goodAnswers.length} question${goodAnswers.length > 1 ? 's' : ''} (Q${goodAnswers.map(a => a.number).join(', Q')})`);
  }
  if (weakAnswers.length > 0) {
    weaknesses.push(`Needs improvement on ${weakAnswers.length} question${weakAnswers.length > 1 ? 's' : ''} (Q${weakAnswers.map(a => a.number).join(', Q')})`);
  }

  const avgKeywordMatch = evaluated.length > 0
    ? evaluated.reduce((sum, e) => sum + (e.keywords.length > 0 ? e.matchedKeywords.length / e.keywords.length : 0), 0) / evaluated.length
    : 0;

  if (avgKeywordMatch < 0.3) {
    tips.push('Focus on using key terminology from the questions in your answers.');
  }
  if (evaluated.some(e => e.answer.includes('No answer detected'))) {
    tips.push('Some questions were not answered. Make sure to attempt every question.');
  }
  if (evaluated.some(e => e.answer.split(/\s+/).length < 15)) {
    tips.push('Several answers are very short. Aim for at least 50 words per answer.');
  }
  tips.push('Review the feedback on each question below for specific improvement areas.');

  return {
    questions: evaluated,
    totalScored,
    totalMarks,
    percentage,
    strengths,
    weaknesses,
    tips,
  };
}

export function AnswerEvaluator() {
  const { subjects, loading: subjectsLoading } = useSubjects();
  const { reports, loading: reportsLoading, addReport } = useEvaluationReports();
  const [step, setStep] = useState<Step>(1);
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [examName, setExamName] = useState('');
  const [totalMarks, setTotalMarks] = useState('50');
  const [saving, setSaving] = useState(false);
  const [extracting, setExtracting] = useState(false);
  const [evaluation, setEvaluation] = useState<EvaluationResult | null>(null);
  const [evaluating, setEvaluating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loading = subjectsLoading || reportsLoading;
  if (loading) return <LoadingState message="Loading evaluator..." />;

  const handleFileUpload = (type: UploadedFile['type']) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList) return;
    const newFiles: UploadedFile[] = Array.from(fileList).map(f => ({
      id: `f-${Date.now()}-${f.name}`,
      name: f.name,
      type,
      fileType: f.name.split('.').pop()?.toUpperCase() || '',
      size: `${(f.size / 1024).toFixed(0)} KB`,
      status: 'uploaded' as const,
      file: f,
    }));
    setFiles(prev => [...prev, ...newFiles]);
    e.target.value = '';
  };

  const removeFile = (id: string) => setFiles(files.filter(f => f.id !== id));

  const extractAllFiles = async () => {
    setExtracting(true);
    setError(null);
    const updatedFiles = [...files];

    for (let i = 0; i < updatedFiles.length; i++) {
      const f = updatedFiles[i];
      if (f.status === 'extracted' || f.status === 'extracting') continue;

      updatedFiles[i] = { ...f, status: 'extracting' };
      setFiles([...updatedFiles]);

      try {
        const text = await extractFileText(f.file);
        updatedFiles[i] = { ...f, status: 'extracted', text };
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Extraction failed';
        updatedFiles[i] = { ...f, status: 'error', error: msg };
      }
      setFiles([...updatedFiles]);
    }

    setExtracting(false);
    return updatedFiles;
  };

  const handleContinueToExtraction = async () => {
    const extracted = await extractAllFiles();
    const questionFiles = extracted.filter(f => f.type === 'question-paper' && f.text);
    const answerFiles = extracted.filter(f => f.type === 'answer-script' && f.text);

    if (questionFiles.length === 0) {
      setError('Could not extract text from the question paper. Please ensure it is a text-based PDF.');
      return;
    }
    if (answerFiles.length === 0) {
      setError('Could not extract text from the answer script. Please ensure it is a text-based PDF.');
      return;
    }

    setError(null);
    setStep(2);
  };

  const handleRunEvaluation = async () => {
    setEvaluating(true);
    setError(null);

    await new Promise(resolve => setTimeout(resolve, 600));

    const questionText = files.find(f => f.type === 'question-paper' && f.text)?.text || '';
    const answerText = files.find(f => f.type === 'answer-script' && f.text)?.text || '';
    const answerKeyText = files.find(f => f.type === 'answer-key' && f.text)?.text;

    const result = runEvaluation(questionText, answerText, answerKeyText, Number(totalMarks) || 50);
    setEvaluation(result);
    setEvaluating(false);
    setStep(3);
  };

  const handleSaveEvaluation = async () => {
    if (!evaluation || !selectedSubject || !examName) return;
    setSaving(true);
    await addReport({
      subject_id: selectedSubject || null,
      exam_name: examName,
      scored: evaluation.totalScored,
      total: evaluation.totalMarks,
      status: 'reviewed',
      date: new Date().toISOString().slice(0, 10),
    });
    setSaving(false);
    setStep(5);
  };

  const resetAll = () => {
    setStep(1);
    setFiles([]);
    setExamName('');
    setTotalMarks('50');
    setSelectedSubject('');
    setEvaluation(null);
    setError(null);
  };

  const loadSample = (sample: EvaluatorSample) => {
    const makeFile = (name: string, type: UploadedFile['type'], text: string): UploadedFile => ({
      id: `sample-${type}-${Date.now()}`,
      name,
      type,
      fileType: 'TXT',
      size: `${(text.length / 1024).toFixed(1)} KB`,
      status: 'extracted',
      text,
      file: new File([text], name, { type: 'text/plain' }),
    });

    setFiles([
      makeFile('sample-question-paper.txt', 'question-paper', sample.questionPaper),
      makeFile('sample-answer-script.txt', 'answer-script', sample.answerScript),
      makeFile('sample-answer-key.txt', 'answer-key', sample.answerKey),
    ]);

    const subject = subjects.find(s => s.name.toLowerCase().includes(sample.subjectHint));
    setSelectedSubject(subject?.id ?? '');
    setExamName(sample.examName);
    setTotalMarks(String(sample.totalMarks));
    setEvaluation(null);
    setError(null);
  };

  const steps = [
    { num: 1, title: 'Upload Files', icon: Upload },
    { num: 2, title: 'Extract Text', icon: ScanLine },
    { num: 3, title: 'AI Evaluation', icon: CheckCircle2 },
    { num: 4, title: 'Review & Save', icon: FileText },
    { num: 5, title: 'Complete', icon: ChevronRight },
  ];

  const fileTypes = [
    { key: 'question-paper' as const, label: 'Question Paper', desc: 'Upload the original exam question paper (PDF)', required: true },
    { key: 'answer-script' as const, label: 'Answer Script', desc: 'Upload your typed answers (PDF or TXT)', required: true },
    { key: 'answer-key' as const, label: 'Answer Key (Optional)', desc: 'Official marking scheme if available', required: false },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h2 className="text-lg font-extrabold text-ink-800">AI Answer Paper Evaluator</h2>
        <p className="text-sm text-ink-400">Upload your question paper and answer script for automated evaluation</p>
      </div>

      {/* Sample data quick start */}
      <div className="space-y-3 px-4 py-3 rounded-xl bg-brand-50 border border-brand-200">
        <div className="flex items-center gap-2 text-brand-700 text-sm">
          <Lightbulb className="w-4 h-4 shrink-0" />
          <span>Want to try it out? Pick a sample to see how evaluation works end-to-end.</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {EVALUATOR_SAMPLES.map(sample => (
            <Button key={sample.id} variant="secondary" size="sm" onClick={() => loadSample(sample)} icon={<Upload className="w-3.5 h-3.5" />}>
              {sample.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Disclaimer */}
      <div className="flex items-start gap-2 px-4 py-3 rounded-xl bg-warning-50 text-warning-700 text-xs">
        <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
        <span>Evaluations are automated estimates based on keyword matching and answer analysis, not official university grades. Text-based PDFs work best; scanned handwritten PDFs may not extract well.</span>
      </div>

      {/* Step indicator */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2">
        {steps.map((s) => {
          const Icon = s.icon;
          const active = step === s.num;
          const done = step > s.num;
          return (
            <div key={s.num} className="flex items-center gap-2 shrink-0">
              <div className={`flex items-center gap-2 px-3 py-2 rounded-xl border transition ${
                active ? 'bg-brand-600 text-white border-brand-600 shadow-glow'
                : done ? 'bg-accent-50 text-accent-700 border-accent-200'
                : 'bg-white text-ink-400 border-ink-200'
              }`}>
                <Icon className="w-4 h-4" />
                <span className="text-xs font-semibold whitespace-nowrap">{s.num}. {s.title}</span>
              </div>
              {s.num < steps.length && <ChevronRight className="w-3 h-3 text-ink-300 shrink-0" />}
            </div>
          );
        })}
      </div>

      {error && (
        <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-danger-50 text-danger-700 text-sm">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Step 1: Upload */}
      {step === 1 && (
        <div className="space-y-4">
          <Card>
            <CardHeader title="Step 1: Upload Files" subtitle="Upload your question paper and answer script" icon={<Upload className="w-4 h-4" />} />
            <CardBody>
              <div className="space-y-4">
                {fileTypes.map(ft => (
                  <div key={ft.key}>
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-sm font-bold text-ink-700">{ft.label}</span>
                      {ft.required && <Badge variant="danger">Required</Badge>}
                    </div>
                    <p className="text-xs text-ink-400 mb-2">{ft.desc}</p>
                    <label className={`flex items-center justify-center gap-2 w-full p-6 rounded-xl border-2 border-dashed transition cursor-pointer ${
                      'border-ink-200 hover:border-brand-400 hover:bg-brand-50/50'
                    }`}>
                      <Upload className="w-5 h-5 text-ink-400" />
                      <span className="text-sm text-ink-500">Click to upload (PDF, TXT · max 10MB)</span>
                      <input type="file" accept=".pdf,.txt,.md" multiple className="hidden" onChange={handleFileUpload(ft.key)} />
                    </label>
                    {files.filter(f => f.type === ft.key).map(f => (
                      <div key={f.id} className="flex items-center gap-3 mt-2 p-3 rounded-xl bg-ink-50 border border-ink-100">
                        <FileText className={`w-5 h-5 ${isPdf(f.file) ? 'text-danger-500' : 'text-brand-500'}`} />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-ink-700 truncate">{f.name}</p>
                          <p className="text-xs text-ink-400">{f.fileType} · {f.size}</p>
                        </div>
                        {f.status === 'extracting' && <Loader2 className="w-4 h-4 text-brand-500 animate-spin" />}
                        {f.status === 'extracted' && <Badge variant="accent">{f.text!.length.toLocaleString()} chars</Badge>}
                        {f.status === 'uploaded' && <Badge variant="info">Ready</Badge>}
                        {f.status === 'error' && <Badge variant="danger">Failed</Badge>}
                        <button onClick={() => removeFile(f.id)} className="text-ink-400 hover:text-danger-600"><AlertCircle className="w-4 h-4" /></button>
                      </div>
                    ))}
                  </div>
                ))}
              </div>

              <div className="mt-4 pt-4 border-t border-ink-100 grid grid-cols-1 md:grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-medium text-ink-500 mb-1.5 block">Subject</label>
                  <select value={selectedSubject} onChange={e => setSelectedSubject(e.target.value)} className="input-base">
                    <option value="">Select subject</option>
                    {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium text-ink-500 mb-1.5 block">Exam Name</label>
                  <input value={examName} onChange={e => setExamName(e.target.value)} placeholder="e.g. Internal Test 2" className="input-base" />
                </div>
                <div>
                  <label className="text-xs font-medium text-ink-500 mb-1.5 block">Total Marks</label>
                  <input value={totalMarks} onChange={e => setTotalMarks(e.target.value)} type="number" placeholder="e.g. 50" className="input-base" />
                </div>
              </div>
            </CardBody>
          </Card>

          <div className="flex flex-col sm:flex-row justify-end gap-2">
            <Button
              onClick={handleContinueToExtraction}
              disabled={
                extracting ||
                files.filter(f => f.type === 'question-paper').length === 0 ||
                files.filter(f => f.type === 'answer-script').length === 0
              }
              icon={extracting ? <Loader2 className="w-4 h-4 animate-spin" /> : <ChevronRight className="w-4 h-4" />}
            >
              {extracting ? 'Extracting Text...' : 'Extract & Continue'}
            </Button>
          </div>
        </div>
      )}

      {/* Step 2: Extraction Review */}
      {step === 2 && (
        <Card>
          <CardHeader title="Step 2: Extracted Text Review" subtitle="Review the text extracted from your files" icon={<ScanLine className="w-4 h-4" />} />
          <CardBody>
            <div className="space-y-4">
              {(['question-paper', 'answer-script', 'answer-key'] as const).map(type => {
                const file = files.find(f => f.type === type);
                if (!file) return null;
                const detectedCount = type === 'answer-script'
                  ? parseAnswers(file.text || '').length
                  : type === 'question-paper'
                    ? parseQuestions(file.text || '').length
                    : 0;
                return (
                  <div key={type}>
                    <div className="flex items-center gap-2 mb-2">
                      <FileText className="w-4 h-4 text-brand-500" />
                      <span className="text-sm font-bold text-ink-700">{file.name}</span>
                      <Badge variant="accent">{file.text?.length.toLocaleString() || 0} characters</Badge>
                      {type !== 'answer-key' && detectedCount > 0 && (
                        <Badge variant="brand">{detectedCount} {type === 'question-paper' ? 'questions' : 'answers'} detected</Badge>
                      )}
                      {type !== 'answer-key' && detectedCount === 0 && file.text && (
                        <Badge variant="warning">No {type === 'question-paper' ? 'questions' : 'answers'} detected</Badge>
                      )}
                    </div>
                    <div className="p-3 rounded-xl bg-ink-50 border border-ink-100 max-h-48 overflow-y-auto">
                      <pre className="text-xs text-ink-600 whitespace-pre-wrap font-mono">{file.text?.slice(0, 1000) || 'No text extracted'}{file.text && file.text.length > 1000 ? '\n\n... (truncated)' : ''}</pre>
                    </div>
                  </div>
                );
              })}

              {(() => {
                const qText = files.find(f => f.type === 'question-paper' && f.text)?.text || '';
                const aText = files.find(f => f.type === 'answer-script' && f.text)?.text || '';
                const qCount = parseQuestions(qText).length;
                const aCount = parseAnswers(aText).length;
                if (qCount > 0 && aCount > 0) {
                  return (
                    <div className="p-4 rounded-xl bg-brand-50 text-brand-700 text-sm flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold mb-1">Ready for evaluation</p>
                        <p className="text-xs">Detected {qCount} questions and {aCount} answers. The system will match them and score based on keyword coverage and answer depth.</p>
                      </div>
                    </div>
                  );
                }
                if (qCount > 0 && aCount === 0 && aText.trim().length > 20) {
                  return (
                    <div className="p-4 rounded-xl bg-warning-50 text-warning-700 text-sm flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-semibold mb-1">Answers could not be structured</p>
                        <p className="text-xs">Detected {qCount} questions but could not identify individual answers. The full answer text will be matched against each question. For better results, format your answer script with numbered answers (e.g. "1. Your answer here") or separate answers with blank lines.</p>
                      </div>
                    </div>
                  );
                }
                return (
                  <div className="p-4 rounded-xl bg-danger-50 text-danger-700 text-sm flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold mb-1">Not enough content detected</p>
                      <p className="text-xs">The extracted text may be too short or unstructured. Try uploading a text-based PDF (not a scanned image) or a .txt file with clearly formatted questions and answers.</p>
                    </div>
                  </div>
                );
              })()}
            </div>
            <div className="flex justify-between mt-4">
              <Button variant="ghost" onClick={() => setStep(1)}>Back</Button>
              <Button onClick={handleRunEvaluation} disabled={evaluating} icon={evaluating ? <Loader2 className="w-4 h-4 animate-spin" /> : <ScanLine className="w-4 h-4" />}>
                {evaluating ? 'Evaluating...' : 'Run Evaluation'}
              </Button>
            </div>
          </CardBody>
        </Card>
      )}

      {/* Step 3: Evaluation Results */}
      {step === 3 && evaluation && (
        <div className="space-y-4">
          {/* Score summary */}
          <Card>
            <CardHeader title="Step 3: Evaluation Results" subtitle={`${examName || 'Exam'} · ${subjects.find(s => s.id === selectedSubject)?.name || 'No subject'}`} icon={<CheckCircle2 className="w-4 h-4" />} />
            <CardBody>
              <div className="flex items-center gap-6 mb-6">
                <div className="flex flex-col items-center justify-center w-28 h-28 rounded-full border-4 border-ink-100 shrink-0">
                  <span className="text-3xl font-extrabold text-ink-800">{evaluation.percentage}%</span>
                  <span className="text-xs text-ink-400">Score</span>
                </div>
                <div className="flex-1">
                  <p className="text-2xl font-extrabold text-ink-800">{evaluation.totalScored} / {evaluation.totalMarks}</p>
                  <p className="text-sm text-ink-400 mb-3">{evaluation.questions.length} questions evaluated</p>
                  <ProgressBar
                    value={evaluation.percentage}
                    variant={evaluation.percentage >= 70 ? 'accent' : evaluation.percentage >= 50 ? 'warning' : 'danger'}
                    size="md"
                  />
                </div>
              </div>

              {/* Strengths & Weaknesses */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-xl bg-accent-50 border border-accent-200">
                  <div className="flex items-center gap-2 mb-2">
                    <TrendingUp className="w-4 h-4 text-accent-600" />
                    <p className="text-sm font-bold text-accent-700">Strengths</p>
                  </div>
                  <ul className="space-y-1">
                    {evaluation.strengths.length > 0 ? evaluation.strengths.map((s, i) => (
                      <li key={i} className="text-xs text-accent-700 flex items-start gap-1.5">
                        <CheckCircle2 className="w-3 h-3 mt-0.5 shrink-0" />{s}
                      </li>
                    )) : <li className="text-xs text-accent-700">No strong areas detected. Keep practicing.</li>}
                  </ul>
                </div>
                <div className="p-4 rounded-xl bg-danger-50 border border-danger-200">
                  <div className="flex items-center gap-2 mb-2">
                    <AlertCircle className="w-4 h-4 text-danger-600" />
                    <p className="text-sm font-bold text-danger-700">Needs Work</p>
                  </div>
                  <ul className="space-y-1">
                    {evaluation.weaknesses.length > 0 ? evaluation.weaknesses.map((w, i) => (
                      <li key={i} className="text-xs text-danger-700 flex items-start gap-1.5">
                        <AlertCircle className="w-3 h-3 mt-0.5 shrink-0" />{w}
                      </li>
                    )) : <li className="text-xs text-danger-700">No major weak areas. Great job!</li>}
                  </ul>
                </div>
              </div>

              {/* Tips */}
              <div className="mt-4 p-4 rounded-xl bg-brand-50 border border-brand-200">
                <div className="flex items-center gap-2 mb-2">
                  <Lightbulb className="w-4 h-4 text-brand-600" />
                  <p className="text-sm font-bold text-brand-700">Improvement Tips</p>
                </div>
                <ul className="space-y-1">
                  {evaluation.tips.map((t, i) => (
                    <li key={i} className="text-xs text-brand-700 flex items-start gap-1.5">
                      <ChevronRight className="w-3 h-3 mt-0.5 shrink-0" />{t}
                    </li>
                  ))}
                </ul>
              </div>
            </CardBody>
          </Card>

          {/* Per-question breakdown */}
          <Card>
            <CardHeader title="Question-by-Question Breakdown" subtitle="Detailed feedback for each answer" icon={<FileText className="w-4 h-4" />} />
            <CardBody>
              <div className="space-y-3">
                {evaluation.questions.map(q => {
                  const pct = q.maxMarks > 0 ? Math.round((q.marksAwarded / q.maxMarks) * 100) : 0;
                  return (
                    <div key={q.number} className="p-4 rounded-xl border border-ink-100">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-xs font-bold text-brand-600">Q{q.number}</span>
                            <Badge variant={pct >= 70 ? 'accent' : pct >= 40 ? 'warning' : 'danger'}>
                              {q.marksAwarded}/{q.maxMarks} marks
                            </Badge>
                          </div>
                          <p className="text-sm font-medium text-ink-700 mb-1">{q.text}</p>
                          <p className="text-xs text-ink-500 bg-ink-50 rounded-lg p-2 mt-2">
                            <span className="font-semibold">Your answer: </span>{q.answer.slice(0, 300)}{q.answer.length > 300 ? '...' : ''}
                          </p>
                        </div>
                      </div>
                      <div className="mt-2">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="text-[10px] text-ink-400">Keyword coverage</span>
                          <span className="text-[10px] font-semibold text-ink-600">{q.matchedKeywords.length}/{q.keywords.length}</span>
                        </div>
                        {q.keywords.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {q.keywords.slice(0, 8).map(k => (
                              <span key={k} className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                                q.matchedKeywords.includes(k)
                                  ? 'bg-accent-100 text-accent-700'
                                  : 'bg-ink-100 text-ink-400'
                              }`}>
                                {k}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                      <p className="text-xs text-ink-600 mt-2 flex items-start gap-1.5">
                        <Lightbulb className="w-3 h-3 mt-0.5 shrink-0 text-warning-500" />
                        {q.feedback}
                      </p>
                    </div>
                  );
                })}
              </div>
            </CardBody>
          </Card>

          <div className="flex justify-between">
            <Button variant="ghost" onClick={() => setStep(2)}>Back</Button>
            <Button onClick={() => setStep(4)} icon={<ChevronRight className="w-4 h-4" />}>Save Results</Button>
          </div>
        </div>
      )}

      {/* Step 4: Save */}
      {step === 4 && evaluation && (
        <Card>
          <CardHeader title="Step 4: Save Evaluation" subtitle="Save this evaluation to your records" icon={<FileText className="w-4 h-4" />} />
          <CardBody>
            <div className="space-y-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="p-3 rounded-xl bg-ink-50 border border-ink-100">
                  <p className="text-xs text-ink-400">Subject</p>
                  <p className="text-sm font-bold text-ink-700 truncate">{subjects.find(s => s.id === selectedSubject)?.name || 'N/A'}</p>
                </div>
                <div className="p-3 rounded-xl bg-ink-50 border border-ink-100">
                  <p className="text-xs text-ink-400">Exam</p>
                  <p className="text-sm font-bold text-ink-700 truncate">{examName || 'N/A'}</p>
                </div>
                <div className="p-3 rounded-xl bg-ink-50 border border-ink-100">
                  <p className="text-xs text-ink-400">Score</p>
                  <p className="text-sm font-bold text-ink-700">{evaluation.totalScored}/{evaluation.totalMarks}</p>
                </div>
                <div className="p-3 rounded-xl bg-ink-50 border border-ink-100">
                  <p className="text-xs text-ink-400">Percentage</p>
                  <p className="text-sm font-bold text-ink-700">{evaluation.percentage}%</p>
                </div>
              </div>

              {!selectedSubject || !examName ? (
                <div className="p-3 rounded-xl bg-warning-50 text-warning-700 text-sm flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>Please go back and select a subject and exam name to save this evaluation.</span>
                </div>
              ) : (
                <Button onClick={handleSaveEvaluation} disabled={saving} icon={saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle2 className="w-4 h-4" />}>
                  {saving ? 'Saving...' : 'Save to My Records'}
                </Button>
              )}
            </div>
            <div className="flex justify-between mt-4">
              <Button variant="ghost" onClick={() => setStep(3)}>Back</Button>
            </div>
          </CardBody>
        </Card>
      )}

      {/* Step 5: Complete */}
      {step === 5 && (
        <Card>
          <CardBody>
            <div className="text-center py-8">
              <div className="flex items-center justify-center w-16 h-16 rounded-full bg-accent-50 text-accent-600 mx-auto mb-4">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-ink-800 mb-2">Evaluation Saved!</h3>
              <p className="text-sm text-ink-400 mb-6">Your evaluation has been saved to your records. You can view it in the Previous Evaluations section below.</p>
              <div className="flex items-center justify-center gap-2">
                <Button onClick={resetAll} icon={<RotateCcw className="w-4 h-4" />}>Start New Evaluation</Button>
              </div>
            </div>
          </CardBody>
        </Card>
      )}

      {/* Previous evaluations */}
      <Card>
        <CardHeader title="Previous Evaluations" subtitle="Past answer paper evaluations" icon={<FileText className="w-4 h-4" />} />
        <CardBody>
          {reports.length > 0 ? (
            <div className="space-y-2">
              {reports.map(r => {
                const subject = subjects.find(s => s.id === r.subject_id);
                const pct = Number(r.total) > 0 ? Math.round((Number(r.scored) / Number(r.total)) * 100) : 0;
                return (
                  <div key={r.id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-ink-50 transition cursor-pointer">
                    <FileText className="w-5 h-5 text-ink-400" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-ink-700 truncate">{r.exam_name}</p>
                      <p className="text-xs text-ink-400">{subject?.name || 'No subject'} · {r.date}</p>
                    </div>
                    <span className="text-sm font-bold text-ink-800">{r.scored}/{r.total}</span>
                    <Badge variant={pct >= 70 ? 'accent' : pct >= 50 ? 'warning' : 'danger'}>{pct}%</Badge>
                    <Badge variant={r.status === 'reviewed' ? 'accent' : 'neutral'}>{r.status}</Badge>
                  </div>
                );
              })}
            </div>
          ) : (
            <EmptyState title="No evaluations yet" message="Upload your first answer script to get started." />
          )}
        </CardBody>
      </Card>
    </div>
  );
}
