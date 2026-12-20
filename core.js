// Teaching models: these deliberately do not reproduce a production LLM.
export function tokenize(text) {
  return text.match(/\p{L}[\p{L}\p{M}\p{N}]*|\p{N}+|[^\s\p{L}\p{M}\p{N}]/gu) ?? [];
}

export function cosine(a, b) {
  if (a.length !== b.length || !a.length) throw new Error('Vectors must have the same nonzero dimension.');
  const normA = Math.hypot(...a), normB = Math.hypot(...b);
  return normA && normB ? a.reduce((sum, v, i) => sum + v * b[i], 0) / (normA * normB) : 0;
}

export const vectors = {
  cat: [0.95, 0.1, 0.15], dog: [0.9, 0.2, 0.1],
  car: [0.05, 0.95, 0.15], bus: [0.05, 0.9, 0.3],
  apple: [0.1, 0.1, 0.95], banana: [0.2, 0.05, 0.9]
};

export function attention(words, selected) {
  if (!Number.isInteger(selected) || selected < 0 || selected >= words.length) return [];
  // Invented scores: recency plus repeated-word affinity, with a causal mask.
  const scores = words.slice(0, selected + 1).map((word, i) =>
    Math.exp((word.toLowerCase() === words[selected].toLowerCase() ? 1 : 0) + (i - selected) * 0.3));
  const total = scores.reduce((a, b) => a + b, 0);
  return words.map((_, i) => i <= selected ? scores[i] / total : 0);
}

export function contextSlice(text, budget) {
  if (!Number.isInteger(budget) || budget < 1) throw new Error('Budget must be a positive integer.');
  const tokens = tokenize(text);
  return { kept: tokens.slice(-budget), dropped: tokens.slice(0, Math.max(0, tokens.length - budget)) };
}

export function trainBigram(corpus, previous) {
  const words = tokenize(corpus.toLowerCase());
  const counts = new Map();
  for (let i = 0; i < words.length - 1; i++) {
    if (words[i] === previous.toLowerCase().trim()) counts.set(words[i + 1], (counts.get(words[i + 1]) ?? 0) + 1);
  }
  const total = [...counts.values()].reduce((a, b) => a + b, 0);
  return [...counts].map(([word, count]) => ({ word, count, probability: count / total }))
    .sort((a, b) => b.count - a.count || a.word.localeCompare(b.word));
}
