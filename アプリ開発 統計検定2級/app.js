// 統計検定2級ドリル アプリ本体(データは localStorage のみ)

const KEY = 'stats2drill_v1';
const QUIZ_KEY = 'stats2drill_quiz';
// 復習の間隔(日)。Notion問題集DBの運用ルール(1→3→7→14→30日、以降30日おき)に合わせている
const INTERVALS = [1, 3, 7, 14, 30];
const GRADUATE_STEP = 3; // 内蔵問題・計算問題は、間隔を空けて3回連続正解したら復習リストから外す(Notionの自作問題は外さない)

const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const today = () => new Date().toLocaleDateString('sv-SE');
const addDays = (d, n) => { const x = new Date(d + 'T00:00:00'); x.setDate(x.getDate() + n); return x.toLocaleDateString('sv-SE'); };
const daysBetween = (a, b) => Math.round((new Date(b + 'T00:00:00') - new Date(a + 'T00:00:00')) / 864e5);
const md = d => `${+d.slice(5, 7)}/${+d.slice(8, 10)}`;
// 「今日」「明日(11/4)」「3日後(11/6)」「期限切れ」のような相対表記
function relDay(d) {
  const n = daysBetween(today(), d);
  if (n < 0) return '期限切れ';
  if (n === 0) return '今日';
  if (n === 1) return `明日(${md(d)})`;
  return `${n}日後(${md(d)})`;
}
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
  del(k) { try { localStorage.removeItem(k); } catch {} },
};

// ---------- データ ----------
const NOTES = (typeof NOTION !== 'undefined' ? NOTION.notes : []);
const NPROBS = (typeof NOTION !== 'undefined' ? NOTION.problems : []).map(p => ({ ...p, notion: true }));
const NLINKS = (typeof NOTION !== 'undefined' ? NOTION.links : []);
const bankById = Object.fromEntries([...QUESTIONS, ...NPROBS].map(q => [q.id, q]));
const POOL = [...QUESTIONS, ...NPROBS];

function load() {
  const base = { cats: {}, daily: {}, revDaily: {}, seen: {}, mastered: {}, review: {}, notes: {}, notionLog: {}, mocks: [], examDate: '' };
  const S = Object.assign(base, store.get(KEY) || {});
  // 壊れた記録・型の合わない値を直す(読み込んだファイルや古い版の記録に備える)
  for (const k of ['cats', 'daily', 'revDaily', 'seen', 'mastered', 'review', 'notes', 'notionLog']) if (!S[k] || typeof S[k] !== 'object' || Array.isArray(S[k])) S[k] = {};
  if (!Array.isArray(S.mocks)) S.mocks = [];
  for (const [k, e] of Object.entries(S.review)) {
    if (!e || typeof e !== 'object' || typeof e.due !== 'string') { delete S.review[k]; continue; }
    e.step = Number.isFinite(e.step) ? e.step : 0;
    e.count = Number.isFinite(e.count) ? e.count : 0;
  }
  // 解いたことがある問題(習熟度の「未学習」判定用)。以前の記録からも補う
  for (const [k, e] of Object.entries(S.review)) if (e.count > 0 || !bankById[k]?.notion) S.seen[k] = true;
  // 旧形式(wrong)からの移行
  if (S.wrong) {
    for (const [k, v] of Object.entries(S.wrong)) {
      if (v.id && bankById[v.id]) S.review[v.id] ??= newEntry();
      else if (v.gtype !== undefined) S.review['g' + v.gtype] ??= newEntry();
    }
    delete S.wrong;
  }
  // Notionの自作問題は、Notion側の復習回数・次回復習予定日を初期値にして常に復習リストに置く
  for (const p of NPROBS) {
    if (!S.review[p.id]) {
      const c = p.init.count || 0;
      S.review[p.id] = { step: Math.min(c, INTERVALS.length), count: c, last: p.init.last, due: p.init.next || today(), flag: false };
    }
  }
  return S;
}
function newEntry() { return { step: 0, count: 0, last: null, due: today(), flag: false }; }
let S = load();
// touch=false は「読み込んだだけ」の保存(更新日時を変えない=クラウドの新しい記録を上書きしないため)
const save = (touch = true) => {
  if (touch) S.updatedAt = new Date().toISOString();
  store.set(KEY, S);
  if (touch && typeof Cloud !== 'undefined') Cloud.schedule();
};
save(false);

const keyOf = q => q.generated ? 'g' + q.gtype : q.id;
// 今のアプリに存在する問題か(Notionで削除された自作問題・型番号が範囲外の計算問題は表示しない。記録は消さずに残す)
const known = k => k.startsWith('g') ? (+k.slice(1) >= 0 && +k.slice(1) < Drill.count) : !!bankById[k];
function questionFor(key) {
  if (key.startsWith('g')) return Drill.generate(+key.slice(1)); // 計算問題は同じ型を新しい数値で出す
  return bankById[key] || null;
}
function titleFor(key) {
  if (key.startsWith('g')) return '計算: ' + Drill.name(+key.slice(1));
  const q = bankById[key];
  return q ? (q.title || q.q) : key;
}
const catOf = key => key.startsWith('g') ? Drill.generate(+key.slice(1)).cat : bankById[key]?.cat;

// ---------- トースト(取り消し付きの通知) ----------
let toastTimer = null;
function toast(msg, actionLabel, action) {
  const el = $('#toast');
  el.innerHTML = `<span>${esc(msg)}</span>${actionLabel ? `<button class="btn small" id="toastAct">${esc(actionLabel)}</button>` : ''}`;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, 8000);
  const b = $('#toastAct');
  if (b) b.onclick = () => { action(); el.hidden = true; clearTimeout(toastTimer); };
}

// ---------- 復習のスケジュール ----------
function capByExam(due) {
  if (!S.examDate || S.examDate <= today()) return due;
  const eve = addDays(S.examDate, -1);
  return due > eve ? (eve > today() ? eve : addDays(today(), 1)) : due;
}
function schedule(entry, ok) {
  entry.count++;
  entry.last = today();
  if (ok) {
    entry.step++;
    entry.due = capByExam(addDays(today(), INTERVALS[Math.min(entry.step - 1, INTERVALS.length - 1)]));
  } else {
    entry.step = 0;
    entry.due = addDays(today(), 1);
  }
  entry.flag = false;
}
function logNotion(key, entry) {
  const q = bankById[key];
  if (!q?.notion) return;
  S.notionLog[key] = { title: q.title, url: q.url, count: entry.count, last: entry.last, next: entry.due };
}

// 解答を記録する。review=true は復習セッションでの解答
function record(q, ok, review) {
  const c = S.cats[q.cat] || (S.cats[q.cat] = { n: 0, c: 0 });
  c.n++; if (ok) c.c++;
  S.daily[today()] = (S.daily[today()] || 0) + 1;

  const key = keyOf(q);
  S.seen[key] = true;
  const e = S.review[key];
  if (e) {
    if (review || e.due <= today()) {
      schedule(e, ok);
      S.revDaily[today()] = (S.revDaily[today()] || 0) + 1;
      logNotion(key, e);
      if (!q.notion && e.step >= GRADUATE_STEP) { delete S.review[key]; S.mastered[key] = true; }
    } else if (!ok) {
      e.step = 0; e.due = today();
      logNotion(key, e);
    }
  } else if (!ok) {
    S.review[key] = newEntry();
    delete S.mastered[key];
  }
  save();
}

// 習熟度5段階。内蔵問題・自作問題・計算ドリルの型をまとめて数える
const LEVELS = [
  { k: 'perfect', label: '完璧', icon: '◎' },
  { k: 'learned', label: '覚えた', icon: '○' },
  { k: 'unsure', label: '不安あり', icon: '△' },
  { k: 'review', label: '要復習', icon: '✗' },
  { k: 'new', label: '未学習', icon: '・' },
];
function levelOf(key) {
  const e = S.review[key];
  if (e) {
    if (e.flag || e.step === 0) return e.count === 0 && !S.seen[key] ? 'new' : 'review';
    if (e.step <= 2) return 'unsure';
    return e.step >= INTERVALS.length ? 'perfect' : 'learned';
  }
  if (S.mastered[key]) return 'perfect';
  return S.seen[key] ? 'learned' : 'new';
}
function mastery() {
  const keys = [...POOL.map(q => q.id), ...Array.from({ length: Drill.count }, (_, i) => 'g' + i)];
  const c = Object.fromEntries(LEVELS.map(l => [l.k, 0]));
  keys.forEach(k => c[levelOf(k)]++);
  return { c, total: keys.length };
}

function toggleFlag(q) {
  const key = keyOf(q);
  const e = S.review[key];
  if (e && e.flag) {
    // 取り消したら、要復習にする前の状態に戻す(もともとリストになかったものは外す)
    if (e.prev === null) delete S.review[key];
    else if (e.prev) { e.step = e.prev.step; e.due = e.prev.due; }
    if (e) { e.flag = false; delete e.prev; }
  } else {
    const x = e || (S.review[key] = newEntry());
    x.prev = e ? { step: e.step, due: e.due } : null;
    x.flag = true; x.step = 0; x.due = today();
  }
  if (S.review[key]) logNotion(key, S.review[key]);
  save();
  return S.review[key]?.flag;
}

const dueKeys = () => Object.entries(S.review).filter(([k, e]) => known(k) && e.due <= today()).sort((a, b) => a[1].due.localeCompare(b[1].due)).map(([k]) => k);

// ---------- ノート(Notion統計学ノートDB) ----------
const notesFor = unit => NOTES.filter(n => n.unit && n.unit === unit);
const linksFor = unit => NLINKS.filter(l => l.unit && l.unit === unit);
function noteEntry(url) { return S.notes[url] || (S.notes[url] = { step: 0, count: 0, last: null, due: today() }); }
const dueNotes = () => NOTES.filter(n => n.unit && noteEntry(n.url).due <= today());
const FLASH_MAX = 10; // ノートの見直しは1回10件まで(初日に全件が期日になるため)

// ---------- タブ ----------
const VIEWS = ['home', 'practice', 'mock', 'tables', 'notes', 'review'];
function show(view, fromHistory) {
  if (!VIEWS.includes(view)) view = 'home';
  // 画面の切り替えを履歴に積み、端末・ブラウザの「戻る」で前の画面に戻れるようにする
  if (!fromHistory && location.hash.slice(1) !== view) history.pushState({ view }, '', '#' + view);
  $$('.view').forEach(v => v.classList.toggle('active', v.id === 'view-' + view));
  $$('.tabs button').forEach(b => {
    const on = b.dataset.view === view || (view === 'review' && b.dataset.view === 'home');
    b.classList.toggle('on', on);
    if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
  });
  if (view === 'home') renderHome();
  if (view === 'review') renderReviewList();
  if (view === 'notes') renderNotes();
  if (view === 'mock' && !quiz) renderMockIntro();
  window.scrollTo(0, 0);
}
$$('.tabs button').forEach(b => b.addEventListener('click', () => show(b.dataset.view)));
window.addEventListener('popstate', () => show(location.hash.slice(1) || 'home', true));

// ---------- ホーム ----------
function streak() {
  let n = 0; let d = today();
  if (!S.daily[d]) d = addDays(d, -1);
  while (S.daily[d]) { n++; d = addDays(d, -1); }
  return n;
}
const MIN_JUDGE = 5;
// 苦手の順: 判定できる分野は正答率の低い順。データ不足の分野は、解いた数が少ないものから先に(まず解いて判定できるようにする)
const weakKey = r => r.n < MIN_JUDGE ? -1 + r.n / 100 : r.rate;
function catRates() {
  return Object.keys(CATEGORIES).map(k => {
    const c = S.cats[k] || { n: 0, c: 0 };
    return { k, name: CATEGORIES[k], n: c.n, rate: c.n ? c.c / c.n : null };
  });
}
function renderHome() {
  $('#examDate').value = S.examDate || '';
  if (S.examDate) {
    const days = daysBetween(today(), S.examDate);
    $('#countdown').innerHTML = days >= 0 ? `${days}<small>日</small>` : '終了';
  } else $('#countdown').innerHTML = '<small>試験日を設定</small>';
  $('#kToday').textContent = (S.daily[today()] || 0) + '問';
  $('#kStreak').textContent = streak() + '日';
  const tot = Object.values(S.cats).reduce((a, c) => ({ n: a.n + c.n, c: a.c + c.c }), { n: 0, c: 0 });
  $('#kRate').textContent = tot.n ? Math.round(tot.c / tot.n * 100) + '%' : '--';
  const due = dueKeys();
  $('#kWrong').textContent = due.length + '問';
  $('#topMeta').textContent = `🔥${streak()}日` + (S.examDate && daysBetween(today(), S.examDate) >= 0 ? ` · 試験まで${daysBetween(today(), S.examDate)}日` : '');

  // 今日の目標(今日解いた復習 + 残りの復習)
  const doneToday = S.revDaily[today()] || 0;
  const goal = doneToday + due.length;
  $('#goalNum').innerHTML = goal ? `${doneToday}<small> / ${goal}問</small>` : '<small>今日の復習はなし</small>';
  $('#goalBar').style.width = goal ? `${doneToday / goal * 100}%` : '0%';
  $('#goalBar').parentElement.setAttribute('aria-valuenow', String(goal ? Math.round(doneToday / goal * 100) : 0));
  $('#goalBadge').textContent = !goal ? '' : due.length ? `あと${due.length}問で達成` : '達成!';
  $('#goalBadge').classList.toggle('done', goal > 0 && !due.length);

  // 習熟度
  const m = mastery();
  $('#masteryBars').innerHTML = `<div class="lv-tiles">${LEVELS.map(l => `
    <div class="lv-tile lv-${l.k}"><b>${m.c[l.k]}</b><span><span aria-hidden="true">${l.icon}</span> ${l.label}</span></div>`).join('')}</div>`;
  $('#masteryRate').textContent = `定着率 ${Math.round((m.c.perfect + m.c.learned) / m.total * 100)}%(${m.total}問中)`;

  // 中断中の演習・模試
  const saved = savedQuiz();
  $('#resumeCard').hidden = !saved;
  if (saved) {
    const done = saved.items.filter(i => i.picked !== null).length;
    const left = saved.endAt ? Math.max(0, Math.ceil((saved.endAt - Date.now()) / 60000)) : null;
    $('#resumeText').textContent = `${saved.mode === 'mock' ? '模擬試験' : saved.review ? '今日の復習' : '演習'}が途中(${done} / ${saved.items.length}問 解答済み${left !== null ? `・残り${left}分` : ''})。`;
  }
  // 主ボタン(塗り)は状態に応じて1つだけ: 途中のもの > 今日の復習 > 苦手分野
  $('#startReview').classList.toggle('primary', !saved && due.length > 0);
  $('[data-quick="weak"]').classList.toggle('primary', !saved && !due.length);

  // 今日の復習
  const nDue = due.filter(k => bankById[k]?.notion).length;
  $('#reviewSummary').innerHTML = due.length
    ? `今日の復習は <b>${due.length}問</b>(うちNotionの自作問題 ${nDue}問)。間隔は 1→3→7→14→30日。`
    : (() => {
        const next = Object.entries(S.review).filter(([k]) => known(k)).map(([, e]) => e.due).sort()[0];
        return next ? `今日の復習はなし。次は${relDay(next)}。新しい問題を解くなら下の「すぐ始める」から。`
                    : 'まだ復習する問題はない。演習で間違えた問題や「要復習」にした問題が、ここに出てくる。';
      })();
  $('#startReview').disabled = !due.length;
  $('#startReview').textContent = due.length ? `今日の復習を始める(${Math.min(due.length, 20)}問)` : '今日の復習はなし';
  const dn = dueNotes().length;
  $('#noteSummary').textContent = NOTES.length ? `見直し時期のノート ${dn}件(1回${FLASH_MAX}件まで) / 全${NOTES.filter(n => n.unit).length}件` : '';

  // Notionへの反映待ち
  const log = Object.values(S.notionLog);
  $('#notionCard').hidden = !log.length;
  $('#notionHead').textContent = `Notionへの反映待ち ${log.length}件`;
  if (log.length) {
    $('#notionText').rows = Math.min(log.length + 2, 10);
    $('#notionText').value = 'Notionの問題集DBに反映して(統計検定2級アプリで復習した分):\n' +
      log.map(l => `- ${l.title}: 復習回数 ${l.count} / 最終復習日 ${l.last} / 次回復習予定日 ${l.next}`).join('\n');
  }

  const rows = catRates().sort((a, b) => weakKey(a) - weakKey(b));
  $('#catBars').innerHTML = rows.map(r => {
    const judged = r.n >= MIN_JUDGE;
    return `<div class="bar-row ${judged && r.rate < 0.6 ? 'low' : ''} ${judged ? '' : 'pending'}">
      <span>${r.name}</span>
      <div class="bar"><i style="width:${r.rate === null ? 0 : r.rate * 100}%"></i></div>
      <span class="pct">${r.n === 0 ? '未着手' : `${Math.round(r.rate * 100)}%<small>・${r.n}問</small>`}</span>
    </div>`;
  }).join('') + `<p class="note" style="margin:8px 0 0">点線 = 60%(合格ラインの目安)。${MIN_JUDGE}問未満の分野は判定前(色なし)。</p>`;

  $('#mockHistory').innerHTML = S.mocks.length
    ? `<table><tr><th>日付</th><th>得点</th><th>正答</th><th>判定</th></tr>${S.mocks.slice(-10).reverse().map(m =>
        `<tr><td>${m.date}</td><td>${m.score}点</td><td>${m.correct}/${m.total}</td><td>${m.score >= 60 ? '合格圏' : 'あと' + (60 - m.score) + '点'}</td></tr>`).join('')}</table>`
    : 'まだ受けていない。';
}
$('#examDate').addEventListener('change', e => { S.examDate = e.target.value; save(); renderHome(); });
$('#startReview').addEventListener('click', startReview);
$('#openReviewList').addEventListener('click', () => show('review'));
$('#copyNotion').addEventListener('click', async () => {
  const t = $('#notionText');
  try { await navigator.clipboard.writeText(t.value); } catch { t.select(); document.execCommand('copy'); }
  $('#copyNotion').textContent = 'コピーした';
  setTimeout(() => { $('#copyNotion').textContent = 'コピー'; }, 1500);
});
$('#clearNotion').addEventListener('click', () => {
  if (!confirm('Notionに反映済みとして、この一覧を消してよいか?')) return;
  S.notionLog = {}; save(); renderHome();
});
$('#resumeBtn').addEventListener('click', resumeQuiz);
$('#discardBtn').addEventListener('click', () => {
  if (!confirm('途中の演習・模試を破棄してよいか?(解答済みの記録は残る)')) return;
  store.del(QUIZ_KEY); renderHome();
});

$('#resetBtn').addEventListener('click', () => {
  const ans = prompt('解答の記録・復習リスト・模試履歴をすべて消す。クラウド同期にログイン中なら、クラウドの記録も消える。元に戻せないので、先に「書き出す」でバックアップを取っておくこと。\n消すなら「消す」と入力:');
  if (ans !== '消す') return;
  store.del(KEY); store.del(QUIZ_KEY);
  S = load(); save(); renderHome();
  toast('記録をすべて消した');
});

// バックアップ
$('#exportBtn').addEventListener('click', () => {
  const blob = new Blob([JSON.stringify({ app: 'stats2drill', version: 2, exported: new Date().toISOString(), data: S }, null, 1)], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `統計検定2級ドリル_記録_${today()}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
});
$('#importFile').addEventListener('change', async e => {
  const f = e.target.files[0];
  if (!f) return;
  try {
    const j = JSON.parse(await f.text());
    if (j.app !== 'stats2drill' || !j.data || typeof j.data !== 'object') throw new Error('このアプリの記録ファイルではない');
    if (!confirm(`${j.exported?.slice(0, 10) || '日付不明'} の記録で、今の記録を上書きしてよいか?`)) return;
    store.set(KEY, j.data);
    S = load(); save(); renderHome();
    alert('読み込んだ。');
  } catch (err) {
    alert('読み込めなかった: ' + err.message);
  } finally { e.target.value = ''; }
});

// ---------- 出題セット ----------
function buildSet({ cats, count, type }) {
  const catList = cats.length ? cats : Object.keys(CATEGORIES);
  const bank = type === 'drill' ? [] : shuffle(POOL.filter(q => catList.includes(q.cat)));
  // 選んだ分野に計算ドリルの型があるときだけ計算問題を混ぜる(「知識問題のみ」では混ぜない)
  const types = type === 'bank' ? [] : Array.from({ length: Drill.count }, (_, i) => i).filter(t => catList.includes(Drill.catOf(t)));
  const nDrill = !types.length ? 0 : type === 'drill' ? count : Math.round(count * 0.35);
  const out = bank.splice(0, count - nDrill);
  while (out.length < count && types.length) out.push(Drill.generate(types[Math.floor(Math.random() * types.length)]));
  while (out.length < count && bank.length) out.push(bank.pop());
  return shuffle(out);
}

// ---------- クイズエンジン ----------
let quiz = null;
let timerId = null;
const areaOf = mode => mode === 'mock' ? $('#mockArea') : $('#quizArea');
// 途中の演習・模試(壊れていたら無いものとして扱う)
function savedQuiz() {
  const q = store.get(QUIZ_KEY);
  return q && Array.isArray(q.items) && q.items.length && q.items.every(i => i && i.q && Array.isArray(i.q.c) && Array.isArray(i.order)) ? q : null;
}
const persist = () => { if (quiz) store.set(QUIZ_KEY, { mode: quiz.mode, idx: quiz.idx, items: quiz.items, endAt: quiz.endAt, review: quiz.review, lastConfig: quiz.lastConfig }); };

function startQuiz(mode, questions, opts = {}) {
  const saved = savedQuiz();
  if (saved && !opts.force) {
    const label = saved.mode === 'mock' ? '模擬試験' : saved.review ? '今日の復習' : '演習';
    const done = saved.items.filter(i => i.picked !== null).length;
    if (!confirm(`途中の${label}がある(${done} / ${saved.items.length}問 解答済み)。新しく始めると、途中の分は消える(解答済みの記録は残る)。新しく始めるか?`)) {
      return resumeQuiz();
    }
  }
  quiz = {
    mode, idx: 0, review: !!opts.review, lastConfig: opts.lastConfig || null,
    items: questions.map(q => ({ q, order: shuffle(q.c.map((_, i) => i)), picked: null })),
    endAt: mode === 'mock' ? Date.now() + 90 * 60 * 1000 : null,
  };
  begin();
}
function begin() {
  clearInterval(timerId);
  if (quiz.endAt) timerId = setInterval(tick, 1000);
  if (quiz.mode === 'mock') { show('mock'); $('#mockIntro').hidden = true; }
  else { show('practice'); $('#practiceSetup').hidden = true; }
  persist();
  renderQuiz();
}
function resumeQuiz() {
  const saved = savedQuiz();
  if (!saved) {
    if (store.get(QUIZ_KEY)) { store.del(QUIZ_KEY); renderHome(); toast('途中のデータが読めなかったので破棄した'); }
    return;
  }
  quiz = saved;
  if (quiz.mode === 'mock' && quiz.endAt <= Date.now()) { show('mock'); $('#mockIntro').hidden = true; return finishMock(); }
  // 解答済みで止まっている問題の次から
  if (quiz.mode !== 'mock') while (quiz.idx < quiz.items.length - 1 && quiz.items[quiz.idx].picked !== null) quiz.idx++;
  begin();
}

function tick() {
  if (!quiz || !quiz.endAt) return;
  const left = Math.max(0, quiz.endAt - Date.now());
  const el = $('#timer');
  if (el) {
    el.textContent = `残り ${Math.floor(left / 60000)}:${String(Math.floor(left / 1000) % 60).padStart(2, '0')}`;
    el.classList.toggle('low', left < 10 * 60 * 1000);
  }
  if (left === 0) finishMock();
}

function noteBlock(q) {
  const notes = q.unit ? notesFor(q.unit) : [];
  const links = q.unit ? linksFor(q.unit) : [];
  if (!notes.length && !links.length && !q.notion) return '';
  return `<section class="fb-sec mynotes">
    <h3 class="fb-h">あなたのノート${q.unit ? `<span class="fb-sub">${esc(q.unit)}</span>` : ''}</h3>
    ${notes.map(n => `<details><summary>${esc(n.title)}${n.status === '学習中' ? ' <span class="tag warn">学習中</span>' : ''}</summary>
      <p>${esc(n.desc)}</p><a href="${esc(n.url)}" target="_blank" rel="noopener">Notionで開く</a></details>`).join('')}
    ${links.length ? `<div class="links">参考: ${links.map(l => `<a href="${esc(l.link)}" target="_blank" rel="noopener">${esc(l.title)}</a>`).join(' / ')}</div>` : ''}
    ${q.notion ? `<div class="links"><a href="${esc(q.url)}" target="_blank" rel="noopener">この問題をNotionで開く</a></div>` : ''}
  </section>`;
}

// 解答後に出す「次の復習」。正解なら間隔が延びたこと、不正解なら最初からやり直すことが分かるように
function nextInfo(ok, entry) {
  if (!entry) return ok ? '<span class="note">正解。復習リストには入れていない</span>' : '';
  if (entry.flag) return '<span class="note">要復習: 今日の復習にもう一度出る</span>';
  if (!ok) return entry.due <= today()
    ? '<span class="note">復習リストに入れた: <b>今日の復習</b>にもう一度出る</span>'
    : `<span class="note">次の復習: <b>${relDay(entry.due)}</b>(間隔は最初の1日に戻る)</span>`;
  const st = Math.min(entry.step, INTERVALS.length);
  const after = INTERVALS[Math.min(entry.step, INTERVALS.length - 1)];
  return `<span class="note">次の復習: <b>${relDay(entry.due)}</b>・段階 ${st}/${INTERVALS.length}(次も正解すると${after}日後)</span>`;
}

function renderQuiz() {
  const { items, idx, mode } = quiz;
  const area = areaOf(mode);
  const it = items[idx];
  const q = it.q;
  const answered = it.picked !== null;
  const isMock = mode === 'mock';
  const showResult = answered && !isMock;
  const entry = S.review[keyOf(q)];
  const wrongWhy = showResult && it.picked !== 0 && q.why ? q.why[q.c[it.picked]] : null;

  area.hidden = false;
  area.innerHTML = `
    <div class="card">
      <div class="qhead">
        <span><span class="tag">${CATEGORIES[q.cat]}</span>${q.generated ? '<span class="tag gen">計算・数値ランダム</span>' : ''}${q.notion ? '<span class="tag notion">Notion自作</span>' : ''}${quiz.review ? '<span class="tag gen">復習</span>' : ''}</span>
        <span>${isMock ? '<span class="timer" id="timer"></span> · ' : ''}${idx + 1} / ${items.length}</span>
      </div>
      <div class="progress"><i style="width:${(idx + (answered ? 1 : 0)) / items.length * 100}%"></i></div>
      <div class="qtext">${esc(q.q)}</div>
      <div class="choices">
        ${it.order.map((ci, n) => {
          let cls = '';
          if (showResult) { if (ci === 0) cls = 'correct'; else if (ci === it.picked) cls = 'wrong'; }
          else if (isMock && ci === it.picked) cls = 'picked';
          const mark = cls === 'correct' ? '✓ 正解' : cls === 'wrong' ? '✗ あなたの解答' : cls === 'picked' ? '● 選択中' : '';
          return `<button class="choice ${cls}" data-ci="${ci}" ${showResult ? 'disabled' : ''} aria-pressed="${ci === it.picked}"><span class="no">${n + 1}</span><span>${esc(q.c[ci])}</span>${mark ? `<span class="mark">${mark}</span>` : ''}</button>`;
        }).join('')}
      </div>
      ${showResult ? `<div class="feedback ${it.picked === 0 ? 'res-ok' : 'res-ng'}">
        <section class="fb-sec">
          <h3 class="fb-h">あなたの答え</h3>
          <p class="fb-ans ${it.picked === 0 ? 'ok' : 'ng'}">${it.picked === 0 ? `✓ 「${esc(q.c[0])}」で正解` : `✗ 「${esc(q.c[it.picked])}」を選んだ。正解は「${esc(q.c[0])}」`}</p>
          ${wrongWhy ? `<div class="why">${esc(wrongWhy)}</div>` : ''}
          <div class="fb-actions">${nextInfo(it.picked === 0, entry)}
            ${it.picked === 0 ? `<button class="btn small ${entry?.flag ? 'on' : ''}" id="flagBtn">${entry?.flag ? '✓ 要復習に入れた(取り消す)' : 'まぐれ・自信がない → 要復習に入れる'}</button>` : ''}
          </div>
        </section>
        <section class="fb-sec">
          <h3 class="fb-h">解説</h3>
          <div class="exp">${esc(q.exp)}</div>
        </section>
        ${noteBlock(q)}
      </div>` : ''}
      <div class="qnav ${isMock || showResult ? 'sticky' : ''} ${showResult ? (it.picked === 0 ? 'res-ok' : 'res-ng') : ''}">
        ${showResult ? `<span class="res-label" role="status">${it.picked === 0 ? '✓ 正解' : '✗ 不正解'}</span>` : ''}
        ${isMock ? `
          <button class="btn" id="prevQ" ${idx === 0 ? 'disabled' : ''}>前へ</button>
          ${idx < items.length - 1 ? '<button class="btn primary" id="nextQ">次へ</button>' : '<button class="btn primary" id="finishQ">採点する</button>'}
        ` : `
          <button class="btn ghost" id="quitQ">やめる</button>
          ${showResult ? `<button class="btn primary" id="nextQ">${idx < items.length - 1 ? '次へ' : '結果を見る'}</button>` : ''}
        `}
      </div>
      ${matchMedia('(hover: hover) and (pointer: fine)').matches ? '<p class="note kbd-hint">キー操作: 1〜4で解答、Enter または →で次へ' + (isMock ? '、←で前へ' : '') + '</p>' : ''}
      ${isMock ? `<p class="note" style="margin:10px 0 0">解答済み ${items.filter(i => i.picked !== null).length} / ${items.length} · 途中で閉じてもホームから再開できる</p>` : ''}
    </div>`;

  area.querySelectorAll('.choice').forEach(b => b.addEventListener('click', () => {
    const ci = +b.dataset.ci;
    it.picked = ci;
    if (!isMock) record(q, ci === 0, quiz.review);
    persist();
    renderQuiz();
  }));
  const on = (id, fn) => { const el = area.querySelector('#' + id); if (el) el.addEventListener('click', fn); };
  on('flagBtn', () => { toggleFlag(q); renderQuiz(); });
  on('prevQ', () => { quiz.idx--; persist(); renderQuiz(); });
  on('nextQ', () => {
    if (!isMock && idx === items.length - 1) return renderPracticeResult();
    quiz.idx++; persist(); renderQuiz(); window.scrollTo(0, 0);
  });
  on('finishQ', () => {
    const left = items.filter(i => i.picked === null).length;
    if (left && !confirm(`未解答が${left}問ある。採点してよいか?`)) return;
    finishMock();
  });
  on('quitQ', () => {
    if (quiz.items.some(i => i.picked !== null)) renderPracticeResult();
    else resetPractice();
  });
  tick();
}

function resetPractice() {
  quiz = null;
  store.del(QUIZ_KEY);
  $('#quizArea').hidden = true;
  $('#practiceSetup').hidden = false;
}

function renderPracticeResult() {
  const done = quiz.items.filter(i => i.picked !== null);
  const ok = done.filter(i => i.picked === 0).length;
  const last = quiz.lastConfig;
  const wasReview = quiz.review;
  const wrong = done.filter(i => i.picked !== 0);
  store.del(QUIZ_KEY);
  const remain = wasReview ? dueKeys().length : 0;
  const area = $('#quizArea');
  area.innerHTML = `
    <div class="card">
      <h2>${wasReview ? '今日の復習の結果' : '結果'}</h2>
      <div class="result-score ${ok / done.length >= 0.6 ? 'pass' : 'fail'}">${ok} / ${done.length}</div>
      <p class="note">正答率 ${Math.round(ok / done.length * 100)}%。${wasReview
        ? `正解した問題は次の間隔(1→3→7→14→30日)へ進み、間違えた問題は明日もう一度出る。${remain ? `今日の復習はあと <b>${remain}問</b>。` : '今日の復習はこれで終わり。'}`
        : '間違えた問題は復習リストに入った(今日から出る)。'}</p>
      <div class="qnav">
        ${wasReview
          ? `<button class="btn" id="toHome">ホームへ</button>${remain ? `<button class="btn primary" id="moreReview">残り${Math.min(remain, 20)}問を続ける</button>` : ''}`
          : `<button class="btn" id="backSetup">設定に戻る</button>${last ? '<button class="btn primary" id="again">同じ条件でもう一度</button>' : '<button class="btn primary" id="toHome">ホームへ</button>'}`}
      </div>
    </div>
    ${wrong.length ? `<div class="card"><h2>間違えた問題(${wrong.length})</h2>
      ${wrong.map(i => `<details class="review-item"><summary>${esc(i.q.title || i.q.q).slice(0, 60)}</summary>
        <div class="ans">あなたの解答: ${esc(i.q.c[i.picked])} / <b>正解: ${esc(i.q.c[0])}</b></div>
        <div class="exp">${esc(i.q.exp)}</div></details>`).join('')}</div>` : ''}`;
  quiz = null;
  const back = area.querySelector('#backSetup');
  if (back) back.onclick = resetPractice;
  const more = area.querySelector('#moreReview');
  if (more) more.onclick = () => { resetPractice(); startReview(); };
  const again = area.querySelector('#again');
  if (again) again.onclick = () => runPractice(last);
  const toHome = area.querySelector('#toHome');
  if (toHome) toHome.onclick = () => { resetPractice(); show('home'); };
}

function finishMock() {
  clearInterval(timerId);
  if (!quiz || quiz.mode !== 'mock') return;
  const items = quiz.items;
  // 未解答は採点では不正解。ただし復習リストには入れない(読んでいない問題を「苦手」扱いしない)
  items.filter(i => i.picked !== null).forEach(i => record(i.q, i.picked === 0, false));
  const correct = items.filter(i => i.picked === 0).length;
  const unanswered = items.filter(i => i.picked === null).length;
  const score = Math.round(correct / items.length * 100);
  S.mocks.push({ date: today(), score, correct, total: items.length });
  save();
  store.del(QUIZ_KEY);

  const byCat = {};
  items.forEach(i => { const c = byCat[i.q.cat] || (byCat[i.q.cat] = { n: 0, c: 0 }); c.n++; if (i.picked === 0) c.c++; });
  const review = i => {
    const why = i.picked !== null && i.picked !== 0 && i.q.why ? i.q.why[i.q.c[i.picked]] : null;
    return `
    <div class="review-item">
      <span class="tag">${CATEGORIES[i.q.cat]}</span>${esc(i.q.q)}
      <div class="ans">あなたの解答: ${i.picked === null ? '未解答' : esc(i.q.c[i.picked])} / <b>正解: ${esc(i.q.c[0])}</b></div>
      ${why ? `<div class="why">${esc(why)}</div>` : ''}
      <div class="exp">${esc(i.q.exp)}</div>
    </div>`;
  };
  const wrong = items.filter(i => i.picked !== null && i.picked !== 0);
  const skipped = items.filter(i => i.picked === null);
  const right = items.filter(i => i.picked === 0);
  const area = $('#mockArea');
  area.innerHTML = `
    <div class="card">
      <h2>模擬試験の結果</h2>
      <div class="result-score ${score >= 60 ? 'pass' : 'fail'}">${score}<small style="font-size:1rem">点</small></div>
      <p class="note">${correct} / ${items.length} 問正解${unanswered ? `(未解答 ${unanswered}問)` : ''} · ${score >= 60 ? '合格ライン(60点)を超えている' : '合格ラインまであと' + (60 - score) + '点'}</p>
      <table>
        <tr><th>分野</th><th>正答</th><th>率</th></tr>
        ${Object.keys(CATEGORIES).filter(k => byCat[k]).map(k => `<tr><td>${CATEGORIES[k]}</td><td>${byCat[k].c}/${byCat[k].n}</td><td>${Math.round(byCat[k].c / byCat[k].n * 100)}%</td></tr>`).join('')}
      </table>
      <button class="btn primary wide" id="mockDone">終了</button>
    </div>
    <div class="card">
      <h2>間違えた問題(${wrong.length})</h2>
      <p class="note">復習リストに入った。</p>
      ${wrong.map(review).join('') || '<p class="note">なし。</p>'}
    </div>
    ${skipped.length ? `<div class="card"><h2>未解答(${skipped.length})</h2><p class="note">復習リストには入れていない。気になる問題は解説を読んでおく。</p>${skipped.map(review).join('')}</div>` : ''}
    <div class="card">
      <details><summary><b>正解した問題の解説(${right.length})</b> — まぐれ正解がないか確認</summary>
        ${right.map(review).join('')}
      </details>
    </div>`;
  area.querySelector('#mockDone').onclick = () => {
    quiz = null; area.hidden = true; $('#mockIntro').hidden = false; show('home');
  };
  const onMock = $('#view-mock').classList.contains('active');
  quiz = null;
  if (onMock) window.scrollTo(0, 0);
  else toast(`模試の時間が終わったので採点した(${score}点)`, '結果を見る', () => show('mock'));
}

// ---------- 復習 ----------
function startReview() {
  const keys = dueKeys().slice(0, 20);
  if (!keys.length) return;
  startQuiz('practice', shuffle(keys.map(questionFor).filter(Boolean)), { review: true });
}

function renderReviewList() {
  const rows = Object.entries(S.review).filter(([k]) => known(k)).sort((a, b) => a[1].due.localeCompare(b[1].due));
  const t = today();
  const label = e => e.count === 0 && e.due <= t ? '未着手' : e.due < t ? '期限切れ' : relDay(e.due);
  $('#reviewList').innerHTML = rows.length ? rows.map(([k, e]) => {
    const q = k.startsWith('g') ? null : bankById[k];
    const sample = k.startsWith('g') ? Drill.generate(+k.slice(1)) : q;
    return `<div class="rl-item ${e.due <= t ? 'due' : ''}">
      <div class="rl-head">
        <span class="tag">${CATEGORIES[sample.cat]}</span>${q?.notion ? '<span class="tag notion">Notion自作</span>' : ''}${e.flag ? '<span class="tag warn">要復習</span>' : ''}
        <span class="rl-due">${label(e)}</span>
      </div>
      <div class="rl-title">${esc(titleFor(k))}</div>
      <div class="rl-meta">復習 ${e.count}回 · 連続正解 ${e.step}${q?.notion ? '' : ` / ${GRADUATE_STEP}`}${e.last ? ' · 最終 ' + e.last : ''}</div>
      <details><summary>解説を読む</summary>
        ${k.startsWith('g') ? `<p class="note">例題(復習では数値が変わる): ${esc(sample.q)}</p>` : ''}
        <p class="exp">${esc(sample.exp)}</p>
        ${q?.notion ? `<a href="${esc(q.url)}" target="_blank" rel="noopener">Notionで開く</a>` : ''}
      </details>
      ${q?.notion ? '' : `<button class="btn small" data-remove="${esc(k)}">リストから外す</button>`}
    </div>`;
  }).join('') : '<p class="note">復習リストは空。演習で間違えた問題や、解答後に「要復習」にした問題がここに入る。</p><button class="btn primary wide" data-view-go="practice">演習を始める</button>';
  $$('#reviewList [data-view-go]').forEach(b => b.addEventListener('click', () => show(b.dataset.viewGo)));
  $$('#reviewList [data-remove]').forEach(b => b.addEventListener('click', () => {
    const k = b.dataset.remove;
    const removed = S.review[k];
    delete S.review[k]; save(); renderReviewList();
    toast(`「${titleFor(k).slice(0, 20)}」をリストから外した`, '元に戻す', () => { S.review[k] = removed; save(); renderReviewList(); });
  }));
  const due = dueKeys().length;
  $('#reviewListHead').textContent = `全${rows.length}問 · 今日の復習 ${due}問`;
  // 段階の道: 段階0(はじめ)〜段階5(30日おき)に、それぞれ何問いるか
  const nodes = [['はじめ', 0], ...INTERVALS.map((d, i) => [`${d}日`, i + 1])].map(([label, st]) => {
    const n = rows.filter(([, e]) => Math.min(e.step, INTERVALS.length) === st).length;
    return `<div class="path-node ${n ? '' : 'empty'}"><b>${n}</b>${label}</div>`;
  });
  $('#reviewPath').innerHTML = nodes.join('');
}
$('#reviewStart2').addEventListener('click', startReview);

// ---------- ノート画面 ----------
let noteSeg = 'notes';
function renderNotes() {
  $$('#noteSeg button').forEach(b => b.classList.toggle('on', b.dataset.v === noteSeg));
  $('#notesPane').hidden = noteSeg !== 'notes';
  $('#formulaList').hidden = noteSeg !== 'formulas';
  $('#linksPane').hidden = noteSeg !== 'links';
  if (noteSeg === 'notes') renderNotesPane();
  if (noteSeg === 'links') renderLinks();
}
$$('#noteSeg button').forEach(b => b.addEventListener('click', () => { noteSeg = b.dataset.v; renderNotes(); }));

let flash = null;
function renderNotesPane() {
  const units = [...new Set(NOTES.filter(n => n.unit).map(n => n.unit))];
  const dn = dueNotes();
  const fetched = typeof NOTION !== 'undefined' ? NOTION.fetched : '';
  const noteDue = n => { const e = noteEntry(n.url); return e.count === 0 ? '未着手' : e.due <= today() ? '今日' : relDay(e.due); };
  $('#notesPane').innerHTML = `
    <div class="card">
      <h2>ノートで見直す</h2>
      <p class="note">Notion「統計学ノート」DBの説明欄を、タイトルだけ見て思い出してから答え合わせする。間隔は問題と同じ 1→3→7→14→30日。(Notionから取得: ${esc(fetched)})</p>
      <div id="flashArea"></div>
      ${flash ? '' : `<button class="btn primary wide" id="flashStart" ${dn.length ? '' : 'disabled'}>${dn.length ? `ノートを見直す(${Math.min(dn.length, FLASH_MAX)}件${dn.length > FLASH_MAX ? ` / 見直し時期 ${dn.length}件` : ''})` : '今日見直すノートはなし'}</button>`}
    </div>
    <div id="noteList" ${flash ? 'hidden' : ''}>
    ${units.map(u => `<div class="card"><h2>${esc(u)}</h2>
      ${notesFor(u).map(n => `<details class="note-item"><summary><span class="ni-title">${esc(n.title)}</span>${n.status === '学習中' ? '<span class="tag warn">学習中</span>' : ''}<span class="rl-due">${noteDue(n)}</span></summary>
          <p>${esc(n.desc)}</p><a href="${esc(n.url)}" target="_blank" rel="noopener">Notionで開く</a></details>`).join('')}
      <p class="note" style="margin:8px 0 0">この単元の問題: ${POOL.filter(q => q.unit === u).length}問</p>
    </div>`).join('')}
    ${NOTES.some(n => !n.unit) ? `<div class="card"><h2>単元が未設定のメモ</h2><p class="note">Notionで単元を付けると、問題の解説の下に出るようになる。</p>
      ${NOTES.filter(n => !n.unit).map(n => `<details class="note-item"><summary>${esc(n.title)}</summary><p>${esc(n.desc)}</p><a href="${esc(n.url)}" target="_blank" rel="noopener">Notionで開く</a></details>`).join('')}</div>` : ''}
    </div>`;
  const fs = $('#flashStart');
  if (fs) fs.onclick = () => {
    // 学習中のノート → 見直したことがあるノート → 未着手のノートの順に、10件まで
    const rank = n => (n.status === '学習中' ? 0 : noteEntry(n.url).count > 0 ? 1 : 2);
    flash = { list: shuffle(dueNotes()).sort((a, b) => rank(a) - rank(b)).slice(0, FLASH_MAX), i: 0, open: false, ok: 0 };
    renderNotesPane();
  };
  renderFlash();
}
function endFlash(msg) {
  flash = null;
  renderNotesPane();
  if (msg) toast(msg);
}
function renderFlash() {
  const area = $('#flashArea');
  if (!flash || !area) return;
  if (flash.i >= flash.list.length) return endFlash(`今日の見直しはおしまい(${flash.ok} / ${flash.list.length}件 思い出せた)`);
  const n = flash.list[flash.i];
  area.innerHTML = `<div class="flash">
    <div class="flash-head"><span class="note">${flash.i + 1} / ${flash.list.length} · ${esc(n.unit)}</span><button class="btn ghost" id="flashQuit">やめる</button></div>
    <div class="flash-title">${esc(n.title)}</div>
    ${flash.open ? `<p class="flash-body">${esc(n.desc)}</p>
      <div class="qnav"><button class="btn" data-g="0">思い出せず</button><button class="btn primary" data-g="1">思い出せた</button></div>`
      : '<p class="note">中身を自分の言葉で思い出してから開く。</p><button class="btn wide" id="flashOpen">説明を見る</button>'}
  </div>`;
  const o = $('#flashOpen'); if (o) o.onclick = () => { flash.open = true; renderFlash(); };
  $('#flashQuit').onclick = () => endFlash(flash.i ? `${flash.i}件を見直した。残りは次に開いたときに出る` : '');
  $$('#flashArea [data-g]').forEach(b => b.onclick = () => {
    const ok = b.dataset.g === '1';
    const e = noteEntry(n.url);
    schedule(e, ok); save();
    if (ok) flash.ok++;
    toast(`「${n.title.slice(0, 16)}」次は${relDay(e.due)}`);
    flash.i++; flash.open = false; renderFlash();
  });
}
function renderLinks() {
  $('#linksPane').innerHTML = `<div class="card"><h2>参考リンク(Notion問題集DB)</h2>
    <p class="note">単元が付いているリンクは、その単元の問題の解説の下にも出る。</p>
    ${NLINKS.map(l => `<div class="link-row"><a href="${esc(l.link)}" target="_blank" rel="noopener">${esc(l.title)}</a>${l.unit ? ` <span class="tag">${esc(l.unit)}</span>` : ''}</div>`).join('')}
  </div>`;
}

// ---------- 演習の設定 ----------
const cfg = { cats: [], count: 10, type: 'mix' };
$('#catChips').innerHTML = Object.entries(CATEGORIES).map(([k, v]) => `<button data-k="${k}">${v}</button>`).join('');
$$('#catChips button').forEach(b => b.addEventListener('click', () => {
  b.classList.toggle('on');
  cfg.cats = $$('#catChips button.on').map(x => x.dataset.k);
}));
function segment(sel, fn) {
  $$(sel + ' button').forEach(b => b.addEventListener('click', () => {
    $$(sel + ' button').forEach(x => x.classList.remove('on'));
    b.classList.add('on'); fn(b.dataset.v);
  }));
}
segment('#countSeg', v => cfg.count = +v);
segment('#typeSeg', v => cfg.type = v);

function runPractice(conf) {
  const set = buildSet(conf);
  if (!set.length) return toast('この条件で出せる問題がない。分野か種類を変えて');
  startQuiz('practice', set, { lastConfig: conf });
  if (set.length < conf.count) toast(`この条件の問題は${set.length}問だけだった`);
}
$('#startPractice').addEventListener('click', () => runPractice({ ...cfg }));

$$('[data-quick]').forEach(b => b.addEventListener('click', () => {
  const k = b.dataset.quick;
  if (k === 'weak') {
    const weak = catRates().sort((a, b) => weakKey(a) - weakKey(b)).slice(0, 2).map(r => r.k);
    runPractice({ cats: weak, count: 10, type: 'mix' });
  } else if (k === 'drill') {
    runPractice({ cats: [], count: 10, type: 'drill' });
  } else if (k === 'mock') {
    show('mock');
  }
}));

function renderMockIntro() {
  const saved = savedQuiz();
  const box = $('#mockResume');
  const has = saved && saved.mode === 'mock';
  box.hidden = !has;
  $('#startMock').classList.toggle('primary', !has);
  if (has) {
    const done = saved.items.filter(i => i.picked !== null).length;
    const left = Math.max(0, Math.ceil((saved.endAt - Date.now()) / 60000));
    $('#mockResumeText').textContent = `途中の模試がある(${done} / ${saved.items.length}問 解答済み・残り${left}分)。`;
  }
}
$('#mockResumeBtn').addEventListener('click', resumeQuiz);
$('#startMock').addEventListener('click', () => {
  const bank = shuffle(POOL).slice(0, 23);
  const gen = Array.from({ length: 12 }, () => Drill.generate());
  startQuiz('mock', shuffle([...bank, ...gen]));
});

// ---------- 分布表電卓 ----------
let dist = 'norm';
const fmt = (v, d = 4) => isFinite(v) ? v.toFixed(d) : '--';
function calcDist() {
  const d1 = Math.max(1, +$('#df1').value || 1), d2 = Math.max(1, +$('#df2').value || 1);
  const x = parseFloat($('#xVal').value), a = parseFloat($('#aVal').value);
  const upper = {
    norm: x => 1 - Stat.normCdf(x),
    t: x => 1 - Stat.tCdf(x, d1),
    chi: x => 1 - Stat.chiCdf(x, d1),
    f: x => 1 - Stat.fCdf(x, d1, d2),
  }[dist];
  const point = {
    norm: a => Stat.normInv(1 - a),
    t: a => Stat.tInv(1 - a, d1),
    chi: a => Stat.chiInv(1 - a, d1),
    f: a => Stat.fInv(1 - a, d1, d2),
  }[dist];
  $('#pOut').textContent = isNaN(x) ? '--' : fmt(upper(x));
  $('#xOut').textContent = isNaN(a) || a <= 0 || a >= 1 ? '--' : fmt(point(a), 3);
}
segment('#distSeg', v => {
  dist = v;
  $('#df1Wrap').hidden = v === 'norm';
  $('#df2Wrap').hidden = v !== 'f';
  $('#df1Label').textContent = v === 'f' ? '自由度1(分子)' : '自由度';
  if (v === 'norm') { $('#xVal').value = 1.96; $('#aVal').value = 0.025; }
  if (v === 't') { $('#xVal').value = 2.262; $('#aVal').value = 0.025; $('#df1').value = 9; }
  if (v === 'chi') { $('#xVal').value = 3.841; $('#aVal').value = 0.05; $('#df1').value = 1; }
  if (v === 'f') { $('#xVal').value = 3.24; $('#aVal').value = 0.05; $('#df1').value = 3; $('#df2').value = 16; }
  calcDist();
});
['#df1', '#df2', '#xVal', '#aVal'].forEach(s => $(s).addEventListener('input', calcDist));

function quickTable() {
  const z = [0.1, 0.05, 0.025, 0.01, 0.005];
  const dfs = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15, 20, 25, 30, 40, 60, 120];
  const tRows = dfs.map(df => `<tr><td>${df}</td>${z.map(a => `<td>${Stat.tInv(1 - a, df).toFixed(3)}</td>`).join('')}</tr>`).join('');
  const chiA = [0.975, 0.95, 0.05, 0.025];
  const chiRows = dfs.slice(0, 16).map(df => `<tr><td>${df}</td>${chiA.map(a => `<td>${Stat.chiInv(1 - a, df).toFixed(3)}</td>`).join('')}</tr>`).join('');
  $('#quickTable').innerHTML = `
    <div class="table-wrap"><h3>標準正規分布の上側α点</h3>
      <table><tr><th>α</th>${z.map(a => `<th>${a}</th>`).join('')}</tr>
      <tr><td>z</td>${z.map(a => `<td>${Stat.normInv(1 - a).toFixed(3)}</td>`).join('')}</tr></table></div>
    <div class="table-wrap"><h3>t分布の上側α点</h3>
      <table><tr><th>df＼α</th>${z.map(a => `<th>${a}</th>`).join('')}</tr>${tRows}</table></div>
    <div class="table-wrap"><h3>χ²分布の上側α点</h3>
      <table><tr><th>df＼α</th>${chiA.map(a => `<th>${a}</th>`).join('')}</tr>${chiRows}</table></div>`;
}

// ---------- 公式集 ----------
const FORMULAS = [
  ['記述統計', [
    ['不偏分散', 's² = Σ(xᵢ − x̄)² / (n − 1)', 'nで割ると母分散を過小推定する'],
    ['変動係数', 'CV = s / x̄', '単位の異なるデータのばらつき比較'],
    ['標準化・偏差値', 'z = (x − x̄)/s、偏差値 = 50 + 10z', ''],
    ['外れ値の目安', 'Q1 − 1.5×IQR 未満、Q3 + 1.5×IQR 超', 'IQR = Q3 − Q1'],
    ['相関係数', 'r = s_xy / (s_x s_y)', '−1 ≤ r ≤ 1、線形関係のみ'],
  ]],
  ['確率', [
    ['加法定理', 'P(A∪B) = P(A) + P(B) − P(A∩B)', ''],
    ['条件付き確率', 'P(A|B) = P(A∩B) / P(B)', ''],
    ['独立', 'P(A∩B) = P(A)P(B)', '排反(P(A∩B)=0)とは別物'],
    ['ベイズの定理', 'P(A|B) = P(B|A)P(A) / Σ P(B|Aᵢ)P(Aᵢ)', ''],
  ]],
  ['期待値・分散', [
    ['線形変換', 'E(aX+b) = aE(X)+b、V(aX+b) = a²V(X)', ''],
    ['分散の公式', 'V(X) = E(X²) − {E(X)}²', ''],
    ['和の分散', 'V(X±Y) = V(X) + V(Y) ± 2Cov(X,Y)', '独立ならCov=0'],
    ['共分散', 'Cov(X,Y) = E(XY) − E(X)E(Y)', ''],
  ]],
  ['確率分布', [
    ['二項 B(n,p)', 'E = np、V = np(1−p)', 'P(X=k) = ₙCₖ pᵏ(1−p)ⁿ⁻ᵏ'],
    ['ポアソン Po(λ)', 'E = V = λ', 'P(X=k) = e^(−λ) λᵏ / k!'],
    ['幾何(初成功までの回数)', 'E = 1/p、V = (1−p)/p²', ''],
    ['一様 U(a,b)', 'E = (a+b)/2、V = (b−a)²/12', ''],
    ['指数 Ex(λ)', 'E = 1/λ、V = 1/λ²', '無記憶性'],
    ['正規 N(μ,σ²)', 'μ±σ: 68.3%、±1.96σ: 95%、±2.576σ: 99%', ''],
  ]],
  ['標本分布', [
    ['標本平均', 'E(x̄) = μ、V(x̄) = σ²/n', '標準誤差 σ/√n'],
    ['t統計量', '(x̄ − μ) / (s/√n) ~ t(n−1)', ''],
    ['χ²統計量', '(n−1)s²/σ² ~ χ²(n−1)', ''],
    ['F統計量', '(s₁²/σ₁²) / (s₂²/σ₂²) ~ F(n₁−1, n₂−1)', ''],
  ]],
  ['推定', [
    ['母平均(σ既知)', 'x̄ ± z_(α/2) σ/√n', '95%: 1.96'],
    ['母平均(σ未知)', 'x̄ ± t_(α/2)(n−1) s/√n', ''],
    ['母比率', 'p̂ ± z_(α/2) √(p̂(1−p̂)/n)', ''],
    ['母分散', '(n−1)s²/χ²_(α/2) ≤ σ² ≤ (n−1)s²/χ²_(1−α/2)', 'χ²_α は上側α点'],
    ['必要な標本サイズ', 'n ≥ (z σ / E)²', 'Eは許容誤差(区間幅の半分)'],
  ]],
  ['検定', [
    ['母平均の差(σ既知)', 'z = (x̄₁ − x̄₂) / √(σ₁²/n₁ + σ₂²/n₂)', ''],
    ['プールした分散', 's² = {(n₁−1)s₁² + (n₂−1)s₂²} / (n₁+n₂−2)', '等分散を仮定、自由度 n₁+n₂−2'],
    ['母比率', 'z = (p̂ − p₀) / √(p₀(1−p₀)/n)', '分母は帰無仮説の p₀'],
    ['適合度 χ²', 'Σ(O − E)²/E、自由度 k − 1 − (推定パラメータ数)', ''],
    ['独立性 χ²', '自由度 (r−1)(c−1)', 'E = 行和×列和/総数'],
    ['過誤', '第1種 α(H₀真なのに棄却)、第2種 β', '検出力 = 1 − β'],
  ]],
  ['回帰・分散分析', [
    ['回帰係数', 'b = s_xy / s_x² = r s_y/s_x、a = ȳ − b x̄', ''],
    ['決定係数', 'R² = 回帰平方和 / 総平方和 = 1 − 残差平方和/総平方和', '単回帰では r²'],
    ['調整済み R²', '1 − {残差SS/(n−p−1)} / {総SS/(n−1)}', ''],
    ['回帰係数の t', 't = b / SE(b)、自由度 n − p − 1', '単回帰は n − 2'],
    ['一元配置', 'F = {SS_B/(k−1)} / {SS_W/(N−k)}', 'SS_T = SS_B + SS_W'],
  ]],
];
$('#formulaList').innerHTML = FORMULAS.map(([h, list]) => `
  <div class="card"><h2>${h}</h2>
    ${list.map(([n, f, note]) => `<div class="formula"><span>${n}</span><span class="f">${esc(f)}</span>${note ? `<span class="n">${esc(note)}</span>` : ''}</div>`).join('')}
  </div>`).join('');

// ---------- クラウド同期(Supabase) ----------
// 記録は今まで通りこの端末(localStorage)に保存し、ログイン中だけ Supabase の stats2_progress にも1行で保存する。
// 端末が2台以上あるときは「新しく更新した方」が勝つ(記録全体を1つのJSONとして扱う)。上書きの前に端末内へ控えを残す。
const Cloud = (() => {
  const SUPABASE_URL = 'https://wgfchfcfgznfhdyefnpg.supabase.co';
  const SUPABASE_ANON_KEY = 'sb_publishable_F-fw5O5XBoxsm9dHciOijg_U3ta5mmM'; // 公開用の鍵(RLSで保護)
  const TABLE = 'stats2_progress';
  let sb = null, user = null, timer = null, busy = false;
  const t = iso => { const d = new Date(iso); return isNaN(d) ? 0 : d.getTime(); };
  const hm = () => new Date().toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' });

  function status(kind, text) {
    const el = $('#syncStatus');
    if (!el) return;
    el.className = 'sync-status ' + kind;
    el.textContent = text;
  }
  function renderUI() {
    $('#syncForm').hidden = !!user;
    $('#syncUser').hidden = !user;
    if (user) $('#syncEmail').textContent = user.email || '';
  }
  function explain(e) {
    const m = `${e?.code || ''} ${e?.message || e}`;
    if (/PGRST205|42P01|does not exist|Could not find the table/i.test(m)) return 'Supabaseにテーブルがまだない。supabase_schema.sql をSQL Editorで実行すると使えるようになる';
    if (/Invalid login credentials/i.test(m)) return 'メールアドレスかパスワードが違う';
    if (/Email not confirmed/i.test(m)) return '確認メールのリンクをまだ開いていない';
    if (/Failed to fetch|NetworkError|network/i.test(m)) return navigator.onLine
      ? 'Supabaseのサーバーに届かない(プロジェクトが一時停止している可能性)。記録はこの端末に保存される'
      : 'オフライン。オンラインに戻ったら自動で同期する';
    return '同期できなかった: ' + (e?.message || e);
  }

  async function init() {
    renderUI();
    if (typeof window.supabase === 'undefined') { status('err', '同期の部品を読み込めなかった(オフライン?)。記録はこの端末に保存される'); return; }
    sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    const { data: { session } } = await sb.auth.getSession();
    user = session?.user || null;
    sb.auth.onAuthStateChange((_ev, sess) => { user = sess?.user || null; renderUI(); });
    renderUI();
    if (user) await sync();
    else status('', 'ログインしていない(記録はこの端末だけに保存)');
    window.addEventListener('online', () => { if (user) sync(); });
  }

  // クラウドと端末を比べて、新しい方に合わせる
  async function sync() {
    if (!sb || !user || busy) return;
    busy = true; status('', '同期中…');
    try {
      const { data, error } = await sb.from(TABLE).select('data, updated_at').eq('user_id', user.id).maybeSingle();
      if (error) throw error;
      const localAt = t(S.updatedAt), remoteAt = data ? t(data.updated_at) : 0;
      if (data && remoteAt > localAt) {
        store.set(KEY + '_backup', S); // 上書き前の端末の記録を控える
        store.set(KEY, data.data);
        S = load(); save(false);
        renderHome();
        toast(`クラウドの記録(${new Date(remoteAt).toLocaleString('ja-JP')})を読み込んだ`);
      } else if (!data || localAt > remoteAt) {
        await upload();
      }
      status('on', `同期済み ${hm()}`);
    } catch (e) {
      status('err', explain(e));
    } finally { busy = false; }
  }
  async function upload() {
    if (!S.updatedAt) S.updatedAt = new Date().toISOString(), store.set(KEY, S);
    const { error } = await sb.from(TABLE).upsert({ user_id: user.id, data: S, updated_at: S.updatedAt });
    if (error) throw error;
  }
  // 記録が変わるたびに呼ばれる。少し待ってまとめて送る
  function schedule() {
    if (!sb || !user) return;
    clearTimeout(timer);
    timer = setTimeout(async () => {
      if (busy) return schedule();
      busy = true; status('', '同期中…');
      try { await upload(); status('on', `同期済み ${hm()}`); }
      catch (e) { status('err', explain(e)); }
      finally { busy = false; }
    }, 1500);
  }

  async function signIn(email, password, isNew) {
    if (!sb) return status('err', '同期の部品を読み込めていない');
    if (!email || password.length < 6) return status('err', 'メールアドレスと6文字以上のパスワードを入れて');
    status('', isNew ? '登録中…' : 'ログイン中…');
    const { data, error } = isNew ? await sb.auth.signUp({ email, password }) : await sb.auth.signInWithPassword({ email, password });
    if (error) return status('err', explain(error));
    if (isNew && !data.session) return status('', '確認メールを送った。メールのリンクを開いてから「ログイン」して');
    user = data.user; renderUI();
    $('#syncPass').value = '';
    await sync();
  }
  async function signOut() {
    if (!sb) return;
    await sb.auth.signOut();
    user = null; renderUI();
    status('', 'ログアウトした。記録はこの端末に残っている');
  }
  return { init, schedule, sync, signIn, signOut };
})();
$('#syncLogin').addEventListener('click', () => Cloud.signIn($('#syncMail').value.trim(), $('#syncPass').value, false));
$('#syncSignup').addEventListener('click', () => Cloud.signIn($('#syncMail').value.trim(), $('#syncPass').value, true));
$('#syncNow').addEventListener('click', () => Cloud.sync());
$('#syncLogout').addEventListener('click', () => Cloud.signOut());

// ---------- キーボード操作(PC) ----------
document.addEventListener('keydown', e => {
  if (!quiz || e.metaKey || e.ctrlKey || e.altKey) return;
  if (/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName)) return;
  const area = areaOf(quiz.mode);
  if (area.hidden || !area.closest('.view.active')) return;
  const n = parseInt(e.key, 10);
  if (n >= 1 && n <= 9) {
    const btn = area.querySelectorAll('.choice')[n - 1];
    if (btn && !btn.disabled) { e.preventDefault(); btn.click(); }
  } else if (e.key === 'Enter' || e.key === 'ArrowRight') {
    const next = area.querySelector('#nextQ') || area.querySelector('#finishQ');
    if (next && !(e.key === 'Enter' && document.activeElement?.tagName === 'BUTTON' && document.activeElement !== next)) { e.preventDefault(); next.click(); }
  } else if (e.key === 'ArrowLeft') {
    const prev = area.querySelector('#prevQ');
    if (prev && !prev.disabled) { e.preventDefault(); prev.click(); }
  }
});

// ---------- 起動 ----------
const setTabH = () => document.documentElement.style.setProperty('--tabh', document.querySelector('.tabs').offsetHeight + 'px');
window.addEventListener('resize', setTabH);
setTabH();
quickTable();
calcDist();
history.replaceState({ view: location.hash.slice(1) || 'home' }, '', location.hash || '#home');
show(location.hash.slice(1) || 'home', true);
Cloud.init();
