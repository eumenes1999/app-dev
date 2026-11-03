// 数値計算ライブラリ + 計算ドリル(数値が毎回変わる自動生成問題)

const Stat = (() => {
  function lgamma(x) {
    const g = 7;
    const c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028,
      771.32342877765313, -176.61502916214059, 12.507343278686905,
      -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
    if (x < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * x)) - lgamma(1 - x);
    x -= 1;
    let a = c[0];
    const t = x + g + 0.5;
    for (let i = 1; i < g + 2; i++) a += c[i] / (x + i);
    return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(a);
  }

  // 正則化下側不完全ガンマ関数 P(a, x)
  function gammaP(a, x) {
    if (x <= 0) return 0;
    if (x < a + 1) {
      let sum = 1 / a, del = sum, ap = a;
      for (let n = 0; n < 500; n++) {
        ap += 1; del *= x / ap; sum += del;
        if (Math.abs(del) < Math.abs(sum) * 1e-15) break;
      }
      return sum * Math.exp(-x + a * Math.log(x) - lgamma(a));
    }
    let b = x + 1 - a, c = 1e300, d = 1 / b, h = d;
    for (let i = 1; i < 500; i++) {
      const an = -i * (i - a);
      b += 2;
      d = an * d + b; if (Math.abs(d) < 1e-300) d = 1e-300;
      c = b + an / c; if (Math.abs(c) < 1e-300) c = 1e-300;
      d = 1 / d;
      const del = d * c; h *= del;
      if (Math.abs(del - 1) < 1e-15) break;
    }
    return 1 - Math.exp(-x + a * Math.log(x) - lgamma(a)) * h;
  }

  function betacf(a, b, x) {
    const qab = a + b, qap = a + 1, qam = a - 1;
    let c = 1, d = 1 - qab * x / qap;
    if (Math.abs(d) < 1e-300) d = 1e-300;
    d = 1 / d;
    let h = d;
    for (let m = 1; m <= 500; m++) {
      const m2 = 2 * m;
      let aa = m * (b - m) * x / ((qam + m2) * (a + m2));
      d = 1 + aa * d; if (Math.abs(d) < 1e-300) d = 1e-300;
      c = 1 + aa / c; if (Math.abs(c) < 1e-300) c = 1e-300;
      d = 1 / d; h *= d * c;
      aa = -(a + m) * (qab + m) * x / ((a + m2) * (qap + m2));
      d = 1 + aa * d; if (Math.abs(d) < 1e-300) d = 1e-300;
      c = 1 + aa / c; if (Math.abs(c) < 1e-300) c = 1e-300;
      d = 1 / d;
      const del = d * c; h *= del;
      if (Math.abs(del - 1) < 1e-15) break;
    }
    return h;
  }

  // 正則化不完全ベータ関数 I_x(a, b)
  function ibeta(x, a, b) {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    const bt = Math.exp(lgamma(a + b) - lgamma(a) - lgamma(b) + a * Math.log(x) + b * Math.log(1 - x));
    if (x < (a + 1) / (a + b + 2)) return bt * betacf(a, b, x) / a;
    return 1 - bt * betacf(b, a, 1 - x) / b;
  }

  const normCdf = z => z >= 0 ? 0.5 + 0.5 * gammaP(0.5, z * z / 2) : 0.5 - 0.5 * gammaP(0.5, z * z / 2);
  const tCdf = (t, df) => {
    const p = 0.5 * ibeta(df / (df + t * t), df / 2, 0.5);
    return t >= 0 ? 1 - p : p;
  };
  const chiCdf = (x, k) => x <= 0 ? 0 : gammaP(k / 2, x / 2);
  const fCdf = (x, d1, d2) => x <= 0 ? 0 : ibeta(d1 * x / (d1 * x + d2), d1 / 2, d2 / 2);

  // 単調増加なcdfの逆関数(二分法)
  function invert(cdf, p, lo, hi) {
    while (cdf(hi) < p) hi *= 2;
    for (let i = 0; i < 200; i++) {
      const mid = (lo + hi) / 2;
      if (cdf(mid) < p) lo = mid; else hi = mid;
      if (hi - lo < 1e-10) break;
    }
    return (lo + hi) / 2;
  }
  const normInv = p => invert(normCdf, p, -40, 40);
  const tInv = (p, df) => invert(t => tCdf(t, df), p, -1e4, 1e4);
  const chiInv = (p, k) => invert(x => chiCdf(x, k), p, 0, Math.max(10, k * 4));
  const fInv = (p, d1, d2) => invert(x => fCdf(x, d1, d2), p, 0, 50);

  return { lgamma, normCdf, tCdf, chiCdf, fCdf, normInv, tInv, chiInv, fInv };
})();


// ---------------- 計算ドリル ----------------
// 誤答は典型的なミスから作り、それぞれに「なぜ違うか」を1行持たせる。
// 型(type)ごとに作り直せるので、復習では同じ型を新しい数値で出す。
const Drill = (() => {
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const randInt = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
  const comb = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return r; };
  const fact = n => (n <= 1 ? 1 : n * fact(n - 1));

  // correct: 正解の値 / wrongs: [値, 誤りの理由] の配列
  // 戻り値: { c: [正解, 誤答×3](文字列), why: {誤答の文字列: 理由} }
  function mc(correct, wrongs, digits) {
    const f = v => Number(v).toFixed(digits);
    const c = [f(correct)];
    const why = {};
    for (const [v, reason] of wrongs) {
      if (!isFinite(v)) continue;
      const s = f(v);
      if (c.includes(s)) continue;
      c.push(s); why[s] = reason;
      if (c.length === 4) break;
    }
    let k = 1;
    while (c.length < 4) { // 数合わせの選択肢(理由なし)
      const s = f(correct * (1 + 0.15 * k * (k % 2 ? 1 : -1)) + (correct === 0 ? 0.1 * k : 0));
      if (!c.includes(s)) c.push(s);
      k++;
    }
    return { c, why };
  }

  const TYPES = [
    { name: '正規分布の確率', cat: 'dist', unit: '正規分布', fn() {
      const mu = pick([50, 60, 100, 170, 500]);
      const sd = pick([4, 5, 10, 20]);
      const z = pick([0.5, 0.8, 1.0, 1.2, 1.5, 2.0, -0.5, -1.0]);
      const a = +(mu + z * sd).toFixed(1);
      const ans = 1 - Stat.normCdf(z);
      const zv = (a - mu) / (sd * sd);
      return {
        q: `X が正規分布 N(${mu}, ${sd}²) に従うとき、P(X ≥ ${a}) に最も近い値はどれか。`,
        ...mc(ans, [
          [Stat.normCdf(z), '下側確率 P(X ≤ a) を答えている。求めるのは上側'],
          [1 - Stat.normCdf(zv), '分散(σ²)で割って標準化している。割るのは標準偏差σ'],
          [2 * (1 - Stat.normCdf(Math.abs(z))), '両側の確率になっている。片側だけでよい'],
        ], 4),
        exp: `標準化: z = (${a} − ${mu}) / ${sd} = ${z.toFixed(2)}\nP(X ≥ ${a}) = P(Z ≥ ${z.toFixed(2)}) = 1 − Φ(${z.toFixed(2)}) ≈ ${ans.toFixed(4)}\n※分散(${sd}²)ではなく標準偏差(${sd})で割るのがポイント。`,
      };
    } },
    { name: '母平均の信頼区間(σ既知)', cat: 'est', unit: '点推定・区間推定', fn() {
      const n = pick([16, 25, 36, 64, 100]);
      const sd = pick([4, 6, 8, 10, 12]);
      const xb = pick([50, 72.5, 120, 31.2, 200]);
      const [conf, z] = pick([[95, 1.96], [99, 2.576]]);
      const ans = xb + z * sd / Math.sqrt(n);
      const other = conf === 95 ? 2.576 : 1.96;
      return {
        q: `母標準偏差 σ=${sd} の正規母集団から n=${n} の標本をとり、標本平均 ${xb} を得た。母平均の${conf}%信頼区間の上限はどれか。`,
        ...mc(ans, [
          [xb + 1.645 * sd / Math.sqrt(n), '1.645は片側5%の点。両側区間なので上側2.5%(0.5%)点を使う'],
          [xb + z * sd / n, 'σ/n で割っている。標準誤差は σ/√n'],
          [xb + other * sd / Math.sqrt(n), `${conf === 95 ? '99' : '95'}%区間の係数(${other})を使っている`],
          [xb + z * sd, '√n で割り忘れている(母集団のばらつきのまま)'],
        ], 2),
        exp: `上限 = x̄ + z × σ/√n = ${xb} + ${z} × ${sd}/√${n} = ${xb} + ${z} × ${(sd / Math.sqrt(n)).toFixed(3)} ≈ ${ans.toFixed(2)}\n95%なら1.96、99%なら2.576(両側なので上側2.5%点・0.5%点)。`,
      };
    } },
    { name: '二項分布の確率', cat: 'dist', unit: '二項分布・ポアソン分布', fn() {
      const n = pick([4, 5, 6, 8, 10]);
      const p = pick([0.1, 0.2, 0.3, 0.4, 0.5]);
      const k = randInt(1, Math.min(n - 1, 4));
      const C = comb(n, k);
      const base = Math.pow(p, k) * Math.pow(1 - p, n - k);
      const ans = C * base;
      return {
        q: `X が二項分布 B(${n}, ${p}) に従うとき、P(X = ${k}) に最も近い値はどれか。`,
        ...mc(ans, [
          [base, `組合せの数 ₙC_k(= ${C})を掛け忘れている`],
          [C * Math.pow(p, n - k) * Math.pow(1 - p, k), 'p と 1−p の指数が逆になっている'],
          [C * Math.pow(p, k), '失敗の確率 (1−p)^(n−k) を掛け忘れている'],
          [comb(n, k + 1) * Math.pow(p, k + 1) * Math.pow(1 - p, n - k - 1), `P(X = ${k + 1}) を計算している`],
        ], 4),
        exp: `P(X=${k}) = ₙC_k p^k (1−p)^(n−k) = ${C} × ${p}^${k} × ${(1 - p).toFixed(1)}^${n - k} ≈ ${ans.toFixed(4)}`,
      };
    } },
    { name: 'aX+bの分散', cat: 'dist', unit: '確率の基礎(条件付き確率・ベイズの定理)', fn() {
      const v = pick([2, 3, 4, 5, 9]);
      const a = pick([2, 3, -2, -3, 0.5]);
      const b = pick([1, 5, 10, -4]);
      const ans = a * a * v;
      return {
        q: `V(X) = ${v} のとき、Y = ${a}X ${b >= 0 ? '+ ' + b : '− ' + (-b)} の分散 V(Y) はいくつか。`,
        ...mc(ans, [
          [Math.abs(a) * v, '係数を2乗していない。V(aX) = a²V(X)'],
          [a * a * v + b, '定数 b を足している。定数の加算は分散を変えない'],
          [a * a * v + b * b, 'b² を足している。定数は分散に影響しない'],
          [Math.abs(a) * v + b, '係数を2乗せず、定数も足している'],
        ], 2),
        exp: `V(aX+b) = a²V(X)。定数bは分散に影響しない。\nV(Y) = (${a})² × ${v} = ${ans}`,
      };
    } },
    { name: '不偏分散', cat: 'desc', unit: '1変数データの整理(代表値・散布度)', fn() {
      let xs;
      do { xs = Array.from({ length: 5 }, () => randInt(1, 12)); } while (new Set(xs).size < 3);
      const m = xs.reduce((s, x) => s + x, 0) / 5;
      const ss = xs.reduce((s, x) => s + (x - m) ** 2, 0);
      const ans = ss / 4;
      return {
        q: `データ ${xs.join(', ')} の不偏分散(n−1で割る分散)はどれか。`,
        ...mc(ans, [
          [ss / 5, 'n(=5)で割っている。不偏分散は n−1(=4)で割る'],
          [Math.sqrt(ans), '平方根をとっている(不偏標準偏差)'],
          [ss, '偏差平方和のまま。n−1 で割る'],
          [Math.sqrt(ss / 5), 'n で割って平方根をとっている(標本標準偏差)'],
        ], 2),
        exp: `平均 = ${m}\n偏差平方和 = ${xs.map(x => `(${x}−${m})²`).join('+')} = ${+ss.toFixed(4)}\n不偏分散 = ${+ss.toFixed(4)} / (5−1) = ${ans.toFixed(2)}`,
      };
    } },
    { name: 'ベイズの定理(検査)', cat: 'prob', unit: '確率の基礎(条件付き確率・ベイズの定理)', fn() {
      const prev = pick([0.01, 0.02, 0.05, 0.1]);
      const sens = pick([0.8, 0.9, 0.95, 0.99]);
      const spec = pick([0.9, 0.95, 0.98]);
      const pos = prev * sens + (1 - prev) * (1 - spec);
      const ans = prev * sens / pos;
      return {
        q: `有病率${+(prev * 100).toFixed(1)}%の病気がある。検査の感度(罹患者が陽性になる確率)は${+(sens * 100).toFixed(1)}%、特異度(非罹患者が陰性になる確率)は${+(spec * 100).toFixed(1)}%。陽性の人が実際に罹患している確率はどれか。`,
        ...mc(ans, [
          [sens, '感度 P(陽性|罹患) を答えている。求めるのは逆向きの P(罹患|陽性)'],
          [pos, 'P(陽性) を答えている。これは分母'],
          [prev * sens, 'P(罹患かつ陽性) を答えている。P(陽性) で割る'],
          [1 - spec, '偽陽性率 P(陽性|非罹患) を答えている'],
        ], 3),
        exp: `P(陽性) = ${prev}×${sens} + ${(1 - prev).toFixed(2)}×${(1 - spec).toFixed(2)} = ${pos.toFixed(4)}\nP(罹患|陽性) = ${(prev * sens).toFixed(4)} / ${pos.toFixed(4)} ≈ ${ans.toFixed(3)}\n有病率が低いと、精度の高い検査でも陽性的中率は低くなる。`,
      };
    } },
    { name: '検定統計量 z', cat: 'test', unit: '仮説検定の基礎', fn() {
      const mu0 = pick([50, 100, 200]);
      const sd = pick([8, 10, 12, 15]);
      const n = pick([16, 25, 36, 64]);
      const diff = pick([2, 3, 4, -3, 5]);
      const xb = mu0 + diff;
      const ans = diff / (sd / Math.sqrt(n));
      return {
        q: `帰無仮説 H₀: μ = ${mu0}、母標準偏差 σ = ${sd}、標本サイズ n = ${n}、標本平均 ${xb} のとき、検定統計量 z の値はどれか。`,
        ...mc(ans, [
          [diff / sd, 'σ で割っている。標本平均の標準誤差 σ/√n で割る'],
          [diff / (sd / n), 'σ/n で割っている。標準誤差は σ/√n'],
          [diff / (sd * sd / Math.sqrt(n)), '分散 σ² を使っている。標準偏差 σ を使う'],
          [-ans, '引き算の向きが逆。z = (x̄ − μ₀)/(σ/√n)'],
        ], 2),
        exp: `z = (x̄ − μ₀) / (σ/√n) = (${xb} − ${mu0}) / (${sd}/${Math.sqrt(n)}) = ${ans.toFixed(2)}\n両側5%なら|z| > 1.96で棄却 → ${Math.abs(ans) > 1.96 ? '棄却される' : '棄却されない'}。`,
      };
    } },
    { name: 'ポアソン分布の確率', cat: 'dist', unit: '二項分布・ポアソン分布', fn() {
      const lam = pick([1, 1.5, 2, 3, 4]);
      const k = randInt(0, 4);
      const pk = i => Math.exp(-lam) * Math.pow(lam, i) / fact(i);
      const ans = pk(k);
      let cum = 0; for (let i = 0; i <= k; i++) cum += pk(i);
      return {
        q: `1時間あたりの来店数がポアソン分布 Po(${lam}) に従うとき、ある1時間の来店数がちょうど${k}人である確率はどれか。`,
        ...mc(ans, [
          [cum, `P(X ≤ ${k})(累積確率)を答えている`],
          [pk(k + 1), `P(X = ${k + 1}) を計算している`],
          [k > 1 ? Math.exp(-lam) * Math.pow(lam, k) : 1 - ans, k > 1 ? 'k! で割り忘れている' : '余事象 P(X ≠ k) を答えている'],
        ], 4),
        exp: `P(X=${k}) = e^(−λ) λ^k / k! = e^(−${lam}) × ${lam}^${k} / ${k}! ≈ ${ans.toFixed(4)}\n(e^(−${lam}) ≈ ${Math.exp(-lam).toFixed(4)})`,
      };
    } },
    { name: '必要な標本サイズ', cat: 'est', unit: '点推定・区間推定', fn() {
      const sd = pick([5, 8, 10, 15, 20]);
      const E = pick([1, 2, 2.5, 3]);
      const ans = Math.ceil((1.96 * sd / E) ** 2);
      return {
        q: `母標準偏差 σ = ${sd} とする。母平均の95%信頼区間の幅の半分(誤差)を${E}以下にするには、標本サイズは最低いくつ必要か。`,
        ...mc(ans, [
          [Math.ceil(1.96 * sd / E), '2乗し忘れている。n ≥ (1.96σ/E)²'],
          [Math.ceil((1.645 * sd / E) ** 2), '1.645(片側5%)を使っている。両側95%は1.96'],
          [Math.ceil((2.576 * sd / E) ** 2), '2.576(99%)を使っている'],
          [Math.ceil((1.96 * sd / (2 * E)) ** 2), 'E を区間の全幅と取り違えている(E は幅の半分)'],
        ], 0),
        exp: `1.96 × σ/√n ≤ E より n ≥ (1.96σ/E)² = (1.96×${sd}/${E})² = ${((1.96 * sd / E) ** 2).toFixed(2)}\n切り上げて n = ${ans}`,
      };
    } },
    { name: '回帰直線による予測', cat: 'reg', unit: '単回帰分析', fn() {
      const r = pick([0.4, 0.5, 0.6, 0.8, -0.5]);
      const sx = pick([2, 4, 5]);
      const sy = pick([3, 6, 10]);
      const mx = pick([10, 20, 50]);
      const my = pick([30, 60, 100]);
      const x0 = mx + pick([2, 5, -4, 10]);
      const b = r * sy / sx;
      const ans = my + b * (x0 - mx);
      return {
        q: `x の平均 ${mx}・標準偏差 ${sx}、y の平均 ${my}・標準偏差 ${sy}、相関係数 ${r}。y の x への回帰直線で x = ${x0} のときの予測値はどれか。`,
        ...mc(ans, [
          [my + r * sx / sy * (x0 - mx), '傾きを r·s_x/s_y にしている(x の y への回帰)。正しくは r·s_y/s_x'],
          [my + r * (x0 - mx), '傾きを r そのものにしている。標準偏差の比を掛ける'],
          [my + sy / sx * (x0 - mx), '相関係数 r を掛け忘れている'],
          [my + r * r * sy / sx * (x0 - mx), 'r² を使っている(決定係数と混同)'],
        ], 2),
        exp: `傾き b = r × s_y/s_x = ${r} × ${sy}/${sx} = ${b.toFixed(3)}\n回帰直線は(x̄, ȳ)を通る: ŷ = ${my} + ${b.toFixed(3)} × (${x0} − ${mx}) = ${ans.toFixed(2)}`,
      };
    } },
    { name: '2×2分割表のχ²', cat: 'test', unit: 'カイ二乗検定', fn() {
      let t;
      do { t = [randInt(10, 40), randInt(10, 40), randInt(10, 40), randInt(10, 40)]; }
      while (Math.abs(t[0] * t[3] - t[1] * t[2]) < 100);
      const [a, b, c, d] = t;
      const N = a + b + c + d;
      const R = [a + b, c + d], C = [a + c, b + d];
      const O = [[a, b], [c, d]];
      let chi = 0, chiO = 0, sq = 0;
      for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
        const E = R[i] * C[j] / N;
        chi += (O[i][j] - E) ** 2 / E;
        chiO += (O[i][j] - E) ** 2 / O[i][j];
        sq += (O[i][j] - E) ** 2;
      }
      return {
        q: `2×2分割表 [[${a}, ${b}], [${c}, ${d}]](行:群A/B、列:はい/いいえ)で独立性を検定する。χ²統計量(補正なし)はどれか。`,
        ...mc(chi, [
          [chiO, '観測度数 O で割っている。割るのは期待度数 E'],
          [sq / N, '総数 N で割っている。各セルの期待度数 E で割ってから足す'],
          [chi / 2, '4セル中2セルしか足していない'],
        ], 2),
        exp: `期待度数 = 行和×列和/総数。例: 左上 = ${R[0]}×${C[0]}/${N} = ${(R[0] * C[0] / N).toFixed(2)}\nχ² = Σ(O−E)²/E = ${chi.toFixed(2)}(自由度1、5%棄却限界3.84)→ ${chi > 3.841 ? '独立とはいえない(棄却)' : '棄却されない'}`,
      };
    } },
    { name: '母平均の信頼区間(t分布)', cat: 'est', unit: '点推定・区間推定', fn() {
      const n = pick([5, 8, 10, 16, 20]);
      const s = pick([2, 3, 4, 5]);
      const xb = pick([20, 45.5, 60, 101.3]);
      const t = Stat.tInv(0.975, n - 1);
      const ans = xb + t * s / Math.sqrt(n);
      return {
        q: `正規母集団から n=${n} の標本をとり、標本平均 ${xb}、不偏標準偏差 s=${s} を得た。母平均の95%信頼区間の上限はどれか。(t₀.₀₂₅(${n - 1}) = ${t.toFixed(3)})`,
        ...mc(ans, [
          [xb + 1.96 * s / Math.sqrt(n), 'σ未知なのに正規分布の1.96を使っている'],
          [xb + t * s / n, 's/n で割っている。標準誤差は s/√n'],
          [xb + t * s, '√n で割り忘れている'],
          [xb + Stat.tInv(0.95, n - 1) * s / Math.sqrt(n), '片側5%点 t₀.₀₅ を使っている。両側95%は t₀.₀₂₅'],
        ], 2),
        exp: `σ未知なので t分布(自由度 n−1 = ${n - 1})を使う。\n上限 = ${xb} + ${t.toFixed(3)} × ${s}/√${n} ≈ ${ans.toFixed(2)}`,
      };
    } },
  ];

  function generate(type) {
    const t = type ?? Math.floor(Math.random() * TYPES.length);
    const def = TYPES[t];
    return { ...def.fn(), id: 'g' + t, gtype: t, generated: true, cat: def.cat, unit: def.unit };
  }
  return { generate, count: TYPES.length, name: t => TYPES[t].name, catOf: t => TYPES[t].cat };
})();
