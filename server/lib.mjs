// Helpers for the friendsHub AI server. Kept free of network code so they can be tested on their own.

export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

export const MAX_BODY_BYTES = 2_000_000;

export const isNonEmptyString = (value, maxLength) =>
  typeof value === 'string' && value.trim().length > 0 && value.length <= maxLength;

export const clampCount = (value) => {
  const n = Number.parseInt(value, 10);
  return Number.isFinite(n) ? Math.min(10, Math.max(1, n)) : 3;
};

// Pulls the JSON object out of a model reply, even if it wrapped it in text or code fences
export const extractJson = (text) => {
  const start = text.indexOf('{');
  const end = text.lastIndexOf('}');
  if (start === -1 || end <= start) {
    throw new HttpError(502, 'The AI returned an unexpected format. Please try again.');
  }
  try {
    return JSON.parse(text.slice(start, end + 1));
  } catch {
    throw new HttpError(502, 'The AI returned invalid JSON. Please try again.');
  }
};

// Keeps only well-formed questions so the app never renders broken data
export const validateQuiz = (data, count) => {
  if (!data || !Array.isArray(data.quiz)) {
    throw new HttpError(502, 'The AI quiz was missing its questions. Please try again.');
  }
  const quiz = data.quiz
    .filter(
      (q) =>
        q &&
        typeof q.question === 'string' &&
        Array.isArray(q.options) &&
        q.options.length >= 2 &&
        Number.isInteger(q.correctAnswerIndex) &&
        q.correctAnswerIndex >= 0 &&
        q.correctAnswerIndex < q.options.length
    )
    .slice(0, count)
    .map((q) => ({
      question: q.question,
      options: q.options.map(String),
      correctAnswerIndex: q.correctAnswerIndex,
      explanation: typeof q.explanation === 'string' ? q.explanation : '',
    }));
  if (quiz.length === 0) {
    throw new HttpError(502, 'No valid quiz questions were generated. Please try again.');
  }
  return quiz;
};

export const buildQuizPrompt = (topic, count) => `Create ${count} multiple-choice study questions about: ${topic}.

Return ONLY valid JSON in this exact shape, with no other text:
{"quiz":[{"question":"...","options":["...","...","...","..."],"correctAnswerIndex":0,"explanation":"..."}]}

Rules:
- Exactly 4 options per question.
- correctAnswerIndex is the 0-based index of the one correct option.
- The explanation is one or two sentences.`;
