import { tokenize, cosine, vectors, attention, contextSlice, trainBigram } from './core.js';

const concepts = [
  { title: 'Tokens', sub: 'The pieces of language', explanation: 'Language models process tokens: numbered pieces of text that can be words, parts of words, punctuation, or bytes.', bangla: 'Shohoj bhabe: model text-ke chhoto chhoto tukro kore pore.', takeaway: 'Actual token boundaries depend on the model’s tokenizer. Character counts and word counts are not reliable token counts.' },
  { title: 'Embeddings', sub: 'Meaning as numbers', explanation: 'An embedding represents an item as a vector. Learned embeddings can place related items near one another in a high-dimensional space.', bangla: 'Shohoj bhabe: shobdo ba document-ke number-er list diye represent kora.', takeaway: 'Cosine similarity compares vector direction. Our three-dimensional vectors are hand-authored examples, not learned representations.' },
  { title: 'Transformers', sub: 'Connecting the context', explanation: 'Transformers combine attention, feed-forward layers, and position information. In a causal language model, attention can use the current and earlier tokens.', bangla: 'Shohoj bhabe: ager kon kon tukro ekhoner prediction-e kaje lagbe, attention sheta mix korte shahajjo kore.', takeaway: 'Real attention uses learned queries, keys, and values across multiple heads. This toy uses invented scores; attention weights alone are not a full explanation of model reasoning.' },
  { title: 'Context window', sub: 'What fits in one request', explanation: 'A model has a finite token budget. Instructions, conversation, retrieved documents, and generated output must fit within the applicable model limits.', bangla: 'Shohoj bhabe: ekbare model-er kache koto text thakte parbe, tar ekta shima ache.', takeaway: 'This demo drops the oldest toy tokens. Real applications may reject oversized inputs, summarize, or truncate differently. Reserve space for the response.' },
  { title: 'Training', sub: 'Learning from examples', explanation: 'Language-model pretraining adjusts parameters to predict tokens from context. Inference uses those learned parameters to produce an output.', bangla: 'Shohoj bhabe: training-e model-er parameter bodlay; shudhu chat korlei model abar train hoy na.', takeaway: 'This count-based bigram model learns only the next-word frequencies. Neural LLMs instead learn parameters with a loss function and gradient-based optimization.' }
];
const $ = selector => document.querySelector(selector);
const escapeHTML = value => String(value).replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
const chips = words => words.map(word => `<span class="chip">${escapeHTML(word)}</span>`).join('');
const bars = entries => entries.map(([word, value]) => `<div class="bar-row"><span>${escapeHTML(word)}</span><div class="track"><div class="fill" style="width:${Math.max(0, Math.min(100, value * 100))}%"></div></div><span>${Math.round(value * 100)}%</span></div>`).join('');
let current = 0;

function render() {
  const concept = concepts[current];
  $('#concepts').innerHTML = concepts.map((item, i) => `<button class="concept ${i === current ? 'active' : ''}" data-index="${i}" ${i === current ? 'aria-current="step"' : ''}><span class="number">0${i + 1}</span><span><strong>${item.title}</strong><small>${item.sub}</small></span><span class="arrow" aria-hidden="true">↗</span></button>`).join('');
  $('#step').textContent = `CONCEPT 0${current + 1} / 05`;
  $('#concept-title').textContent = concept.title;
  $('#explanation').textContent = concept.explanation;
  $('#bangla').textContent = concept.bangla;
  $('#takeaway').textContent = concept.takeaway;
  $('#progress').textContent = `${current + 1} of 5 concepts`;
  $('#next').textContent = current === 4 ? 'Back to tokens ↗' : 'Next concept ↗';
  [tokensDemo, embeddingDemo, transformerDemo, contextDemo, trainingDemo][current]();
}

function tokensDemo() {
  $('#experiment').innerHTML = '<label for="text">TRY A SENTENCE</label><textarea id="text" maxlength="2000" spellcheck="false">Generative AI learns patterns from data.</textarea><div class="output" aria-live="polite"><span id="token-count" class="muted"></span><div id="token-output" class="chips"></div></div><p class="notice">Toy word-and-punctuation splitter · not a model tokenizer or billing estimate.</p>';
  const update = () => { const tokens = tokenize($('#text').value); $('#token-count').textContent = `${tokens.length} toy tokens`; $('#token-output').innerHTML = chips(tokens); };
  $('#text').addEventListener('input', update); update();
}

function embeddingDemo() {
  const options = Object.keys(vectors).map(word => `<option>${word}</option>`).join('');
  $('#experiment').innerHTML = `<div class="columns"><div><label for="first">FIRST WORD</label><select id="first">${options}</select></div><div><label for="second">COMPARE WITH</label><select id="second">${options}</select></div></div><div class="output" aria-live="polite"><span class="muted">COSINE SIMILARITY · −1 TO 1</span><div id="similarity" class="score"></div><div id="coordinates" class="muted"></div></div><p class="notice">Try cat + dog, then cat + car. These vectors were chosen by hand for illustration.</p>`;
  $('#second').value = 'dog';
  const update = () => { const a = vectors[$('#first').value], b = vectors[$('#second').value]; $('#similarity').textContent = cosine(a, b).toFixed(3); $('#coordinates').textContent = `[${a.join(', ')}] ↔ [${b.join(', ')}]`; };
  $('#first').addEventListener('change', update); $('#second').addEventListener('change', update); update();
}

function transformerDemo() {
  const words = ['the', 'cat', 'sat', 'near', 'the', 'cat'];
  $('#experiment').innerHTML = '<label>SELECT A POSITION TO INSPECT</label><div id="words" class="chips"></div><div class="output" aria-live="polite"><span class="muted">ILLUSTRATIVE CAUSAL ATTENTION WEIGHTS</span><div id="weights"></div></div><p class="notice">Invented recency + repeated-word scores, normalized with softmax. Later positions are masked to zero. This is one illustrative attention row, not a transformer implementation.</p>';
  const update = selected => {
    $('#words').innerHTML = words.map((word, i) => `<button class="word-button ${i === selected ? 'selected' : ''}" data-position="${i}" aria-pressed="${i === selected}">${word} <small>${i + 1}</small></button>`).join('');
    $('#weights').innerHTML = bars(attention(words, selected).map((weight, i) => [`${words[i]} · ${i + 1}`, weight]));
  };
  $('#words').addEventListener('click', event => { const target = event.target.closest('[data-position]'); if (target) update(Number(target.dataset.position)); }); update(5);
}

function contextDemo() {
  $('#experiment').innerHTML = '<label for="context">CONVERSATION TEXT</label><textarea id="context" maxlength="2000">My name is Riya. I enjoy reading. Please explain how language models use context to answer a question.</textarea><label for="budget">INPUT BUDGET: <span id="budget-label"></span> TOY TOKENS</label><input type="range" id="budget" min="1" max="30" value="12"><div class="output" aria-live="polite"><span class="muted">DROPPED FROM THE INPUT</span><div id="dropped" class="chips dropped"></div><p class="muted">KEPT IN THE INPUT</p><div id="kept" class="chips"></div></div>';
  const update = () => { const budget = Number($('#budget').value); const result = contextSlice($('#context').value, budget); $('#budget-label').textContent = budget; $('#dropped').innerHTML = chips(result.dropped) || '<span class="muted">Nothing dropped</span>'; $('#kept').innerHTML = chips(result.kept) || '<span class="muted">No input</span>'; };
  $('#context').addEventListener('input', update); $('#budget').addEventListener('input', update); update();
}

function trainingDemo() {
  $('#experiment').innerHTML = '<label for="corpus">TRAINING EXAMPLES</label><textarea id="corpus" maxlength="5000" spellcheck="false">I like cats. I like dogs. I like cats. I enjoy learning.</textarea><label for="previous">PREDICT WHAT FOLLOWS THIS SINGLE TOKEN</label><input type="text" id="previous" maxlength="40" value="like"><div class="output" aria-live="polite"><span class="muted">BIGRAM NEXT-TOKEN PROBABILITIES</span><div id="predictions"></div></div><p class="notice">Edit the examples to retrain the count model immediately. It lowercases text and uses only the previous toy token.</p>';
  const update = () => { const entries = trainBigram($('#corpus').value, $('#previous').value); $('#predictions').innerHTML = entries.length ? bars(entries.map(item => [item.word, item.probability])) : '<p class="muted">No observed next token. Try a single token present before the end of the examples.</p>'; };
  $('#corpus').addEventListener('input', update); $('#previous').addEventListener('input', update); update();
}

$('#concepts').addEventListener('click', event => { const button = event.target.closest('[data-index]'); if (button) { current = Number(button.dataset.index); render(); } });
$('#next').addEventListener('click', () => { current = (current + 1) % concepts.length; render(); $('#concept-title').setAttribute('tabindex', '-1'); $('#concept-title').focus(); });
render();
