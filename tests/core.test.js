import test from 'node:test';
import assert from 'node:assert/strict';
import { tokenize, cosine, attention, contextSlice, trainBigram } from '../core.js';

test('toy tokenization preserves Unicode words and punctuation; empty input is empty', () => {
  assert.deepEqual(tokenize('Hello, বাংলা!'), ['Hello', ',', 'বাংলা', '!']);
  assert.deepEqual(tokenize('  '), []);
});
test('cosine handles parallel, orthogonal, opposite and zero vectors', () => {
  assert.equal(cosine([1, 0], [2, 0]), 1);
  assert.equal(cosine([1, 0], [0, 1]), 0);
  assert.equal(cosine([1, 0], [-1, 0]), -1);
  assert.equal(cosine([0, 0], [1, 0]), 0);
  assert.throws(() => cosine([1], [1, 2]));
});
test('causal attention normalizes visible positions and never sees future words', () => {
  const weights = attention(['a', 'b', 'a', 'c'], 1);
  assert.ok(Math.abs(weights.reduce((a, b) => a + b, 0) - 1) < 1e-12);
  assert.deepEqual(weights.slice(2), [0, 0]);
  assert.deepEqual(attention([], 0), []);
});
test('context drops only overflow and respects exact and oversized budgets', () => {
  assert.deepEqual(contextSlice('a b c', 2), { kept: ['b', 'c'], dropped: ['a'] });
  assert.deepEqual(contextSlice('a b', 2), { kept: ['a', 'b'], dropped: [] });
  assert.deepEqual(contextSlice('', 9), { kept: [], dropped: [] });
  assert.throws(() => contextSlice('a', 0));
});
test('bigram retraining changes empirical probabilities without inventing unseen transitions', () => {
  const result = trainBigram('I like cats. I like dogs. I like cats.', 'LIKE');
  assert.deepEqual(result, [{ word: 'cats', count: 2, probability: 2 / 3 }, { word: 'dogs', count: 1, probability: 1 / 3 }]);
  assert.deepEqual(trainBigram('like dogs', 'like'), [{ word: 'dogs', count: 1, probability: 1 }]);
  assert.deepEqual(trainBigram('a b', 'b'), []);
  assert.deepEqual(trainBigram('', 'like'), []);
});
