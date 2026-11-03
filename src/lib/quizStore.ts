import type { QuizQuestion } from './quizBank';

interface GeneratedQuizData {
  questions: QuizQuestion[];
  sourceTitle: string;
}

let pendingQuiz: GeneratedQuizData | null = null;

export function setPendingQuiz(data: GeneratedQuizData): void {
  pendingQuiz = data;
}

export function takePendingQuiz(): GeneratedQuizData | null {
  const data = pendingQuiz;
  pendingQuiz = null;
  return data;
}

export function hasPendingQuiz(): boolean {
  return pendingQuiz !== null;
}
