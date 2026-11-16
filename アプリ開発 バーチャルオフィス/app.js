const POLL_MS = 10000;
const FRAME_MS = 400;
const STALE_HOURS = 12;

const STATUS_LABEL = { working: '稼働中', idle: '待機', error: 'エラー' };

const $ = (id) => document.getElementById(id);

const SPEECH_MS = 20000;

const DASHBOARD_STALE_MINUTES = 30;
const NOTION_STALE_HOURS = 12;
const TOAST_MS = 30000;
const VAULT_CYCLE_MS = 8000;
const THEME_KEY = 'sv2-theme';

const state = { staff: [], selectedId: null, loaded: false, speech: {}, busy: {}, dashboard: null, theme: 'vault' };

function normalizeStatus(status) {
  return STATUS_LABEL[status] ? status : 'unknown';
}

function statusLabel(status) {
  return STATUS_LABEL[status] || '不明';
}

function hoursSince(iso) {
  const time = new Date(iso).getTime();
  return Number.isNaN(time) ? null : (Date.now() - time) / 3600000;
}

function formatAge(hours) {
  if (hours < 1 / 60) return 'たった今';
  if (hours < 1) return `${Math.floor(hours * 60)}分前`;
  if (hours < 24) return `${Math.floor(hours)}時間前`;
  return `${Math.floor(hours / 24)}日前`;
}

function bubbleText(member) {
  if (state.speech[member.id]) return state.speech[member.id];
  const reminders = state.dashboard?.reminders.length;
  if (member.id === 'secretary' && member.status !== 'error' && reminders) return `リマインドが${reminders}件あります`;
  if (member.status === 'error') return member.now || 'トラブル発生';
  if (member.status === 'working') return member.now || '作業中';
  return member.status === 'idle' ? '手が空いてます' : '状況不明';
}

function bossText(staff) {
  const errors = staff.filter((member) => member.status === 'error').length;
  if (errors) return `やれやれ……。\nトラブルが${errors}件か。`;
  if (staff.some((member) => member.status === 'working')) return 'まあ、\nぼちぼちやろうか。';
  return '静かだねぇ。\nお茶でもどう?';
}

function percent(value, total) {
  return `${(value / total) * 100}%`;
}

function toggleDrawer(id, open) {
  $(id).hidden = !open;
  if (id === 'rosterDrawer') $('staffButton').setAttribute('aria-expanded', String(open));
}

function toggleMenu(open) {
  $('menu').hidden = !open;
  $('menuButton').setAttribute('aria-expanded', String(open));
}

function select(id) {
  state.selectedId = id;
  toggleDrawer('rosterDrawer', false);
  toggleDrawer('dashboardDrawer', false);
  toggleDrawer('panel', true);
  render();
  renderChat();
}

function closeDetail() {
  state.selectedId = null;
  toggleDrawer('panel', false);
  render();
}

function makeBubble(text, [x, y], width = Scene.WIDTH, height = Scene.HEIGHT) {
  const bubble = document.createElement('span');
  bubble.className = 'bubble';
  const line = document.createElement('span');
  line.textContent = text;
  bubble.append(line);
  bubble.style.left = percent(x, width);
  bubble.style.top = percent(y, height);
  return bubble;
}

function isVault() {
  return state.theme === 'vault';
}

function renderVaultOverlay() {
  const overlay = $('overlay');
  overlay.replaceChildren();
  const active = Vault.update(state.staff, state.selectedId);

  Vault.SEATS.forEach((seat, i) => {
    const member = state.staff[i];
    if (!member) return;
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'seat';
    button.classList.toggle('selected', member.id === state.selectedId);
    button.style.left = percent(seat.button[0], Vault.WIDTH);
    button.style.top = percent(seat.button[1], Vault.HEIGHT);
    button.setAttribute('aria-label', `${member.role} ${member.name}(${statusLabel(member.status)})`);
    button.addEventListener('click', () => select(member.id));
    overlay.append(button);
  });

  const addBubble = (member, position) => {
    const bubble = makeBubble(bubbleText(member), position, Vault.WIDTH, Vault.HEIGHT);
    bubble.classList.toggle('error', member.status === 'error');
    overlay.append(bubble);
  };
  if (state.staff[0]) addBubble(state.staff[0], Vault.SECRETARY_BUBBLE);
  if (active > 0 && state.staff[active]) addBubble(state.staff[active], Vault.bubbleAt(active));
}

function renderOverlay() {
  if (isVault()) {
    renderVaultOverlay();
    return;
  }
  const overlay = $('overlay');
  overlay.replaceChildren();

  Scene.SEATS.forEach((seat, i) => {
    const member = state.staff[i];
    if (!member) return;

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'seat';
    button.classList.toggle('selected', member.id === state.selectedId);
    button.style.left = percent(seat.button[0], Scene.WIDTH);
    button.style.top = percent(seat.button[1], Scene.HEIGHT);
    button.setAttribute('aria-label', `${member.role} ${member.name}(${statusLabel(member.status)})`);
    button.addEventListener('click', () => select(member.id));
    overlay.append(button);

    const bubble = makeBubble(bubbleText(member), seat.bubble);
    bubble.classList.toggle('error', member.status === 'error');
    overlay.append(bubble);
  });

  const boss = makeBubble(bossText(state.staff), Scene.BOSS_BUBBLE);
  boss.classList.add('boss');
  overlay.append(boss);
}

function renderRoster() {
  const roster = $('roster');
  roster.replaceChildren();

  for (const member of state.staff) {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'chip';
    chip.setAttribute('aria-pressed', String(member.id === state.selectedId));
    chip.addEventListener('click', () => select(member.id));

    const lamp = document.createElement('span');
    lamp.className = 'lamp';
    lamp.dataset.status = member.status;

    const text = document.createElement('span');
    const name = document.createElement('b');
    name.textContent = member.name;
    const role = document.createElement('small');
    role.textContent = `${member.role} ・ ${statusLabel(member.status)}`;
    text.append(name, role);

    chip.append(lamp, text);
    roster.append(chip);
  }
}

function renderDetail() {
  const member = state.staff.find((item) => item.id === state.selectedId);
  if (!member) {
    toggleDrawer('panel', false);
    return;
  }

  $('detailRole').textContent = member.role;
  $('detailName').textContent = member.name;

  const label = $('detailState');
  label.replaceChildren();
  const lamp = document.createElement('span');
  lamp.className = 'lamp';
  lamp.dataset.status = member.status;
  label.append(lamp, statusLabel(member.status));

  $('detailNow').textContent = member.now || '(記載なし)';
  $('detailNext').textContent = member.next || '(記載なし)';

  const updated = $('detailUpdated');
  const hours = member.updatedAt ? hoursSince(member.updatedAt) : null;
  const stale = hours !== null && hours >= STALE_HOURS;
  updated.classList.toggle('stale', stale);
  updated.textContent = hours === null
    ? '更新日時の記載なし'
    : `最終更新 ${formatAge(hours)}${stale ? '(情報が古い可能性あり)' : ''}`;
}

function chatApi() {
  return window.pywebview?.api?.talk ? window.pywebview.api : null;
}

function appendChat(kind, text) {
  const line = document.createElement('p');
  line.className = kind;
  line.textContent = text;
  $('chatLog').append(line);
  line.scrollIntoView({ block: 'nearest' });
}

function updateSendButton() {
  $('chatSend').disabled = Boolean(state.busy[state.selectedId]);
}

async function renderChat() {
  const api = chatApi();
  $('chat').hidden = !api;
  if (!api || !state.selectedId) return;

  const id = state.selectedId;
  updateSendButton();
  const messages = await api.history(id);
  if (id !== state.selectedId) return;
  $('chatLog').replaceChildren();
  for (const message of messages) appendChat(message.from, message.text);
  if (state.busy[id]) appendChat('staff', '考え中…');
  $('chatInput').focus({ preventScroll: true });
}

function speak(id, text) {
  state.speech[id] = text;
  renderOverlay();
  setTimeout(() => {
    if (state.speech[id] !== text) return;
    delete state.speech[id];
    renderOverlay();
  }, SPEECH_MS);
}

async function sendChat() {
  const api = chatApi();
  const member = state.staff.find((item) => item.id === state.selectedId);
  const text = $('chatInput').value.trim();
  if (!api || !member || !text || state.busy[member.id]) return;

  const { id, name, role, now, next } = member;
  $('chatInput').value = '';
  state.busy[id] = true;
  state.speech[id] = '考え中…';
  updateSendButton();
  renderOverlay();
  appendChat('me', text);
  const waiting = document.createElement('p');
  waiting.className = 'staff';
  waiting.textContent = '考え中…';
  $('chatLog').append(waiting);

  const result = await api.talk({ id, name, role, now, next }, text);
  state.busy[id] = false;
  delete state.speech[id];
  updateSendButton();
  if (result.ok) speak(id, result.reply);
  else renderOverlay();

  if (id !== state.selectedId) return;
  waiting.remove();
  if (result.ok) appendChat('staff', result.reply);
  else appendChat('failed', `返事を受け取れませんでした(${result.error})`);
}

function renderBoard() {
  const data = state.dashboard;
  if (!data) return;
  const { todoItems, doneItems, totalItems } = data.counts;
  $('doneLabel').textContent = 'やること';
  $('done').textContent = `${todoItems + data.notionTasks.length}件`;
  $('pendingLabel').textContent = 'リマインド';
  $('pending').textContent = `${data.reminders.length}件`;
  const progress = totalItems ? Math.round((doneItems / totalItems) * 100) : 0;
  $('progressText').textContent = `${progress}%`;
  $('gauge').style.width = `${progress}%`;
}

function makeTaskCard(title, detail) {
  const card = document.createElement('div');
  card.className = 'task-card';
  const heading = document.createElement('strong');
  heading.textContent = title;
  const meta = document.createElement('small');
  meta.textContent = detail;
  card.append(heading, meta);
  return card;
}

function renderDashboard() {
  const data = state.dashboard;
  if (!data) return;

  const minutes = Math.floor((hoursSince(data.generatedAt) || 0) * 60);
  const updated = $('dashUpdated');
  const stale = minutes >= DASHBOARD_STALE_MINUTES;
  const notionHours = data.notionFetchedAt ? hoursSince(data.notionFetchedAt) : null;
  const notionStale = notionHours === null || notionHours >= NOTION_STALE_HOURS;
  updated.classList.toggle('stale', stale || notionStale);
  updated.textContent = [
    `集計 ${formatAge(minutes / 60)}${stale ? '(Cursorが開いていると更新されます)' : ''}`,
    `Notion ${notionHours === null ? '未取得' : formatAge(notionHours)}${notionStale ? '(取得が止まっている可能性あり)' : ''}`,
  ].join(' / ');

  const reminders = data.reminders.map((item) => {
    const row = document.createElement('div');
    row.className = `remind ${item.level}`;
    const label = document.createElement('b');
    label.textContent = item.label;
    const text = document.createElement('span');
    text.textContent = item.text;
    row.append(label, text);
    return row;
  });
  $('dashReminders').replaceChildren(...(reminders.length ? reminders : [emptyLine('今のところありません')]));

  const active = data.tasks.filter((task) => task.status !== '完了');
  const cards = active.map((task) => {
    const facts = [task.status, task.quadrant, task.due && `期限 ${task.due}`, task.inNotion && 'Notion連携'];
    const card = makeTaskCard(task.title, facts.filter(Boolean).join(' ・ '));
    if (task.total) {
      const gauge = document.createElement('div');
      gauge.className = 'gauge';
      const bar = document.createElement('div');
      bar.style.width = `${(task.done / task.total) * 100}%`;
      gauge.append(bar);
      const count = document.createElement('small');
      count.textContent = `${task.done} / ${task.total} 完了`;
      card.append(gauge, count);
    }
    if (task.next.length) {
      const list = document.createElement('ul');
      for (const item of task.next) {
        const line = document.createElement('li');
        line.textContent = item;
        list.append(line);
      }
      card.append(list);
    }
    return card;
  });
  $('dashTasks').replaceChildren(...(cards.length ? cards : [emptyLine('進行中のタスクはありません')]));

  const notion = data.notionTasks.map((row) => makeTaskCard(
    row.title,
    [row.quadrant, row.due && `期限 ${row.due}`, row.memo].filter(Boolean).join(' ・ '),
  ));
  $('dashNotion').replaceChildren(...(notion.length ? notion : [emptyLine('Notionだけのタスクはありません')]));
}

function emptyLine(text) {
  const line = document.createElement('p');
  line.className = 'empty';
  line.textContent = text;
  return line;
}

function openDashboard() {
  closeDetail();
  toggleDrawer('rosterDrawer', false);
  toggleMenu(false);
  toggleDrawer('dashboardDrawer', true);
}

async function loadDashboard() {
  try {
    const response = await fetch('dashboard.json', { cache: 'no-store' });
    if (!response.ok) return;
    state.dashboard = await response.json();
    renderBoard();
    renderDashboard();
    renderOverlay();
  } catch {
    // ダッシュボードが無くても、オフィス画面はそのまま使える
  }
}

function showReminderToast(items) {
  const first = items[0];
  const rest = items.length > 1 ? ` ほか${items.length - 1}件` : '';
  $('toast').textContent = `リマインド: ${first.label} ${first.text}${rest}`;
  $('toast').hidden = false;
  clearTimeout(state.toastTimer);
  state.toastTimer = setTimeout(() => { $('toast').hidden = true; }, TOAST_MS);
  speak('secretary', `${first.label}の用件があります`);
}

function renderSummary(summary = {}) {
  const count = (value) => (Number.isFinite(value) ? `${value}件` : '—');
  $('done').textContent = count(summary.doneToday);
  $('pending').textContent = count(summary.pendingApproval);

  const progress = Number.isFinite(summary.progress)
    ? Math.min(100, Math.max(0, summary.progress))
    : null;
  $('progressText').textContent = progress === null ? '—' : `${progress}%`;
  $('gauge').style.width = `${progress || 0}%`;

  $('headcount').textContent = state.staff.length;

  const errors = state.staff.filter((member) => member.status === 'error').length;
  $('badge').hidden = errors === 0;
  $('badge').textContent = errors;
  $('menuError').disabled = errors === 0;
}

function render() {
  renderOverlay();
  renderRoster();
  renderDetail();
}

function showNotice(message) {
  $('notice').hidden = !message;
  $('notice').textContent = message || '';
}

async function load() {
  try {
    const response = await fetch('status.json', { cache: 'no-store' });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    if (!Array.isArray(data.staff)) throw new Error('staff が配列ではありません');

    state.staff = data.staff.map((member, i) => ({
      ...member,
      id: String(member.id ?? i),
      name: member.name || `社員${i + 1}`,
      role: member.role || '担当未設定',
      status: normalizeStatus(member.status),
    }));
    if (!state.staff.some((member) => member.id === state.selectedId)) {
      state.selectedId = null;
    }

    state.loaded = true;
    $('sample').hidden = data.sample !== true;
    showNotice('');
    renderSummary(data.summary);
    render();
    Scene.draw($('scene'), state.staff, 0);
    await loadDashboard();
  } catch (error) {
    const directOpen = location.protocol === 'file:';
    if (directOpen) {
      showNotice('index.html を直接開くと status.json を読めません。起動.command から開いてください。');
    } else if (state.loaded) {
      showNotice(`status.json を読めません(${error.message})。前回の内容を表示中です。`);
    } else {
      showNotice(`status.json を読めません(${error.message})。`);
    }
  }
}

function tickClock() {
  const now = new Date();
  const week = Math.ceil(now.getDate() / 7);
  const pad = (value) => String(value).padStart(2, '0');
  $('date').textContent = `${now.getFullYear()}年 ${now.getMonth() + 1}月 ${week}週`;
  $('time').textContent = `${pad(now.getHours())}:${pad(now.getMinutes())}`;
}

function applyTheme(theme) {
  state.theme = theme;
  document.documentElement.dataset.theme = theme;
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // 保存できない環境では、次回は標準の見た目に戻る
  }
  $('vaultLayer').hidden = !isVault();
  $('scene').hidden = isVault();
  if (isVault()) Vault.init($('vaultLayer'));
  renderOverlay();
}

function loadTheme() {
  try {
    return localStorage.getItem(THEME_KEY) === 'sv2' ? 'sv2' : 'vault';
  } catch {
    return 'vault';
  }
}

function startAnimation() {
  const canvas = $('scene');
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let frame = 0;
  Scene.draw(canvas, state.staff, frame);
  setInterval(() => {
    if (!still) frame += 1;
    Scene.draw(canvas, state.staff, still ? 0 : frame);
  }, FRAME_MS);
}

function bindControls() {
  $('staffButton').addEventListener('click', () => {
    toggleDrawer('dashboardDrawer', false);
    toggleDrawer('rosterDrawer', $('rosterDrawer').hidden);
  });
  $('menuButton').addEventListener('click', () => toggleMenu($('menu').hidden));
  $('board').addEventListener('click', openDashboard);
  $('toast').addEventListener('click', () => {
    $('toast').hidden = true;
    openDashboard();
  });
  $('board').addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === ' ') openDashboard();
  });
  $('menuDashboard').addEventListener('click', openDashboard);
  $('menuTheme').addEventListener('click', () => {
    toggleMenu(false);
    applyTheme(isVault() ? 'sv2' : 'vault');
  });
  $('menuReload').addEventListener('click', () => {
    toggleMenu(false);
    load();
  });
  $('menuError').addEventListener('click', () => {
    toggleMenu(false);
    const member = state.staff.find((item) => item.status === 'error');
    if (member) select(member.id);
  });
  $('chatForm').addEventListener('submit', (event) => {
    event.preventDefault();
    sendChat();
  });
  $('chatInput').addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' || event.shiftKey || event.isComposing) return;
    event.preventDefault();
    sendChat();
  });
  window.addEventListener('pywebviewready', renderChat);
  document.querySelectorAll('[data-close]').forEach((button) => {
    button.addEventListener('click', () => {
      if (button.dataset.close === 'panel') closeDetail();
      else toggleDrawer(button.dataset.close, false);
    });
  });
  const closeAll = () => {
    toggleMenu(false);
    toggleDrawer('rosterDrawer', false);
    toggleDrawer('dashboardDrawer', false);
    closeDetail();
  };
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeAll();
  });
  document.querySelector('.stage-wrap').addEventListener('click', (event) => {
    if (!event.target.closest('.seat, .hud-button, .menu, .board')) closeAll();
  });
}

tickClock();
setInterval(tickClock, 1000);
bindControls();
applyTheme(loadTheme());
setInterval(() => {
  if (!isVault()) return;
  Vault.advance();
  renderOverlay();
}, VAULT_CYCLE_MS);
startAnimation();
load();
setInterval(load, POLL_MS);
