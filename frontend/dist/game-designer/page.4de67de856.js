function showToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('is-visible');
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove('is-visible'), 1800);
}

function renderList(targetId, items) {
  const node = document.getElementById(targetId);
  if (!node) return;
  node.innerHTML = items.join('');
}

function init() {
  renderList('pillarList', [
    '<div class="list-item"><div><strong>Core loop</strong><p class="muted">The repeatable player action cycle that defines the game.</p></div></div>',
    '<div class="list-item"><div><strong>Progression</strong><p class="muted">Levels, unlocks, classes, upgrades, and reward pacing.</p></div></div>',
    '<div class="list-item"><div><strong>Factions and classes</strong><p class="muted">Playable roles, enemies, allies, and strategic asymmetry.</p></div></div>',
  ]);
  renderList('systemGrid', [
    '<article class="list-item"><div><strong>Combat / interaction</strong><p class="muted">Rules, feel, timing, counters, and readability.</p></div></article>',
    '<article class="list-item"><div><strong>Economy / crafting</strong><p class="muted">Resource loops, sinks, inflation control, and progression hooks.</p></div></article>',
    '<article class="list-item"><div><strong>Quest / content structures</strong><p class="muted">Mission templates, branching content, and replayability.</p></div></article>',
  ]);
  renderList('inputFeedList', [
    '<div class="list-item"><div><strong>Research Core</strong><p class="muted">Reference material, genre studies, and historical/mechanical research.</p></div></div>',
    '<div class="list-item"><div><strong>LoreCore</strong><p class="muted">Worldbuilding, factions, characters, and story concepts.</p></div></div>',
    '<div class="list-item"><div><strong>Home / Projects</strong><p class="muted">Captured design direction and structured project records.</p></div></div>',
  ]);
  renderList('outputFeedList', [
    '<div class="list-item"><div><strong>Projects</strong><p class="muted">Canonical design docs and linked production work.</p></div></div>',
    '<div class="list-item"><div><strong>Pipelines</strong><p class="muted">Quality-controlled design and validation flows.</p></div></div>',
    '<div class="list-item"><div><strong>PortalCreator / AppCreator</strong><p class="muted">When the game needs public portals or software surfaces.</p></div></div>',
  ]);
  renderList('gameStatusList', [
    '<div class="list-item"><div><strong>Systems</strong><p class="muted">Design shell only</p></div></div>',
    '<div class="list-item"><div><strong>Production link</strong><p class="muted">Can later hand off into Projects and Pipelines</p></div></div>',
  ]);
  document.getElementById('newSystemBtn')?.addEventListener('click', () => showToast('New system shell ready.'));
  document.getElementById('draftDesignDocBtn')?.addEventListener('click', () => showToast('Game design doc shell ready.'));
}

init();
