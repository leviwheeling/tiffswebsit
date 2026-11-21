const dialog = document.querySelector('.dental-game-dialog');
const cabinet = document.querySelector('[data-play-cabinet]');
const title = dialog.querySelector('h2');
const content = dialog.querySelector('.dental-game-content');
const storageKey = 'duncan-dental:discovered-games:v1';
const games = ['molar', 'match', 'brush'];
let returnFocus;
let generation = 0;
let stopGame;

function readDiscovery() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    return Array.isArray(saved) ? saved.filter(id => games.includes(id)) : [];
  } catch {
    return [];
  }
}

const discovered = new Set(readDiscovery());
function discover(id) {
  readDiscovery().forEach(game => discovered.add(game));
  discovered.add(id);
  cabinet.hidden = false;
  try {
    localStorage.setItem(storageKey, JSON.stringify([...discovered]));
  } catch {
    // Discoveries still work for this visit when browser storage is unavailable.
  }
}

async function openGame(id, opener) {
  const current = ++generation;
  stopGame?.();
  stopGame = null;
  if (!dialog.open) {
    returnFocus = opener;
    dialog.showModal();
  }
  title.textContent = 'Play cabinet';
  content.textContent = 'Opening…';
  try {
    const { renderGame } = await import('./play.js');
    if (!dialog.open || current !== generation) return;
    if (games.includes(id)) discover(id);
    stopGame = renderGame(id, { title, content, discovered, openGame });
    if (!opener) dialog.querySelector('.dental-game-close').focus();
  } catch {
    if (dialog.open && current === generation) {
      content.textContent = 'The game could not load. Close it and try again.';
    }
  }
}

dialog.querySelector('.dental-game-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('close', () => {
  // A queued close event can arrive after the next game has opened.
  if (dialog.open) return;
  generation++;
  stopGame?.();
  stopGame = null;
  content.replaceChildren();
  if (document.activeElement === document.body || dialog.contains(document.activeElement)) {
    returnFocus?.focus();
  }
});
cabinet.hidden = discovered.size === 0;
cabinet.addEventListener('click', () => openGame('cabinet', cabinet));
document.querySelectorAll('[data-dental-game]').forEach(clue => {
  clue.hidden = false;
  clue.addEventListener('click', () => openGame(clue.dataset.dentalGame, clue));
});
window.addEventListener('storage', event => {
  if (event.key === storageKey) {
    readDiscovery().forEach(game => discovered.add(game));
    cabinet.hidden = discovered.size === 0;
  }
});
