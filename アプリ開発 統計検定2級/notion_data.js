// 自動生成: notion/build_notion_data.py(手で編集しない)
const NOTION = {
 "fetched": "2026-11-03",
 "source": {
  "notes_db": "https://app.notion.com/p/113125b44dc980a18eace3a9bd3d91e6",
  "problems_db": "https://app.notion.com/p/10d125b44dc9807998dcf127d0117fd7"
 },
 "notes": [
  {
   "title": "代表値と散布度の基本",
   "unit": "1変数データの整理(代表値・散布度)",
   "status": "定着",
   "url": "https://app.notion.com/3a9125b44dc98179983fcc00f7be32dc",
   "desc": "代表値(平均値・中央値・最頻値)は分布の形によって大小関係が変わる。右に裾を引く分布では 平均値 > 中央値 > 最頻値 の順になる(外れ値の影響を最も受けるのが平均値)。人に教える前提でまとめる単元ノートのサンプル。"
  },
  {
   "title": "点推定と区間推定",
   "unit": "点推定・区間推定",
   "status": "定着",
   "url": "https://app.notion.com/3bd125b44dc98110a9d1e7acd24e4c48",
   "desc": "点推定は母数を1つの値で推定し、区間推定は幅を持たせて推定する(母平均の95%信頼区間=標本平均±1.96×標準誤差)。95%信頼区間は「この方法を繰り返せば95%は母数を含む」という意味で、1回の結果が95%の確率で正しいという意味ではない。"
  },
  {
   "title": "t検定とF検定",
   "unit": "t検定・F検定",
   "status": "定着",
   "url": "https://app.notion.com/3bd125b44dc98120ae01c502f11393bd",
   "desc": "t検定は母分散が未知のときの平均の検定(1標本・2標本・対応のあるt検定)。F検定は2群の分散が等しいかを検定し分散分析の基礎になる。標本サイズが小さいときは裾が厚いt分布を使う。"
  },
  {
   "title": "二項分布とポアソン分布",
   "unit": "二項分布・ポアソン分布",
   "status": "定着",
   "url": "https://app.notion.com/3bd125b44dc981339c21f40569c7732d",
   "desc": "二項分布B(n,p)は成功確率pの試行をn回行ったときの成功回数の分布(期待値np、分散np(1-p))。ポアソン分布は稀な事象の発生回数の分布(期待値=分散=λ)。nが大きくpが小さいとき二項分布はポアソン分布で近似できる。"
  },
  {
   "title": "標本分布と中心極限定理",
   "unit": "標本分布・中心極限定理",
   "status": "定着",
   "url": "https://app.notion.com/3bd125b44dc9815d803cdd1f9bdc0254",
   "desc": "大数の法則は標本サイズを増やすと標本平均が母平均に近づく(1点への収束)という話。中心極限定理は元の分布の形によらずnが大きいと標本平均の分布が正規分布N(μ,σ²/n)に近づくという話。推定・検定全体の土台。"
  },
  {
   "title": "正規分布の基本",
   "unit": "正規分布",
   "status": "定着",
   "url": "https://app.notion.com/3bd125b44dc9817aab45cef70a2a333b",
   "desc": "正規分布は平均μ・標準偏差σで決まる左右対称の分布。標準化Z=(X-μ)/σで標準正規分布表が使える。経験則として平均±1σに約68%、±2σに約95%、±3σに約99.7%のデータが収まる。"
  },
  {
   "title": "条件付き確率とベイズの定理",
   "unit": "確率の基礎(条件付き確率・ベイズの定理)",
   "status": "定着",
   "url": "https://app.notion.com/3bd125b44dc9817b986adac3fd9588a4",
   "desc": "条件付き確率はP(A|B)=P(A∩B)/P(B)。ベイズの定理P(A|B)=P(B|A)P(A)/P(B)は事前確率を新しい情報で更新する式。検査の偽陽性問題(有病率が低いと陽性でも本当に病気の確率は低い)が頻出パターン。"
  },
  {
   "title": "時系列分析の基本",
   "unit": "時系列分析の基礎",
   "status": "定着",
   "url": "https://app.notion.com/3bd125b44dc9817c9a6ccec2206267da",
   "desc": "時系列データはトレンド・季節変動・不規則変動に分解して捉える。過去の値と現在の値の相関である自己相関が特有の考え方で、移動平均で短期的なノイズを平滑化する。"
  },
  {
   "title": "データの種類と尺度",
   "unit": "データの種類・尺度",
   "status": "定着",
   "url": "https://app.notion.com/3bd125b44dc981b188deffaa48ea73cc",
   "desc": "データは量的データ(数値そのものに意味)と質的データ(カテゴリ)に分かれ、尺度水準は名義<順序<間隔<比例の順で使える計算が増える。名義は分類だけ、順序は順番あり、間隔は差に意味あり、比例は比率にも意味あり(絶対的な0がある)。"
  },
  {
   "title": "カイ二乗検定",
   "unit": "カイ二乗検定",
   "status": "定着",
   "url": "https://app.notion.com/3bd125b44dc981bc8c36e5f893d83355",
   "desc": "カテゴリデータの検定に使う。適合度検定は観測度数が理論的な比率に従うかを、独立性検定は2つの質的変数が独立かをクロス集計表で検定する。検定統計量はΣ(観測度数-期待度数)²/期待度数。"
  },
  {
   "title": "重回帰分析と分散分析",
   "unit": "重回帰分析・分散分析",
   "status": "定着",
   "url": "https://app.notion.com/3bd125b44dc981c489eaeeda06fcbad6",
   "desc": "重回帰分析は説明変数が複数のモデルで、多重共線性(説明変数同士の強い相関)に注意。分散分析(ANOVA)は3群以上の平均差を群間変動と群内変動の比(F値)でまとめて検定する手法。"
  },
  {
   "title": "仮説検定の考え方",
   "unit": "仮説検定の基礎",
   "status": "定着",
   "url": "https://app.notion.com/3bd125b44dc981c9a281decff7c3b9ef",
   "desc": "帰無仮説H0と対立仮説H1を立て、p値が有意水準(通常5%)より小さければH0を棄却する。第一種の過誤(H0が正しいのに棄却)と第二種の過誤(H0が誤りなのに棄却しない)がある。有意差がある=差がゼロではなさそう、であって差が大きいという意味ではない。"
  },
  {
   "title": "実験計画の3原則",
   "unit": "実験計画の基礎",
   "status": "定着",
   "url": "https://app.notion.com/3bd125b44dc981d0b90bf5bef1f0b3f9",
   "desc": "フィッシャーの3原則は無作為化・反復・局所管理(ブロック化)。ランダムに割り振り、繰り返し測定し、条件が近いものをグループ化することで、結果の差が処理の効果によるものかを切り分けやすくする。"
  },
  {
   "title": "母比率の差の検定",
   "unit": "カイ二乗検定",
   "status": "定着",
   "url": "https://app.notion.com/3be125b44dc9811ab513f930a1b8ae93",
   "desc": "2つの母集団の比率に差があるかを調べる検定。標本サイズが十分大きければ正規近似でz検定として計算でき、2×2分割表にまとめられる場合はカイ二乗検定でも同じ結論に到達できる。ABテストのクリック率比較などが典型例。"
  },
  {
   "title": "幾何分布",
   "unit": "二項分布・ポアソン分布",
   "status": "定着",
   "url": "https://app.notion.com/3be125b44dc9814eb074ea66d7a13f51",
   "desc": "成功確率pの試行を繰り返し、初めて成功するまでの試行回数の分布。P(X=k)=(1-p)^(k-1)p、期待値E[X]=1/p。最大の特徴は無記憶性(これまでの失敗回数は将来の成功確率に影響しない)。"
  },
  {
   "title": "母平均の差の検定(2標本)",
   "unit": "t検定・F検定",
   "status": "定着",
   "url": "https://app.notion.com/3be125b44dc9817cb15ec107f600ca4c",
   "desc": "対応のない2標本t検定は独立した2群の平均を比較する。対応のある2標本t検定は同一対象の2回測定の差を1標本として扱い、個人差を除去できるため検出力が高まりやすい。"
  },
  {
   "title": "期待値と分散の公式",
   "unit": "確率の基礎(条件付き確率・ベイズの定理)",
   "status": "定着",
   "url": "https://app.notion.com/3be125b44dc9817fada6ed22e2c2eb07",
   "desc": "期待値の線形性 E[aX+b]=aE[X]+b。分散 V[aX+b]=a²VX。独立な確率変数の和は V[X+Y]=V[X]+V[Y]。E[X²]-(E[X])²=V[X]も計算用の定番公式。"
  },
  {
   "title": "確率の基本法則(和の法則・積の法則)",
   "unit": "確率の基礎(条件付き確率・ベイズの定理)",
   "status": "定着",
   "url": "https://app.notion.com/3be125b44dc981bca052cbc26b4bc2b2",
   "desc": "和の法則 P(A∪B)=P(A)+P(B)-P(A∩B)。積の法則 P(A∩B)=P(A)P(B|A)。排反(同時に起こらない)と独立(一方が起きてももう一方の起こりやすさが変わらない)は別の概念で、排反な事象は基本的に独立ではない。"
  },
  {
   "title": "標本調査法とバイアス",
   "unit": "標本調査法とバイアス",
   "status": "定着",
   "url": "https://app.notion.com/3be125b44dc981eaaa83c3e679ddfacc",
   "desc": "標本抽出法には単純無作為・層化抽出・系統抽出・多段抽出がある。選択バイアス(フレーム誤差)は調査対象の名簿が母集団を正しくカバーしていないために生じる偏り(例: 電話帳調査で固定電話を持たない層が漏れる)。非回答バイアスは回答した人としなかった人で傾向が異なるために生じる。"
  },
  {
   "title": "多重比較",
   "unit": "多重比較",
   "status": "定着",
   "url": "https://app.notion.com/3d0125b44dc981719fb3d0cbb375f880",
   "desc": "分散分析(ANOVA)で「群間に差がある」と分かっても、どの群同士に差があるかは別途調べる必要がある。多重比較は複数の対比較を行う際に有意水準が膨張する問題(多重性)を補正する方法。Bonferroni法(有意水準αを比較数で割る。単純だが保守的)やTukey法(全ペア比較に最適化され検出力が高い)が代表的。ANOVAで有意差が出たあとの事後検定として使う。"
  },
  {
   "title": "回帰の残差分析",
   "unit": "回帰の残差分析",
   "status": "定着",
   "url": "https://app.notion.com/3d0125b44dc981748292fc34b75c1e43",
   "desc": "回帰モデルの妥当性は残差(実測値−予測値)を見て診断する。残差が0を中心にランダムに散らばっていれば良いモデル、パターンがあれば非線形性や分散不均一性(不等分散性)を示唆。重回帰では説明変数同士の強い相関である多重共線性がVIF(分散拡大要因)などで検出され、係数の推定が不安定になる原因になる。外れ値・てこ比の大きい点は結果に過大な影響を与えるため個別に確認する。"
  },
  {
   "title": "分割表・オッズ比",
   "unit": "分割表・オッズ比",
   "status": "定着",
   "url": "https://app.notion.com/3d0125b44dc981d8b4f2c398d70b8886",
   "desc": "2つの質的変数のクロス集計を分割表(2×2など)にまとめ、独立性の検定(カイ二乗検定)で関連の有無を調べる。オッズ比は「ある要因ありの群のオッズ」÷「要因なしの群のオッズ」で、1より大きいほど正の関連を示す。相対危険度(リスク比)と混同しやすいが、オッズ比は症例対照研究などオッズでしか計算できない場面でよく使われる。"
  },
  {
   "title": "二項分布",
   "unit": "二項分布・ポアソン分布",
   "status": "学習中",
   "url": "https://app.notion.com/3dc125b44dc981069ef9fa3b85ad4127",
   "desc": "n回の独立試行で成功確率pが一定のとき、成功回数が従う分布。P(X=k)=nCk・p^k・(1-p)^(n-k)、期待値np、分散np(1-p)。np≥5かつn(1-p)≥5なら正規分布N(np, np(1-p))で近似でき、連続修正(±0.5)が必要。"
  },
  {
   "title": "母分散の推定と不偏推定量",
   "unit": "点推定・区間推定",
   "status": "学習中",
   "url": "https://app.notion.com/3dc125b44dc981428b32cf3aeb7d051a",
   "desc": "標本分散(nで割る)は母分散より小さく偏るため、母分散の点推定にはn-1で割る不偏分散U^2を使う。不偏性とはE[推定量]=真の値になること(1回の推定が当たる話ではなく、繰り返したときの平均の性質)。区間推定にはカイ二乗分布を使う。"
  },
  {
   "title": "χ2乗検定",
   "unit": "カイ二乗検定",
   "status": "定着",
   "url": "https://app.notion.com/f35be5bbb7914a29939fab956f65772c",
   "desc": "差が偶然起きたものかを検証する際に用いる\n具体的には「母分散の区間推定（22-3章）」や「適合度の検定（25‐4章）」、「独立性の検定（25-5章）」を行う際に用いる。"
  },
  {
   "title": "単回帰分析の基本",
   "unit": "単回帰分析",
   "status": "定着",
   "url": "https://app.notion.com/3bd125b44dc9810ea48adc05be21b45b",
   "desc": "y=a+bx+eのモデルで、最小二乗法により残差平方和を最小にするa,bを求める。決定係数R²(0〜1)はモデルがyのばらつきをどれだけ説明できているかを表す。"
  },
  {
   "title": "相関と散布図の基本",
   "unit": "2変数データの整理(相関・散布図)",
   "status": "定着",
   "url": "https://app.notion.com/3bd125b44dc98159b50ed09b0badb06d",
   "desc": "2変数の関係は散布図で見て、直線的な関係の強さを相関係数(-1〜1)で数値化する。相関は因果を意味しない(疑似相関に注意)。相関が強い=関係がありそうに見えるだけで、原因と結果の話とは別。"
  },
  {
   "title": "t分布",
   "unit": null,
   "status": null,
   "url": "https://app.notion.com/232125b44dc980b2b1eef580cfc3736d",
   "desc": "二つのデータの平均値で差があるか検証"
  },
  {
   "title": "帰無仮説",
   "unit": null,
   "status": null,
   "url": "https://app.notion.com/deb2cebb7c8a4ca18807db6c9f48a930",
   "desc": "帰無仮説は、知りたい事実と反対の事実を仮説として設定することです。"
  },
  {
   "title": "ポアソン分布",
   "unit": null,
   "status": null,
   "url": "https://app.notion.com/126125b44dc98004b1ebec4d8432456d",
   "desc": "一定の時間や空間において、稀なイベントが発生する回数をモデル化するための確率分布\n二項分布において、nが非常に大きく、pが極めてまれな現象であるときに従う確率分布で、単位時間あたりにある事象が平均して回起こる場合に、その事象が回起こる確率を示す。\n二項分布から派生したもの"
  },
  {
   "title": "ノン・パラメトリック",
   "unit": null,
   "status": null,
   "url": "https://app.notion.com/134125b44dc980bca2bde281c2f67bdd",
   "desc": "母集団になんらかの分布に従ってる前提がない\nパラメトリックとは、変数によって挙動や数値が変わることを指す"
  },
  {
   "title": "モニター調査",
   "unit": null,
   "status": null,
   "url": "https://app.notion.com/14c125b44dc980fa95d8d2d9109f2049",
   "desc": "アンケートやインタビューでデータを収集する方法。モニター調査とは、企業や団体が商品やサービス、市場動向、トレンドに関する情報を把握するために実施する調査手法。モニター調査の目的は、商品やサービスに対する評価や反応を知り、改善に役立てること\nモニター調査にはデメリットも存在します。まず、調査実施には相応の費用や時間がかかるとともに、データの分析にはある程度の専門性を有したスタッフが必要です。また、調査設計や調査対象者選定を適切に行わないと、適切な調査結果を得られなくなる可能性があります。"
  },
  {
   "title": "負の二項分布",
   "unit": null,
   "status": null,
   "url": "https://app.notion.com/197125b44dc98020b9fec7e83be33ea4",
   "desc": "【定義1】成功確率がである独立なベルヌーイ試行を繰り返す時、回成功するまでの失敗回数が従う確率分布を「負の二項分布」といいます。\n【定義2】成功確率がである独立なベルヌーイ試行を繰り返す時、回成功するまでの試行回数が従う確率分布を「負の二項分布」と定義する場合もあります。"
  }
 ],
 "problems": [
  {
   "id": "n_skewed-distribution-mean-median-mode",
   "cat": "desc",
   "unit": "1変数データの整理(代表値・散布度)",
   "title": "右に裾を引く分布での代表値の大小関係",
   "url": "https://app.notion.com/3a9125b44dc981bebdbadd70106dd844",
   "init": {
    "count": 0,
    "last": null,
    "next": "2026-07-26"
   },
   "q": "あるデータの分布が右に裾を引いている(右に長く伸びている)とき、一般的に成り立つ大小関係として正しいものはどれか。",
   "c": [
    "平均値 > 中央値 > 最頻値",
    "最頻値 > 中央値 > 平均値",
    "平均値 = 中央値 = 最頻値",
    "中央値 > 平均値 > 最頻値"
   ],
   "exp": "右に裾を引く分布(右に外れ値が伸びる)では、外れ値の影響を受けやすい平均値が最も大きくなり、次いで中央値、最も動きにくい最頻値が最小になる。"
  },
  {
   "id": "n_zero-correlation-meaning",
   "cat": "reg",
   "unit": "2変数データの整理(相関・散布図)",
   "title": "相関係数0の解釈",
   "url": "https://app.notion.com/3be125b44dc9810790d8fd638a7244de",
   "init": {
    "count": 0,
    "last": null,
    "next": null
   },
   "q": "2つの変数の相関係数が0であるとき、必ず言えることはどれか。",
   "c": [
    "2変数の間に直線的な関係はない",
    "2変数は無関係である",
    "2変数の共分散は正である",
    "2変数は独立である"
   ],
   "exp": "相関係数0が示すのは「直線的な関係が(ほぼ)ない」ことだけ。曲線的な強い関係があっても相関係数は0近くになりうるため、「無関係」「独立」とまでは言い切れない。"
  },
  {
   "id": "n_confidence-interval-interpretation",
   "cat": "est",
   "unit": "点推定・区間推定",
   "title": "信頼区間の正しい解釈",
   "url": "https://app.notion.com/3be125b44dc9812f95a7c130f9ffea2f",
   "init": {
    "count": 0,
    "last": null,
    "next": null
   },
   "q": "ある調査で母平均の95%信頼区間が [48, 52] と計算された。この解釈として正しいものはどれか。",
   "c": [
    "同じ調査方法を繰り返し行ったとき、作られる信頼区間のうち約95%が真の母平均を含む",
    "母平均が48から52の間にある確率は95%である",
    "標本平均の95%がこの区間に入る",
    "この区間の中央値が母平均である"
   ],
   "exp": "頻度論における信頼区間は「区間を作る手続き」の性質を表す。1回計算した区間について「母平均が入っている確率が95%」という言い方は誤り(頻出のひっかけ)。正しくは「同じ方法で何度も区間を作れば、その95%が真の母平均を含む」という意味。"
  },
  {
   "id": "n_poisson-zero-calls",
   "cat": "dist",
   "unit": "二項分布・ポアソン分布",
   "title": "ポアソン分布で0件の確率",
   "url": "https://app.notion.com/3be125b44dc98163b818c43595bbde30",
   "init": {
    "count": 0,
    "last": null,
    "next": null
   },
   "q": "1時間あたり平均3件の問い合わせがコールセンターに入る(ポアソン分布、λ=3)。ある1時間に問い合わせが1件も来ない確率を表す式として正しいものはどれか。",
   "c": [
    "e^-3",
    "3e^-3",
    "1 - e^-3",
    "e^-3 / 3!"
   ],
   "exp": "ポアソン分布の確率関数 P(X=k) = λ^k e^-λ / k! に k=0 を代入すると、λ^0=1, 0!=1 なので P(X=0) = e^-λ = e^-3。"
  },
  {
   "id": "n_small-sample-t-distribution",
   "cat": "test",
   "unit": "t検定・F検定",
   "title": "小標本での母平均の検定",
   "url": "https://app.notion.com/3be125b44dc9816586ecce6b295cc2ef",
   "init": {
    "count": 0,
    "last": null,
    "next": null
   },
   "q": "母分散が未知で標本サイズが小さい(n=10)とき、母平均を検定するために用いる分布として適切なものはどれか。",
   "c": [
    "t分布",
    "正規分布",
    "カイ二乗分布",
    "F分布"
   ],
   "exp": "母分散が未知で標本サイズが小さいとき、母分散の代わりに標本分散を使った統計量はt分布に従う。標本サイズが大きくなるにつれて、t分布は正規分布に近づいていく。"
  },
  {
   "id": "n_bayes-low-prevalence-test",
   "cat": "prob",
   "unit": "確率の基礎(条件付き確率・ベイズの定理)",
   "title": "低有病率の検査とベイズの定理",
   "url": "https://app.notion.com/3be125b44dc98166afcee09f04111a9e",
   "init": {
    "count": 1,
    "last": "2026-08-16",
    "next": "2026-08-17"
   },
   "q": "有病率0.1%の病気について、感度99%(病気の人が正しく陽性となる確率)・特異度95%(健康な人が正しく陰性となる確率)の検査を行った。検査で陽性となった人が本当に病気である確率に最も近いのはどれか。",
   "c": [
    "約2%",
    "約50%",
    "約95%",
    "約99%"
   ],
   "exp": "ベイズの定理より P(病気|陽性) = P(陽性|病気)P(病気) / P(陽性)。\nP(陽性) = 0.001×0.99 + 0.999×0.05 ≈ 0.00099 + 0.04995 = 0.05094\nP(病気|陽性) = 0.00099 / 0.05094 ≈ 0.019(約2%)。\n有病率が低いと、検査精度が高くても偽陽性の絶対数が真陽性を大きく上回るため、陽性適中率は直感よりかなり低くなる。"
  },
  {
   "id": "n_clt-correct-statement",
   "cat": "sampling",
   "unit": "標本分布・中心極限定理",
   "title": "中心極限定理の正しい理解",
   "url": "https://app.notion.com/3be125b44dc98172834acf91ac17ca16",
   "init": {
    "count": 0,
    "last": null,
    "next": null
   },
   "q": "中心極限定理の説明として正しいものはどれか。",
   "c": [
    "元の母集団の分布が正規分布でなくても、標本サイズが大きくなると標本平均の分布は正規分布に近づく",
    "標本サイズを大きくすると、個々のデータの分布が正規分布に近づく",
    "標本サイズを大きくすると、母集団の分散が小さくなる",
    "標本平均は常に母平均と一致する"
   ],
   "exp": "中心極限定理は「標本平均の分布」が正規分布に近づくという定理であり、元の母集団の分布の形状は問わない。個々のデータの分布(「標本サイズを大きくすると、個々のデータの分布が正規分布に近づく」)や母集団の分散(「標本サイズを大きくすると、母集団の分散が小さくなる」)、母平均との完全一致(「標本平均は常に母平均と一致する」)についての定理ではない。"
  },
  {
   "id": "n_phone-survey-selection-bias",
   "cat": "collect",
   "unit": "標本調査法とバイアス",
   "title": "電話帳調査のバイアス",
   "url": "https://app.notion.com/3be125b44dc9817eb566f75fb1dcf9e2",
   "init": {
    "count": 0,
    "last": null,
    "next": null
   },
   "q": "電話帳を用いて無作為に電話番号を選び世論調査を行ったところ、若年層の意見が実態より少なく反映される結果となった。この現象を最もよく説明するのはどれか。",
   "c": [
    "選択バイアス(フレーム誤差)",
    "系統抽出の誤差",
    "中心極限定理の誤用",
    "多重共線性"
   ],
   "exp": "電話帳に載っていない人(固定電話を持たない若年層など)がそもそも調査対象の名簿(フレーム)から漏れてしまう「フレーム誤差」による選択バイアスの典型例。抽出方法自体が無作為でも、母集団を正しくカバーできていなければ偏りが生じる。"
  },
  {
   "id": "n_normal-distribution-2sigma",
   "cat": "dist",
   "unit": "正規分布",
   "title": "正規分布と2σの範囲",
   "url": "https://app.notion.com/3be125b44dc98192b39bec00fe30aa81",
   "init": {
    "count": 0,
    "last": null,
    "next": null
   },
   "q": "ある試験の得点は平均60点、標準偏差10点の正規分布に従う。80点以上を取った受験者はおよそ全体の何%か。",
   "c": [
    "約2.5%",
    "約16%",
    "約34%",
    "約50%"
   ],
   "exp": "80点は平均(60点)から標準偏差2つ分(+2σ)離れた値。正規分布では平均±2σの範囲に全体の約95%が収まるため、その外側(両側合計)は約5%、片側(80点以上)だけならおよそ半分の約2.5%になる。"
  },
  {
   "id": "n_scale-of-measurement-interval",
   "cat": "desc",
   "unit": "データの種類・尺度",
   "title": "間隔尺度の見分け方",
   "url": "https://app.notion.com/3be125b44dc9819997cfd7ee5d728707",
   "init": {
    "count": 0,
    "last": null,
    "next": null
   },
   "q": "次のうち、間隔尺度の例として最も適切なものはどれか。",
   "c": [
    "摂氏温度",
    "身長",
    "血液型",
    "満足度アンケートの5段階評価"
   ],
   "exp": "摂氏温度は「差」に意味があるが「比率」には意味がない(0度は「温度が無い」ことを意味しない)ため間隔尺度。身長は絶対的な0がある比例尺度、血液型は名義尺度、5段階評価は順序尺度。"
  },
  {
   "id": "n_autocorrelation-time-series",
   "cat": "desc",
   "unit": "時系列分析の基礎",
   "title": "時系列データの自己相関",
   "url": "https://app.notion.com/3be125b44dc981a9952dd5246c9d48e0",
   "init": {
    "count": 0,
    "last": null,
    "next": null
   },
   "q": "時系列データにおいて、過去の自分自身の値と現在の値との相関を表す指標は何か。",
   "c": [
    "自己相関",
    "偏相関",
    "決定係数",
    "標準誤差"
   ],
   "exp": "時系列分析特有の概念で、時点の異なる自分自身の値同士の相関を「自己相関」と呼ぶ。トレンドや季節性を把握するうえで重要な指標。"
  },
  {
   "id": "n_type1-error",
   "cat": "test",
   "unit": "仮説検定の基礎",
   "title": "第一種の過誤",
   "url": "https://app.notion.com/3be125b44dc981b5ad18f7939edbe059",
   "init": {
    "count": 0,
    "last": null,
    "next": null
   },
   "q": "有意水準5%で検定を行ったところ、帰無仮説が正しいにもかかわらず棄却してしまった。この誤りは何と呼ばれるか。",
   "c": [
    "第一種の過誤",
    "第二種の過誤",
    "標本誤差",
    "選択バイアス"
   ],
   "exp": "帰無仮説H0が正しいのに棄却してしまう誤りは「第一種の過誤」(あわてんぼうのエラー)と呼ばれ、その確率は有意水準に等しい。逆にH0が誤りなのに棄却しない誤りは「第二種の過誤」。"
  },
  {
   "id": "n_fisher-three-principles",
   "cat": "anova",
   "unit": "実験計画の基礎",
   "title": "フィッシャーの3原則",
   "url": "https://app.notion.com/3be125b44dc981c4a1caf9171bb9e2f3",
   "init": {
    "count": 0,
    "last": null,
    "next": null
   },
   "q": "フィッシャーの実験計画の3原則に含まれないものはどれか。",
   "c": [
    "標準化",
    "無作為化",
    "反復",
    "局所管理"
   ],
   "exp": "フィッシャーの3原則は「無作為化」「反復」「局所管理」の3つ。標準化はこの3原則には含まれない。"
  },
  {
   "id": "n_multicollinearity",
   "cat": "reg",
   "unit": "重回帰分析・分散分析",
   "title": "多重共線性とは",
   "url": "https://app.notion.com/3be125b44dc981e98093ecf44c41b5a7",
   "init": {
    "count": 0,
    "last": null,
    "next": null
   },
   "q": "重回帰分析において、説明変数同士の相関が非常に強いために各係数の推定が不安定になる問題を何と呼ぶか。",
   "c": [
    "多重共線性",
    "自己相関",
    "不均一分散",
    "過学習"
   ],
   "exp": "説明変数同士が強く相関していると、それぞれの変数がyに与える影響を個別に分離して推定することが難しくなり、係数の推定値が不安定になる。この問題を多重共線性(マルチコ)と呼ぶ。"
  },
  {
   "id": "n_chi-square-independence-test",
   "cat": "test",
   "unit": "カイ二乗検定",
   "title": "独立性の検定の使いどころ",
   "url": "https://app.notion.com/3be125b44dc981f6b723fcde1faddc64",
   "init": {
    "count": 0,
    "last": null,
    "next": null
   },
   "q": "2×2のクロス集計表を用いて、性別と商品の購入有無に関連があるかを調べたい。このとき用いる検定として最も適切なものはどれか。",
   "c": [
    "独立性の検定(カイ二乗検定)",
    "t検定",
    "F検定",
    "回帰分析"
   ],
   "exp": "2つの質的変数(カテゴリ変数)の間に関連があるかを調べるには、カイ二乗検定の独立性の検定を用いる。t検定・F検定は量的データの平均・分散の比較に使う手法。"
  },
  {
   "id": "n_r-squared-interpretation",
   "cat": "reg",
   "unit": "単回帰分析",
   "title": "決定係数R²の解釈",
   "url": "https://app.notion.com/3be125b44dc981f9b747c6c953d554df",
   "init": {
    "count": 0,
    "last": null,
    "next": null
   },
   "q": "単回帰分析における決定係数R²が0.81であるとき、正しい解釈はどれか。",
   "c": [
    "説明変数が目的変数のばらつきの81%を説明している",
    "相関係数は0.81である",
    "回帰直線の傾きは0.81である",
    "予測誤差は81%である"
   ],
   "exp": "決定係数R²は、目的変数の全変動のうち回帰モデルで説明できる割合を表す。単回帰の場合 R² = r²(相関係数の2乗)なので、相関係数はr = √0.81 = 0.9であり、「相関係数は0.81である」は誤り。"
  }
 ],
 "links": [
  {
   "title": "母分散の区間推定",
   "unit": null,
   "link": "https://bellcurve.jp/statistics/course/9779.html",
   "url": "https://app.notion.com/10d125b44dc98089a4d3f887a86a56de"
  },
  {
   "title": "母平均の区間推定（母分散未知）",
   "unit": null,
   "link": "https://bellcurve.jp/statistics/course/9671.html",
   "url": "https://app.notion.com/10d125b44dc98090a6c7ceca5d9b7cbc"
  },
  {
   "title": "平均値の検定",
   "unit": null,
   "link": "https://bellcurve.jp/statistics/course/10004.html",
   "url": "https://app.notion.com/10d125b44dc980ce92a1e82375c13e58"
  },
  {
   "title": "等分散性の検定とWelchのt検定",
   "unit": null,
   "link": "https://bellcurve.jp/statistics/course/10118.html",
   "url": "https://app.notion.com/112125b44dc980ea9985c70a86703411"
  },
  {
   "title": "実践！Excelで分散分析、例題でやり方を解説",
   "unit": null,
   "link": "https://jikkenkeikaku.com/excel-anova/",
   "url": "https://app.notion.com/11f125b44dc980838e93fa28b60eed57"
  },
  {
   "title": "【仮説検定】カイ二乗検定とF検定をExcelで一瞬で解く！",
   "unit": null,
   "link": "https://www.tech-teacher.jp/blog/excel-stat-11-chisquare-f-distribution/",
   "url": "https://app.notion.com/11f125b44dc980a498e7fb9de857622a"
  },
  {
   "title": "スピアマンの順位相関係数について",
   "unit": null,
   "link": "https://note.com/famous_lilac793/n/na0c8400048da",
   "url": "https://app.notion.com/126125b44dc98059b558c2b827a5107b"
  },
  {
   "title": "ポアソン分布ってなに？実例も交えてわかりやすく解説",
   "unit": null,
   "link": "https://statistical.jp/poisson_distribution/",
   "url": "https://app.notion.com/126125b44dc980bdb206d50e5327ced4"
  },
  {
   "title": "確率分布とは｜簡単解説",
   "unit": null,
   "link": "https://qiqumo.jp/contents/dictionary/3976/",
   "url": "https://app.notion.com/137125b44dc9800b91ffc4624e0ddfdb"
  },
  {
   "title": "高校数学でわかる単回帰分析",
   "unit": "単回帰分析",
   "link": "https://hiraocafe.com/note/simple-linear-regression.html",
   "url": "https://app.notion.com/170125b44dc980369698f1130ecd845b"
  },
  {
   "title": "うさぎでもわかる確率・統計　単回帰分析",
   "unit": null,
   "link": "https://www.momoyama-usagi.com/entry/math-stat-regression1",
   "url": "https://app.notion.com/170125b44dc980378f20f42a72651b7d"
  },
  {
   "title": "13章「回帰分析」の練習問題解答例〜例題で学ぶ初歩からの統計学[第2版]〜",
   "unit": null,
   "link": "https://www.hello-statisticians.com/explain-books-cat/13章「回帰分析」の練習問題解答例〜例題で学ぶ初.html",
   "url": "https://app.notion.com/170125b44dc9808c9503fa8d484b60b6"
  },
  {
   "title": "正規分布の問題集",
   "unit": "正規分布",
   "link": "http://www.math.s.chiba-u.ac.jp/~yasuda/statA/repo-seiki06ANS.pdf",
   "url": "https://app.notion.com/195125b44dc98059ab0eef46c2e5ab33"
  },
  {
   "title": "「統計学ワークブック」サポートページ",
   "unit": null,
   "link": "https://www.saiensu.co.jp/book_support/978-4-88384-383-1/EW-3_support1_0.html",
   "url": "https://app.notion.com/197125b44dc98001b75beccca5975da6"
  },
  {
   "title": "QC検定2級対策　模擬問題　～単回帰分析編～",
   "unit": "単回帰分析",
   "link": "https://qctoranomaki.com/qc-2nd/qc-2nd-exercise/simple-regression-2/",
   "url": "https://app.notion.com/1cd125b44dc980efadc4e5974cae4670"
  },
  {
   "title": "回帰分析の練習問題",
   "unit": null,
   "link": "https://obgynai.com/regression-analysis-practice/",
   "url": "https://app.notion.com/1ce125b44dc980b29261c30122b725ad"
  },
  {
   "title": "データ分析基礎 回帰分析＋演習の手順",
   "unit": "単回帰分析",
   "link": "https://ds.k.kyoto-u.ac.jp/wp-content/uploads/2021/10/slide-04.pdf",
   "url": "https://app.notion.com/1cf125b44dc9806aaaa4e3aad117840b"
  },
  {
   "title": "単回帰分析とは？回帰式の求め方と例題、分散分析の考え方を解説",
   "unit": null,
   "link": "https://qctoranomaki.com/sqc/correlation/simple-regression/",
   "url": "https://app.notion.com/1d1125b44dc980d1b28fd1dc42daaa23"
  },
  {
   "title": "母平均の区間推定（母分散既知）",
   "unit": null,
   "link": "https://bellcurve.jp/statistics/course/9664.html",
   "url": "https://app.notion.com/956e5bd96af84f4a8cb0f8eb10e657d9"
  },
  {
   "title": "母比率の区間推定（未知）",
   "unit": null,
   "link": "https://bellcurve.jp/statistics/course/9687.html",
   "url": "https://app.notion.com/9e85a50fd0574642a0fb8f3cc98c8701"
  }
 ]
};
