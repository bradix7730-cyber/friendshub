// AI study tools. Two providers, chosen with AI_PROVIDER in the server settings:
//   AI_PROVIDER=gemini     -> Google AI Studio (free tier, for education). Uses GEMINI_API_KEY.
//   AI_PROVIDER=anthropic  -> Claude API (paid, for the final project). Uses ANTHROPIC_API_KEY.
import { HttpError, isNonEmptyString, clampCount, extractJson, validateQuiz, buildQuizPrompt } from './lib.mjs';
import { userAiKey } from './social.mjs';

const ANTHROPIC_KEY = process.env.ANTHROPIC_API_KEY;
const ANTHROPIC_MODEL = process.env.AI_MODEL || 'claude-haiku-5-5';
const GEMINI_KEY = process.env.GEMINI_API_KEY;
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

// Automatic setup, so you only paste keys:
//   Only a Gemini key            -> Gemini (free)
//   Only a Claude key            -> Claude
//   Both keys                    -> Gemini first, Claude as backup when Gemini fails
// AI_PROVIDER and AI_FALLBACK are optional overrides. Set AI_FALLBACK to an empty value to turn the backup off.
const PROVIDER = (process.env.AI_PROVIDER
  || (GEMINI_KEY ? 'gemini' : ANTHROPIC_KEY ? 'anthropic' : 'gemini')).toLowerCase();
const FALLBACK = (process.env.AI_FALLBACK !== undefined
  ? process.env.AI_FALLBACK
  : (GEMINI_KEY && ANTHROPIC_KEY ? 'anthropic' : '')).toLowerCase();

const SYSTEM_PROMPT = `You are the AI Study Assistant inside friendsHub, a workspace for university students.
Explain things clearly and simply. Use short paragraphs or short lists when they help, and give a quick example when it makes a concept easier.
Reply in the language the student writes in (English or Tagalog).`;

const hasKey = (name) => (name === 'gemini' ? !!GEMINI_KEY : !!ANTHROPIC_KEY);
const label = (name) => (name === 'gemini' ? `Gemini, ${GEMINI_MODEL}` : `Claude, ${ANTHROPIC_MODEL}`);

export function aiStatus() {
  const main = hasKey(PROVIDER) ? `primary: ${label(PROVIDER)}` : `primary ${PROVIDER} has no API key`;
  const backup = FALLBACK
    ? hasKey(FALLBACK) ? `, backup: ${label(FALLBACK)}` : `, backup ${FALLBACK} has no API key`
    : ', no backup';
  return `${main}${backup}`;
}

async function callAnthropic({ system, prompt, maxTokens, image, apiKey }) {
  let res;
  try {
    res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: ANTHROPIC_MODEL,
        max_tokens: maxTokens,
        system,
        messages: [{
          role: 'user',
          content: image
            ? [{ type: 'image', source: { type: 'base64', media_type: image.mime, data: image.data } }, { type: 'text', text: prompt }]
            : prompt,
        }],
      }),
    });
  } catch {
    throw new HttpError(502, 'Could not reach the AI service. Please try again later.');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    console.error(`Claude API error ${res.status}:`, data?.error?.message ?? 'no details');
    throw new HttpError(502, 'The AI service returned an error. Please try again later.');
  }
  return (data.content ?? []).filter((b) => b.type === 'text').map((b) => b.text).join('\n').trim();
}

async function callGemini({ system, prompt, maxTokens, image, apiKey }) {
  let res;
  try {
    res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: system }] },
        contents: [{
          role: 'user',
          parts: image
            ? [{ inline_data: { mime_type: image.mime, data: image.data } }, { text: prompt }]
            : [{ text: prompt }],
        }],
        generationConfig: { maxOutputTokens: maxTokens },
      }),
    });
  } catch {
    throw new HttpError(502, 'Could not reach the AI service. Please try again later.');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    console.error(`Gemini API error ${res.status}:`, data?.error?.message ?? 'no details');
    if (res.status === 429) throw new HttpError(429, 'The free AI limit was reached for now. Please try again in a minute.');
    // Show Google's own reason so the problem can be fixed (the key itself is never included)
    const reason = String(data?.error?.message ?? 'no details').slice(0, 300);
    throw new HttpError(502, `Google (Gemini) said: ${res.status} ${reason}`);
  }
  const parts = data?.candidates?.[0]?.content?.parts ?? [];
  return parts.map((p) => p.text ?? '').join('\n').trim();
}

const CALLERS = { gemini: callGemini, anthropic: callAnthropic };

// Errors that mean "try the backup": free limit reached, service down, or no network
const RETRYABLE = new Set([429, 500, 502, 503]);

// Single entry point used by every AI route: primary first, backup only if set and the primary failed
// Uses the asking user's own provider and key only. Nothing is paid from the server owner's account.
async function callModel(user, args) {
  const apiKey = userAiKey(user);
  if (!apiKey) {
    throw new HttpError(403, 'Add your own AI key in your profile to use the AI tools (Gemini is free, Claude is paid).');
  }
  if (user.aiProvider === 'anthropic') return callAnthropic({ ...args, apiKey });
  return callGemini({ ...args, apiKey });
}

const chat = async ({ user, body }) => {
  if (!isNonEmptyString(body.message, 4000)) throw new HttpError(400, 'Message is required (up to 4,000 characters).');
  const reply = await callModel(user, { system: SYSTEM_PROMPT, prompt: body.message.trim(), maxTokens: 1024 });
  return { reply };
};

const summarize = async ({ user, body }) => {
  if (!isNonEmptyString(body.text, 20000)) throw new HttpError(400, 'Text is required (up to 20,000 characters).');
  const title = isNonEmptyString(body.title, 200) ? body.title.trim() : 'Study notes';
  const summary = await callModel(user, {
    system: SYSTEM_PROMPT,
    prompt: `Summarize these study notes for exam review. Give the key takeaways as short bullet points, then 3 flashcard-style question and answer pairs.\n\nTitle: ${title}\n\n<notes>\n${body.text.trim()}\n</notes>`,
    maxTokens: 1200,
  });
  return { summary };
};

const quiz = async ({ user, body }) => {
  if (!isNonEmptyString(body.topic, 200)) throw new HttpError(400, 'Topic is required.');
  const count = clampCount(body.count);
  const raw = await callModel(user, {
    system: 'You write accurate multiple-choice study questions. Output only JSON.',
    prompt: buildQuizPrompt(body.topic.trim(), count),
    maxTokens: 2000,
  });
  return { quiz: validateQuiz(extractJson(raw), count) };
};

const search = async ({ user, body }) => {
  if (!isNonEmptyString(body.query, 500)) throw new HttpError(400, 'Query is required (up to 500 characters).');
  const answer = await callModel(user, {
    system: `${SYSTEM_PROMPT}\nYou cannot browse the web. If the question needs live information, say so, then suggest the kind of study resource that would answer it.`,
    prompt: body.query.trim(),
    maxTokens: 800,
  });
  return { answer };
};

const parseImage = (dataUrl) => {
  const m = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(typeof dataUrl === 'string' ? dataUrl : '');
  if (!m) throw new HttpError(400, 'Send a JPG, PNG, or WebP photo.');
  if (m[2].length > 1_500_000) throw new HttpError(400, 'The photo is too large. Try a smaller picture.');
  return { mime: m[1], data: m[2] };
};

const vision = async ({ user, body }) => {
  const image = parseImage(body.image);
  const prompt = isNonEmptyString(body.prompt, 1000)
    ? body.prompt.trim()
    : 'Explain what this assignment or quiz question is asking, then guide me step by step. Do not just give the final answer.';
  const answer = await callModel(user, {
    system: `${SYSTEM_PROMPT}
The student sent a photo of an assignment, quiz, or notes. Teach them: name the topic, explain the concept, show the steps, and check their work if they show it. Do not just give the final answer unless they ask for it after trying. If the photo is unclear, say so.`,
    prompt,
    maxTokens: 1200,
    image,
  });
  return { answer };
};

export const aiRoutes = [
  { method: 'POST', path: '/api/ai/vision', auth: true, fn: vision },
  { method: 'POST', path: '/api/ai/chat', auth: true, fn: chat },
  { method: 'POST', path: '/api/ai/summarize', auth: true, fn: summarize },
  { method: 'POST', path: '/api/ai/quiz', auth: true, fn: quiz },
  { method: 'POST', path: '/api/ai/search', auth: true, fn: search },
];
