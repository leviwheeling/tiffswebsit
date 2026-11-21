const titles = { molar: 'Find the Molar', match: 'Mirror Match', brush: 'Two-Minute Brush' };
const sprite = '/static/games/sketches.svg';

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function button(label, onClick, className = 'play-button') {
  const node = element('button', className, label);
  node.type = 'button';
  node.addEventListener('click', onClick);
  return node;
}

function sketch(id) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 48 48');
  svg.setAttribute('aria-hidden', 'true');
  const use = document.createElementNS(svg.namespaceURI, 'use');
  use.setAttribute('href', sprite + '#' + id);
  svg.append(use);
  return svg;
}

function announcement() {
  const node = element('p', 'play-status');
  node.setAttribute('role', 'status');
  return node;
}

const teeth = [
  { name: 'incisor', position: 'at the front', shape: 'flat-edged' },
  { name: 'canine', position: 'at the corner', shape: 'pointed' },
  { name: 'premolar', position: 'just behind the corner', shape: 'oval' },
  { name: 'molar', position: 'at the back', shape: 'broad and ridged' },
];

function playMolar(content) {
  const prompt = element('p', 'play-prompt');
  const board = element('div', 'play-arch');
  board.setAttribute('role', 'group');
  board.setAttribute('aria-label', 'A simplified upper dental arch, seen from above');
  const status = announcement();
  const rounds = [teeth[3], teeth[0], teeth[1], teeth[2]];
  let round = 0;
  let answered = false;
  const continuation = button('Next tooth', () => {
    round = (round + 1) % rounds.length;
    prepare();
    board.querySelector('button').focus();
  });
  function prepare() {
    answered = false;
    prompt.textContent = 'Find a' + (rounds[round].name === 'incisor' ? 'n ' : ' ') + rounds[round].name + '. Choose either side of the arch.';
    status.textContent = '';
    continuation.hidden = true;
    board.querySelectorAll('button').forEach(tooth => tooth.classList.remove('is-found'));
  }
  for (const [row, tooth] of teeth.entries()) {
    for (const side of ['left', 'right']) {
      const tile = button('', () => {
        if (answered) return;
        if (rounds[round] !== tooth) {
          status.textContent = 'Try the ' + rounds[round].shape + ' tooth ' + rounds[round].position + '.';
          return;
        }
        answered = true;
        tile.classList.add('is-found');
        const complete = round === rounds.length - 1;
        status.textContent = 'Correct! ' + (complete ? 'You found all four tooth types.' : 'This is the ' + tooth.name + '.');
        continuation.textContent = complete ? 'Play again' : 'Next tooth';
        continuation.hidden = false;
      }, 'play-tooth tooth-' + tooth.name + ' tooth-' + side);
      tile.setAttribute('aria-label', side + ' ' + tooth.shape + ' tooth ' + tooth.position);
      tile.style.gridRow = row + 1;
      const crown = element('span', 'play-crown');
      crown.setAttribute('aria-hidden', 'true');
      tile.append(crown);
      board.append(tile);
    }
  }
  content.append(prompt, board, status, continuation);
  prepare();
}

function shuffle(values) {
  for (let i = values.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [values[i], values[j]] = [values[j], values[i]];
  }
  return values;
}

function playMatch(content) {
  const board = element('div', 'play-cards');
  board.setAttribute('role', 'group');
  board.setAttribute('aria-label', 'Matching cards');
  const status = announcement();
  const tools = [
    { icon: 'brush', name: 'Toothbrush' }, { icon: 'mirror', name: 'Mirror' }, { icon: 'probe', name: 'Probe' }
  ];
  let pair = [];
  let matched = 0;
  function reset() {
    pair = [];
    matched = 0;
    board.replaceChildren();
    status.textContent = '0 of 3 pairs found.';
    shuffle([...tools, ...tools]).forEach((tool, index) => {
      const cover = element('span', 'card-number', String(index + 1));
      const face = element('span', 'card-face');
      face.append(sketch(tool.icon), element('span', '', tool.name));
      face.hidden = true;
      const card = button('', () => {
        if (card.dataset.matched || pair.some(open => open.card === card)) return;
        if (pair.length === 2) {
          pair.forEach(open => open.hide());
          pair = [];
        }
        cover.hidden = true;
        face.hidden = false;
        card.setAttribute('aria-label', 'Card ' + (index + 1) + ', ' + tool.name);
        pair.push({ card, tool, hide });
        if (pair.length === 1) {
          status.textContent = tool.name + '. Turn over a second card.';
        } else if (pair[0].tool === tool) {
          pair.forEach(open => {
            open.card.dataset.matched = 'true';
            open.card.setAttribute('aria-disabled', 'true');
          });
          matched++;
          status.textContent = matched === 3 ? 'All three pairs found!' : tool.name + ' matched. ' + matched + ' of 3 pairs found.';
          pair = [];
        } else {
          status.textContent = 'Different tools. Choose another card to turn these two back over.';
        }
      }, 'play-card');
      function hide() {
        cover.hidden = false;
        face.hidden = true;
        card.setAttribute('aria-label', 'Turn over card ' + (index + 1));
      }
      hide();
      card.append(cover, face);
      board.append(card);
    });
  }
  content.append(element('p', 'play-prompt', 'Turn over two cards and look for the same dental tool.'), board, status, button('Shuffle & replay', reset));
  reset();
}

function playBrush(content) {
  const stageNames = ['Upper right', 'Upper left', 'Lower left', 'Lower right'];
  const guide = element('div', 'brush-guide');
  guide.setAttribute('aria-hidden', 'true');
  const segments = stageNames.map((name, index) => {
    const quarter = element('span', 'brush-quarter q' + index);
    guide.append(quarter);
    return quarter;
  });
  const readout = element('p', 'brush-time');
  readout.setAttribute('role', 'timer');
  const status = announcement();
  let remaining = 120000;
  let deadline = 0;
  let timer = null;
  function update() {
    if (timer !== null) remaining = Math.max(0, deadline - Date.now());
    const seconds = Math.ceil(remaining / 1000);
    readout.textContent = Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0');
    const stage = Math.min(3, Math.floor((120 - seconds) / 30));
    segments.forEach((segment, index) => segment.classList.toggle('active', index === stage && seconds > 0));
    let message = stageNames[stage] + ' · section ' + (stage + 1) + ' of 4';
    if (seconds === 0) {
      stop();
      control.textContent = 'Start again';
      message = 'Two minutes complete.';
    }
    if (status.textContent !== message) status.textContent = message;
  }
  function stop() {
    clearInterval(timer);
    timer = null;
  }
  function restart() {
    stop();
    remaining = 120000;
    control.textContent = 'Start timer';
    update();
  }
  const control = button('Start timer', () => {
    if (timer !== null) {
      update();
      stop();
      if (remaining > 0) control.textContent = 'Resume';
    } else {
      if (remaining === 0) remaining = 120000;
      deadline = Date.now() + remaining;
      timer = setInterval(update, 150);
      control.textContent = 'Pause';
    }
    update();
  });
  const controls = element('div', 'play-controls');
  controls.append(control, button('Reset', restart));
  content.append(element('p', 'play-prompt', 'Follow one section at a time. The highlighted area changes every 30 seconds.'), guide, readout, status, controls);
  update();
  return stop;
}

export function renderGame(id, { title, content, discovered, openGame }) {
  title.textContent = titles[id] || 'Play cabinet';
  content.replaceChildren();
  if (id === 'molar') return playMolar(content);
  if (id === 'match') return playMatch(content);
  if (id === 'brush') return playBrush(content);
  content.append(element('p', 'play-prompt', discovered.size + ' of 3 games discovered.'));
  const list = element('ul', 'play-shelf');
  for (const [game, label] of Object.entries(titles)) {
    const item = element('li');
    if (discovered.has(game)) item.append(button(label, () => openGame(game)));
    else item.textContent = 'Undiscovered game';
    list.append(item);
  }
  content.append(list);
}
