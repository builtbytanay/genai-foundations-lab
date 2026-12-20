# GenAI Foundations Lab

A beginner-friendly interactive website for understanding **tokens, embeddings, transformers, context windows, and training**. English explanations include short Romanized Bangla summaries.

## Run locally

Requirements: Python 3 to serve the website; Node.js 18+ to run tests. No packages, API keys, or build step required.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Open <http://localhost:8000>. Run the command from the repository directory. Alternatively, `npm start` runs the same server.

## Experiments

| Concept | Try it | What it actually implements |
| --- | --- | --- |
| Tokens | Edit a sentence | Unicode word-and-punctuation splitting; not a production tokenizer |
| Embeddings | Compare two words | Cosine similarity of hand-authored 3D vectors |
| Transformers | Select a token position | A causal attention row with invented recency/repetition scores |
| Context window | Move the input budget slider | Dropping the oldest toy tokens |
| Training | Edit the corpus and preceding token | Retraining a count-based bigram model |

These are educational simulations. This project does not implement or train a neural LLM. Real tokenizers, learned embedding dimensions, transformer layers, context policies, and neural training are more involved. The site makes no requests to AI services and stores no inputs.

## Suggested learning path

1. **Tokens:** enter English and Bangla text. Compare words and punctuation with the toy token count; remember that a real model may split them differently.
2. **Embeddings:** compare `cat` with `dog`, then `cat` with `car`. Inspect both vectors and their cosine similarity.
3. **Transformers:** select an early position and then the final position. Observe how the causal mask prevents attention to later positions.
4. **Context window:** shrink the budget until the name at the start disappears. Consider why an application might summarize older messages.
5. **Training:** add more `I like dogs.` examples. Observe how the probability after `like` changes in the count model.

Banglay: protita demo-te input bodle output dekho, tarpor nijer bhashay bojhao keno output bodlalo. Ei experiment-gulo bujhle LLM API ar RAG shekhar dike egote paro.

## Test

```sh
node --test
```

Tests verify Unicode splitting, cosine edge cases, causal masking and normalization, context boundaries, and bigram probabilities after retraining.

## Files

- `index.html`, `styles.css`: responsive interface, system fonts, labeled inputs.
- `app.js`: interactive demos, safe escaping of user-provided text.
- `core.js`: pure educational algorithms.
- `tests/core.test.js`: tests using Node's built-in test runner.

## Hosting

Serve the repository root on any static host that supports JavaScript modules. GitHub Pages can host it if enabled separately for the repository; pushing this project does not automatically publish a website.
