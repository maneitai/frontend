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
  renderList('sourceCollectionList', [
    '<div class="list-item"><div><strong>Source stacks</strong><p class="muted">Papers, articles, docs, transcripts, snippets, and saved references.</p></div></div>',
    '<div class="list-item"><div><strong>Research chats</strong><p class="muted">Deep discussions that turn into reusable evidence and dossiers.</p></div></div>',
    '<div class="list-item"><div><strong>Dataset workbench</strong><p class="muted">Collections for eval, training, and structured review.</p></div></div>',
  ]);
  renderList('dossierGrid', [
    '<article class="list-item"><div><strong>Research dossier</strong><p class="muted">Gather sources, frame questions, and build a reusable evidence chain.</p></div></article>',
    '<article class="list-item"><div><strong>Synthesis notebook</strong><p class="muted">Summaries, contradictions, confidence notes, and next-step prompts.</p></div></article>',
    '<article class="list-item"><div><strong>Training pack</strong><p class="muted">Curated material for model learning/training and evaluation loops.</p></div></article>',
  ]);
  renderList('trainingModeList', [
    '<div class="list-item"><div><strong>Learning mode</strong><p class="muted">Capture curated notes, references, and corrections for later reuse.</p></div></div>',
    '<div class="list-item"><div><strong>Training mode</strong><p class="muted">Prepare datasets, evals, and experiments before pipeline execution.</p></div></div>',
  ]);
  renderList('portalFeedList', [
    '<div class="list-item"><div><strong>PortalCreator</strong><p class="muted">Research-backed IA, scope, and requirements.</p></div></div>',
    '<div class="list-item"><div><strong>AppCreator</strong><p class="muted">Specs, references, and technical constraints.</p></div></div>',
    '<div class="list-item"><div><strong>LoreCore / Game Designer</strong><p class="muted">Worldbuilding, setting research, system references, and thematic source material.</p></div></div>',
  ]);
  renderList('researchStatusList', [
    '<div class="list-item"><div><strong>Corpus</strong><p class="muted">Ready for tagging and synthesis</p></div></div>',
    '<div class="list-item"><div><strong>Evidence chains</strong><p class="muted">Waiting for cross-verification pipelines</p></div></div>',
    '<div class="list-item"><div><strong>Training queue</strong><p class="muted">Not started from this page shell</p></div></div>',
  ]);
  document.getElementById('newDossierBtn')?.addEventListener('click', () => showToast('Research dossier shell ready.'));
  document.getElementById('runSynthesisBtn')?.addEventListener('click', () => showToast('Synthesis run should later hand off into Pipelines/Production.'));
}

init();
