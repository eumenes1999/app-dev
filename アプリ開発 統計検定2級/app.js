// 統計検定2級ドリル アプリ本体(データは localStorage のみ)

const KEY = 'stats2drill_v1';
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const today = () => new Date().toLocaleDateString('sv-SE');
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// ---------- 保存データ ----------
function load() {
  const base = { cats: {}, daily: {}, wrong: {}, mocks: [], examDate: '' };
  try { return Object.assign(base, JSON.parse(localStorage.getItem(KEY)) || {}); } catch { return base; }
}
let S = load();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch {} };

function record(q, ok) {
  const c = S.cats[q.cat] || (S.cats[q.cat] = { n: 0, c: 0 });
  c.n++; if (ok) c.c++;
  S.daily[today()] = (S.daily[today()] || 0) + 1;
  const key = q.generated ? q.wkey : q.id;
  if (!ok) {
    if (q.generated && !q.wkey) q.wkey = key || 'g' + Date.now() + Math.random().toString(36).slice(2, 6);
    S.wrong[q.generated ? q.wkey : q.id] = q.generated ? { ...q } : { id: q.id };
  } else if (key && S.wrong[key]) {
    delete S.wrong[key];
  }
  save();
}

const bankById = Object.fromEntries(QUESTIONS.map(q => [q.id, q]));
function wrongList() {
  return Object.entries(S.wrong).map(([k, v]) => v.id && bankById[v.id] ? bankById[v.id] : (v.generated ? { ...v, wkey: k } : null)).filter(Boolean);
}

// ---------- タブ ----------
function show(view) {
  $$('.view').forEach(v => v.classList.toggle('active', v.id === 'view-' + view));
  $$('.tabs button').forEach(b => b.classList.toggle('on', b.dataset.view === view));
  if (view === 'home') renderHome();
  window.scrollTo(0, 0);
}
$$('.tabs button').forEach(b => b.addEventListener('click', () => show(b.dataset.view)));

// ---------- ホーム ----------
function streak() {
  let n = 0; const d = new Date();
  if (!S.daily[today()]) d.setDate(d.getDate() - 1);
  while (S.daily[d.toLocaleDateString('sv-SE')]) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
function catRates() {
  return Object.keys(CATEGORIES).map(k => {
    const c = S.cats[k] || { n: 0, c: 0 };
    return { k, name: CATEGORIES[k], n: c.n, rate: c.n ? c.c / c.n : null };
  });
}
function renderHome() {
  $('#examDate').value = S.examDate || '';
  if (S.examDate) {
    const days = Math.ceil((new Date(S.examDate + 'T00:00:00') - new Date(today() + 'T00:00:00')) / 864e5);
    $('#countdown').innerHTML = days >= 0 ? `${days}<small>日</small>` : '終了';
  } else $('#countdown').innerHTML = '<small>試験日を設定</small>';
  $('#kToday').textContent = (S.daily[today()] || 0) + '問';
  $('#kStreak').textContent = streak() + '日';
  const tot = Object.values(S.cats).reduce((a, c) => ({ n: a.n + c.n, c: a.c + c.c }), { n: 0, c: 0 });
  $('#kRate').textContent = tot.n ? Math.round(tot.c / tot.n * 100) + '%' : '--';
  $('#kWrong').textContent = wrongList().length + '問';

  const rows = catRates().sort((a, b) => (a.rate ?? -1) - (b.rate ?? -1));
  $('#catBars').innerHTML = rows.map(r => `
    <div class="bar-row ${r.rate !== null && r.rate < 0.6 ? 'low' : ''}">
      <span>${r.name}</span>
      <div class="bar"><i style="width:${r.rate === null ? 0 : r.rate * 100}%"></i></div>
      <span class="pct">${r.rate === null ? '未着手' : Math.round(r.rate * 100) + '%'}</span>
    </div>`).join('') + '<p class="note" style="margin:8px 0 0">点線 = 60%(合格ラインの目安)</p>';

  $('#mockHistory').innerHTML = S.mocks.length
    ? `<table><tr><th>日付</th><th>得点</th><th>正答</th><th>判定</th></tr>${S.mocks.slice(-10).reverse().map(m =>
        `<tr><td>${m.date}</td><td>${m.score}点</td><td>${m.correct}/${m.total}</td><td>${m.score >= 60 ? '合格圏' : 'あと' + (60 - m.score) + '点'}</td></tr>`).join('')}</table>`
    : 'まだ受けていない。';
  $('#topMeta').textContent = `収録 ${QUESTIONS.length}問 + 計算${Drill.count}型`;
}
$('#examDate').addEventListener('change', e => { S.examDate = e.target.value; save(); renderHome(); });

// ---------- 出題セット ----------
function buildSet({ cats, count, type }) {
  const catList = cats.length ? cats : Object.keys(CATEGORIES);
  const bank = shuffle(QUESTIONS.filter(q => catList.includes(q.cat)));
  const out = [];
  const drillShare = type === 'drill' ? 1 : type === 'bank' ? 0 : 0.35;
  const nDrill = Math.round(count * drillShare);
  for (let i = 0; i < count - nDrill && bank.length; i++) out.push(bank.pop());
  let guard = 0;
  while (out.length < count && guard++ < 500) {
    const g = Drill.generate();
    if (type === 'drill' || catList.includes(g.cat) || guard > 200) out.push(g);
  }
  return shuffle(out);
}

// ---------- クイズエンジン ----------
let quiz = null;
let timerId = null;

function startQuiz(mode, questions, area) {
  quiz = {
    mode, area, idx: 0,
    items: questions.map(q => ({ q, order: shuffle([0, 1, 2, 3]), picked: null })),
    endAt: mode === 'mock' ? Date.now() + 90 * 60 * 1000 : null,
  };
  clearInterval(timerId);
  if (quiz.endAt) timerId = setInterval(tick, 1000);
  renderQuiz();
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

function renderQuiz() {
  const { items, idx, mode, area } = quiz;
  const it = items[idx];
  const q = it.q;
  const answered = it.picked !== null;
  const isMock = mode === 'mock';
  const showResult = answered && !isMock;

  area.hidden = false;
  area.innerHTML = `
    <div class="card">
      <div class="qhead">
        <span><span class="tag">${CATEGORIES[q.cat]}</span>${q.generated ? '<span class="tag gen">計算・数値ランダム</span>' : ''}</span>
        <span>${isMock ? '<span class="timer" id="timer"></span> · ' : ''}${idx + 1} / ${items.length}</span>
      </div>
      <div class="progress"><i style="width:${(idx + (answered ? 1 : 0)) / items.length * 100}%"></i></div>
      <div class="qtext">${esc(q.q)}</div>
      <div class="choices">
        ${it.order.map((ci, n) => {
          let cls = '';
          if (showResult) { if (ci === 0) cls = 'correct'; else if (ci === it.picked) cls = 'wrong'; }
          else if (isMock && ci === it.picked) cls = 'picked';
          return `<button class="choice ${cls}" data-ci="${ci}" ${showResult ? 'disabled' : ''}><span class="no">${n + 1}</span><span>${esc(q.c[ci])}</span></button>`;
        }).join('')}
      </div>
      ${showResult ? `<div class="feedback"><div class="verdict ${it.picked === 0 ? 'ok' : 'ng'}">${it.picked === 0 ? '正解' : '不正解 — 正解は「' + esc(q.c[0]) + '」'}</div>${esc(q.exp)}</div>` : ''}
      <div class="qnav">
        ${isMock ? `
          <button class="btn" id="prevQ" ${idx === 0 ? 'disabled' : ''}>前へ</button>
          ${idx < items.length - 1 ? '<button class="btn primary" id="nextQ">次へ</button>' : '<button class="btn primary" id="finishQ">採点する</button>'}
        ` : `
          <button class="btn" id="quitQ">やめる</button>
          ${showResult ? `<button class="btn primary" id="nextQ">${idx < items.length - 1 ? '次へ' : '結果を見る'}</button>` : ''}
        `}
      </div>
      ${isMock ? `<p class="note" style="margin:10px 0 0">解答済み ${items.filter(i => i.picked !== null).length} / ${items.length}</p>` : ''}
    </div>`;

  area.querySelectorAll('.choice').forEach(b => b.addEventListener('click', () => {
    const ci = +b.dataset.ci;
    if (isMock) { it.picked = ci; renderQuiz(); return; }
    it.picked = ci;
    record(q, ci === 0);
    renderQuiz();
  }));
  const on = (id, fn) => { const el = area.querySelector('#' + id); if (el) el.addEventListener('click', fn); };
  on('prevQ', () => { quiz.idx--; renderQuiz(); });
  on('nextQ', () => {
    if (!isMock && idx === items.length - 1) return renderPracticeResult();
    quiz.idx++; renderQuiz(); window.scrollTo(0, 0);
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
  $('#quizArea').hidden = true;
  $('#practiceSetup').hidden = false;
}

function renderPracticeResult() {
  const done = quiz.items.filter(i => i.picked !== null);
  const ok = done.filter(i => i.picked === 0).length;
  const area = quiz.area;
  area.innerHTML = `
    <div class="card">
      <h2>結果</h2>
      <div class="result-score ${ok / done.length >= 0.6 ? 'pass' : 'fail'}">${ok} / ${done.length}</div>
      <p class="note">正答率 ${Math.round(ok / done.length * 100)}%。間違えた問題は「復習」に自動で入る。</p>
      <div class="qnav">
        <button class="btn" id="backSetup">設定に戻る</button>
        <button class="btn primary" id="again">同じ条件でもう一度</button>
      </div>
    </div>`;
  const last = quiz.lastConfig;
  area.querySelector('#backSetup').onclick = resetPractice;
  area.querySelector('#again').onclick = () => last ? runPractice(last) : resetPractice();
}

function finishMock() {
  clearInterval(timerId);
  if (!quiz || quiz.mode !== 'mock') return;
  const items = quiz.items;
  items.forEach(i => record(i.q, i.picked === 0));
  const correct = items.filter(i => i.picked === 0).length;
  const score = Math.round(correct / items.length * 100);
  S.mocks.push({ date: today(), score, correct, total: items.length });
  save();

  const byCat = {};
  items.forEach(i => { const c = byCat[i.q.cat] || (byCat[i.q.cat] = { n: 0, c: 0 }); c.n++; if (i.picked === 0) c.c++; });
  const area = quiz.area;
  area.innerHTML = `
    <div class="card">
      <h2>模擬試験の結果</h2>
      <div class="result-score ${score >= 60 ? 'pass' : 'fail'}">${score}<small style="font-size:1rem">点</small></div>
      <p class="note">${correct} / ${items.length} 問正解 · ${score >= 60 ? '合格ライン(60点)を超えている' : '合格ラインまであと' + (60 - score) + '点'}</p>
      <table>
        <tr><th>分野</th><th>正答</th><th>率</th></tr>
        ${Object.keys(CATEGORIES).filter(k => byCat[k]).map(k => `<tr><td>${CATEGORIES[k]}</td><td>${byCat[k].c}/${byCat[k].n}</td><td>${Math.round(byCat[k].c / byCat[k].n * 100)}%</td></tr>`).join('')}
      </table>
      <button class="btn primary wide" id="mockDone">終了</button>
    </div>
    <div class="card">
      <h2>間違えた問題の解説</h2>
      ${items.filter(i => i.picked !== 0).map(i => `
        <div class="review-item">
          <span class="tag">${CATEGORIES[i.q.cat]}</span>${esc(i.q.q)}
          <div class="ans">あなたの解答: ${i.picked === null ? '未解答' : esc(i.q.c[i.picked])} / <b>正解: ${esc(i.q.c[0])}</b></div>
          <div class="exp">${esc(i.q.exp)}</div>
        </div>`).join('') || '<p class="note">全問正解。</p>'}
    </div>`;
  area.querySelector('#mockDone').onclick = () => {
    quiz = null; area.hidden = true; $('#mockIntro').hidden = false; show('home');
  };
  window.scrollTo(0, 0);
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

function runPractice(conf, questions) {
  show('practice');
  $('#practiceSetup').hidden = true;
  startQuiz('practice', questions || buildSet(conf), $('#quizArea'));
  quiz.lastConfig = questions ? null : conf;
}
$('#startPractice').addEventListener('click', () => runPractice({ ...cfg }));

$$('[data-quick]').forEach(b => b.addEventListener('click', () => {
  const k = b.dataset.quick;
  if (k === 'weak') {
    const weak = catRates().sort((a, b) => (a.rate ?? -1) - (b.rate ?? -1)).slice(0, 2).map(r => r.k);
    runPractice({ cats: weak, count: 10, type: 'mix' });
  } else if (k === 'review') {
    const w = shuffle(wrongList()).slice(0, 20);
    if (!w.length) return alert('復習待ちの問題はない。');
    runPractice(null, w);
  } else if (k === 'drill') {
    runPractice({ cats: [], count: 10, type: 'drill' });
  } else if (k === 'mock') {
    show('mock');
  }
}));

$('#startMock').addEventListener('click', () => {
  $('#mockIntro').hidden = true;
  const bank = shuffle(QUESTIONS).slice(0, 23);
  const gen = Array.from({ length: 12 }, () => Drill.generate());
  startQuiz('mock', shuffle([...bank, ...gen]), $('#mockArea'));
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
      <table><tr><th>自由度＼α</th>${z.map(a => `<th>${a}</th>`).join('')}</tr>${tRows}</table></div>
    <div class="table-wrap"><h3>χ²分布の上側α点</h3>
      <table><tr><th>自由度＼α</th>${chiA.map(a => `<th>${a}</th>`).join('')}</tr>${chiRows}</table></div>`;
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
    ['母分散', '(n−1)s²/χ²_(α/2) ≤ σ² ≤ (n−1)s²/χ²_(1−α/2)', ''],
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

// ---------- 起動 ----------
quickTable();
calcDist();
renderHome();
