
const mockAgents = [
  { name: 'Planner Core', role: 'Planner', scope: 'project frame · sequencing · checkpoints' },
  { name: 'Architecture Lead', role: 'Architect', scope: 'system shape · contracts · edge cases' },
  { name: 'Builder Node', role: 'Builder', scope: 'implementation plans · handoff packages' },
  { name: 'Verifier Chain', role: 'Verifier', scope: 'quality gates · drift control · validation' },
  { name: 'Research Support', role: 'Researcher', scope: 'sources · evidence · synthesis' },
];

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

function bindButtons() {
  document.getElementById('createMockAgentBtn')?.addEventListener('click', () => showToast('Mock agent drafting stays in Agent Factory.'));
  document.getElementById('composeTeamBtn')?.addEventListener('click', () => showToast('Reusable team composition surface ready.'));
}

function init() {
  renderList('savedMockList', mockAgents.map(item => `<div class="list-item"><div><strong>${item.name}</strong><p class="muted">${item.role} · ${item.scope}</p></div></div>`));
  renderList('roleGroupList', ['Planner','Architect','Builder','Verifier','Researcher'].map(item => `<span class="chip">${item}</span>`));
  renderList('teamComposition', [
    '<div class="list-item"><div><strong>Planning panel</strong><p class="muted">Planner Core + Research Support</p></div></div>',
    '<div class="list-item"><div><strong>Build panel</strong><p class="muted">Architecture Lead + Builder Node</p></div></div>',
    '<div class="list-item"><div><strong>Quality ring</strong><p class="muted">Verifier Chain across every stage</p></div></div>',
  ]);
  renderList('agentCardGrid', mockAgents.map(item => `<article class="card"><div class="meta"><span>${item.role}</span><span>Reusable</span></div><strong>${item.name}</strong><p class="muted">${item.scope}</p></article>`));
  renderList('agentInspector', [
    '<div class="list-item"><div><strong>Tools</strong><p class="muted">Prompt routing · export shaping · stage planning</p></div></div>',
    '<div class="list-item"><div><strong>Memory scope</strong><p class="muted">Local project frame with explicit handoff boundaries</p></div></div>',
    '<div class="list-item"><div><strong>Permissions</strong><p class="muted">Constrained by portal surface and pipeline stage</p></div></div>',
  ]);
  renderList('pipelineFitList', [
    '<div class="list-item"><div><strong>Home</strong><p class="muted">Discussion participants and comparison lanes</p></div></div>',
    '<div class="list-item"><div><strong>Pipelines</strong><p class="muted">Verifier placement and capability matching</p></div></div>',
    '<div class="list-item"><div><strong>PortalCreator</strong><p class="muted">Portal role bundles and backend/frontend splits</p></div></div>',
  ]);
  bindButtons();
}

init();
