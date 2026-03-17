const PM_API_BASE = window.PM_API_BASE || '/api';

async function pmApi(path, options = {}) {
  const config = { ...options };
  config.headers = {
    'Content-Type': 'application/json',
    ...(options.headers || {}),
  };
  if (config.body && typeof config.body !== 'string') {
    config.body = JSON.stringify(config.body);
  }
  const response = await fetch(`${PM_API_BASE}${path}`, config);
  const text = await response.text();
  let data = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch (error) {
    data = { raw: text };
  }
  if (!response.ok) {
    const message = data.detail || data.error || response.statusText || 'Request failed';
    throw new Error(message);
  }
  return data;
}

function pmShowToast(message) {
  const toast = document.getElementById('toast');
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add('is-visible');
  clearTimeout(pmShowToast.timer);
  pmShowToast.timer = setTimeout(() => toast.classList.remove('is-visible'), 1800);
}

function pmEscapeHtml(value = '') {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}

const modeExplanations = {
  single: {
    label: 'Single mode',
    promptHint: 'Ask one model to work through a prompt in a single lane.',
  },
  parallel: {
    label: 'Parallel mode',
    promptHint: 'Run the same prompt across multiple models to compare direction.',
  },
  discussion: {
    label: 'Discussion mode',
    promptHint: 'Use a lead lane with supporting models nested underneath.',
  },
};

const state = {
  threads: [],
  session: null,
  recentExports: [],
  tasks: [],
  settings: {},
  modelPool: [],
  modelCatalog: [],
  modelOverview: null,
  selectedPanel: { selected: [], active: [] },
  activeLeases: [],
  runtimeProfiles: [],
  panelPlan: null,
  mode: 'discussion',
  models: [],
};

function setText(id, value) {
  const node = document.getElementById(id);
  if (node) node.textContent = value;
}

function statusTone(status = '') {
  switch (String(status).toLowerCase()) {
    case 'loaded':
    case 'active':
      return 'good';
    case 'starting':
    case 'activating':
      return 'warn';
    case 'failed':
    case 'error':
      return 'bad';
    default:
      return 'muted';
  }
}

function currentThreadQuery() {
  return (document.getElementById('threadSearch')?.value || '').trim().toLowerCase();
}

function threadMatchesSearch(thread, query) {
  if (!query) return true;
  return [thread.public_id, thread.title, thread.summary, thread.excerpt]
    .map(value => String(value || '').toLowerCase())
    .some(value => value.includes(query));
}

function renderThreadCards(items, targetId, emptyMessage) {
  const node = document.getElementById(targetId);
  if (!node) return;
  if (!items.length) {
    node.innerHTML = `<article class="empty-state">${pmEscapeHtml(emptyMessage)}</article>`;
    return;
  }
  node.innerHTML = items.map(thread => {
    const active = thread.public_id === state.session?.public_id;
    const badges = [
      active ? '<span class="badge badge--active">Open</span>' : '',
      thread.parent_session_public_id ? '<span class="badge badge--branch">Branch</span>' : '',
      thread.mode ? `<span class="badge">${pmEscapeHtml(thread.mode)}</span>` : '',
    ].filter(Boolean).join('');

    return `
      <article class="card thread-card ${active ? 'thread-card--active' : ''}" data-thread="${pmEscapeHtml(thread.public_id)}">
        <div class="meta"><span>${pmEscapeHtml(thread.public_id)}</span><span>${thread.pinned ? 'Pinned' : 'Thread'}</span></div>
        <strong>${pmEscapeHtml(thread.title || 'Untitled thread')}</strong>
        <small>${pmEscapeHtml(thread.excerpt || thread.summary || 'No summary yet.')}</small>
        <div class="thread-card__footer">
          <div class="thread-card__badges">${badges || '<span class="badge">Ready</span>'}</div>
        </div>
      </article>
    `;
  }).join('');
}

function renderThreads() {
  const visible = (state.threads || []).filter(thread => threadMatchesSearch(thread, currentThreadQuery()));
  const pinned = visible.filter(thread => thread.pinned);
  const recent = visible.filter(thread => !thread.pinned);
  setText('pinnedCount', String(pinned.length));
  setText('recentCount', String(recent.length));
  renderThreadCards(pinned, 'pinnedThreadList', 'No pinned chats yet.');
  renderThreadCards(recent, 'recentThreadList', visible.length ? 'No unpinned chats in this filter.' : 'No matching chats in history.');
}

function renderExports() {
  const exportList = document.getElementById('exportList');
  if (!exportList) return;
  const items = state.recentExports.slice(0, 5);
  if (!items.length) {
    exportList.innerHTML = '<article class="empty-state">No exports yet.</article>';
    return;
  }
  exportList.innerHTML = items.map(item => `
    <article class="subcard">
      <div class="meta"><span>${pmEscapeHtml(item.target_portal)}</span><span>${pmEscapeHtml(item.time_label)}</span></div>
      <strong>${pmEscapeHtml(item.title)}</strong>
      <p class="muted">${pmEscapeHtml(item.export_type)} export ready for ${item.target_portal === 'LoreCore' ? 'LoreCore library' : 'Projects'}.</p>
    </article>
  `).join('');
}

function renderModelOptions() {
  const node = document.getElementById('modelOptions');
  if (!node) return;
  if (!state.models.length) {
    node.innerHTML = '<article class="empty-state">No manual participants selected yet.</article>';
    return;
  }
  node.innerHTML = state.models.map(model => `
    <button type="button" class="model-toggle model-toggle--active" data-model="${pmEscapeHtml(model)}">
      <span>●</span>
      <span>${pmEscapeHtml(model)}</span>
      <span aria-hidden="true">×</span>
    </button>
  `).join('');
}

function renderSelectedPanel() {
  const node = document.getElementById('selectedPanelList');
  if (!node) return;
  const items = state.models
    .map(name => state.modelCatalog.find(item => item.name === name || item.display_name === name || item.alias === name))
    .filter(Boolean);
  if (!items.length) {
    node.innerHTML = '<article class="empty-state">Choose models from the catalog to build a manual discussion roster.</article>';
    return;
  }
  node.innerHTML = items.map(item => `
    <article class="subcard">
      <div class="meta"><span>${pmEscapeHtml(item.family || 'other')}</span><span>${pmEscapeHtml(item.catalog_state || item.runtime_state || 'catalog')}</span></div>
      <strong>${pmEscapeHtml(item.display_name || item.name || item.alias || 'model')}</strong>
      <small class="muted">${pmEscapeHtml((item.roles || []).slice(0, 3).join(' · ') || 'general')}</small>
    </article>
  `).join('');
}

function renderCatalog() {
  const node = document.getElementById('modelCatalogList');
  if (!node) return;
  const items = state.modelCatalog || [];
  if (!items.length) {
    node.innerHTML = '<article class="empty-state">No catalog items discovered yet.</article>';
    return;
  }
  node.innerHTML = items.map(item => {
    const selected = state.models.includes(item.name) || state.models.includes(item.display_name) || state.models.includes(item.alias);
    let action = 'toggle';
    let actionLabel = selected ? 'Selected' : 'Add to panel';
    let disabled = false;
    let toneClass = selected ? 'button--primary' : '';

    if (!item.selectable && item.profile_exists && !item.materialized) {
      action = 'materialize';
      actionLabel = 'Materialize';
    } else if (!item.profile_exists && item.source === 'disk') {
      action = 'draft-profile';
      actionLabel = 'Draft profile';
      toneClass = 'button--ghost';
    } else if (!item.selectable) {
      action = 'noop';
      actionLabel = 'On disk';
      disabled = true;
      toneClass = 'button--ghost';
    }

    return `
      <article class="subcard catalog-card">
        <div class="meta"><span>${pmEscapeHtml(item.family || 'other')}</span><span>${pmEscapeHtml(item.catalog_state || 'catalog')}</span></div>
        <strong>${pmEscapeHtml(item.display_name || item.name || item.alias || 'model')}</strong>
        <small class="muted">${pmEscapeHtml((item.roles || []).slice(0, 4).join(' · ') || 'general')}</small>
        <div class="button-row button-row--compact block-gap">
          <button type="button" class="button ${toneClass}" data-catalog-model="${pmEscapeHtml(item.name || item.display_name || item.alias)}" data-catalog-action="${pmEscapeHtml(action)}" ${disabled ? 'disabled' : ''}>${actionLabel}</button>
        </div>
        <p class="muted block-gap">${pmEscapeHtml(item.notes || item.endpoint || item.gguf_path || '')}</p>
      </article>
    `;
  }).join('');
}

function renderModeOptions() {
  document.querySelectorAll('#modeOptions .list-item').forEach(item => {
    const input = item.querySelector('input');
    item.classList.toggle('list-item--active', input.value === state.mode);
    input.checked = input.value === state.mode;
  });
  setText('modeLabel', modeExplanations[state.mode]?.label || 'Discussion mode');
}

function renderChat() {
  const node = document.getElementById('chatStream');
  if (!node) return;
  const messages = state.session?.messages || [];
  if (!messages.length) {
    node.innerHTML = `
      <article class="message message--system">
        <div class="message__bubble">
          Open a chat from the left lane or start a new one. Home is now centered around history, conversation, and export instead of top cards and bottom widgets.
        </div>
      </article>
    `;
    return;
  }

  node.innerHTML = messages.map(entry => {
    if (entry.type === 'user') {
      return `
        <article class="message message--user">
          <div class="message-head"><strong>${pmEscapeHtml(entry.author || 'You')}</strong><span>${pmEscapeHtml(entry.time || '')}</span></div>
          <div class="message__bubble">${pmEscapeHtml(entry.text || '')}</div>
        </article>
      `;
    }

    if (entry.mode === 'parallel') {
      return `
        <article class="message">
          <div class="message-head"><strong>Parallel responses</strong><span>${pmEscapeHtml(entry.time || '')}</span></div>
          <div class="stack stack--sm">
            ${(entry.responses || []).map(response => `
              <section class="message__bubble">
                <div class="model-lane__header"><strong>${pmEscapeHtml(response.model)}</strong><span>Direct reply</span></div>
                <p class="muted">${pmEscapeHtml(response.text || '')}</p>
              </section>
            `).join('')}
          </div>
        </article>
      `;
    }

    if (entry.mode === 'discussion') {
      return `
        <article class="message">
          <div class="message-head"><strong>Discussion mode</strong><span>${pmEscapeHtml(entry.time || '')}</span></div>
          <section class="message__bubble">
            <div class="model-lane">
              <div class="model-lane__header"><span>Lead lane</span><strong>${pmEscapeHtml(entry.leadModel || 'Lead')}</strong></div>
              <p>${pmEscapeHtml(entry.leadText || '')}</p>
              <div class="model-nest">
                ${(entry.support || []).map(item => `
                  <div class="model-commentary">
                    <div class="model-lane__header"><strong>${pmEscapeHtml(item.model)}</strong><span>supporting input</span></div>
                    <p class="muted">${pmEscapeHtml(item.text || '')}</p>
                  </div>
                `).join('')}
              </div>
            </div>
          </section>
        </article>
      `;
    }

    return `
      <article class="message">
        <div class="message-head"><strong>${pmEscapeHtml(entry.model || 'Assistant')}</strong><span>${pmEscapeHtml(entry.time || '')}</span></div>
        <div class="message__bubble">${pmEscapeHtml(entry.text || '')}</div>
      </article>
    `;
  }).join('');
  node.scrollTop = node.scrollHeight;
}

function renderActiveLanes() {
  const node = document.getElementById('activeLaneList');
  if (!node) return;
  const leases = state.activeLeases || [];
  if (!leases.length) {
    node.innerHTML = '<article class="empty-state">No active lanes yet. Run a prompt to lease models for this session.</article>';
    return;
  }
  node.innerHTML = leases.map(lease => {
    const model = lease.model || {};
    const role = lease.role || 'lane';
    const runtimeState = model.runtime_state || 'available';
    return `
      <article class="subcard">
        <div class="meta"><span>${pmEscapeHtml(role)}</span><span>${pmEscapeHtml(runtimeState)}</span></div>
        <strong>${pmEscapeHtml(model.name || lease.model_public_id || 'model')}</strong>
        <small class="muted">${pmEscapeHtml(model.local_endpoint || 'endpoint pending')}</small>
      </article>
    `;
  }).join('');
}

function renderPoolSummary() {
  const overview = state.modelOverview || { counts: {}, control_mode: 'observe' };
  const counts = overview.counts || {};
  setText('poolControlMode', overview.control_mode || 'observe');
  setText('poolLoadedCount', String(counts.loaded || 0));
  setText('poolStartingCount', String(counts.starting || 0));
  setText('poolFailedCount', String(counts.failed || 0));
  setText('poolCatalogCount', String(counts.catalog_total || 0));
  setText('poolCatalogDiskCount', String(counts.catalog_on_disk || 0));
}

function syncSessionStatus() {
  if (!state.session) return;
  setText('sessionChatId', state.session.public_id || 'chat-home');
  setText('sessionTask', state.tasks[0]?.title || 'Working chat');
  const progress = document.getElementById('sessionProgress');
  if (progress) {
    progress.style.width = `${Math.min(34 + (state.session.messages?.length || 0) * 6, 92)}%`;
  }
  setText('sessionTitle', state.session.title || 'Conversation workspace');
  const selectedModels = state.models.length ? ` · ${state.models.length} model${state.models.length === 1 ? '' : 's'} selected` : '';
  setText('sessionSubtitle', `${modeExplanations[state.mode]?.label || 'Discussion mode'}${selectedModels}`);
}

async function load(sessionPublicId = state.session?.public_id || '') {
  try {
    const query = sessionPublicId ? `?session_public_id=${encodeURIComponent(sessionPublicId)}` : '';
    const data = await pmApi('/home/summary' + query);
    state.threads = data.threads || [];
    state.session = data.session || null;
    state.recentExports = data.recent_exports || [];
    state.tasks = data.tasks || [];
    state.settings = data.settings || {};
    state.modelPool = data.model_pool || [];
    state.modelCatalog = data.model_catalog || [];
    state.modelOverview = data.model_pool_overview || { counts: {}, control_mode: 'observe' };
    state.runtimeProfiles = data.runtime_profiles || [];
    state.panelPlan = data.panel_plan || null;
    state.selectedPanel = data.selected_panel || { selected: [], active: [] };
    state.activeLeases = data.active_leases || [];
    state.mode = state.session?.mode || state.settings.default_home_mode || 'discussion';
    state.models = state.session?.selected_models?.length ? state.session.selected_models : (state.settings.default_models || []);
    if (!state.models.length && state.modelPool.length) {
      state.models = [state.modelPool[0].name];
    }
    renderThreads();
    renderExports();
    renderModelOptions();
    renderModeOptions();
    renderSelectedPanel();
    renderCatalog();
    renderChat();
    renderActiveLanes();
    renderPoolSummary();
    syncSessionStatus();
  } catch (error) {
    pmShowToast(error.message);
  }
}

async function createThread(branch = false) {
  try {
    const created = await pmApi('/chat-sessions', {
      method: 'POST',
      body: {
        surface: 'home',
        title: branch && state.session ? `${state.session.title} branch` : 'New operator thread',
        summary: branch ? 'Branched from current operator thread.' : 'Operator chat thread',
        mode: state.mode,
        selected_models: state.models,
        clone_from_public_id: branch ? state.session?.public_id : null,
      },
    });
    await load(created.public_id);
    pmShowToast(branch ? 'Thread branched' : 'New thread created');
  } catch (error) {
    pmShowToast(error.message);
  }
}

async function sendPrompt() {
  const promptInput = document.getElementById('promptInput');
  const text = promptInput?.value.trim();
  if (!text) {
    pmShowToast(modeExplanations[state.mode]?.promptHint || 'Capture a prompt first');
    return;
  }
  try {
    await pmApi(`/home/sessions/${state.session?.public_id || 'chat-home-91'}/messages`, {
      method: 'POST',
      body: {
        prompt: text,
        mode: state.mode,
        selected_models: state.models,
      },
    });
    promptInput.value = '';
    await load();
    pmShowToast('Prompt processed');
  } catch (error) {
    pmShowToast(error.message);
  }
}

async function exportRecord() {
  const title = document.getElementById('projectTitle')?.value.trim() || 'Untitled export';
  const productionType = document.getElementById('projectType')?.value;
  const targetPortal = document.getElementById('projectPortal')?.value;
  const quickCapture = document.getElementById('quickCapture')?.value.trim();

  try {
    const result = await pmApi('/home/exports', {
      method: 'POST',
      body: {
        title,
        production_type: productionType,
        target_portal: targetPortal,
        quick_capture: quickCapture,
        session_public_id: state.session?.public_id || 'chat-home-91',
        mode: state.mode,
      },
    });
    await load();
    pmShowToast(result.destination_type === 'lore_book'
      ? `Exported "${title}" to LoreCore library`
      : `Exported "${title}" to Projects`);
  } catch (error) {
    pmShowToast(error.message);
  }
}

async function draftProfile(modelName) {
  try {
    await pmApi('/model-catalog/runtime-profiles/ensure', {
      method: 'POST',
      body: { aliases: [modelName], overwrite: false, include_runtime: false },
    });
    await load();
    pmShowToast('Runtime profile drafted');
  } catch (error) {
    pmShowToast(error.message);
  }
}

async function materializeProfile(modelName) {
  try {
    await pmApi('/model-catalog/runtime-profiles/materialize', {
      method: 'POST',
      body: { aliases: [modelName], overwrite: false },
    });
    await load();
    pmShowToast('Runtime materialized');
  } catch (error) {
    pmShowToast(error.message);
  }
}

async function syncPool() {
  try {
    await pmApi('/model-pool/sync', { method: 'POST' });
    await load();
    pmShowToast('Model pool synced');
  } catch (error) {
    pmShowToast(error.message);
  }
}

async function releaseLanes() {
  if (!state.session?.public_id) {
    pmShowToast('No active session');
    return;
  }
  try {
    await pmApi('/model-pool/release-session', {
      method: 'POST',
      body: {
        surface: 'home',
        session_public_id: state.session.public_id,
        reason: 'manual-release',
      },
    });
    await load();
    pmShowToast('Session lanes released');
  } catch (error) {
    pmShowToast(error.message);
  }
}

function bindThreadList(id) {
  const node = document.getElementById(id);
  if (!node) return;
  node.addEventListener('click', event => {
    const card = event.target.closest('[data-thread]');
    if (!card) return;
    load(card.dataset.thread);
  });
}

function attachEvents() {
  document.getElementById('seedPromptBtn')?.addEventListener('click', () => {
    document.getElementById('promptInput').value = 'Use Home as the operator hub. Keep history strong on the left, make the middle chat feel like a real chat workspace, and compress the right rail into models, export, runtime, and contract.';
    pmShowToast('Architecture prompt inserted');
  });

  document.getElementById('clearChatBtn')?.addEventListener('click', async () => {
    document.getElementById('promptInput').value = '';
    await load();
    pmShowToast('Session reloaded');
  });

  document.getElementById('newThreadBtn')?.addEventListener('click', () => createThread(false));
  document.getElementById('branchThreadBtn')?.addEventListener('click', () => createThread(true));
  document.getElementById('sendPromptBtn')?.addEventListener('click', sendPrompt);
  document.getElementById('exportProjectBtn')?.addEventListener('click', exportRecord);
  document.getElementById('syncPoolBtn')?.addEventListener('click', syncPool);
  document.getElementById('releaseLanesBtn')?.addEventListener('click', releaseLanes);
  document.getElementById('threadSearch')?.addEventListener('input', renderThreads);

  document.getElementById('promptInput')?.addEventListener('keydown', event => {
    if (event.key !== 'Enter' || event.shiftKey || event.isComposing) return;
    event.preventDefault();
    sendPrompt();
  });

  document.getElementById('modeOptions')?.addEventListener('change', event => {
    if (event.target.name !== 'mode') return;
    state.mode = event.target.value;
    renderModeOptions();
    syncSessionStatus();
  });

  document.getElementById('modelOptions')?.addEventListener('click', event => {
    const button = event.target.closest('[data-model]');
    if (!button) return;
    const model = button.dataset.model;
    state.models = state.models.filter(item => item !== model);
    renderModelOptions();
    renderSelectedPanel();
    renderCatalog();
    syncSessionStatus();
  });

  document.getElementById('modelCatalogList')?.addEventListener('click', async event => {
    const button = event.target.closest('[data-catalog-model]');
    if (!button || button.disabled) return;
    const model = button.dataset.catalogModel;
    const action = button.dataset.catalogAction || 'toggle';
    if (action === 'draft-profile') {
      await draftProfile(model);
      return;
    }
    if (action === 'materialize') {
      await materializeProfile(model);
      return;
    }
    if (action === 'noop') return;

    if (state.models.includes(model)) {
      state.models = state.models.filter(item => item !== model);
    } else {
      state.models = [...state.models, model];
    }
    renderModelOptions();
    renderSelectedPanel();
    renderCatalog();
    syncSessionStatus();
  });

  bindThreadList('pinnedThreadList');
  bindThreadList('recentThreadList');
}

attachEvents();
load();
