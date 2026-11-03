import type { QuizQuestion } from './quizBank';

const STOP_WORDS = new Set([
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
  'over', 'under', 'again', 'further', 'here', 'there', 'also',
  'using', 'used', 'called', 'known', 'defined', 'allows', 'enables',
  'provides', 'means', 'refers', 'consists', 'contains', 'includes',
  'involves', 'requires', 'supports', 'operates', 'works',
  'type', 'form', 'kind', 'part', 'one', 'two', 'three', 'first', 'second',
  'their', 'its', 'his', 'her', 'our', 'your', 'my', 'them', 'him',
  'any', 'many', 'much', 'such', 'between', 'within', 'without',
]);

function tokenize(text: string): string[] {
  return text.toLowerCase()
    .replace(/[^a-z0-9\s-]/g, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

function extractKeyTerms(text: string, max: number): string[] {
  const words = tokenize(text);
  const freq: Record<string, number> = {};

  for (const word of words) {
    if (word.length < 3 || STOP_WORDS.has(word)) continue;
    freq[word] = (freq[word] || 0) + 1;
  }

  return Object.entries(freq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, max)
    .map(([word]) => word);
}

function splitIntoSentences(text: string): string[] {
  return text
    .replace(/\n+/g, ' ')
    .split(/(?<=[.!?])\s+(?=[A-Z0-9])/)
    .map(s => s.trim())
    .filter(s => s.length > 15 && s.length < 500);
}

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function capitalize(word: string): string {
  return word.charAt(0).toUpperCase() + word.slice(1);
}

function buildOptions(
  correctTerm: string,
  allTerms: string[],
  minDistractors: number,
): { options: string[]; correctIndex: number } | null {
  const distractors = shuffleArray(
    allTerms.filter(t => t !== correctTerm && t.length > 2)
  ).slice(0, Math.max(minDistractors, 3));

  if (distractors.length < 2) return null;

  const options = shuffleArray([correctTerm, ...distractors]);
  return {
    options: options.map(capitalize),
    correctIndex: options.indexOf(correctTerm),
  };
}

function generateDefinitionQuestion(
  sentence: string,
  keyTerm: string,
  allTerms: string[],
): QuizQuestion | null {
  const built = buildOptions(keyTerm, allTerms, 3);
  if (!built) return null;

  const snippet = sentence.slice(0, 150);
  return {
    q: `Which term is best described by the following?\n\n"${snippet}${sentence.length > 150 ? '...' : ''}"`,
    options: built.options,
    correct: built.correctIndex,
    explanation: `The passage describes "${capitalize(keyTerm)}".`,
  };
}

function generateFillInBlankQuestion(
  sentence: string,
  keyTerm: string,
  allTerms: string[],
): QuizQuestion | null {
  const termPattern = new RegExp(`\\b${keyTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i');
  if (!termPattern.test(sentence)) return null;

  const blanked = sentence.replace(termPattern, '_____');
  const built = buildOptions(keyTerm, allTerms, 3);
  if (!built) return null;

  return {
    q: `Fill in the blank:\n\n${blanked}`,
    options: built.options,
    correct: built.correctIndex,
    explanation: `The missing term is "${capitalize(keyTerm)}" based on the context.`,
  };
}

function generateTrueFalseQuestion(
  sentence: string,
  allTerms: string[],
): QuizQuestion | null {
  const terms = extractKeyTerms(sentence, 5);
  if (terms.length === 0) return null;

  const coinFlip = Math.random() > 0.5;

  if (coinFlip) {
    return {
      q: `True or False:\n\n${sentence.slice(0, 200)}`,
      options: ['True', 'False'],
      correct: 0,
      explanation: 'This statement is taken directly from the study material and is true.',
    };
  }

  const correctTerm = terms[0];
  const wrongPool = allTerms.filter(t => t !== correctTerm && t.length > 3);
  if (wrongPool.length === 0) {
    return {
      q: `True or False:\n\n${sentence.slice(0, 200)}`,
      options: ['True', 'False'],
      correct: 0,
      explanation: 'This statement is taken directly from the study material and is true.',
    };
  }

  const wrongTerm = shuffleArray(wrongPool)[0];
  const modifiedSentence = sentence.replace(
    new RegExp(`\\b${correctTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i'),
    capitalize(wrongTerm),
  );

  return {
    q: `True or False:\n\n${modifiedSentence.slice(0, 200)}`,
    options: ['True', 'False'],
    correct: 1,
    explanation: `This statement is false. The original text uses "${capitalize(correctTerm)}" instead of "${capitalize(wrongTerm)}".`,
  };
}

function generateConceptQuestion(
  keyTerm: string,
  allTerms: string[],
  sentences: string[],
): QuizQuestion | null {
  const relevantSentence = sentences.find(s =>
    new RegExp(`\\b${keyTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'i').test(s) && s.length > 20
  );
  if (!relevantSentence) return null;

  const contextSnippet = relevantSentence
    .replace(new RegExp(`\\b${keyTerm.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'gi'), '_____')
    .slice(0, 150);

  const built = buildOptions(keyTerm, allTerms, 3);
  if (!built) return null;

  return {
    q: `Based on the study material, which term fits in the blank?\n\n"${contextSnippet}${relevantSentence.length > 150 ? '...' : ''}"`,
    options: built.options,
    correct: built.correctIndex,
    explanation: `"${capitalize(keyTerm)}" is the correct term based on the study material.`,
  };
}

interface QuestionContext {
  sentence: string;
  keyTerm: string;
  allTerms: string[];
  sentences: string[];
}

type GeneratorFn = (ctx: QuestionContext) => QuizQuestion | null;

const generators: GeneratorFn[] = [
  ctx => generateDefinitionQuestion(ctx.sentence, ctx.keyTerm, ctx.allTerms),
  ctx => generateFillInBlankQuestion(ctx.sentence, ctx.keyTerm, ctx.allTerms),
  ctx => generateTrueFalseQuestion(ctx.sentence, ctx.allTerms),
  ctx => generateConceptQuestion(ctx.keyTerm, ctx.allTerms, ctx.sentences),
];

export function generateQuizFromText(text: string, count: number = 5): QuizQuestion[] {
  if (!text.trim() || text.length < 50) return [];

  const sentences = splitIntoSentences(text);
  if (sentences.length < 2) return [];

  const allTerms = extractKeyTerms(text, 40);
  if (allTerms.length < 3) return [];

  const questions: QuizQuestion[] = [];
  const usedSentences = new Set<number>();
  let attempts = 0;
  const maxAttempts = Math.max(sentences.length * 6, 30);

  while (questions.length < count && attempts < maxAttempts) {
    const sentIdx = Math.floor(Math.random() * sentences.length);
    const sentence = sentences[sentIdx];
    const sentenceTerms = extractKeyTerms(sentence, 5);

    attempts++;

    if (sentenceTerms.length === 0) continue;

    const keyTerm = sentenceTerms[0];
    const ctx: QuestionContext = { sentence, keyTerm, allTerms, sentences };

    const genIdx = (questions.length + attempts) % generators.length;
    const question = generators[genIdx](ctx);

    if (question) {
      if (!usedSentences.has(sentIdx)) {
        questions.push(question);
        usedSentences.add(sentIdx);
      }
    }
  }

  return questions;
}
