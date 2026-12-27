import assert from 'node:assert/strict';
import { extractJson, validateQuiz, clampCount, isNonEmptyString, HttpError } from './lib.mjs';

// extractJson handles plain JSON, code fences, and extra text
assert.deepEqual(extractJson('{"a":1}'), { a: 1 });
assert.deepEqual(extractJson('```json\n{"a":2}\n```'), { a: 2 });
assert.deepEqual(extractJson('Here you go: {"a":3} thanks'), { a: 3 });
assert.throws(() => extractJson('no json here'), HttpError);
assert.throws(() => extractJson('{broken json}'), HttpError);

// validateQuiz drops bad questions and trims to count
const good = { question: 'Q1', options: ['a', 'b', 'c'], correctAnswerIndex: 1, explanation: 'x' };
const bad = { question: 'Q2', options: ['a'], correctAnswerIndex: 0 };
const out = validateQuiz({ quiz: [bad, good, good, good] }, 2);
assert.equal(out.length, 2);
assert.equal(out[0].question, 'Q1');
assert.throws(() => validateQuiz({ quiz: [bad] }, 3), HttpError);
assert.throws(() => validateQuiz({}, 3), HttpError);

// clampCount keeps the count between 1 and 10
assert.equal(clampCount('5'), 5);
assert.equal(clampCount(99), 10);
assert.equal(clampCount(0), 1);
assert.equal(clampCount('abc'), 3);

// input validation
assert.equal(isNonEmptyString('  hi  ', 10), true);
assert.equal(isNonEmptyString('   ', 10), false);
assert.equal(isNonEmptyString('x'.repeat(11), 10), false);

console.log('lib tests passed');
