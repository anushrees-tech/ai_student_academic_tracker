import { useState } from 'react';
import { Layers, Plus, Trash2, RotateCw, ChevronLeft, ChevronRight, CheckCircle2, Circle, Loader2 } from 'lucide-react';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { EmptyState } from '@/components/ui/EmptyState';
import { useFlashcards } from '@/lib/hooks';

interface Flashcard {
  id: string;
  subject_id: string | null;
  front: string;
  back: string;
  difficulty: string;
  known: boolean;
}

interface FlashcardsSectionProps {
  subjectId: string;
  subjectName: string;
}

export function FlashcardsSection({ subjectId, subjectName }: FlashcardsSectionProps) {
  const { cards, loading, addCard, updateCard, deleteCard } = useFlashcards();
  const [showAddForm, setShowAddForm] = useState(false);
  const [studyMode, setStudyMode] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [front, setFront] = useState('');
  const [back, setBack] = useState('');
  const [difficulty, setDifficulty] = useState('medium');
  const [saving, setSaving] = useState(false);

  const subjectCards: Flashcard[] = cards.filter(c => c.subject_id === subjectId);
  const knownCount = subjectCards.filter(c => c.known).length;
  const studyCards = subjectCards.filter(c => !c.known);
  const studyCard = studyCards[currentIndex];

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!front.trim() || !back.trim()) return;
    setSaving(true);
    const { error } = await addCard({
      subject_id: subjectId,
      front: front.trim(),
      back: back.trim(),
      difficulty,
    });
    setSaving(false);
    if (!error) {
      setFront('');
      setBack('');
      setDifficulty('medium');
      setShowAddForm(false);
    }
  };

  const handleMarkKnown = async (cardId: string) => {
    await updateCard(cardId, { known: true });
    setFlipped(false);
    if (currentIndex >= studyCards.length - 2) {
      setCurrentIndex(Math.max(0, studyCards.length - 2));
    }
  };

  const handleNext = () => {
    setFlipped(false);
    setCurrentIndex(prev => Math.min(prev + 1, studyCards.length - 1));
  };

  const handlePrev = () => {
    setFlipped(false);
    setCurrentIndex(prev => Math.max(prev - 1, 0));
  };

  const startStudy = () => {
    const unknown = subjectCards.filter(c => !c.known);
    if (unknown.length === 0) return;
    setStudyMode(true);
    setCurrentIndex(0);
    setFlipped(false);
  };

  const exitStudy = () => {
    setStudyMode(false);
    setFlipped(false);
    setCurrentIndex(0);
  };

  if (loading) {
    return (
      <Card>
        <CardHeader title="Flashcards" subtitle={`${subjectName} — study with flip cards`} icon={<Layers className="w-4 h-4" />} />
        <CardBody>
          <div className="flex items-center justify-center py-8">
            <Loader2 className="w-6 h-6 text-brand-500 animate-spin" />
          </div>
        </CardBody>
      </Card>
    );
  }

  // Study mode
  if (studyMode && studyCards.length > 0) {
    const card = studyCards[Math.min(currentIndex, studyCards.length - 1)];
    if (!card) {
      setStudyMode(false);
      return null;
    }

    return (
      <Card>
        <CardHeader title="Flashcard Study Mode" subtitle={`${subjectName} — ${currentIndex + 1} of ${studyCards.length}`} icon={<Layers className="w-4 h-4" />} />
        <CardBody>
          <ProgressBar value={currentIndex + 1} max={studyCards.length} variant="brand" size="md" />

          <div
            className="mt-6 mx-auto max-w-lg min-h-[280px] rounded-2xl border-2 border-brand-200 bg-white cursor-pointer select-none transition-all hover:shadow-lg active:scale-[0.98]"
            onClick={() => setFlipped(!flipped)}
          >
            <div className="flex flex-col items-center justify-center min-h-[280px] p-8 text-center">
              <div className="flex items-center gap-2 mb-4">
                <Badge variant={flipped ? 'accent' : 'brand'}>
                  {flipped ? 'Answer' : 'Question'}
                </Badge>
                <Badge variant={card.difficulty === 'easy' ? 'accent' : card.difficulty === 'hard' ? 'danger' : 'warning'}>
                  {card.difficulty}
                </Badge>
              </div>
              <p className="text-lg font-bold text-ink-800 whitespace-pre-line">
                {flipped ? card.back : card.front}
              </p>
              <div className="flex items-center gap-1.5 mt-6 text-xs text-ink-400">
                <RotateCw className="w-3 h-3" />
                <span>Click card to flip</span>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between mt-6">
            <Button variant="ghost" size="sm" icon={<ChevronLeft className="w-4 h-4" />} onClick={handlePrev} disabled={currentIndex === 0}>
              Prev
            </Button>

            <div className="flex gap-2">
              <Button
                variant="success"
                size="sm"
                icon={<CheckCircle2 className="w-4 h-4" />}
                onClick={() => handleMarkKnown(card.id)}
              >
                I Know This
              </Button>
            </div>

            {currentIndex < studyCards.length - 1 ? (
              <Button size="sm" onClick={handleNext}>
                Next <ChevronRight className="w-4 h-4" />
              </Button>
            ) : (
              <Button size="sm" onClick={exitStudy}>Done</Button>
            )}
          </div>

          <div className="flex justify-center mt-4">
            <Button variant="ghost" size="sm" onClick={exitStudy}>Exit Study Mode</Button>
          </div>
        </CardBody>
      </Card>
    );
  }

  // Normal mode — list + manage
  return (
    <Card>
      <CardHeader
        title="Flashcards"
        subtitle={`${subjectName} — ${subjectCards.length} cards · ${knownCount} known`}
        icon={<Layers className="w-4 h-4" />}
        action={
          <div className="flex gap-2">
            {studyCards.length > 0 && (
              <Button size="sm" variant="secondary" icon={<Layers className="w-3 h-3" />} onClick={startStudy}>
                Study
              </Button>
            )}
            <Button size="sm" variant="ghost" icon={<Plus className="w-3 h-3" />} onClick={() => setShowAddForm(!showAddForm)}>
              Add
            </Button>
          </div>
        }
      />
      <CardBody>
        {subjectCards.length > 0 && (
          <div className="mb-4">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-xs text-ink-400">Mastery progress</span>
              <span className="text-xs font-semibold text-ink-600">{knownCount}/{subjectCards.length}</span>
            </div>
            <ProgressBar value={knownCount} max={subjectCards.length} variant="accent" size="sm" />
          </div>
        )}

        {showAddForm && (
          <form onSubmit={handleAdd} className="space-y-3 mb-4 p-4 rounded-xl bg-ink-50 border border-ink-100">
            <div>
              <label className="text-xs font-medium text-ink-500 mb-1.5 block">Front (Question / Term)</label>
              <textarea
                value={front}
                onChange={e => setFront(e.target.value)}
                placeholder="e.g. What is the time complexity of binary search?"
                className="input-base min-h-[60px] resize-y"
                required
              />
            </div>
            <div>
              <label className="text-xs font-medium text-ink-500 mb-1.5 block">Back (Answer / Definition)</label>
              <textarea
                value={back}
                onChange={e => setBack(e.target.value)}
                placeholder="e.g. O(log n) — it halves the search space each step."
                className="input-base min-h-[60px] resize-y"
                required
              />
            </div>
            <div>
              <label className="text-xs font-medium text-ink-500 mb-1.5 block">Difficulty</label>
              <div className="flex gap-2">
                {(['easy', 'medium', 'hard'] as const).map(d => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => setDifficulty(d)}
                    className={`flex-1 py-2 rounded-lg text-sm font-semibold capitalize transition ${
                      difficulty === d
                        ? d === 'easy' ? 'bg-accent-600 text-white' : d === 'hard' ? 'bg-danger-600 text-white' : 'bg-warning-500 text-white'
                        : 'bg-white text-ink-500 border border-ink-200'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex gap-2">
              <Button type="submit" size="sm" disabled={saving} icon={saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}>
                {saving ? 'Saving...' : 'Add Card'}
              </Button>
              <Button type="button" variant="ghost" size="sm" onClick={() => setShowAddForm(false)}>Cancel</Button>
            </div>
          </form>
        )}

        {subjectCards.length > 0 ? (
          <div className="space-y-2">
            {subjectCards.map(card => (
              <div key={card.id} className="group p-3 rounded-xl border border-ink-100 hover:bg-ink-50 transition">
                <div className="flex items-start gap-3">
                  <button
                    onClick={() => updateCard(card.id, { known: !card.known })}
                    className="shrink-0 mt-0.5 transition active:scale-90"
                    title={card.known ? 'Mark as unknown' : 'Mark as known'}
                  >
                    {card.known
                      ? <CheckCircle2 className="w-5 h-5 text-accent-500" />
                      : <Circle className="w-5 h-5 text-ink-300 hover:text-ink-400" />}
                  </button>
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-medium ${card.known ? 'text-ink-400 line-through' : 'text-ink-700'}`}>
                      {card.front}
                    </p>
                    <p className="text-xs text-ink-500 mt-1 bg-ink-50 rounded-lg p-2">
                      {card.back}
                    </p>
                  </div>
                  <Badge variant={card.difficulty === 'easy' ? 'accent' : card.difficulty === 'hard' ? 'danger' : 'warning'}>
                    {card.difficulty}
                  </Badge>
                  <button
                    onClick={() => deleteCard(card.id)}
                    className="text-ink-300 hover:text-danger-600 opacity-0 group-hover:opacity-100 transition shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          !showAddForm && (
            <EmptyState
              icon={<Layers className="w-8 h-8" />}
              title="No flashcards yet"
              message="Create flashcards for quick revision. Add question-answer pairs and study them in flip-card mode."
              action={<Button size="sm" icon={<Plus className="w-4 h-4" />} onClick={() => setShowAddForm(true)}>Create Flashcard</Button>}
            />
          )
        )}
      </CardBody>
    </Card>
  );
}
