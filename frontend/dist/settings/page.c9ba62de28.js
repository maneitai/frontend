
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
  renderList('settingGroupList', [
    '<article class="card"><div class="eyebrow">Environment</div><p class="muted">Mode, deployment profile, and focus density.</p></article>',
    '<article class="card"><div class="eyebrow">Models</div><p class="muted">Default Home mode and selected models.</p></article>',
    '<article class="card"><div class="eyebrow">Export</div><p class="muted">Default portal and pin behavior.</p></article>',
    '<article class="card"><div class="eyebrow">Privacy</div><p class="muted">Storage and notification defaults.</p></article>',
  ]);
  renderList('savedValueList', [
    '<div class="list-item"><div><strong>Mode</strong><p class="muted">staging · compact · quiet</p></div></div>',
    '<div class="list-item"><div><strong>Home defaults</strong><p class="muted">discussion mode with manual panel selection</p></div></div>',
    '<div class="list-item"><div><strong>Export defaults</strong><p class="muted">Projects first, explicit destination after export</p></div></div>',
  ]);
  document.getElementById('resetDefaultsBtn')?.addEventListener('click', () => showToast('Defaults reset locally on this page shell.'));
  document.getElementById('saveSettingsBtn')?.addEventListener('click', () => showToast('Settings surface shell saved.'));
}

init();
