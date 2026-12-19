# 見た目のNG — ダサい・AIっぽい・素人っぽいアプリUI

作成日: 2026-10-29
対象: Webアプリ・スマホアプリ・SaaS管理画面・ダッシュボード(素のHTML/CSS/JS+Supabaseで作る家計簿・習慣トラッカー・D3.jsダッシュボード等、および将来の個人事業主向け外販アプリ)

## 0. 位置づけと住み分け

Webサイト(LP・コーポレートサイト)版の調査はすでにある。ここでは重複を書かず、**アプリ特有の話**(データを表示し、毎日繰り返し操作される画面)に絞る。

| 参照先 | 中身 | 本ファイルでの扱い |
|---|---|---|
| [03 AI生成っぽさのパターン集](../../../01_マーケティング/Webサイト・LP/ナレッジ/デザイン/Webデザイン原則/根拠と事例/03_AI生成っぽさのパターン集.md) | 14パターンのチェックリスト(SaaSカードキット=パターン4 等) | 「→ 03 パターンN」で参照のみ |
| [07 ダサいデザインの解剖](../../../01_マーケティング/Webサイト・LP/ナレッジ/デザイン/Webデザイン原則/根拠と事例/07_ダサいデザインの解剖_実例集.md) | ダサさ=4つの欠如(意図・時代・文脈・優先順位)、フラット初期・グラスモーフィズムの古び方 | 定義はそちら。ここではアプリ画面で起きる具体形だけ |
| [08 AI生成サイトっぽさ](../../../01_マーケティング/Webサイト・LP/ナレッジ/デザイン/Webデザイン原則/根拠と事例/08_AI生成サイトっぽさ_実例と最新傾向.md) | Tailwind紫、Inter一択、shadcn顔、偽ダッシュボード、絵文字・ステータスドット・カード入れ子(2-9) | AIっぽくなる構造的原因(分布収束など)はそちら。ここでは「管理画面そのもの」がそうなる話 |
| [10 良し悪し判断フレームワーク](../../../01_マーケティング/Webサイト・LP/ナレッジ/デザイン/Webデザイン原則/根拠と事例/10_良し悪し判断の言語化フレームワーク.md) | 6軸(意図・一貫性・優先順位・文脈・負荷・誠実さ)と言い換えテンプレ | 各パターンの「原理」はこの6軸の番号で書く |

- 空状態・ローディング・エラーの**UX(導線・文言・タイミング)**は別ファイルで扱う。本ファイルでは「作り込みがないと素人っぽく見える」という見た目の印象に限る
- 08の2-7「偽ダッシュボード」はLPのヒーローに置く飾りの話。本ファイルは**本物のダッシュボードが偽物っぽく見えてしまう**話で、向きが逆

### 凡例

- **[一次]** 公式ガイドライン・本人の著作・論文・当事者の発表 / **[二次]** ブログ・記事・要約
- **(未検証)** 一次ソースを確認できないもの、または本ファイル作成時の実務観察
- 実在アプリ・製品について「AIで作った」とは断定しない。公式デモ・テンプレートは「よく使われる雛形の見た目」の標本として扱う
- 年は確認できた範囲で記載。確認できないものは「年未確認」

---

## 1. vibe coding系アプリの「管理画面テンプレ顔」

### 1-1. 左サイドバー+KPIカード4枚+面グラフ+テーブル、の一式

① 実例
- shadcn/ui 公式の Dashboard 例 https://ui.shadcn.com/examples/dashboard (2026-10-29確認)。左サイドバー(「Quick Create」ボタン付き)、上段に「Total Revenue / New Customers / Active Accounts / Growth Rate」の4枚カード、その下に面グラフとデータテーブル[一次: 公式デモ]。**これ自体はよくできた見本**で、問題はこれがほぼ無改変で量産されること
- Vlad Solomakha(Banani)「Vibe designing」(2026-03-20付) https://www.banani.co/blog/vibe-designing — 同じダッシュボードのプロンプトをLovable・Bolt・Base44に与えると「同じ左レールのサイドバー、同じ角丸カードグリッド、同じ bg-indigo-500 の紫アクセント」になる、と述べる[二次・手法やスクショの提示なし]
- Jason Lemkin(SaaStr、2025-11頃と推定) https://www.saastr.com/gemini-3-solves-one-of-the-biggest-headaches-with-vibe-coding-now-your-site-doesnt-have-to-look-like-it-was-vibe-coded/ — 定番の既定値として Lucide アイコン・Inter系書体・紫〜青〜ティールのグラデ・影付き角丸カード・同じボタンの繰り返しを列挙。「modern-looking が規模の中で identical-looking になった」[二次]
- @kiwibreaksme(DEV、4月14日付・年は2026と推定) https://dev.to/kiwibreaksme/your-vibe-coded-app-looks-ugly-heres-the-one-file-fix-4ef0 — 「部品はshadcnでスタックに問題はない」が、余白が呼吸していない・7色のアクセントが張り合う・カードが背景と分離していない・既定の純黒テキスト、が醜さの原因だとする[二次]

② なぜダメと感じるか
- **軸4(文脈)**: 「Total Revenue」「Growth Rate」はB2B SaaSの売上管理の語彙。家計簿や習慣トラッカーにそのまま当てはめると、ユーザーの問い(今月あといくら使える? 今日やった?)と画面の問いがずれる
- **軸3(優先順位)**: 4枚が同じ大きさ・同じ重さ。「一番見てほしい数字」を決めていないことが形に出る(→ 03 パターン4、08 2-3)
- 雛形のままの画面は「中身より先に器を作った」印象を与える。外販アプリでは「このアプリは自分の業務を分かっていない」と受け取られる(未検証・実務観察)

③ 反例・ただし書き
- サイドバー+カード+表は、管理画面として**合理的だから定着した型**。型を使うこと自体はNGではない。NGなのは中身(指標・語彙・優先度)を題材に合わせていないこと
- Banani・SaaStrはいずれも自社ツールや特定モデルの宣伝文脈を含む。「どのツールでも同じになる」は検証された事実ではなく印象論として扱う

④ 自分で作るときの対策
- 画面を作る前に「このユーザーがこの画面を開いて最初に知りたいこと」を1文で書き、それを**1つだけ大きく**表示する。残りは小さく従属させる(例: 家計簿なら「今月の残り予算」を `font-size: 2.5rem` の1枚、他は0.875remの補助行)
- KPIカードの数は「何枚並べられるか」ではなく「毎日見る指標がいくつあるか」で決める。0〜2枚で足りることが多い
- ラベルは題材の言葉に置換する(Revenue→「今月の収入」、Active→「続いている習慣」)
- サイドバーはページが5つ未満ならいらない。上部タブかボトムナビで足りる

### 1-2. 何でもカード化・カードの入れ子・トースト乱発

① 実例
- 「Cards, on cards, on cards」「Status dots」「Emojis everywhere」は Jeff Humble(The Fountain Institute、年未確認・2026推定)https://pages.thefountaininstitute.com/posts/7-tells-that-a-ui-is-ai-generated の7項目に含まれる[二次]。詳細は → 08 2-9
- アプリ特有の形: 設定画面の各行・フォームの各項目・テーブルの各セルまでカードに入る。保存・削除・読み込みのたびに右下へトーストが出る(未検証・実務観察)

② なぜダメと感じるか
- **軸2(一貫性)**: 枠は「ここからここまでが1つのまとまり」という情報。全部に枠があると、まとまりの境界が読めない
- トーストは本来「作業を止めずに知らせる」もの。成功のたびに出ると、本当に知らせたい失敗が埋もれる。ガイド類はトーストを処理完了の短い確認に限定し、重要・持続的な通知や項目単位のエラーには使わないとする[二次: LogRocket https://blog.logrocket.com/ux-design/toast-notifications 年未確認]

③ 反例・ただし書き
- ダッシュボード上の独立したウィジェット(グラフ1つ1つ)はカードで正しい。入れ子が2段を超えたら疑う
- 取り消しが効く削除(「削除しました・元に戻す」)はトーストの正しい使い方

④ 対策
- カードを使うのは「並べ替え・個別に開閉・個別に操作」できる単位だけ。中の区切りは `border-top: 1px solid var(--line)` か余白(`gap: 24px`)で行う
- 角丸を入れ子にするなら内側の半径 = 外側の半径 − padding(Vercel Web Interface Guidelines「Nested radii」 https://vercel.com/design/guidelines 日付記載なし[一次])
- トーストは「非同期で、かつ画面上に結果が見えない処理」だけ。保存したら画面内の値が変わるなら、それがフィードバックなのでトーストは不要

---

## 2. ダッシュボード・データ可視化のNG

### 2-1. チャートジャンク・3Dグラフ・装飾効果

① 実例
- Edward Tufte『The Visual Display of Quantitative Information』(1983)がchartjunkとdata-ink比を提唱。EUのデータ可視化ガイドは、Tufteは非データインクを「within reason(ほどほどに)」除くべきとした、と整理している https://data.europa.eu/apps/data-visualisation-guide/chart-junk-and-data-ink-origins [二次、原著は未確認]
- Kate Moran(NN/g)「Clutter-Free」(2022-02-06) https://www.nngroup.com/articles/clutter-charts/ — 3D・グラデーション・影・テクスチャは情報を足さず値の知覚を歪める、「nobody should ever use 3D designs in their data visualizations」。Excelの既定スタイルはクラッタを足すので避ける。凡例より系列への直接ラベル[一次]
- D3.js・Chart.js等の既定(全グリッド線・凡例・軸)を外さないまま出すと「Excelの初期グラフ」と同じ見た目になる(未検証・実務観察)

② なぜダメと感じるか
- **軸1(意図)**: 立体・影・グラデは「グラフを豪華に見せたい」という作り手側の理由で、読み手の理解には寄与しない
- 3Dは手前の要素が大きく見え、見る角度で同じ量の見え方が変わる。数字を扱うアプリでは**誠実さ(軸6)**の問題にもなる

③ 反例・ただし書き
- Bateman et al.「Useful Junk?」(CHI 2010) https://vis.csail.mit.edu/classes/6.859/readings/pdfs/Bateman-UsefulJunk.pdf — 装飾付きグラフは読み取り精度が劣らず、2〜3週間後の記憶は有意に良かった、という結果。ただし著者自身「すべてのグラフをこの様式にすべきとは言わない」と留保しており、Few が2011年に反論している[一次]。**1回見せて覚えてもらう広報用インフォグラフィック**と、**毎日読むダッシュボード**は分けて考える
- 3Dが本質の題材(地形・分子・空間データ)は別

④ 対策
- D3なら既定の軸をそのまま使わず、`.domain` を消す・目盛り線は `stroke: var(--line); stroke-opacity: .5` で背景化・y軸グリッドは3〜5本に絞る
- 凡例を置かず、線の終端に系列名を直接書く(`text-anchor: start` で右端に配置)
- 影・グラデ・`perspective` はグラフ要素に使わない、と自分のCSSルールに明記しておく

### 2-2. 円グラフ・ドーナツの多用、意味のない多色

① 実例
- Lisa Charlotte Muth(Datawrapper)「What to consider when creating a pie chart」(2018-01-03) https://www.datawrapper.de/blog/pie-charts — 円グラフは値が少数(「five max」)で、25%・50%・75%付近のときに機能する。差の小さい割合を比べさせるなら棒グラフ、5つを超えるなら積み上げ棒[一次]
- Stephen Few『Information Dashboard Design』(O'Reilly、2006)の「13の失敗」に「Introducing meaningless variety(意味のない多様さ)」「Misusing or overusing color(色の誤用・過剰)」が入っている。章タイトルは The Data School の要約 https://www.thedataschool.co.uk/anh-vu/are-you-making-these-13-dashboard-design-mistakes/ および Part 2 で確認[二次、原著未確認]
- 家計簿アプリで支出カテゴリ12色のドーナツ、というのが典型(未検証・実務観察)

② なぜダメと感じるか
- **軸3**: 12色あると「どれが重要か」が色では分からず、凡例との往復が発生する(**軸5: 負荷**)
- 毎回違う種類のグラフを使うと「グラフの読み方を毎回学び直させる」ことになる。Fewの「meaningless variety」はこの指摘

③ 反例・ただし書き
- 「固定費:変動費=7:3」のように2〜3区分の全体比なら円グラフで十分伝わる
- カテゴリ色は「同じカテゴリはアプリ中どこでも同じ色」なら意味を持つ(色=カテゴリIDとして機能)

④ 対策
- 色は「強調1色+グレー階調」から始める。上位3カテゴリだけ色を付け、残りは「その他」にまとめてグレー
- 支出内訳は横棒(降順ソート)を基本にし、円グラフは区分3つ以下のときだけ
- カテゴリ色はCSS変数で一元管理(`--cat-food`, `--cat-rent`…)し、グラフ・バッジ・一覧のアイコンで同じ値を参照する

### 2-3. ゲージ・メーターだらけ、文脈のない数字の羅列

① 実例
- Few の13の失敗の筆頭は「Exceeding the boundaries of a single screen」、続いて「Supplying inadequate context for the data」「Displaying excessive detail or precision」「Choosing a deficient measure」[二次: 前掲要約]
- Few は円形メーター・ゲージの代替として bullet graph を設計した。仕様書に「ダッシュボードでよく使われるメーターやゲージを置き換えるために開発した」、線形なので省スペースで円形メーターより効率的に読める、とある(© Stephen Few 2006–2013、2013-10-10改訂版の転載) https://www.telerik.com/docs/default-source/blogs-docs/bullet_graph_design_spec-pdf [一次の転載]
- 「売上 ¥1,234,567.89」のように小数点以下まで出す、前期比・目標がない裸の数字、が典型(未検証・実務観察)

② なぜダメと感じるか
- ゲージは車の計器盤の比喩で「ダッシュボードっぽさ」を出す記号。面積の割に1つの値しか運ばない(**軸1**)
- 比較対象のない数字は良いのか悪いのか判断できない。「数字が並んでいる=分析している風」という見せかけになる(**軸6**)

③ 反例・ただし書き
- 体重計・速度計のように、ユーザーが現物のメーターで慣れている単一値なら円形表示の直感性はある
- 習慣トラッカーの「連続日数」のような単純な数は、比較なしでも意味がある

④ 対策
- 数字には必ず「比較の相手」(先月・目標・平均)を1つ付ける: `¥82,000 / 予算¥100,000` のように
- 精度は判断に必要な桁まで(万円単位で足りるなら丸める)
- 数字の列は `font-variant-numeric: tabular-nums;` で桁を揃える(Vercel前掲「Tabular numbers for comparisons」[一次])。揃っていない数字列はそれだけで素人っぽい
- 進捗は円形ゲージではなく横棒(bullet graph的に目標線を1本引く)

---

## 3. プラットフォームの作法を無視したUI

### 3-1. iOSとAndroid(Material)の違いを無視する

① 実例
- Apple HIG「Tab bars」(最終更新2026-06-08) https://developer.apple.com/design/human-interface-guidelines/tab-bars — タブバーはナビゲーション用でアクションには使わない、各セクション移動中も表示し続ける、ラベルを付ける、バッジは重要情報だけ、タブを無効化・非表示にしない[一次]
- 戻る操作: iOSは画面内の戻るボタンが主、Androidはシステムの戻る操作がある、という違いの整理[二次: Infinum https://infinum.com/blog/designers-guide-to-mobile-shifting-design-across-platforms/ 年未確認]
- Material 3 のナビゲーションバーの推奨項目数(3〜5)は二次ソースでのみ確認(未検証: m3.material.io はJS描画で本文を取得できず)

② なぜダメと感じるか
- **軸5**: 作法は「ユーザーがすでに覚えている操作」。外すとユーザーに学習コストを払わせる
- タブバーに「+追加」のようなアクションを混ぜる、ラベルなしアイコンだけのタブ、などは「作り手がHIGを読んでいない」サインとして見える(未検証・実務観察)

③ 反例・ただし書き
- Jason Grigsby(Cloud Four、2016-08-10) https://cloudfour.com/thinks/designing-responsive-progressive-web-apps/ — 両OSで同一UIの Tripcase は、どちらの作法にも合わないが迷われず両ストアで高評価。OSごとに作り分けるのは保守コストがかかり「軽々しくやるべきではない」[二次・事例報告]。**作法を全部守るより、一貫した自前の作法を1つ持つ**ほうが現実的な場合がある

④ 対策
- 素のHTML/CSS/JSのWebアプリは「Webアプリとしての作法」を基準にする。ネイティブ風に寄せるなら、下部ナビはラベル付き・5項目以下・常時表示、だけは守る
- 主要アクション(記録する)はタブに混ぜず、画面内の固定ボタンか各画面の上部に置く

### 3-2. Webアプリがネイティブの真似をして中途半端になる

① 実例
- Grigsby(前掲、2016)は、初期のモバイルサイトがネイティブのタブバーやリスト型ナビを真似ていたが、レスポンシブWebが独自の作法を作るにつれて減った、と述べる[二次]
- 2025年の iOS 26「Liquid Glass」発表直後、Infinum の Davor Naumoski(2025-06-12) https://infinum.com/blog/apples-ios-26-liquid-glass-sleek-shiny-and-questionably-accessible/ は自社のベータ検証で一部画面のコントラストが1.5:1程度だったとし、WCAGの4.5:1を下回ると指摘[二次・測定方法の記載なし]
- CSSの `backdrop-filter: blur()` でLiquid Glass風を再現しようとするWebアプリ(未検証・実務観察。特定の事例は未確認)

② なぜダメと感じるか
- ネイティブの見た目はOS側が光・屈折・動き・アクセシビリティ設定(透明度を下げる等)と連動させて成立している。CSSで静止画的に模倣すると、連動部分が抜けて「偽物感」だけ残る(**軸4: 時代と文脈**)
- iOSのスイッチ・Androidのリップルなど、片方のOSの部品を両方に出すと、もう片方のユーザーには異物に見える

③ 反例・ただし書き
- PWAとしてホーム画面に追加される前提なら、`env(safe-area-inset-bottom)` 対応やスクロール時のバウンス抑制など「ネイティブの挙動」に寄せる調整は有益。真似るべきは**挙動**であって**質感**ではない

④ 対策
- すりガラスを使うなら「下に何かが流れている固定ヘッダー」だけに限定し、`@media (prefers-reduced-transparency: reduce)` で不透明背景に切り替える(この media query のブラウザ対応状況は未検証、フォールバックとして最初から不透明に近い `rgba(…, .9)` にしておく)
- フォーム部品はOS標準(`<input type="date">`、`<select>`)を優先。自作するならOS固有の見た目を真似ない

---

## 4. アイコン・タイポ・色のNG

### 4-1. 一貫しないアイコンセット・ラベルなしアイコン

① 実例
- Aurora Harley(NN/g)「Icon Usability」(2014-07-27) https://www.nngroup.com/articles/icon-usability/ — アイコンの意味を思いつくのに5秒以上かかるなら伝わっていない、という「5秒ルール」。ラベルの必要性を説く[一次]
- HIG「Tab bars」は「プラットフォームとの一貫性のため塗りのシンボルを優先」とする[一次: 前掲]
- 絵文字・Lucide(線)・Font Awesome(塗り)・自作SVGが同じ画面に混ざる、線の太さ(1.5px/2px)がバラバラ(未検証・実務観察)。絵文字アイコンは → 08 2-9

② なぜダメと感じるか
- **軸2**: アイコンセットの混在は線幅・角の丸さ・視覚的な重さがずれ、1画面に複数の作者がいるように見える。複数のサンプルコードをつぎはぎした痕跡として読まれる(→ 08 原因7)

③ 反例・ただし書き
- 選択中=塗り、非選択=線、のように**状態で使い分ける**のは一貫性の範囲内

④ 対策
- アイコンは1セットに固定し、`stroke-width` と表示サイズ(16/20/24pxの3段)をCSS変数で決める
- ナビゲーションのアイコンには必ずテキストラベル。アイコンだけのボタンには `aria-label`(Vercel前掲「Icon-only buttons are named」[一次])

### 4-2. アプリアイコン(ホーム画面・favicon)のNG

① 実例
- Apple HIG「App icons」(最終更新2026-10-28) https://developer.apple.com/design/human-interface-guidelines/app-icons [一次]
  - テキストは本質的に必要な場合だけ。「Watch」「Play」「New」のような文言を入れない
  - 写真より図案。極端に細い線と鋭い角は小さいサイズで潰れる
  - 標準UI部品やアプリのスクリーンショットをアイコンにしない
  - ハイライト・影・ベベル・ぼかし・グローはシステムに任せる(自前で入れると静的で、システム効果と干渉する)
  - ダーク・ティント表示でも主要な特徴を保つ

② なぜダメと感じるか
- ホーム画面では他の一流アプリと横並びで比較される。文字入り・写真・自前のテカリは小さいサイズで真っ先に崩れ、「素人が作った」が一目で伝わる(**軸4**)

③ 反例・ただし書き
- HIG自身、アプリ名の頭文字のような短い記号は認識の助けになるとしている

④ 対策
- 1024pxで作り、**32pxと16pxに縮小して判別できるか**を必ず確認(faviconも同じ原稿から)
- 図形2〜3個+単色かシンプルなグラデ背景。`manifest.json` の `icons` に maskable 用の余白付き版も用意する

### 4-3. ダークモード未対応・純黒/純白・ブランド色の乱用

① 実例
- Apple HIG「Dark Mode」(最終更新2024-08-06) https://developer.apple.com/design/human-interface-guidelines/dark-mode — ユーザーはOSの設定をすべてのアプリが尊重すると期待する。アプリ独自の外観設定は避ける(OSの選択に反応しないと壊れていると思われうる)。コントラストは最低4.5:1、小さい文字は7:1を目指す。ハードコードの色を避け、適応する色を使う[一次]
- Material Design(M2)「Dark theme」 https://m2.material.io/design/color/dark-theme.html と Google Codelab https://codelabs.developers.google.com/codelabs/design-material-darktheme — 背景は純黒ではなく #121212。彩度の高い色は暗い背景で「震えて」読みにくいので明るいトーンに寄せる。高さは影ではなく白の重ね(オーバーレイ)で表す。文字は白の87%/60%/38%[一次。M3での扱いは未確認]
- 既定の純黒テキストは「技術的には正しいが美的には間違い」[二次: kiwibreaksme 前掲]

② なぜダメと感じるか
- ダーク未対応のアプリは、夜に開いた瞬間に白く光る。OS全体がダークの中で1つだけ白いと「放置されている」印象(**軸4**)
- 純黒背景+純白文字はコントラストが強すぎ、白い文字がにじんで見える(M2の説明)。逆にライトで #000 文字は硬く、Webの初期スタイルのように見える
- ブランド色をボタン・見出し・リンク・バッジ・グラフすべてに使うと、色が「押せる」「重要」の意味を失う。HIGもタブのバッジは重要情報に限定せよとする(希釈されるため)[一次: Tab bars]

③ 反例・ただし書き
- HIGは没入型メディア鑑賞アプリのように常時ダークが合理的な例外を認めている
- 有機ELでの省電力を優先して純黒を選ぶのは意図のある選択(M2も省電力とのトレードオフとして説明)

④ 対策
- 色は最初から意味トークンで書く: `--bg / --surface / --text / --text-muted / --line / --accent / --danger`。`@media (prefers-color-scheme: dark)` で値だけ差し替え、`:root { color-scheme: light dark; }` を宣言(フォーム部品・スクロールバーも追従。Vercel前掲[一次])
- ライト: 背景 #fafafa 前後・文字 #1a1a1a 前後。ダーク: 背景 #121212 前後・面は1段ずつ明るく・文字は白の87%
- `--accent` を使ってよいのは「主ボタン・選択状態・フォーカス」の3用途だけ、とルール化する。グラフの強調色とは分ける

---

## 5. 時代遅れに見えるUIと、意図的なレトロの区別

### 5-1. 過剰なスキューモーフィズム

① 実例
- iOS 6 までの Notes(罫線入りの黄色い紙)、Newsstand(棚)、Game Center(フェルト)。2013年の iOS 7 でJony Iveが一掃した、という振り返り[二次: Joe Wituschek / iMore 2023-04-19 https://www.imore.com/ios/ios-7/jony-ive-killed-skeuomorphic-design-with-ios-7-ten-years-ago-and-he-was-right-to ]
- 同記事は、初代iPhoneでは現実の物の比喩がタッチ操作の学習を助けたが、デジタル操作に慣れた後は不要になった、と整理する

② なぜダメと感じるか
- 革・紙・木目のテクスチャは「2012年以前」の時代記号として強く結びついている(**軸4: 時代**)。家計簿アプリで手帳の革表紙を描く、はこの典型(未検証・実務観察)

### 5-2. ニューモーフィズム(Soft UI)

① 実例
- 2020年に流行。Creative Bloq「Is Neumorphism really 2020's hottest design trend?」 https://www.creativebloq.com/news/neumorphism (2020、記事タイトルより)は、ボタンとして見分けるのに十分なコントラストがないと指摘。命名がMichal MalewiczかJason Kelleyかは出典間で食い違う[二次]
- Built In https://builtin.com/design-ux/neumorphism-accessibility (年未確認)は、Malewicz自身が「すべてのUI要素に向くわけではない」と述べ、カードには試してもボタンには使わない妥協案を示したと報じる[二次]

② なぜダメと感じるか
- 背景と同色の凹凸で形を作るので、押せるもの/押せないもの、押下中/通常の区別が影の微差に依存する。NN/g が扁平すぎるUIについて指摘した「クリックできるかの手がかりが弱いと、ユーザーは探るようにホバー・クリックし効率が落ちる」(Kate Moran「Long-Term Exposure to Flat Design」2015-11-08 https://www.nngroup.com/articles/flat-design-long-exposure/ [一次])と同じ構造の問題が、立体側で起きる
- フラット初期の問題そのものは → 07 4-1、グラスモーフィズムは → 07 4-4

### 5-3. 意図的なレトロ表現との区別

③ 反例・ただし書き(5章共通)
- ピクセルフォント・Win95風・Y2K風のUIを、ゲーム・音楽・趣味系アプリが**世界観として**選ぶのは成立する。判定は07の「4つの欠如」のうち**意図**と**文脈**で行う
- 区別の目安: (a) 様式が全画面で一貫している、(b) 操作の手がかり(押せる/押せない)は現代の水準で保たれている、(c) 題材と様式の結びつきを1文で説明できる。3つ揃えば「レトロ表現」、どれか欠ければ「古い」

④ 対策
- テクスチャ・凹凸を使うなら装飾領域(ヘッダー画像・空状態のイラスト)だけ。操作部品(ボタン・入力欄)は塗り+十分なコントラストで明確に
- ボタンの境界と背景のコントラストは 3:1 以上を目安にする(WCAG 2.x の非テキストコントラスト基準。原文は未確認のため数値の扱いは自分で再確認)

---

## 6. 空状態・ローディング・エラー画面の「作り込みのなさ」(見た目の印象のみ)

① 実例
- Kate Kaplan(NN/g)「Designing Empty States in Complex Applications: 3 Guidelines」(2021-09-19) https://www.nngroup.com/articles/empty-state-interface-design/ — 完全に空の状態は、システムが動いているのか、読み込み中か、エラーか、フィルタを間違えたのか、ユーザーを混乱させる。読み込み中に「No records」を出すのも誤解を生む[一次]
- Samhita Tankala(NN/g)「Skeleton Screens 101」(2023-06-04公開、2026-09-02再レビュー) https://www.nngroup.com/articles/skeleton-screens/ — 1秒未満なら表示不要、2〜10秒はスピナーかスケルトン、10秒超はプログレスバーと所要時間。ヘッダー・フッター・背景だけの枠表示型スケルトンは「壊れている」と思われうる[一次]
- 見た目に出るサイン(未検証・実務観察): 空のテーブルにヘッダー行だけ残る、グラフ領域が0の軸だけ描かれる、`undefined`/`NaN`/`null` が表示される、読み込みの瞬間にレイアウトがガタッとずれる、エラーがブラウザの `alert()` で出る

② なぜダメと感じるか
- **軸1**: 作り手が「データが揃った状態」しか想定していないことが露呈する。ユーザーが最初に見るのはまさに空の状態なので、第一印象が「未完成」になる
- Vercel前掲は「All states designed(空・少ない・多い・エラーの全状態)」「Stable skeletons(最終内容と一致させてずれない)」を挙げる[一次]

③ 反例・ただし書き
- 自分専用の練習アプリなら優先度は低い。外販する段階では必須(第一印象=空状態)

④ 対策
- コンポーネントごとに `data-state="loading|empty|error|ready"` を持たせ、CSSで各状態の見た目を用意する
- スケルトンは実際の行の高さ・列幅と同じ寸法で作る(`min-height` を揃え、レイアウトのずれを防ぐ)
- 数値の表示関数を1つにまとめ、`null` や `NaN` は「—」に変換してから描画する
- `alert()` を使わず、画面内のエラー表示領域を用意する(詳細な文言・導線は別ファイル)

---

## 7. まとめ — 判定チェックリスト(15問)

自分のアプリ画面をスクショし、1問ずつ Yes/No で答える。No が多い領域から直す。

**構成・優先順位**
1. この画面で一番大事な数字(情報)が、一番大きく表示されているか
2. KPIカードの指標名は、題材の言葉(Revenue等の雛形語彙ではなく)になっているか
3. カードの入れ子は2段以内か。枠なしで区切れる所に枠を使っていないか
4. トーストは「画面上で結果が見えない非同期処理」だけに出ているか

**データ表示**
5. 3D・影・グラデーションをグラフに使っていないか
6. 円グラフの区分は3つ以下か(それ以上は横棒になっているか)
7. 色付きの系列・カテゴリは5色以内で、同じカテゴリはアプリ中どこでも同じ色か
8. 主要な数字に比較対象(目標・先月・平均)が付いているか
9. 数字の列は `tabular-nums` で桁が揃い、不要な小数がないか

**作法・部品**
10. 下部ナビ/タブはラベル付き・5項目以下で、アクションが混ざっていないか
11. アイコンは1セット・同じ線幅で統一され、ナビにはテキストラベルがあるか
12. アプリアイコン/faviconは32px・16pxに縮めても判別でき、文字・写真・自前のテカリがないか

**色・時代性**
13. OSのダークモードに追従し、純黒背景+純白文字/純黒テキストを避けているか
14. アクセント色の用途が3つ以内に限定され、押せる部品は背景と明確に区別できるか(ニューモーフィズム的な同色凹凸になっていないか)

**状態**
15. データ0件・読み込み中・エラーの3状態を、実際に表示させて見たか(`undefined`・空の軸・レイアウトのずれが出ないか)

判定後の言語化(クライアント・上司への伝え方)は → 10 の6章テンプレートを使う。

---

## 8. 出典一覧

### 一次ソース
- Apple HIG「App icons」(最終更新2026-10-28) https://developer.apple.com/design/human-interface-guidelines/app-icons
- Apple HIG「Dark Mode」(最終更新2024-08-06) https://developer.apple.com/design/human-interface-guidelines/dark-mode
- Apple HIG「Tab bars」(最終更新2026-06-08) https://developer.apple.com/design/human-interface-guidelines/tab-bars
- Material Design 2「Dark theme」 https://m2.material.io/design/color/dark-theme.html (年未確認)/ Google Codelab「Design a dark theme with Material and Figma」 https://codelabs.developers.google.com/codelabs/design-material-darktheme (年未確認)
- NN/g: Kate Moran「Long-Term Exposure to Flat Design」(2015-11-08) https://www.nngroup.com/articles/flat-design-long-exposure/ / Aurora Harley「Icon Usability」(2014-07-27) https://www.nngroup.com/articles/icon-usability/ / Kate Kaplan「Designing Empty States in Complex Applications」(2021-09-19) https://www.nngroup.com/articles/empty-state-interface-design/ / Kate Moran「Clutter-Free」(2022-02-06) https://www.nngroup.com/articles/clutter-charts/ / Samhita Tankala「Skeleton Screens 101」(2023-06-04) https://www.nngroup.com/articles/skeleton-screens/
- Lisa Charlotte Muth / Datawrapper(2018-01-03) https://www.datawrapper.de/blog/pie-charts
- Bateman et al.「Useful Junk?」CHI 2010 https://vis.csail.mit.edu/classes/6.859/readings/pdfs/Bateman-UsefulJunk.pdf
- Stephen Few「Bullet Graph Design Specification」(2013-10-10改訂、Telerik転載) https://www.telerik.com/docs/default-source/blogs-docs/bullet_graph_design_spec-pdf
- Vercel「Web Interface Guidelines」(日付記載なし、2026-10-29取得) https://vercel.com/design/guidelines
- shadcn/ui Dashboard 例(2026-10-29確認) https://ui.shadcn.com/examples/dashboard

### 二次ソース
- Vlad Solomakha / Banani(2026-03-20) https://www.banani.co/blog/vibe-designing
- Jason Lemkin / SaaStr(2025-11頃推定) https://www.saastr.com/gemini-3-solves-one-of-the-biggest-headaches-with-vibe-coding-now-your-site-doesnt-have-to-look-like-it-was-vibe-coded/
- @kiwibreaksme / DEV(2026推定) https://dev.to/kiwibreaksme/your-vibe-coded-app-looks-ugly-heres-the-one-file-fix-4ef0
- Jeff Humble / The Fountain Institute(年未確認) https://pages.thefountaininstitute.com/posts/7-tells-that-a-ui-is-ai-generated
- Anh Vu / The Data School(Few 13の失敗の要約、年未確認) https://www.thedataschool.co.uk/anh-vu/are-you-making-these-13-dashboard-design-mistakes/ ・ https://www.thedataschool.co.uk/anh-vu/are-you-making-these-13-dashboard-design-mistakes-part-2
- data.europa.eu「Chart junk and data ink: origins」(年未確認) https://data.europa.eu/apps/data-visualisation-guide/chart-junk-and-data-ink-origins
- Jason Grigsby / Cloud Four(2016-08-10) https://cloudfour.com/thinks/designing-responsive-progressive-web-apps/
- Infinum「The Designer's Guide to Mobile」(年未確認) https://infinum.com/blog/designers-guide-to-mobile-shifting-design-across-platforms/
- Davor Naumoski / Infinum(2025-06-12) https://infinum.com/blog/apples-ios-26-liquid-glass-sleek-shiny-and-questionably-accessible/
- Joe Wituschek / iMore(2023-04-19) https://www.imore.com/ios/ios-7/jony-ive-killed-skeuomorphic-design-with-ios-7-ten-years-ago-and-he-was-right-to
- Creative Bloq(2020) https://www.creativebloq.com/news/neumorphism / Built In(年未確認) https://builtin.com/design-ux/neumorphism-accessibility
- LogRocket「Toast notifications」(年未確認) https://blog.logrocket.com/ux-design/toast-notifications

---

## 9. 未検証項目

- Tufte『The Visual Display of Quantitative Information』原著のchartjunk定義の原文・「within reason」の正確な文脈(二次の要約のみ)
- Few『Information Dashboard Design』原著の13項目の原文、ゲージ批判の具体的記述(要約と bullet graph 仕様書のみ確認)
- Material 3 での暗色背景の推奨値(#121212 はM2の値)、M3ナビゲーションバーの推奨項目数3〜5(m3.material.io が取得できず)
- Infinum の Liquid Glass コントラスト1.5:1 の測定方法(記事に記載なし)、iOS 26.1 以降の「Tinted」設定の正式リリース状況
- `prefers-reduced-transparency` のブラウザ対応状況、WCAG 2.x 非テキストコントラスト3:1の原文
- 「どのAIツールでも同じダッシュボードになる」(Banani)の再現性。スクショ・手法の開示なし
- ニューモーフィズムの命名者(Malewicz / Jason Kelley)
- 各DEV記事・The Fountain Institute・Built In・Infinum(Guide)・LogRocket の正確な公開年
- 実務観察として書いたもの: KPIカード雛形語彙の流用、12色ドーナツ、アイコンセット混在、Liquid Glass風CSS模倣、家計簿の革表紙、`undefined` 表示等の空状態のサイン、タブバーへのアクション混在

---

関連: Webサイト側の判断軸は [10_良し悪し判断の言語化フレームワーク.md](../../../01_マーケティング/Webサイト・LP/ナレッジ/デザイン/Webデザイン原則/根拠と事例/10_良し悪し判断の言語化フレームワーク.md)。UX面(空状態の導線・エラー文言・ローディングのタイミング)は同フォルダの別ファイルで扱う。
