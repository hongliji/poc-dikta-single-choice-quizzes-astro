export interface UiConfig {
  pageTitle?: string;
  defaultTitle?: string;
  defaultSubtitle?: string;
  defaultTopic?: string;
  logoAlt?: string;
  illustrationAltWithTopic?: string;
  illustrationAltDefault?: string;
  progressTemplate?: string;
  scoreTemplate?: string;
  prevButton?: string;
  hintButton?: string;
  nextButton?: string;
  finishButton?: string;
  shortcutsHtml?: string;
  defaultCorrectFeedback?: string;
  defaultWrongFeedback?: string;
  summaryHeading?: string;
  restartButton?: string;
  practiceWrongButton?: string;
  reviewHeading?: string;
  commentHigh?: string;
  commentMid?: string;
  commentLow?: string;
  unansweredLabel?: string;
  unsetLabel?: string;
  yourAnswerLabel?: string;
  correctAnswerLabel?: string;
  defaultReviewExplanation?: string;
  backToSummaryLabel?: string;
  startQuizButton?: string;
}

export interface QuizMeta {
  quizId?: string;
  pageTitle?: string;
  title?: string;
  subtitle?: string;
}

export interface QuizOption {
  text: string;
  correct: boolean;
  reason?: string;
}

export interface QuizQuestion {
  topic?: string;
  question: string;
  image?: string;
  options: QuizOption[];
  hint?: string;
}

export interface QuizDefinition {
  slug: string;
  quizId: string;
  pageTitle: string;
  title: string;
  subtitle: string;
  questions: QuizQuestion[];
  topics: string[];
}

type JsonModule<T = unknown> = { default: T };

const dataModules = import.meta.glob<JsonModule>('../../data/*.json', {
  eager: true,
});

function getFileName(modulePath: string): string {
  const parts = modulePath.split('/');
  return parts[parts.length - 1] ?? modulePath;
}

function unwrapModule<T>(mod: JsonModule<T> | T): T {
  if (mod && typeof mod === 'object' && 'default' in mod) {
    return (mod as JsonModule<T>).default;
  }
  return mod as T;
}

export function getUiConfig(): UiConfig {
  for (const [modulePath, mod] of Object.entries(dataModules)) {
    if (getFileName(modulePath) === 'ui-config.json') {
      return unwrapModule<UiConfig>(mod as JsonModule<UiConfig>) ?? {};
    }
  }
  return {};
}

function extractQuestions(payload: unknown): QuizQuestion[] {
  if (Array.isArray(payload)) {
    return payload as QuizQuestion[];
  }
  if (
    payload &&
    typeof payload === 'object' &&
    'questions' in payload &&
    Array.isArray((payload as { questions?: unknown }).questions)
  ) {
    return (payload as { questions: QuizQuestion[] }).questions;
  }
  return [];
}

/**
 * Automatically discovers every quiz pair in `data/`:
 *   - `quiz-<id>.json` (optional metadata; falls back to ui-config defaults)
 *   - `quiz-<id>-questions.json` (required questions array)
 *
 * Adding `data/quiz-003.json` and `data/quiz-003-questions.json` automatically
 * creates `/quizzes/quiz-003/` and adds it to the summary page.
 */
export function getAllQuizzes(): QuizDefinition[] {
  const ui = getUiConfig();
  const metaBySlug = new Map<string, QuizMeta>();
  const questionsBySlug = new Map<string, QuizQuestion[]>();

  for (const [modulePath, mod] of Object.entries(dataModules)) {
    const fileName = getFileName(modulePath);

    const questionsMatch = fileName.match(/^(quiz-[a-zA-Z0-9_-]+)-questions\.json$/);
    if (questionsMatch) {
      const slug = questionsMatch[1];
      const payload = unwrapModule(mod);
      questionsBySlug.set(slug, extractQuestions(payload));
      continue;
    }

    const metaMatch = fileName.match(/^(quiz-[a-zA-Z0-9_-]+)\.json$/);
    if (metaMatch) {
      const slug = metaMatch[1];
      const meta = unwrapModule<QuizMeta>(mod as JsonModule<QuizMeta>);
      metaBySlug.set(slug, meta ?? {});
    }
  }

  const quizzes: QuizDefinition[] = [];

  for (const [slug, questions] of questionsBySlug.entries()) {
    if (!questions.length) {
      throw new Error(`data/${slug}-questions.json does not contain any questions.`);
    }

    const meta = metaBySlug.get(slug) ?? {};
    const inferredId = slug.replace(/^quiz-/, '');
    const quizId = (meta.quizId || inferredId).trim();

    const pageTitle = meta.pageTitle || ui.pageTitle || `互動單選測驗（${quizId}）`;
    const title = meta.title || ui.defaultTitle || pageTitle;
    const subtitle = meta.subtitle || ui.defaultSubtitle || '';

    const topicSet = new Set<string>();
    for (const q of questions) {
      if (q.topic && q.topic.trim()) {
        topicSet.add(q.topic.trim());
      }
    }

    quizzes.push({
      slug,
      quizId,
      pageTitle,
      title,
      subtitle,
      questions,
      topics: Array.from(topicSet),
    });
  }

  quizzes.sort((a, b) =>
    a.quizId.localeCompare(b.quizId, undefined, { numeric: true, sensitivity: 'base' })
  );

  return quizzes;
}
