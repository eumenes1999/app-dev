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
const Drill = (() => {
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const randInt = (lo, hi) => lo + Math.floor(Math.random() * (hi - lo + 1));
  const comb = (n, k) => { let r = 1; for (let i = 1; i <= k; i++) r = r * (n - k + i) / i; return r; };
  const fact = n => (n <= 1 ? 1 : n * fact(n - 1));

  // 正解+誤答から重複のない4択を作る
  function mc(correct, wrongs, digits) {
    const f = v => Number(v).toFixed(digits);
    const ans = f(correct);
    const set = [ans];
    for (const w of wrongs) {
      if (!isFinite(w)) continue;
      const s = f(w);
      if (!set.includes(s)) set.push(s);
      if (set.length === 4) break;
    }
    let k = 1;
    while (set.length < 4) {
      const s = f(correct * (1 + 0.15 * k * (k % 2 ? 1 : -1)) + (correct === 0 ? 0.1 * k : 0));
      if (!set.includes(s)) set.push(s);
      k++;
    }
    return set;
  }

  const gens = [
    // 1. 正規分布の確率
    () => {
      const mu = pick([50, 60, 100, 170, 500]);
      const sd = pick([4, 5, 10, 20]);
      const z = pick([0.5, 0.8, 1.0, 1.2, 1.5, 2.0, -0.5, -1.0]);
      const a = +(mu + z * sd).toFixed(1);
      const ans = 1 - Stat.normCdf(z);
      const zv = (a - mu) / (sd * sd);
      return {
        cat: 'dist',
        q: `X が正規分布 N(${mu}, ${sd}²) に従うとき、P(X ≥ ${a}) に最も近い値はどれか。`,
        c: mc(ans, [Stat.normCdf(z), 1 - Stat.normCdf(zv), 2 * (1 - Stat.normCdf(Math.abs(z))), 0.5 - Math.abs(0.5 - ans) / 2], 4),
        exp: `標準化: z = (${a} − ${mu}) / ${sd} = ${z.toFixed(2)}\nP(X ≥ ${a}) = P(Z ≥ ${z.toFixed(2)}) = 1 − Φ(${z.toFixed(2)}) ≈ ${ans.toFixed(4)}\n※分散(${sd}²)ではなく標準偏差(${sd})で割るのがポイント。`,
      };
    },
    // 2. σ既知の母平均の信頼区間
    () => {
      const n = pick([16, 25, 36, 64, 100]);
      const sd = pick([4, 6, 8, 10, 12]);
      const xb = pick([50, 72.5, 120, 31.2, 200]);
      const conf = pick([[95, 1.96], [99, 2.576]]);
      const ans = xb + conf[1] * sd / Math.sqrt(n);
      return {
        cat: 'est',
        q: `母標準偏差 σ=${sd} の正規母集団から n=${n} の標本をとり、標本平均 ${xb} を得た。母平均の${conf[0]}%信頼区間の上限はどれか。`,
        c: mc(ans, [xb + 1.645 * sd / Math.sqrt(n), xb + conf[1] * sd / n, xb + (conf[0] === 95 ? 2.576 : 1.96) * sd / Math.sqrt(n), xb + conf[1] * sd], 2),
        exp: `上限 = x̄ + z × σ/√n = ${xb} + ${conf[1]} × ${sd}/√${n} = ${xb} + ${conf[1]} × ${(sd / Math.sqrt(n)).toFixed(3)} ≈ ${ans.toFixed(2)}\n95%なら1.96、99%なら2.576(両側なので上側2.5%点・0.5%点)。`,
      };
    },
    // 3. 二項分布
    () => {
      const n = pick([4, 5, 6, 8, 10]);
      const p = pick([0.1, 0.2, 0.3, 0.4, 0.5]);
      const k = randInt(1, Math.min(n - 1, 4));
      const C = comb(n, k);
      const base = Math.pow(p, k) * Math.pow(1 - p, n - k);
      const ans = C * base;
      return {
        cat: 'dist',
        q: `X が二項分布 B(${n}, ${p}) に従うとき、P(X = ${k}) に最も近い値はどれか。`,
        c: mc(ans, [base, C * Math.pow(p, n - k) * Math.pow(1 - p, k), C * Math.pow(p, k), comb(n, k + 1) * Math.pow(p, k + 1) * Math.pow(1 - p, n - k - 1)], 4),
        exp: `P(X=${k}) = ₙC_k p^k (1−p)^(n−k) = ${C} × ${p}^${k} × ${(1 - p).toFixed(1)}^${n - k} ≈ ${ans.toFixed(4)}`,
      };
    },
    // 4. aX+b の分散
    () => {
      const v = pick([2, 3, 4, 5, 9]);
      const a = pick([2, 3, -2, -3, 0.5]);
      const b = pick([1, 5, 10, -4]);
      const ans = a * a * v;
      return {
        cat: 'dist',
        q: `V(X) = ${v} のとき、Y = ${a}X ${b >= 0 ? '+ ' + b : '− ' + (-b)} の分散 V(Y) はいくつか。`,
        c: mc(ans, [Math.abs(a) * v, a * a * v + b, a * a * v + b * b, Math.abs(a) * v + b], 2),
        exp: `V(aX+b) = a²V(X)。定数bは分散に影響しない。\nV(Y) = (${a})² × ${v} = ${ans}`,
      };
    },
    // 5. 不偏分散
    () => {
      let xs;
      do { xs = Array.from({ length: 5 }, () => randInt(1, 12)); } while (new Set(xs).size < 3);
      const m = xs.reduce((s, x) => s + x, 0) / 5;
      const ss = xs.reduce((s, x) => s + (x - m) ** 2, 0);
      const ans = ss / 4;
      return {
        cat: 'desc',
        q: `データ ${xs.join(', ')} の不偏分散(n−1で割る分散)はどれか。`,
        c: mc(ans, [ss / 5, Math.sqrt(ans), ss, Math.sqrt(ss / 5)], 2),
        exp: `平均 = ${m}\n偏差平方和 = ${xs.map(x => `(${x}−${m})²`).join('+')} = ${+ss.toFixed(4)}\n不偏分散 = ${+ss.toFixed(4)} / (5−1) = ${ans.toFixed(2)}`,
      };
    },
    // 6. ベイズの定理
    () => {
      const prev = pick([0.01, 0.02, 0.05, 0.1]);
      const sens = pick([0.8, 0.9, 0.95, 0.99]);
      const spec = pick([0.9, 0.95, 0.98]);
      const pos = prev * sens + (1 - prev) * (1 - spec);
      const ans = prev * sens / pos;
      return {
        cat: 'prob',
        q: `有病率${prev * 100}%の病気がある。検査の感度(罹患者が陽性になる確率)は${sens * 100}%、特異度(非罹患者が陰性になる確率)は${spec * 100}%。陽性の人が実際に罹患している確率はどれか。`,
        c: mc(ans, [sens, pos, prev * sens, 1 - spec], 3),
        exp: `P(陽性) = ${prev}×${sens} + ${(1 - prev).toFixed(2)}×${(1 - spec).toFixed(2)} = ${pos.toFixed(4)}\nP(罹患|陽性) = ${(prev * sens).toFixed(4)} / ${pos.toFixed(4)} ≈ ${ans.toFixed(3)}\n有病率が低いと、精度の高い検査でも陽性的中率は低くなる。`,
      };
    },
    // 7. z検定統計量
    () => {
      const mu0 = pick([50, 100, 200]);
      const sd = pick([8, 10, 12, 15]);
      const n = pick([16, 25, 36, 64]);
      const diff = pick([2, 3, 4, -3, 5]);
      const xb = mu0 + diff;
      const ans = diff / (sd / Math.sqrt(n));
      return {
        cat: 'test',
        q: `帰無仮説 H₀: μ = ${mu0}、母標準偏差 σ = ${sd}、標本サイズ n = ${n}、標本平均 ${xb} のとき、検定統計量 z の値はどれか。`,
        c: mc(ans, [diff / sd, diff / (sd / n), diff / (sd * sd / Math.sqrt(n)), -ans], 2),
        exp: `z = (x̄ − μ₀) / (σ/√n) = (${xb} − ${mu0}) / (${sd}/${Math.sqrt(n)}) = ${ans.toFixed(2)}\n両側5%なら|z| > 1.96で棄却 → ${Math.abs(ans) > 1.96 ? '棄却される' : '棄却されない'}。`,
      };
    },
    // 8. ポアソン分布
    () => {
      const lam = pick([1, 1.5, 2, 3, 4]);
      const k = randInt(0, 4);
      const ans = Math.exp(-lam) * Math.pow(lam, k) / fact(k);
      let cum = 0; for (let i = 0; i <= k; i++) cum += Math.exp(-lam) * Math.pow(lam, i) / fact(i);
      return {
        cat: 'dist',
        q: `1時間あたりの来店数がポアソン分布 Po(${lam}) に従うとき、ある1時間の来店数がちょうど${k}人である確率はどれか。`,
        c: mc(ans, [cum, Math.exp(-lam) * Math.pow(lam, k + 1) / fact(k + 1), k > 1 ? Math.exp(-lam) * Math.pow(lam, k) : 1 - ans, Math.pow(lam, k) / fact(k) / 10], 4),
        exp: `P(X=${k}) = e^(−λ) λ^k / k! = e^(−${lam}) × ${lam}^${k} / ${k}! ≈ ${ans.toFixed(4)}\n(e^(−${lam}) ≈ ${Math.exp(-lam).toFixed(4)})`,
      };
    },
    // 9. 必要な標本サイズ
    () => {
      const sd = pick([5, 8, 10, 15, 20]);
      const E = pick([1, 2, 2.5, 3]);
      const ans = Math.ceil((1.96 * sd / E) ** 2);
      return {
        cat: 'est',
        q: `母標準偏差 σ = ${sd} とする。母平均の95%信頼区間の幅の半分(誤差)を${E}以下にするには、標本サイズは最低いくつ必要か。`,
        c: mc(ans, [Math.ceil(1.96 * sd / E), Math.ceil((1.645 * sd / E) ** 2), Math.ceil((2.576 * sd / E) ** 2), Math.ceil((1.96 * sd / (2 * E)) ** 2)], 0),
        exp: `1.96 × σ/√n ≤ E より n ≥ (1.96σ/E)² = (1.96×${sd}/${E})² = ${((1.96 * sd / E) ** 2).toFixed(2)}\n切り上げて n = ${ans}`,
      };
    },
    // 10. 回帰直線による予測
    () => {
      const r = pick([0.4, 0.5, 0.6, 0.8, -0.5]);
      const sx = pick([2, 4, 5]);
      const sy = pick([3, 6, 10]);
      const mx = pick([10, 20, 50]);
      const my = pick([30, 60, 100]);
      const x0 = mx + pick([2, 5, -4, 10]);
      const b = r * sy / sx;
      const ans = my + b * (x0 - mx);
      return {
        cat: 'reg',
        q: `x の平均 ${mx}・標準偏差 ${sx}、y の平均 ${my}・標準偏差 ${sy}、相関係数 ${r}。y の x への回帰直線で x = ${x0} のときの予測値はどれか。`,
        c: mc(ans, [my + r * sx / sy * (x0 - mx), my + r * (x0 - mx), my + sy / sx * (x0 - mx), my + r * r * sy / sx * (x0 - mx)], 2),
        exp: `傾き b = r × s_y/s_x = ${r} × ${sy}/${sx} = ${b.toFixed(3)}\n回帰直線は(x̄, ȳ)を通る: ŷ = ${my} + ${b.toFixed(3)} × (${x0} − ${mx}) = ${ans.toFixed(2)}`,
      };
    },
    // 11. 2×2分割表のχ²統計量
    () => {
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
      const E11 = R[0] * C[0] / N;
      return {
        cat: 'test',
        q: `2×2分割表 [[${a}, ${b}], [${c}, ${d}]](行:群A/B、列:はい/いいえ)で独立性を検定する。χ²統計量(補正なし)はどれか。`,
        c: mc(chi, [chiO, sq / N, chi / 2, chi * 2], 2),
        exp: `期待度数 = 行和×列和/総数。例: 左上 = ${R[0]}×${C[0]}/${N} = ${E11.toFixed(2)}\nχ² = Σ(O−E)²/E = ${chi.toFixed(2)}(自由度1、5%棄却限界3.84)→ ${chi > 3.841 ? '独立とはいえない(棄却)' : '棄却されない'}`,
      };
    },
    // 12. σ未知の母平均の信頼区間(t分布)
    () => {
      const n = pick([5, 8, 10, 16, 20]);
      const s = pick([2, 3, 4, 5]);
      const xb = pick([20, 45.5, 60, 101.3]);
      const t = Stat.tInv(0.975, n - 1);
      const ans = xb + t * s / Math.sqrt(n);
      return {
        cat: 'est',
        q: `正規母集団から n=${n} の標本をとり、標本平均 ${xb}、不偏標準偏差 s=${s} を得た。母平均の95%信頼区間の上限はどれか。(t₀.₀₂₅(${n - 1}) = ${t.toFixed(3)})`,
        c: mc(ans, [xb + 1.96 * s / Math.sqrt(n), xb + t * s / n, xb + t * s, xb + Stat.tInv(0.95, n - 1) * s / Math.sqrt(n)], 2),
        exp: `σ未知なので t分布(自由度 n−1 = ${n - 1})を使う。\n上限 = ${xb} + ${t.toFixed(3)} × ${s}/√${n} ≈ ${ans.toFixed(2)}`,
      };
    },
  ];

  function generate() {
    const q = pick(gens)();
    q.id = 'gen';
    q.generated = true;
    return q;
  }
  return { generate, count: gens.length };
})();
