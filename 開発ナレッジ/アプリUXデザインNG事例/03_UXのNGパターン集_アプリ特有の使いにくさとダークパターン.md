# UXのNGパターン集: アプリ特有の使いにくさとダークパターン

作成日: 2026-10-29

## 0. このファイルの位置づけ

素のHTML/CSS/JS+Supabaseで作る練習用Webアプリと、将来の個人事業主向けアプリ外販を念頭に、**アプリ特有の**UXのNGパターンを11分類で整理する。目的は「なんとなく使いにくい」を言葉にして、作る前・レビューする前に判定できるようにすること。

- ダークパターンの一般論(18類型)、日本の特商法・景表法、消費者庁の実態調査、WCAGのコントラスト・24px/44pxの話、Web/LPのポップアップ・フォーム離脱は [Web版: ユーザーにとって醜いデザイン](../../../01_マーケティング/Webサイト・LP/ナレッジ/デザイン/Webデザイン原則/根拠と事例/09_ユーザーにとって醜いデザイン_UXとダークパターン.md) で扱い済み。ここでは繰り返さない
- Web版との違い: LPは「1回来て、読んで、申し込む」。アプリは「**毎日開いて、データを入れて、溜まっていく**」。だからアプリの醜さは、初回(オンボーディング・権限)、継続(通知・ナビ・状態)、出口(解約・削除・エクスポート)の3局面で現れる
- 自分の作るものはネイティブアプリではなくWebアプリ(PWA含む)だが、Apple/Googleのガイドラインはユーザーが「アプリとはこう振る舞うもの」と学習した期待値そのものなので、基準として使う。ストア審査に出さない場合でも、外販時に比較されるのはネイティブアプリ

### 各パターンの書き方

①実例(出典URL・年) ②なぜ醜いか(原理・データ) ③反例・ただし書き ④自分で作るときの対策(Webアプリでの具体的な実装)。数値・条番号は一次ソースで確認したもののみ載せ、確認できなかったものは「(未検証)」と書いた。

### 全体像

| # | 分類 | 局面 | いちばん効く一次ソース |
|---|---|---|---|
| 1 | オンボーディング | 初回 | NN/g(チュートリアル実験)、Apple HIG Onboarding |
| 2 | 権限リクエスト | 初回 | Apple HIG Privacy、App Store Review 5.1.1/5.1.2、Android 13通知権限 |
| 3 | 通知 | 継続 | NN/g「Five Mistakes」、App Store Review 4.5.4、HIG Managing notifications |
| 4 | ペイウォール・サブスク | 初回〜出口 | App Store Review 3.1.2、Google Play Subscriptionsポリシー、Di Geronimo et al. 2020 |
| 5 | ナビゲーション | 継続 | NN/g(ハンバーガー)、HIG Tab bars、Android Layout and nav patterns |
| 6 | 状態の設計 | 継続 | NN/g(空状態・スケルトン・確認ダイアログ)、HIG Loading |
| 7 | 入力 | 継続 | Baymard(インラインバリデーション)、NN/g(エラー)、MDN |
| 8 | アクセシビリティ | 全局面 | HIG Accessibility、Google(48dp) |
| 9 | 体感パフォーマンス | 継続 | NN/g(応答時間)、web.dev(INP/CLS) |
| 10 | 広告 | 継続 | Google Play Adsポリシー、App Store Review 2.5.18 |
| 11 | データの扱い | 出口 | App Store Review 5.1.1(v)、Google Play アカウント削除要件、GDPR 20条 |

---

## 1. オンボーディング

### 1-1. 長いチュートリアル・カルーセル型の説明(deck-of-cards)

① **実例**: 起動直後に3〜5枚のスワイプ式説明カード(「記録できます」「グラフで見られます」「通知でお知らせ」)を出し、最後に「はじめる」ボタンを置く型。NN/gはこの型を「deck-of-cards tutorial」と呼び、iPhoneアプリ4本(Movesum、Brainsparker、LaunchCenter Pro、Sketch.Book)で70人の定量テストを行った。結果、チュートリアルを読んだ群のタスク成功率91%、読み飛ばした群94%で**有意差なし**(p=0.443)。主観的難易度(SEQ、7段階で高いほど易しい)は読んだ群4.92、飛ばした群5.49で、**読んだ群の方が有意に「難しい」と感じた**(p=0.047)。出典: [NN/g「Mobile Tutorials: Wasted Effort or Efficiency Boost?」Alita Kendrick](https://www.nngroup.com/articles/mobile-tutorials/)(2020)
② **なぜ醜いか**: 使う前に説明しても覚えられない。しかも説明があることで「このアプリは複雑なんだ」という印象を与えてしまう、というのがNN/gの解釈。タスク時間はチュートリアルの閲覧時間を除いても差がなく、閲覧時間の分だけ利用者の負担が純増している。Apple HIGも「できれば体験するだけで分かるのが理想、必要ならオンボーディングは速く・楽しく・任意に」「操作して学ばせる」「単一のフローより、文脈に応じたヒントの集合を検討する」としている。出典: [Apple HIG「Onboarding」](https://developer.apple.com/design/human-interface-guidelines/onboarding)(2024年6月改訂)
③ **ただし書き**: NN/gも、複雑な業務アプリでは利用者がチュートリアルを期待することがあると認めている。また実験はiOSアプリ4本のみ。個人事業主向けの帳簿・請求書アプリのように**業務知識そのものの説明**(「仕訳とは」等)が要る場合は、UI説明と分けて扱う
④ **対策**:
- 起動直後はカード型説明を出さず、いきなり本体画面を出す。最初の画面は「空状態」(6-1)で、そこに次の一手を書く
- 説明は使う場所の近くに出す。HTMLの `popover` 属性 + `<button popovertarget="tip-graph">?</button>` で、押したときだけ開く文脈ヘルプにする(自動で開かない)
- どうしても入れるなら「スキップ」を1枚目から表示し、スキップしたら2回目以降は出さない(HIGの指示どおり)。`localStorage` の `onboarded=1` で判定し、設定画面に「使い方をもう一度見る」を置く

### 1-2. 価値を見せる前の強制サインアップ(ログインウォール)

① **実例**: 起動直後に「アカウントを作成」と「ログイン」しかない画面。NN/gは、ログイン・登録を先に求める画面を「login wall」と呼び、利用者は価値が判断できない段階でアカウントを求められると**価値が低いと見なして去る**、と指摘している。出典: [NN/g「Login Walls Stop Users in Their Tracks」Raluca Budiu](https://www.nngroup.com/articles/login-walls/)(2014)。App Store Review Guidelines 5.1.1(v)も「アカウントベースの重要な機能がないなら、ログインなしで使えるようにすること」と書いている。出典: [App Store Review Guidelines 5.1.1(v)](https://developer.apple.com/app-store/review/guidelines/)(2026年10月閲覧)
② **なぜ醜いか**: パスワード作成・メール確認という高い操作コストを、得られるものが分からないうちに払わせている。HIGも「評価や購入を求める前に体験させる」としている(Onboarding)
③ **ただし書き**: メール・銀行・会計のように**個人データが前提のアプリ**はログイン必須でよい(NN/gも例外として挙げている)。個人事業主向け業務アプリは多くがこちら側。その場合でも「デモデータで触れる」「ゲストで始めて後から登録」の逃げ道を作る価値はある
④ **対策**:
- Supabaseの匿名サインイン(`supabase.auth.signInAnonymously()`)でまず使わせ、データを保存したくなった時点で `updateUser({ email })` で本登録に昇格させる(匿名ユーザーにもRLSが効くようポリシーを書く。匿名サインインの濫用対策にCAPTCHA等を検討=(未検証: 推奨設定の詳細はSupabase公式で要確認))
- ログイン画面に「登録すると何ができるか」を1行で書く
- パスワードレス(マジックリンク/OTP)を選択肢に入れる

---

## 2. 権限リクエスト

### 2-1. 起動直後の一斉要求

① **実例**: 起動した瞬間に通知→位置情報→カメラの許可ダイアログが連続で出る。Di Geronimoらの調査では、Android人気アプリ240本のうち**55%が何らかの形で利用者を中断させていた**(権限要求・評価依頼・広告)。出典: [Di Geronimo et al.「UI Dark Patterns and Where to Find Them」CHI 2020](https://fpalomba.github.io/pdf/Conferencs/C45.pdf)(2020)
② **なぜ醜いか**: Apple HIGは「機能が要るデータより多くを、または利用者が機能に興味を示す前に求めると、信頼を損なう」「アプリの動作に必須でない限り起動時に許可を求めない」と明記している。Android 13以降は通知自体が新規インストール時に**既定でオフ**になり(`POST_NOTIFICATIONS` 実行時権限)、Googleも「ベルを押した・注文を確定した等、オプトインする理由ができてから求める」よう推奨している。出典: [Apple HIG「Privacy」](https://developer.apple.com/design/human-interface-guidelines/privacy)(2023年6月改訂)、[Android Developers「Notification runtime permission」](https://developer.android.com/develop/ui/views/notifications/notification-permission)(2026年10月更新)
   Webでも同じ。Chromeは2020年(Chrome 80)から、通知許可の承諾率が極端に低いサイトのダイアログを「静かなUI」(ベルに斜線のアイコン)に格下げし、Chrome 84では「通知を許可しないとコンテンツを見せない」「誤解を招く事前プロンプト」を使うサイトも対象にすると発表した。出典: [Chromium Blog「Introducing quieter permission UI for notifications」](https://blog.chromium.org/2020/01/introducing-quieter-permission-ui-for.html)(2020)。現行Chromeの判定基準は(未検証)
③ **ただし書き**: HIGは、地図アプリの位置情報のように**理由が自明で、ないと動かない**ものは起動時でも可としている。また2024年改訂のHIG Onboardingは、機能に必須の権限ならオンボーディング中に理由とともに求めるのもよいとしている
④ **対策**:
- `Notification.requestPermission()` / `navigator.geolocation.getCurrentPosition()` / `getUserMedia()` は**ページ読み込み時に呼ばない**。必ずボタンの `click` ハンドラの中で呼ぶ。iOS/iPadOS 16.4以降のWeb Pushはホーム画面に追加したWebアプリでのみ使え、許可要求は利用者の直接操作(購読ボタンを押す等)への応答としてのみ可能。出典: [WebKit「Web Push for Web Apps on iOS and iPadOS」](https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/)(2023)
- `navigator.permissions.query({name:'notifications'})` で状態を見て、`denied` なら再要求せず「ブラウザの設定から変更できます」という案内に切り替える(拒否後に何度も聞くのはしつこい繰り返し=nagging)
- 位置情報を断られたら住所の手入力で代替する(App Store Review 5.1.1(iv)「同意しない利用者には可能な限り代替手段を」)

### 2-2. 事前説明(プライミング)画面の作法違反

① **実例**: システムの許可ダイアログの前に、自前の「通知を許可して特典を受け取ろう!」画面を出し、ボタンを「許可する」にする。Apple HIGは、システムダイアログの前に出す独自画面について明確な禁止事項を挙げている。出典: [Apple HIG「Privacy」](https://developer.apple.com/design/human-interface-guidelines/privacy)(2023)
② **なぜ醜いか**: HIGの規定は次のとおり。
- ボタンは**1つだけ**にし、それがシステムダイアログを開くことを明確にする。「許可(Allow)」に似た文言は使わず「続ける」「次へ」にする(事前画面では何も許可していないため。似た文言・重さのボタンは、直後のシステムの「許可」を誤って押させる)
- 法的同意に必要な場合を除き、追加の操作を置かない。「閉じる」「キャンセル」でシステムダイアログを見ずに抜ける道も作らない
- トラッキング(ATT)については、**特典の提供**、**許可要求に見える画面**、**ダイアログの画像の表示**、**ダイアログ背後の画面への注釈(矢印で「許可」を指す等)**は審査でリジェクトされる例として明示。トラッキングを許可するまで機能を制限することも不可
   App Store Review Guidelines 5.1.2(i)も、ATTでの明示的許可を求め、「通知・位置情報・トラッキングなどのシステム機能を有効にしないと機能・コンテンツ・報酬が得られない」設計を禁じている。出典: [App Store Review Guidelines 5.1.2(i)](https://developer.apple.com/app-store/review/guidelines/)(2026年10月閲覧)
③ **ただし書き**: 事前説明そのものは推奨側。HIGも「追加の説明が不可欠なら独自画面を出してよい」としている。NGは**説明ではなく誘導**になったとき
④ **対策**:
- 事前画面は `<dialog>` で作り、本文に「何の通知が・どのくらいの頻度で来るか」(例:「請求書の支払期日の前日に1通だけ」)を書き、ボタンは「次へ」1つ。押したら `requestPermission()` を呼ぶ
- Webはストア審査がないぶん、この規律を自分で課す必要がある。Webでは「あとで」ボタンを置くのは許容してよい(HIGの「閉じる道を作らない」は、システムダイアログを必ず見せるためのiOS向けルール。Webでは拒否されると再要求できないので、事前画面で「あとで」を選べる方が `denied` を避けられる、という逆の事情がある=設計判断)

---

## 3. 通知

① **実例**: NN/gは通知設計の5つの失敗として、(1)初回起動時に許可を求める (2)何が届くか説明しない (3)短時間にまとめて送る (4)利用者に関係ない内容(Venmoの他人の送金通知)(5)オフにしにくい(端末の設定に行かせる)を挙げた。平均的な利用者は1日56件の通知を受け取っていたという研究(Telefonica Research、Pielot 2018)も引用している。出典: [NN/g「Five Mistakes in Designing Mobile Push Notifications」Alita Kendrick](https://www.nngroup.com/articles/push-notification/)(2018)
② **なぜ醜いか**:
- **マーケ通知とトランザクション通知の混在**: NN/gは、トランザクション通知を「注文済みのものや継続中の関係(配送・規約変更等)」、マーケ通知を「購入や利用を促すもの」と区別し、通知は「会社ではなく利用者に直接利益がある情報」に限るべきとしている。出典: [NN/g「Transactional Notifications」Feifei Liu](https://www.nngroup.com/articles/transactional-notifications/)(2022)。混ぜると、利用者は宣伝を止めるために大事な通知(支払期日など)ごと切る
- **規約上の扱い**: App Store Review 4.5.4は、プッシュ通知を「アプリの動作に必須にしてはならない」「明示的なオプトインなしに販促・ダイレクトマーケティングに使ってはならない」「アプリ内にオプトアウト手段を用意すること」と定める。HIGは、マーケ通知に「Time Sensitive」(集中モードを突破する中断レベル)を**絶対に使わない**こと、アプリ内の設定画面で選択を変えられるようにすることを求めている。出典: [App Store Review Guidelines 4.5.4](https://developer.apple.com/app-store/review/guidelines/)(2026年10月閲覧)、[Apple HIG「Managing notifications」](https://developer.apple.com/design/human-interface-guidelines/managing-notifications)
- **緊急度の詐称**: HIGは「低優先度の情報で高い緊急度を使って割り込まれたと感じさせない」ことが信頼の条件としている
③ **ただし書き**: 通知はリテンションの主要手段で、ゼロにすべきものではない。NN/gも関連性のある通知(Redditのフォロー中コミュニティの話題)は良い例としている。Localytics 2015年調査の「半数以上が通知を邪魔と感じる」「通知を切る/アンインストールの理由」系の数字は二次引用が多く、一次調査の設計を確認できなかった(未検証)
④ **対策**:
- 通知を**種類別のトグル**で設計する。Supabaseに `notification_prefs(user_id, kind, enabled)` テーブルを作り、`kind` は `transaction`(支払期日・予約変更)/`reminder`(記録の催促)/`marketing`(新機能・キャンペーン)に分ける。`marketing` の既定値は `false`
- 送信側は `kind` を必ず付け、`enabled=false` なら送らない(Edge Function側でチェック)
- 同じ種類は束ねる(「未入力の日が3日あります」を1通に)。送信頻度の上限を `kind` ごとに持つ
- アプリ内の設定画面に通知設定を置く(端末やブラウザの設定に行かせない)。Web Pushの購読解除は `PushSubscription.unsubscribe()` をボタン1つで呼べるようにする

---

## 4. ペイウォール・サブスク

### 4-1. 無料トライアルの自動課金を分かりにくくする

① **実例**: 「7日間無料で始める」を大きく出し、トライアル後に年額が自動課金されることを小さく薄く書く。Google Playのサブスクポリシーは違反例として、**年額プランを月額換算で最も目立たせる表示**、**トライアル後に有料へ自動移行することを明確に説明しないオファー**、**読みにくく「無料」と誤解させる料金表示**、閉じる手段がない画面、**誤って購読させる多段の購入フロー**、アカウント設定に解約リンクがないこと、を挙げている。出典: [Google Play Console Help「Subscriptions」](https://support.google.com/googleplay/android-developer/answer/9900533)(2026年10月閲覧)
   App Store Review 3.1.2(c)は「購読を求める前に、その価格で何が得られるかを明確に説明すること」、3.1.2(a)は自動更新サブスクに「継続的な価値」と7日以上の期間を求め、虚偽の口実で購読させる・おとり商法は削除対象としている。出典: [App Store Review Guidelines 3.1.2](https://developer.apple.com/app-store/review/guidelines/)(2026年10月閲覧)
② **なぜ醜いか**: 利用者は「無料」を見て判断し、課金条件は見ていない。Di Geronimoらの240アプリ調査では、95%のアプリに1つ以上のダークパターンがあり、平均7.4個/アプリ、49%のアプリが7個以上を含んでいた。最多は「しつこい繰り返し(Nagging)」、次いで「偽りの階層(False Hierarchy)」(61%のアプリ)、「事前選択(Preselection)」(60%)。589人のオンライン実験では、ダークパターンを含むアプリの動画を見せても**55%が気づかず**、20%が不明、25%が気づいた(そのうち実際のダークパターンと一致すると答えたのは24%)。出典: [Di Geronimo, Braz, Fregnan, Palomba, Bacchelli「UI Dark Patterns and Where to Find Them: A Study on Mobile Applications and User Perception」CHI 2020](https://fpalomba.github.io/pdf/Conferencs/C45.pdf)(2020)。著者自身、240本が数百万本を統計的に代表するとは限らないと認めている(CACM報道経由、[CACM](https://cacm.acm.org/news/a-vector-for-skulduggery))
③ **ただし書き**: 無料トライアル自体は双方に合理的。Google Playも明示すれば可としている。日本の最終確認画面の表示義務(特商法12条の6)はWeb版8章参照
④ **対策**:
- 申込みボタンの**直上**に「今日は0円。11月5日に年額12,000円が自動で課金されます。それまでに解約すれば請求されません」と**日付入り**で書く(相対的な「7日後」より具体日付)。文字サイズはボタンと同じ階層、薄いグレーにしない
- 年額は年額で表示し、月額換算は補足に回す
- トライアル終了の前日に、トランザクション通知(3章の `transaction`)で知らせる
- Stripe等の決済を使う場合も同じ原則。トライアル→自動課金の設定と表示文言を同じファイルで管理し、ずれないようにする

### 4-2. 解約導線を隠す

① **実例**: 登録はアプリ内でワンタップなのに、解約は「Webサイトにログイン→ヘルプ→問い合わせ」。Google Playは「アプリ内で使いやすいオンラインの解約手段」を求め、アカウント設定からGoogle Playの定期購入センターへのリンクか、自社の解約手続きへの直接アクセスを置くよう定めている(前掲)。Amazon Primeの解約妨害事件(FTC、2025年に計25億ドルで和解)はWeb版4-1参照
② **なぜ醜いか**: 入口と出口の非対称。アプリでは「アプリを消せば解約できた」と誤解する人もいるため、解約導線を隠すと請求が続いて信頼が一気に崩れる
③ **ただし書き**: 解約時に1回だけ「一時停止」「下位プラン」を提示するのは可(Web版4-1の境界線)
④ **対策**: 設定→「プランと支払い」→「解約」を3タップ以内に置く。解約ボタンと「続ける」ボタンは同じ見た目の重さにする(偽りの階層を作らない)。解約後も期間満了まで使えること、次回請求がないことを画面とメールで確認させる

### 4-3. ハードペイウォール

① **実例**: インストール直後、何も触らせずに全画面の課金画面を出す(閉じるボタンが数秒後に薄く出る)。Google Playは閉じる手段がないことを違反例に挙げ(前掲)、HIG Onboardingは「購入を求める前に体験させる方が好意的に受け取られやすい」としている
② **なぜ醜いか**: 1-2のログインウォールと同じ構造に、お金が乗っている。閉じるボタンを遅らせる・薄くするのは視覚的妨害
③ **ただし書き**: ハードペイウォールの方が収益が高いという業界データ(RevenueCat等)はあるが、母集団・定義が各社独自で一次検証できなかった(未検証)。中身が明確な業務ツールで、ストア説明・LPで価格を先に見せているなら、起動時ペイウォールは「驚き」にならない
④ **対策**: 個人事業主向けなら「件数制限つき無料」(請求書3件まで等)のフリーミアムにし、制限に達した瞬間に課金画面を出す。課金画面の閉じるボタンは最初から44px以上で表示する

---

## 5. ナビゲーション

### 5-1. ハンバーガーメニューで主要機能を隠す

① **実例**: NN/gの179人・6サイトの調査で、ナビを隠すと**利用率が下がった**: PCでは隠す27%/見せる48%/併用50%、スマホでは隠す57%/併用86%。コンテンツの発見性は隠すと20%以上低下、タスク時間はPCで39%以上、スマホで15%遅く、主観的難易度も上がった。出典: [NN/g「Hamburger Menus and Hidden Navigation Hurt UX Metrics」Kara Pernice, Raluca Budiu](https://www.nngroup.com/articles/hamburger-menus/)(2016)
② **なぜ醜いか**: 隠れたものは存在に気づかれない。メニューを開く1手が増え、小さいアイコンは押し間違えやすい。NN/gの推奨は、スマホで最上位の項目が4つ以下なら見せる、それ以上なら一部を隠しつつ重要な内容へのページ内リンクを足す
③ **ただし書き**: 2015年12月の調査で、ハンバーガーアイコンの認知度が上がった現在では差が縮んでいる可能性がある(未検証)。設定・ヘルプ・利用規約のような**低頻度の項目**を隠すのは問題ない
④ **対策**: 主要3〜5画面は画面下部の固定タブバーにする(`<nav aria-label="メイン">` + `position: fixed; bottom: 0; padding-bottom: env(safe-area-inset-bottom)`、`<meta name="viewport" content="..., viewport-fit=cover">` を併用)。現在地のタブには `aria-current="page"` を付け、色だけでなく形(下線・塗り)でも区別する

### 5-2. タブバーの項目過多・不安定なタブ

① **実例**: タブバーに6〜7項目を詰める、「その他」タブに重要機能を逃がす、データがないときにタブを消す。Android公式ガイドは「ナビゲーションバーは同一階層の3〜5個の行き先」、ドロワーは5個超も置けるが、小さい画面では上部に手を伸ばす必要がありバーほど理想的ではない、としている。出典: [Android Developers「Layout and navigation patterns」](https://developer.android.com/design/ui/mobile/guides/layout-and-content/layout-and-nav-patterns)(2026年10月更新)。Apple HIGは「オーバーフロー(Moreタブ)を避ける」「内容がなくてもタブを無効化・非表示にしない。空なら理由を説明する」「バッジは重要な情報だけに」「既定は5個以下」としている。出典: [Apple HIG「Tab bars」](https://developer.apple.com/design/human-interface-guidelines/tab-bars)
② **なぜ醜いか**: 6個以上はラベルが読めないほど狭くなる。タブが出たり消えたりすると、利用者は場所の記憶(空間記憶)を使えなくなる
③ **ただし書き**: Material 3の公式サイト(m3.material.io)の該当ページはJSで描画されるため本文を取得できず、Material 3本体の数値はAndroid公式ガイド経由で確認した。SAPのMaterial 3準拠ガイドは2〜5個としており、最小数は資料で揺れる
④ **対策**: タブは最大5個。「請求書」「取引先」「レポート」「設定」のように名詞で。空のときもタブは残し、中身を空状態(6-1)にする。バッジは未対応の支払期日など行動が要るものだけ

### 5-3. 戻る操作の不整合・ジェスチャー依存の隠れた操作

① **実例**: SPAでモーダルを開いた状態でAndroidの戻るボタン/iOSのスワイプバックをすると、モーダルが閉じずにアプリ自体が前のページ(またはアプリ外)に飛ぶ。リストの削除がスワイプでしかできない。Apple HIGは、独自ジェスチャーは標準操作の**補助**であって置き換えではない、階層を戻る画面には上部の戻るボタンを置いた上でスワイプを近道として提供する、システムUIのジェスチャー(端からのスワイプ等)と衝突させない、としている。出典: [Apple HIG「Gestures」](https://developer.apple.com/design/human-interface-guidelines/gestures)
② **なぜ醜いか**: NN/gは、スワイプには**シグニファイア(手がかり)がない**ため、どこで効くか分からず、覚えた人も手がかりがないと使い忘れると指摘。推奨は、スワイプは削除などの破壊的操作に限る、意味をアプリ全体で一貫させる、ナビゲーションのスワイプと衝突させない、確認か目立つUndoを付ける。出典: [NN/g「Using Swipe to Trigger Contextual Actions」Angie Li](https://www.nngroup.com/articles/contextual-swipe/)(2017)
③ **ただし書き**: スワイプで削除はメールアプリ等で学習済みの慣習なので、**ボタンでも同じことができるなら**採用してよい
④ **対策**:
- モーダルを開くとき `history.pushState({modal:true}, '')` し、`popstate` で閉じる。これで戻る操作が「モーダルを閉じる」になる。閉じるボタンで閉じたときは `history.back()` で履歴を戻して整合させる
- 画面遷移はURLに反映する(`location.hash` やHistory API)。リロード・共有で同じ画面に戻れるようにする
- 削除は行の「…」メニュー(`<button aria-haspopup="menu">`)にも置き、スワイプは近道扱い
- 画面端からのスワイプを独自処理しない(`touch-action` で横スワイプを奪わない)

---

## 6. 状態の設計

アプリは「データがない/読み込み中/失敗/オフライン/成功」の状態を行き来する。LPと違い、**正常系の静止画だけでは設計が終わらない**。

### 6-1. 空状態(Empty state)

① **実例**: 初回の請求書一覧が真っ白、または「データがありません」だけ。NN/gは空状態の3原則として、(1)システムの状態を示す(読み込み中・失敗・本当に0件のどれか) (2)学習の手がかりにする(DataDogの「お気に入りに星を付けるとここに並びます」) (3)主要タスクへの直接の入口を置く、を挙げ、**読み込み中に「0件」と出すのは特に有害**(信頼を失う)としている。出典: [NN/g「Designing Empty States in Complex Applications: 3 Guidelines」](https://www.nngroup.com/articles/empty-state-interface-design/)(2021)
② **なぜ醜いか**: 空白は「壊れている」「まだ読み込み中」「本当にない」の区別がつかない。初回体験の最初の画面が空状態であることが多く、1章の代わりになる場所を無駄にしている
③ **ただし書き**: 空状態に説明を詰め込みすぎると、2回目以降に邪魔。初回用と「フィルタ結果0件」用は文言を分ける
④ **対策**: 状態を `'loading' | 'error' | 'empty' | 'ready'` の4値で持ち、`empty` は取得**成功後**に件数0のときだけ表示する。空状態には「最初の請求書を作る」ボタン(主要タスク)を置く。フィルタ0件のときは「条件をクリア」ボタン

### 6-2. ローディング(スケルトン vs スピナー)

① **実例**: 画面全体を覆う回転スピナーで何秒も待たせる。またはヘッダーとフッターだけ出す骨組み。NN/gは、10秒未満の全画面読み込みにはスケルトン、10秒未満の単一部品(カード1枚など)にはスピナー、10秒超や送信・アップロードには残り時間が分かるプログレスバー、**1秒未満なら何も出さない**(ちらつくだけ)、ヘッダー・フッターだけの「枠だけスケルトン」は壊れて見えるので避ける、としている。出典: [NN/g「Skeleton Screens 101」Samhita Tankala](https://www.nngroup.com/articles/skeleton-screens/)(2023、2026年9月再レビュー)
② **なぜ醜いか**: Apple HIGは「何も出さずに待たせると、内容がないことを問題と解釈される。できるだけ早く何かを表示する」「待っている間も他の操作をさせる」としている。出典: [Apple HIG「Loading」](https://developer.apple.com/design/human-interface-guidelines/loading)。全画面スピナーは他の操作まで止める
③ **ただし書き**: スケルトンは体感を改善するだけで、速さの代わりにはならない(NN/g)。点滅・光沢アニメーションは気が散る・前庭障害の人に負担
④ **対策**: 表示まで300ms程度待ってからスケルトンを出す(`setTimeout` で遅延表示し、先に返れば出さない)。スケルトンは実際の行と同じ高さにしてレイアウトシフトを防ぐ(9章)。光沢アニメーションは `@media (prefers-reduced-motion: reduce) { animation: none; }`。読み込み中の領域に `aria-busy="true"`

### 6-3. エラーメッセージ・オフライン・楽観的UIの失敗

① **実例**: 「エラーが発生しました」だけ、Supabaseのエラー文字列(`new row violates row-level security policy`)をそのまま表示、電波が切れると入力中のフォームが消える、保存ボタンを押した瞬間に「保存しました」と出したのに実は失敗していた(楽観的UIの失敗を通知しない)
② **なぜ醜いか**: NN/gのフォームエラー10原則は、エラーを該当欄の近くに置く、色とアイコンを併用、ツールチップに隠さない、上部の要約だけにしない、同じエラーが3回以上続いたら追加の助けを出す、など。出典: [NN/g「10 Design Guidelines for Reporting Errors in Forms」Rachel Krause](https://www.nngroup.com/articles/errors-forms-design-guidelines/)(2019、2024年12月再レビュー)。NN/gのモバイルUX解説は、モバイルは中断が前提なので**常に状態を保存し中断に備える**べきとしている(出典: [NN/g「Mobile User Experience: Limitations and Strengths」](https://www.nngroup.com/articles/mobile-ux/)、年は未確認)。楽観的UIは「成功したことにして先に画面を更新する」手法なので、失敗時に元に戻して知らせないと、**利用者は保存されたと信じたまま去る**(楽観的UIの失敗率・害を測った一次研究は見つからなかった=(未検証))
③ **ただし書き**: 楽観的UIそのものは、いいね・チェックのような**失敗しても害の小さい操作**には有効。請求書の送信・決済のように取り返しがつかない操作には使わない
④ **対策**:
- Supabaseの `error.code` を日本語の対処文に変換する表を1か所に持つ(「通信が切れました。入力内容は保存されています。再接続後に自動で送信します」)
- 入力中の内容は `input` イベントで `localStorage` に下書き保存し、送信成功で消す
- `window.addEventListener('offline'/'online')` で画面上部に非モーダルの帯を出す(`role="status"`)。ただし `navigator.onLine` が `true` でも通信できないことがあるので、実際のリクエスト失敗も同じ帯に流す
- 楽観的更新は「更新前の値を保持→失敗したら戻す→トーストで知らせて再試行ボタン」の3点セットでのみ使う

### 6-4. Undo(取り消し)不可の破壊的操作

① **実例**: ゴミ箱アイコン1タップで取引先が即削除、確認も取り消しもない。逆に、あらゆる操作に「よろしいですか? はい/いいえ」を出す
② **なぜ醜いか**: NN/gは、確認ダイアログは重大または取り消せない操作に限り、日常操作に出すと**習慣で押し流される**ので効かなくなる、ボタンは「はい/いいえ/OK」ではなく「ファイルを削除」「残す」のように結果で書く、最も危険な操作は単語の入力など普段と違う手順を求める、できるならUndoを用意する、としている。出典: [NN/g「Confirmation Dialogs Can Prevent User Errors (If Not Overused)」Jakob Nielsen](https://www.nngroup.com/articles/confirmation-dialog/)(2018、2026年8月再レビュー)
③ **ただし書き**: Undoは実装コストが高い。全部に付ける必要はなく、**削除系だけ**でよい
④ **対策**: 削除は `deleted_at timestamptz` の論理削除にし、一覧から即消して「取引先を削除しました [元に戻す]」のトーストを5〜10秒出す(`role="status"`)。物理削除は30日後にバッチで行う。アカウント削除のように戻せないものだけ `<dialog>` で「削除する取引先名を入力」を求める

---

## 7. 入力

① **実例**: 電話番号欄で英字キーボードが出る、郵便番号を全角で入れるとエラー、メールアドレスを1文字目からエラー表示、10項目以上の入力を1画面に縦に並べる
② **なぜ醜いか**: Baymardの2024年の調査では、ECサイトの約3分の1(31%)がインラインバリデーションを使っていない。一方で、**入力し終わる前にエラーを出す(早すぎるバリデーション)**、修正しても消えないエラーは離脱の原因になった。テスト参加者の言葉は「まだ全部入れてないのに、なぜメールアドレスが間違いだと言うんだ!」。推奨は、欄を離れたとき(または郵便番号・電話番号・カード番号のように**期待する桁数に達したとき**)に検証する、エラーは正しくなった瞬間に消す(キーごとに再検証)、正しい入力にはチェックマークを出す。出典: [Baymard Institute「Usability Testing of Inline Form Validation」Edward Scott](https://baymard.com/blog/inline-form-validation)(2024)
   キーボードについて、MDNは `inputmode` が出すキーボードの種類(`numeric`/`decimal`/`tel`/`email`/`url`/`search`)を定義した上で、`inputmode` は**キーボードの示唆にすぎず検証はしない**ので、形式を強制したいなら `type="email"` 等の適切な `type` を使えとしている。出典: [MDN「inputmode」](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/inputmode)(2026年4月更新)
③ **ただし書き**: `type="number"` は金額・数量向けに見えるが、スピンボタンやホイールで値が変わる、先頭の0が消えるなどの副作用があり、郵便番号・電話番号・口座番号には向かない(`type="text" inputmode="numeric"` が定番。出典は実務上の通説=(未検証: 一次ソースの明文は未確認))
④ **対策**(個人事業主向けアプリで頻出の欄):

| 欄 | 属性 |
|---|---|
| 金額 | `type="text" inputmode="decimal"` + 送信時に全角→半角・カンマ除去 |
| 郵便番号 | `type="text" inputmode="numeric" autocomplete="postal-code" maxlength="8"`、7桁に達したら住所補完 |
| 電話 | `type="tel" autocomplete="tel"` |
| メール | `type="email" autocomplete="email"`、`blur` で検証 |
| 日付 | `type="date"`(OSの日付ピッカー) |
| 検索 | `type="search" enterkeyhint="search"` |
| パスワード | `autocomplete="new-password"`/`"current-password"`、表示切替ボタン |

- 検証は `blur` で初回、エラー表示後は `input` で再検証して正しくなったら即消す
- 入力欄の文字は16px以上(iOS Safariの自動ズーム防止。Web版公開前チェックリスト参照)
- 長いフォームは「必須だけで保存→詳細は後から」に分ける。請求書なら「取引先・金額・期日」で下書き保存できるようにする
- 全角数字・ハイフン違い等は**エラーにせず受け入れて正規化する**(`str.normalize('NFKC')`)

---

## 8. アクセシビリティ(アプリ特有)

一般論(WCAG 2.2の24px/44px、コントラスト4.5:1)はWeb版5章。ここでは「アプリの部品」で崩れやすい点だけ。

① **実例**: タブバーのアイコンだけ・ラベルなし、トグルスイッチの状態が色(緑/灰)だけ、文字を大きくするとボタンの文字が切れる・カードが重なる、アイコンボタンに読み上げラベルがない
② **なぜ醜いか**:
- **タップ領域**: Apple HIGはiOS/iPadOSの既定のコントロールサイズを44×44pt、最小を28×28ptとしている。出典: [Apple HIG「Accessibility」](https://developer.apple.com/design/human-interface-guidelines/accessibility)(2025年6月改訂)。Googleは、タップできる要素は幅・高さとも48dp以上、間隔8dp以上を推奨し、24dpのアイコンでも余白込みで48dpなら可としている。出典: [Google Accessibility Help「Touch target size」](https://support.google.com/accessibility/android/answer/7101858)(年は未確認)
- **文字拡大**: HIGは、文字を少なくとも200%まで拡大できるようにすることを理想とし、Dynamic Type(システム全体の文字サイズ設定)への対応を求めている(前掲)
- **色だけで状態を表さない**: HIGは「色だけでなく形やアイコンでも機能や状態の違いを示す」としている(前掲)
- **読み上げラベル**: VoiceOver/TalkBackは、ラベルのないアイコンボタンを「ボタン」としか読まない(VoiceOverの詳細はHIGの別ページ「VoiceOver」に移設済み、本調査では未読)
③ **ただし書き**: pt/dpはネイティブの単位で、CSSピクセルとの換算は端末の倍率に依存するが、Webアプリでは実務上「44px/48px」で読み替えてよい(厳密な一致は(未検証))。このワークスペースの基準は44px以上
④ **対策**:
- アイコンボタンは `min-width: 44px; min-height: 44px;`。見た目が小さいアイコンでも `padding` で領域を確保する
- iOS SafariでDynamic Typeに追従させるには、`html { font: -apple-system-body; }` を `@supports (font: -apple-system-body)` で囲んで当て、その後に `font-family` を上書きし、サイズは `rem` で指定する方法が実務で使われている(出典: [Vispero「Text resizing web pages in iOS using Dynamic Type」](https://vispero.com/resources/text-resizing-web-pages-ios-using-dynamic-type/)(年は未確認)、[Craig Hockenberry「Dynamic Type on the Web」](https://furbo.org/2024/07/05/dynamic-type-on-the-web/)(2024)。Apple公式の明文は未確認=(未検証))
- 文字拡大で崩れないよう、ボタン・カードに固定の `height` を付けない(`min-height` にする)。`white-space: nowrap` + `overflow: hidden` で切らない
- トグルは `<button role="switch" aria-checked="true">` にし、ON/OFFを文字でも出す。状態色に加えてつまみの位置・アイコンで区別
- アイコンだけのボタンは `aria-label="請求書を削除"`。タブバーはアイコン+文字ラベル

---

## 9. パフォーマンスの体感

① **実例**: タップしても反応がなく2回押してしまう(二重送信)、画像が後から読み込まれて押そうとしたボタンがずれる、スクロールがカクつく(ジャンク)
② **なぜ醜いか**: NN/gが引用するNielsen(1993)の3つの限界: **0.1秒**まで=即座に反応したと感じる、**1秒**まで=遅れに気づくが思考は途切れない、**10秒**まで=注意を保てる限界、それ以上は進捗表示が必要(利用者は別の作業を始める)。出典: [NN/g「Response Times: The 3 Important Limits」Jakob Nielsen](https://www.nngroup.com/articles/response-times-3-important-limits/)(1993)
   web.devのCore Web Vitalsでは、操作への応答性INPは**200ms以下が良好、500ms超が不良**、レイアウトシフトCLSは**0.1以下が良好、0.25超が不良**(いずれも75パーセンタイル、モバイル/PC別)。CLSの主因は寸法のない画像・動画、Webフォント、広告・埋め込み、既存内容の上に後から差し込む要素。出典: [web.dev「Interaction to Next Paint (INP)」](https://web.dev/articles/inp)(2025年9月更新)、[web.dev「Cumulative Layout Shift (CLS)」](https://web.dev/articles/cls)(2023年4月更新)
③ **ただし書き**: Core Web Vitalsはページ単位の指標で、SPA内の画面遷移はCLS/INPに十分反映されない場合がある(未検証)。指標は満たしても体感が悪いことはあるので、実機で触る
④ **対策**:
- タップした瞬間(0.1秒以内)に何かを変える: ボタンを `disabled` にして「保存中…」に変える(二重送信防止も兼ねる)。`:active` のスタイルを付ける
- 重い処理は `await` の前に画面更新を挟む。長いループは分割する
- 画像に `width`/`height` 属性か `aspect-ratio` を指定。後から出すバナー・トーストは `position: fixed` で既存の内容を押し下げない
- アニメーションは `transform`/`opacity` だけで行う(`top`/`height` を動かさない)

---

## 10. 広告

① **実例**: 「次へ」ボタンの位置に、遷移と同時にバナー広告が差し込まれる。起動直後や画面遷移ごとに全画面広告、閉じるボタンが小さい・遅れて出る・偽物。Google PlayのAdsポリシーは、利用者が別のことをしようとしたときに**予期せず**出る全画面インタースティシャル、ゲームのレベル開始時の広告、スプラッシュ画面より前の全画面動画広告、**15秒経っても閉じられない全画面インタースティシャル**(全形式)を不可とし(利用者が明示的に選んだリワード広告は除外)、偽の閉じるボタン、アプリの機能で普段タップする場所に広告を出すこと、広告のクリックを強制することも禁じている。出典: [Google Play Console Help「Ads」](https://support.google.com/googleplay/android-developer/answer/9857753)(2026年10月閲覧)
   App Store Review 2.5.18も、体験を中断・妨害するインタースティシャル広告は広告であることを明示し、操作をだまして押させず、**押しやすい大きさの、見える閉じる/スキップボタン**を備えることを求めている。出典: [App Store Review Guidelines 2.5.18](https://developer.apple.com/app-store/review/guidelines/)(2026年10月閲覧)
② **なぜ醜いか**: 誤タップは広告主にとっても無価値なクリックで、利用者には「だまされた」体験だけが残る。Di Geronimoらの分類でも、偽装広告(Disguised Ad)・動く広告ボタン等が見つかっている(前掲、Table 1)
③ **ただし書き**: 個人事業主向けの有料業務アプリなら、そもそも広告は入れない方が筋がよい(業務データの画面に他社広告が出ると信頼を損なう)。無料版に入れるなら、リワード型(見る人が選ぶ)に限る
④ **対策**: 広告枠は固定の高さを予約してCLSを防ぎ、操作ボタンから最低でも1タップ領域分(44px以上)離す。全画面広告は使わない

---

## 11. データの扱い

### 11-1. アカウント削除ができない

① **実例**: 退会は「お問い合わせフォームから」、または「アカウントを無効化」しかない。Appleは2022年6月30日から、アカウント作成ができるアプリにアプリ内でのアカウント削除を義務化した(当初2022年1月31日予定から延期。出典: [TechRadar](https://www.techradar.com/news/apples-app-store-account-deletion-mandate-finally-has-a-date-for-developers)(2022、報道)。現行の条文は5.1.1(v)「アカウント作成をサポートするなら、アプリ内でアカウント削除も提供すること」)。Appleの開発者向け解説は、削除の入口を見つけやすく(通常はアカウント設定)、一時的な無効化だけでは不十分で**アカウント記録と関連する個人データの削除**を提供すること、規制の厳しい業種以外は電話・メール・チャットサポートを経由させないこと、Webで完了する場合はその画面への**直接リンク**を置くこと、自動更新サブスクがある場合は請求がAppleで続くことを知らせて先に解約を促すこと、を求め、「不必要に削除を難しくするアプリは審査を通らない」としている。出典: [Apple Developer「Offering account deletion in your app」](https://developer.apple.com/support/offering-account-deletion-in-your-app/)(2026年10月閲覧)
   Google Playも、アカウント作成ができるアプリにアプリ内の削除導線と、**アプリを消した後でも使えるWebの削除依頼リンク**の両方を求め、2024年5月31日以降の未対応アプリは削除等の措置対象とした。セキュリティ・不正防止・法令上の理由で保持するデータはプライバシーポリシー等で明示する。出典: [Google Play Console Help「Understanding Google Play's app account deletion requirements」](https://support.google.com/googleplay/android-developer/answer/13327111)(2026年10月閲覧)
② **なぜ醜いか**: 解約しにくさ(Web版4-1)のデータ版。出口がない場所に人は大事なデータを入れたがらない。外販時には「やめたいときにやめられるか」が導入判断の材料になる
③ **ただし書き**: 会計・請求のデータには法定の保存義務がある(帳簿書類の保存期間等。個人事業主の具体的な年数は本調査では一次確認していない=(未検証))。その場合は「アカウントは削除、法令で保存が必要な記録は○年保持後に削除」と明示する(Apple・Googleとも保持の明示を前提に許容)
④ **対策**: Supabaseでの実装:
- 設定→「アカウント」→「アカウントを削除」に置く。確認は「削除する」と入力させる `<dialog>`(6-4)
- `supabase.auth.admin.deleteUser()` は `service_role` キーが必要で、ブラウザに置いてはならない(公式ドキュメントの警告)。Edge Functionで、呼び出し元のJWTから本人の `user_id` を取り出し、その本人だけを削除する。出典: [Supabase Docs「deleteUser」](https://supabase.com/docs/reference/javascript/auth-admin-deleteuser)(2026年10月閲覧)
- 業務テーブルは `user_id references auth.users on delete cascade` にしておくか、Edge Function内で先に消す。Storageのファイル(請求書PDF等)も消す
- Google Play向けの要件を参考に、ログインできなくなった人のために、Webの削除依頼ページも用意しておく

### 11-2. エクスポート不可(データの人質化)

① **実例**: 何年分も入力した取引・請求データを、CSVでも取り出せない。乗り換えるには手で打ち直すしかない
② **なぜ醜いか**: EUのGDPR第20条(データポータビリティ権)は、本人が提供した個人データを「構造化され、一般的に使われ、機械可読な形式」で受け取り、他の管理者に移す権利を定めている(同意または契約に基づき自動処理される場合)。出典: [GDPR Art. 20(gdpr-info.eu)](https://gdpr-info.eu/art-20-gdpr/)。日本の個人情報保護法は、2022年4月施行の改正で、保有個人データの開示を**電磁的記録の提供**で請求できるようにした(条番号は現行33条)。出典: [ITmedia ビジネスオンライン(BUSINESS LAWYERS転載)](https://www.itmedia.co.jp/business/articles/2205/25/news095_2.html)(2022、二次資料。個人情報保護委員会の一次資料は未確認=(未検証))。ただし開示請求は「乗り換え用の形式で渡せ」という義務とは別物
③ **ただし書き**: エクスポートを付けると乗り換えやすくなるので、短期的な解約率は上がるかもしれない(データ未確認)。それでも「出口がある」は個人事業主が業務ツールを選ぶときの安心材料になる、というのは推論
④ **対策**: 設定に「CSVでダウンロード」を置き、Supabaseから自分の行だけ取得して `Blob` + `URL.createObjectURL` で保存させる。Excelで文字化けしないよう先頭にBOM(`﻿`)を付ける。列名は日本語、日付はISO形式。JSON全件エクスポートも併設する

---

## 12. アプリUXの判定チェックリスト

上から順に通す。1つでも「いいえ」なら、その章を読み直す。

**初回(1〜2章)**
1. 起動直後に説明カードを出さず、本体画面(または空状態)から始まるか。説明があるならスキップでき、二度と勝手に出ないか
2. ログインなしで価値の一部を体験できるか(ログイン必須なら、その理由が画面に書いてあるか)
3. 通知・位置情報・カメラの許可は、それを使うボタンを押したときに初めて求めているか(ページ読み込み時に呼んでいないか)
4. 事前説明画面のボタンが「許可」ではなく「次へ」で、特典・誘導の矢印がないか
5. 許可を断られた後に、何度も聞かずに代替手段(手入力など)を出しているか

**継続(3、5〜9章)**
6. 通知が種類別にオン/オフでき、宣伝通知は既定でオフか。アプリ内の設定画面から変えられるか
7. 主要な行き先が3〜5個の常時見えるタブにあり、ハンバーガーに隠していないか
8. 端末の戻る操作で、モーダル→前の画面の順に自然に戻るか
9. スワイプでしかできない操作がないか
10. 空・読み込み中・失敗・0件の4状態を区別して表示しているか(読み込み中に「0件」と出ないか)
11. 1秒未満の読み込みでスピナーやスケルトンがちらつかないか。10秒を超える処理に進捗が出るか
12. エラーが該当欄の近くに日本語の対処法つきで出て、技術的なエラー文をそのまま見せていないか
13. 電波が切れても入力中の内容が消えないか。楽観的更新が失敗したら元に戻して知らせるか
14. 削除にUndoがあるか。取り返しがつかない操作だけ、結果を書いたボタンの確認があるか
15. 金額・電話・郵便番号・メールで適切なキーボードが出るか。入力途中でエラーを出していないか
16. タップ領域が44px以上で、文字を200%にしても切れ・重なりがないか
17. 状態(ON/OFF、選択中、エラー)を色以外でも示し、アイコンボタンに読み上げラベルがあるか
18. タップから0.1秒以内に見た目が変わり、二重送信できないか。後から出る要素でボタンがずれないか

**お金と出口(4、10〜11章)**
19. 無料トライアルの画面で、課金される日付と金額がボタンの近くに同じ大きさで書いてあるか。年額を月額換算で主役にしていないか
20. 解約が登録と同じくらいの手数(設定から3タップ以内)ででき、「続ける」と同じ重さのボタンか
21. 広告が操作ボタンの近くになく、全画面広告で操作を遮っていないか(有料業務アプリなら広告なし)
22. アプリ内からアカウントと関連データを削除でき、問い合わせを経由させていないか。保存義務で残すデータは明示しているか
23. 自分のデータをCSV等で持ち出せるか

---

## 出典一覧

**ガイドライン・ポリシー(一次)**
- [Apple「App Store Review Guidelines」](https://developer.apple.com/app-store/review/guidelines/)(2026年10月閲覧。2.5.18、3.1.2(a)(b)(c)、4.5.4、4.10、5.1.1(ii)(iv)(v)、5.1.2(i))
- [Apple HIG「Onboarding」](https://developer.apple.com/design/human-interface-guidelines/onboarding)(2024年6月改訂)
- [Apple HIG「Privacy」](https://developer.apple.com/design/human-interface-guidelines/privacy)(2023年6月改訂)
- [Apple HIG「Managing notifications」](https://developer.apple.com/design/human-interface-guidelines/managing-notifications)
- [Apple HIG「Tab bars」](https://developer.apple.com/design/human-interface-guidelines/tab-bars)
- [Apple HIG「Gestures」](https://developer.apple.com/design/human-interface-guidelines/gestures)
- [Apple HIG「Loading」](https://developer.apple.com/design/human-interface-guidelines/loading)
- [Apple HIG「Accessibility」](https://developer.apple.com/design/human-interface-guidelines/accessibility)(2025年6月改訂)
- [Apple HIG「Ratings and reviews」](https://developer.apple.com/design/human-interface-guidelines/ratings-and-reviews)(評価依頼はシステムが365日に3回まで制限、初回起動・オンボーディング中は避ける)
- [Apple Developer「Offering account deletion in your app」](https://developer.apple.com/support/offering-account-deletion-in-your-app/)
- [Google Play「Subscriptions」](https://support.google.com/googleplay/android-developer/answer/9900533)、[Google Play「Ads」](https://support.google.com/googleplay/android-developer/answer/9857753)、[Google Play「App account deletion requirements」](https://support.google.com/googleplay/android-developer/answer/13327111)(いずれも2026年10月閲覧)
- [Android Developers「Notification runtime permission」](https://developer.android.com/develop/ui/views/notifications/notification-permission)(2026年10月更新)
- [Android Developers「Layout and navigation patterns」](https://developer.android.com/design/ui/mobile/guides/layout-and-content/layout-and-nav-patterns)(2026年10月更新)
- [Google Accessibility Help「Touch target size」](https://support.google.com/accessibility/android/answer/7101858)
- [WebKit「Web Push for Web Apps on iOS and iPadOS」](https://webkit.org/blog/13878/web-push-for-web-apps-on-ios-and-ipados/)(2023)
- [Chromium Blog「Introducing quieter permission UI for notifications」](https://blog.chromium.org/2020/01/introducing-quieter-permission-ui-for.html)(2020)
- [web.dev「INP」](https://web.dev/articles/inp)(2025)、[web.dev「CLS」](https://web.dev/articles/cls)(2023)
- [MDN「inputmode」](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Global_attributes/inputmode)(2026)
- [Supabase Docs「auth.admin.deleteUser」](https://supabase.com/docs/reference/javascript/auth-admin-deleteuser)
- [GDPR Art. 20](https://gdpr-info.eu/art-20-gdpr/)

**研究・調査**
- [Di Geronimo et al.「UI Dark Patterns and Where to Find Them」CHI 2020](https://fpalomba.github.io/pdf/Conferencs/C45.pdf)(2020)、データセット [Zenodo](https://zenodo.org/records/3601501)
- NN/g: [Mobile Tutorials](https://www.nngroup.com/articles/mobile-tutorials/)(2020)、[Login Walls](https://www.nngroup.com/articles/login-walls/)(2014)、[Push Notification Mistakes](https://www.nngroup.com/articles/push-notification/)(2018)、[Transactional Notifications](https://www.nngroup.com/articles/transactional-notifications/)(2022)、[Hamburger Menus](https://www.nngroup.com/articles/hamburger-menus/)(2016)、[Contextual Swipe](https://www.nngroup.com/articles/contextual-swipe/)(2017)、[Empty States](https://www.nngroup.com/articles/empty-state-interface-design/)(2021)、[Skeleton Screens 101](https://www.nngroup.com/articles/skeleton-screens/)(2023)、[Errors in Forms](https://www.nngroup.com/articles/errors-forms-design-guidelines/)(2019)、[Confirmation Dialogs](https://www.nngroup.com/articles/confirmation-dialog/)(2018)、[Response Times](https://www.nngroup.com/articles/response-times-3-important-limits/)(1993)、[Mobile UX](https://www.nngroup.com/articles/mobile-ux/)
- [Baymard「Inline Form Validation」](https://baymard.com/blog/inline-form-validation)(2024)

**二次資料(一次で確認できなかった部分の補足)**
- [TechRadar](https://www.techradar.com/news/apples-app-store-account-deletion-mandate-finally-has-a-date-for-developers)(2022、Appleの削除義務化の施行日)
- [CACM「A Vector for Skulduggery」](https://cacm.acm.org/news/a-vector-for-skulduggery)(Di Geronimo論文の標本の限界についての著者コメント)
- [ITmedia(BUSINESS LAWYERS)](https://www.itmedia.co.jp/business/articles/2205/25/news095_2.html)(2022、個人情報保護法の開示方法の改正)
- [Vispero](https://vispero.com/resources/text-resizing-web-pages-ios-using-dynamic-type/)、[furbo.org](https://furbo.org/2024/07/05/dynamic-type-on-the-web/)(2024、WebでのDynamic Type対応)

---

## 未検証項目

1. Apple HIGの44×44pt/28×28ptは、HIG Accessibilityの表をJSONから抽出したもので、表の行と列の対応(iOS/iPadOSの既定値=44pt、最小値=28pt)は抽出テキストの並び順から読んだ。ページ上での目視確認はしていない
2. Material 3公式サイト(m3.material.io)の本文は取得できなかった。ナビゲーションバー3〜5個はAndroid Developers、48dpはGoogle Accessibility Helpで確認したもので、Material 3本体の文言は未確認
3. Appleのアカウント削除義務化の施行日2022年6月30日は報道(TechRadar等)で確認。Apple Developer Newsの原文は未確認
4. Chromeの通知許可「静かなUI」の現行の判定基準(2020年以降の変更)
5. Localytics 2015年等の「通知が邪魔」「通知でアンインストール」系の割合
6. ハードペイウォールとフリーミアムの収益差(RevenueCat等の業界データ)
7. 楽観的UIの失敗が利用者に与える害を測った一次研究
8. `type="number"` を郵便番号・電話番号に使うべきでないことの一次ソースの明文
9. CSSピクセルとpt/dpの厳密な対応(「44px/48pxで読み替えてよい」は実務上の近似)
10. WebでのDynamic Type対応(`-apple-system-body`)のApple/WebKit公式ドキュメント
11. SPA内の画面遷移がCore Web Vitals(INP/CLS)にどう反映されるか
12. 個人事業主の帳簿・請求書類の法定保存期間(11-1のただし書き)
13. 個人情報保護法33条(電磁的記録による開示)の個人情報保護委員会の一次資料
14. Supabase匿名サインインの濫用対策の推奨設定
15. NN/g「Mobile User Experience: Limitations and Strengths」の公開年
