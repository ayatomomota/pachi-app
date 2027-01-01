# プロジェクト仕様書 - Pachi-App

## 概要
このPachi-Appは、Next.js、React、Prisma (PostgreSQL)、Supabase（認証）を使用して構築された、遊技データの記録および管理アプリケーションです。ユーザーは遊技台ごとのプレイデータを記録・管理し、管理者はユーザーおよび遊技台を管理できます。

## 主要技術スタック
- **フレームワーク**: Next.js 16
- **UIライブラリ**: React 19
- **データベース**: PostgreSQL (Prisma ORMを通じてアクセス)
- **認証**: Supabase
- **スタイリング**: Tailwind CSS
- **プログラミング言語**: TypeScript
- **アイコン**: React Icons

## データモデル (Prisma Schema)

### User
- `id`: String (主キー)
- `createdDate`: DateTime (作成日, デフォルトは現在時刻)
- `email`: String? (メールアドレス, オプション)
- `name`: String? (プレイヤー名, オプション。20文字以内、重複可)
- `role`: Role (`USER` / `ADMIN`, デフォルトは `USER`)
- `permissions`: Permission[] (一般ユーザーに個別に付ける権限, デフォルトは`MACHINE_CREATE`と`STORE_CREATE`。`MACHINE_CREATE` / `MACHINE_EDIT` / `MACHINE_DELETE` / `STORE_CREATE` / `STORE_EDIT` / `STORE_DELETE`)
- `iconUpdatedAt`: DateTime? (アイコン画像を設定した日時。未設定ならnull)
- `icon`: UserIcon? (アイコン画像)
- `plays`: Play[] (関連するPlayレコードのリスト)
- `noriuchis` / `noriuchiMembers`: 作成したノリ打ちと、参加しているノリ打ち

### UserIcon
- `userId`: String (主キー, 外部キー。ユーザーを削除すると一緒に削除)
- `data`: Bytes (256pxのJPEG。`GET /api/icon/[userId]`で配信し、本人と管理者だけが取得可能)

### Machine
- `id`: String (UUID形式の主キー)
- `name`: String (遊技台の名前)
- `border`: Float? (ボーダー。1,000円あたりの回転数。0より大きく100以下、小数第2位まで。オプション)
- `plays`: Play[] (関連するPlayレコードのリスト)

### Store
- `id`: String (UUID形式の主キー)
- `name`: String (店舗名。重複不可。NFKCで正規化し余分な空白を除いて50文字以内)
- `exchangeRate`: Float? (換金率。100円あたりの玉数。20〜100、小数第2位まで。未登録ならnullで、等価の25玉とみなす)
- `plays`: Play[] (関連するPlayレコードのリスト)

### Play
- `id`: String (cuid形式の主キー)
- `createdDate`: DateTime (作成日, デフォルトは現在時刻)
- `playDate`: DateTime? (遊技日, オプション。新規作成時は日本時間の今日を自動でセット)
- `startCount`: Int? (開始回転数, オプション)
- `average`: Float? (平均回転数, オプション)
- `investment`: Int? (投資。円、0〜10,000,000、オプション)
- `payout`: Int? (回収。円、0〜10,000,000、オプション。収支は `payout - investment` で計算し、両方が入力されるまでは未確定として集計に含めない)
- `savedUsed` / `savedAdded`: Int? (使った貯玉と預けた玉。玉数、0〜1,000,000。円に直した分は `investment` と `payout` に含めて保存する)
- `ballRate`: Float? (貯玉を円に直すときに使った換金率。nullなら等価。店舗の換金率をあとで変えても、入力済みの収支は変わらない)
- `seatNumber`: Int? (台番号。1〜99,999、オプション)
- `memo`: String? (メモ。1,000文字まで。末尾の空白は除き、空ならnull。本人だけが見られ、ノリ打ちの参加者には渡さない)
- `userId`: String (Userへの外部キー)
- `machineId`: String? (Machineへの外部キー, オプション)
- `machine`: Machine? (@relationによるMachineモデルへのリンク)
- `storeId`: String? (Storeへの外部キー, オプション)
- `store`: Store? (@relationによるStoreモデルへのリンク)
- `user`: User (@relationによるUserモデルへのリンク, ユーザー削除時にPlayもカスケード削除)
- `records`: Record[] (関連するRecordレコードのリスト)
- `noriuchiId`: String? (収支を分けるノリ打ちへの外部キー。含めないならnull)

### Record
- `id`: String (cuid形式の主キー)
- `createdAt`: DateTime (作成日, デフォルトは現在時刻)
- `total`: Int (累計回転数)
- `diff`: Int? (今回の回転数（差分）。nullなら大当たり後の再開を表し、`total`がその回転数。平均や記録件数の計算には含めない)
- `source`: RecordSource (`CASH`: 現金 / `BALLS`: 持ち玉 / `SAVED`: 貯玉。デフォルトは`CASH`。期待値と投資の自動入力に使う)
- `playId`: String (Playへの外部キー)
- `play`: Play (@relationによるPlayモデルへのリンク, Play削除時にRecordもカスケード削除)

### SavedBalls
店舗ごとの貯玉の残高です。`userId` と `storeId` の組が主キーです。
- `userId`: String (Userへの外部キー。退会すると一緒に削除)
- `storeId`: String (Storeへの外部キー。残高が登録されている店舗は削除できない)
- `base`: Int (実際の残高に合わせるための玉数。負にもなる。残高は、これに遊技ごとの `savedAdded - savedUsed` を足したもの)

### Noriuchi
複数人の収支を合計し、均等に分ける「ノリ打ち」。
- `id`: String (cuid形式の主キー)
- `code`: String (招待コード。読み間違えにくい英数字8文字、重複不可。精算するまで有効)
- `playDate`: DateTime (遊技日。`Play.playDate`と同じ形式。同じ日の記録だけを含められる)
- `createdAt`: DateTime / `settledAt`: DateTime? (精算した日時。精算前ならnull)
- `ownerId`: String? (作成したユーザー。退会するとnull)

### NoriuchiMember
- `noriuchiId`: String (Noriuchiへの外部キー。ノリ打ちを削除すると一緒に削除)
- `userId`: String? (アプリのユーザー。手入力の参加者と、退会したユーザーはnull)
- `name`: String? (手入力した名前。アプリのユーザーならnull)
- `investment` / `payout`: Int? (手入力の金額。アプリのユーザーは、精算したときに含めた記録の合計を保存)
- `share`: Int? (精算で決まった取り分。精算前ならnull)

精算済みのノリ打ちの「取り分 − 自分の収支」を、遊技日ごとの精算額として収支の合計に加えます。金額の変更と精算が同時に起きても食い違わないよう、変更はすべてノリ打ちの行をロックしてから行います（`lib/noriuchiData.ts`）。計算は `lib/noriuchi.ts` にあります。投資と回収に含まれる貯玉の分は、保存せずに含めた記録から求めます（退会したユーザーと手入力の参加者は表示しません）。

## APIエンドポイント

### `/api/auth/logout`
- **メソッド**: `POST`
- **説明**: ユーザーをログアウトさせます。Supabase認証を使用。

### `/api/getPlays`
- **メソッド**: `POST`
- **リクエストボディ**: `{ userId: string }`
- **説明**: 特定のユーザーIDに関連する全てのプレイ（遊技データ）を取得します。遊技台情報も含まれます。

### `/api/machines`
- **メソッド**: `POST`
- **リクエストボディ**: `{ name: string, border?: number | null }`
- **説明**: 新しい遊技台を登録します（`MACHINE_CREATE` の権限が必要）。
- **メソッド**: `PUT`
- **リクエストボディ**: `{ id: string, name: string, border?: number | null }`
- **説明**: 遊技台の名前とボーダーを変更します（`MACHINE_EDIT` の権限が必要）。`border`を省略すると未設定に戻ります。
- 名前は全角・半角と空白をそろえて保存し、追加・変更で同じ名前の遊技台があれば409を返します。
- **メソッド**: `DELETE`
- **リクエストボディ**: `{ id: string, mergeInto?: string }`
- **説明**: 遊技台を削除します（`MACHINE_DELETE` の権限が必要）。記録で使われていれば409を返します。`mergeInto`を渡すと、全ユーザーの記録をその遊技台に移してから削除します（管理者のみ）。まとめる先のボーダーが未設定なら引き継ぎます。

### `/api/machines/import`
- **メソッド**: `POST`
- **リクエストボディ**: `{ url: string }`（DMMぱちタウンの機種ページ `https://p-town.dmm.com/machines/数字` のみ）
- **説明**: 機種ページを1ページだけ読み、`{ name, border, borderIssue }`を返します（`MACHINE_CREATE` の権限が必要）。登録はしません。`name`は型式名、`border`は等価（4.0円・25個）のボーダーです。ボーダーがなければ`borderIssue`が`"missing"`、設定ごとなど複数あれば`"multiple"`になり、`border`は`null`です。型式名がないページ（スロットなど）は422を返します。読み取りは `lib/machineImport.ts` にあります。

### `/api/stores`
- **メソッド**: `POST` / `PUT`
- **リクエストボディ**: `{ name: string, exchangeRate?: number | null }`（`PUT`は`id`も必要。`exchangeRate`を省略すると変えない）
- **説明**: 店舗の追加（`STORE_CREATE` の権限が必要）と名前の変更（`STORE_EDIT` の権限が必要）を行います。同じ名前の店舗があれば409を返します。
- **メソッド**: `DELETE`
- **リクエストボディ**: `{ id: string, mergeInto?: string }`
- **説明**: 店舗を削除します（`STORE_DELETE` の権限が必要）。動作は遊技台の削除と同じです。貯玉の残高が登録されていれば削除できず、統合では残高もまとめ、換金率が未登録なら引き継ぎます。

### `/api/stores/import`
- **メソッド**: `POST`
- **リクエストボディ**: `{ url: string }`（DMMぱちタウンの店舗ページ `https://p-town.dmm.com/shops/都道府県/数字` のみ）
- **説明**: 店舗ページを1ページだけ読み、店舗名を`{ name }`で返します（`STORE_CREATE` の権限が必要）。登録はしません。動作は `/api/machines/import` と共通で、`lib/importPage.ts` と `lib/ptownPage.ts` にあります。

### `/api/play/[id]` (動的ルート)
- **メソッド**: `PUT`
- **リクエストボディ**: `{ ...Playデータ }`
- **説明**: 指定されたIDのプレイ（遊技データ）を更新し、`{ id }`を返します。精算済みのノリ打ちに含まれている場合、`investment`・`payout`・`playDate`の変更は409を返します。遊技日を変えてノリ打ちと違う日になると、ノリ打ちから外れます。

### `/api/play/[id]/noriuchi`
- **メソッド**: `GET`
- **説明**: 記録を含めているノリ打ちか、同じ日に参加中のノリ打ちを`{ noriuchi: { id, included, isSettled } | null }`で返します。
- **メソッド**: `PUT`
- **リクエストボディ**: `{ noriuchiId: string | null }`
- **説明**: 記録をノリ打ちに含めます（`null`なら外します）。

### `/api/export`
- **メソッド**: `GET`
- **説明**: 本人のすべての遊技を、1回の遊技につき1行のCSV（BOM付きUTF-8、古い順）で返します。`=` などの記号で始まる文字には `'` を付け、表計算ソフトで式として実行されないようにします（`lib/csv.ts`）。

### `/api/saved-balls`
- **メソッド**: `PUT`
- **リクエストボディ**: `{ storeId: string, balls: number }`
- **説明**: 本人のその店舗の貯玉の残高を、`balls`に合わせます。残高は `SavedBalls.base` に、遊技ごとの `savedAdded - savedUsed` を足したものです（`lib/savedBallsData.ts`）。

### `/api/noriuchi`
- `POST /api/noriuchi` `{ dateKey: "YYYY-MM-DD" }`: ノリ打ちを作成し、`{ id }`を返します。
- `POST /api/noriuchi/join` `{ code }`: 招待コードで参加し、`{ id }`を返します（10人まで）。
- `GET /api/noriuchi/[id]`: 詳細を返します。以下も含め、参加者以外には404を返します。
- `POST /api/noriuchi/[id]` `{ action: "settle" | "reopen" | "leave", version?, skipEmpty? }`: 精算、精算の取り消し、参加をやめる。`settle`では、画面に表示していた内容の`version`を渡し、変わっていれば409を返します。投資か回収が未入力なら409を返しますが、`skipEmpty: true`なら、両方とも空の記録をノリ打ちから外して精算します。
- `DELETE /api/noriuchi/[id]`: 削除（作成した人だけ）。
- `PUT` / `DELETE /api/noriuchi/[id]/members`: `PUT`は手入力の参加者の保存、`DELETE`は参加者を外す操作。手入力の参加者は誰でも、アプリのユーザーは作成した人だけが外せます（精算前のみ）。

### `/api/plays`
- **メソッド**: `GET`
- **説明**: 登録されている全てのプレイ（遊技データ）のリストを取得します。遊技台情報も含まれます。
- **メソッド**: `POST`
- **リクエストボディ**: `{ id: string }`（32 桁の 16 進数。画面側で生成）
- **説明**: ログイン中のユーザーの新しいプレイ（遊技データ）を作成します。同じ ID で再送しても重複しません。その日の精算前のノリ打ちに参加していれば、自動で含めます。「新しい記録」を押すと、画面を先に表示して裏で呼び出します。
- **メソッド**: `DELETE`
- **リクエストボディ**: `{ playId: string }`
- **説明**: 指定されたIDのプレイ（遊技データ）を削除します。精算済みのノリ打ちに含まれている場合は409を返します。

### `/api/records`
- **メソッド**: `POST`
- **リクエストボディ**: `{ totalRotation: number, playId: string, startCount?: number }`
- **説明**: 指定されたプレイに新しい記録を作成します。`totalRotation`は直前の記録の累計回転数（最初の記録では`startCount`）より大きい必要があり、満たさない場合は400を返します。その差を`diff`（今回の回転数）として保存します。`startCount`を渡すと遊技開始回転数も更新します。`restart: true`を渡すと、`totalRotation`（0〜99,999の整数）を大当たり後の回転数として保存し、次の記録はその値との差で計算します。平均回転数も同時に計算・保存し、`{ record, average }`を返します。
- **メソッド**: `DELETE`
- **リクエストボディ**: `{ recordId: string }`
- **説明**: 指定されたIDの記録を削除し、平均回転数を計算し直して`{ average }`を返します。

### `/api/user/getUsers`
- **メソッド**: `GET`
- **説明**: 登録されている全てのユーザーのリストをID順で取得します。

## フロントエンドの構成 (主要ページとコンポーネント)

### ページ
- `/`: ホームページ。遊技一覧を表示？
- `/mypage`: マイページ。遊技の成績（期間は URL の `period` で保持し、`month`・`last`・`year`、なければ全期間）と、アカウントの設定。「期待値との比較」は、ボーダー・回転数の記録・収支がそろった遊技だけを集計します。集計は `app/mypage/stats.ts` の関数で画面側が行い、日付は日本時間で区切ります。プレイヤー名とアイコン画像の変更もここで行います。アイコン画像は、画面側で中央を正方形に切り抜いて256pxのJPEGにし、`PUT /api/icon`で保存します（200KBまで。`DELETE /api/icon`で削除）。
- `/saved-balls`: 店舗ごとの貯玉の残高と、実際の玉数への修正。
- `/noriuchi`: ノリ打ちの作成、招待コードでの参加、参加したノリ打ちの一覧。
- `/noriuchi/[id]`: ノリ打ちの詳細。合計と取り分、受け渡す金額、招待、参加者、自分のその日の記録（参加者だけが見られます）。
- `/noriuchi/join/[code]`: 招待リンクの画面。ログインしていなければ、`middleware.ts` が招待コードを Cookie（1時間）に保存し、ログイン後に `/play` を開いたときにこの画面へ戻します。
- `/mypage/year`: 年間のまとめ。マイページから開きます。1年ごとの成績を表示し、年は URL の `year` で保持します（なければ、最後に記録した年）。
- `/mypage/password`: パスワードの変更ページ。マイページの「アカウント設定」から開きます。
- `/admin`: 管理者以外には、権限のある管理画面へのメニューだけを表示します。管理者には管理者ダッシュボードを表示します。ユーザー数・遊技数などの統計、直近14日の日別記録件数、人気の遊技台、新しいユーザーを表示（日付は日本時間で集計）。
- `/admin/add-machine`: 遊技台の管理ページ（管理者か、遊技台の権限を持つユーザー）。遊技台の追加（機種ページのURLから型式名と等価ボーダーを入力可能）、名前・ボーダーの編集、削除、統合。
- `/admin/stores`: 店舗の管理ページ（管理者か、店舗の権限を持つユーザー）。店舗の追加（店舗ページのURLから店舗名を入力可能）、名前の編集、削除、統合。
- `/admin/user-management`: 管理者によるユーザー管理ページ。プレイヤー名と権限（管理者への変更・解除を含む）の編集、ユーザーの削除（遊技記録とログイン情報もすべて削除。自分自身は不可）。
- `/auth/login`: ログインページ。
- `/auth/signUp`: サインアップページ。
- `/play`: 遊技一覧ページ。遊技日の新しい順に表示（遊技日が未設定なら作成日、同じ日なら作成の新しい順）。月・遊技台・店舗・メモで絞り込め、記録数・平均・収支合計は絞り込んだ記録で計算。条件はタブを閉じるまで保持します。
- `/play/[id]`: 個別の遊技詳細ページ。遊技台と店舗は、登録済みの一覧から名前で検索して選びます（かな・カナ、全角・半角、大文字・小文字の違いは無視）。`MACHINE_CREATE` / `STORE_CREATE` の権限があれば、検索欄から、DMMぱちタウンのページのURLで一覧にないものを追加でき、追加したものはそのまま記録に設定されます（フォームは管理画面と共通。名前を手で入力できるのは、管理画面を使う管理者だけ。この制限は画面だけで、APIは名前を受け取る）。選んだ遊技台にボーダーがあれば、平均回転数との差（小数第1位まで）を「ボーダー以上／付近／未満」で表示し、期待値（円。`1000 × (回転数の合計 ÷ ボーダー − 追加した回数)` を四捨五入。店舗に換金率があれば、出る玉と持ち玉・貯玉の分を換金額で計算）も表示。1回の「追加」を1,000円分の回転数とみなします。遊技台を選ぶと、その記録の遊技日より前に同じ遊技台を打った自分の記録から、回数、ボーダーとの差の平均、前回のデータ（同じ店舗・台番号の記録を優先）を表示します。自分の記録は画面を開くときにまとめて読み込み、`app/components/play/pastPlays.ts` で探します。

### 主要コンポーネント (例)
- `app/components/admin/`: 管理者関連のコンポーネント群。
    - `Admin.tsx`, `AdminMenu.tsx`, `AdminSummary.tsx`, `AddMachine.tsx`, `MachineTable.tsx`, `UserManagement.tsx`
- `app/components/common/BottomNav.tsx`, `BottomNavLinks.tsx`: 画面の下に固定するメニュー（ログイン中だけ。「管理」は管理者だけ）。管理者かどうかの確認（DB）を待つ間も、画面の枠とメニューを先に表示します。前回この端末で管理者だった人には、確認前から「管理」を表示します（`nav_admin` Cookie。表示だけに使い、権限の判定には使いません）。`viewport-fit=cover` にし、ホームバーなどと重なる部分は `env(safe-area-inset-*)` で避けます。
- `app/components/header/`: ヘッダー関連のコンポーネント群。
    - `Header.tsx`
- `app/components/login/`: ログイン関連のコンポーネント群。
    - `LoginForm.tsx`, `LoginInputBox.tsx`, `LoginSubmitButton.tsx`
- `app/components/play/`: プレイ関連のコンポーネント群。
    - `Play.tsx`, `PlayList.tsx`, `PlayListItem.tsx`, `RotationDisplay.tsx`, `RotationInfo.tsx`, `RotationInput.tsx`, `RotationTable.tsx`
- `app/components/ui/SubmitButton.tsx`: 汎用的な送信ボタン。

## ホーム画面アプリ
- `app/manifest.ts` と `app/apple-icon.png`、`public/icons/` により、ホーム画面に追加するとアドレスバーのない全画面で開きます。開始画面は `/play` です。
- iPhone では、最初の画面が届くまで起動画面（アイコンとアプリ名）を表示します。画像は `public/splash/`、対応する画面の大きさは `lib/startupImages.ts` にあります。ライトとダークは端末の設定に合わせます。iOS は、ホーム画面に追加したときの画像を使います。
- マニフェストはログインなしで読み込まれるため、`middleware.ts` の対象から外しています。
- `next.config.ts` の `htmlLimitedBots` で、メタ情報を必ず `<head>` に出力します（`<body>` に入るとマニフェストが認識されません）。
- オフラインでの利用には対応していません。

## 認証フロー
Supabaseを通じてユーザー認証が行われます。ログイン、サインアップ、ログアウトの機能が提供されています。`lib/supabase/`配下にクライアント・サーバーサイドのSupabaseクライアント設定が含まれます。

### Google アカウント連携
- ログイン・新規登録画面の「Google で続ける」からログインできます（未登録なら自動で登録）。
- マイページの「外部アカウント連携」で、ログイン中のユーザーに連携を追加・解除できます。Google が唯一のログイン方法の場合は解除できません。
- ユーザー管理の一覧に連携状況を表示します（Supabase の `auth.identities` を参照）。
- 認証後は `/auth/callback/login` または `/auth/callback/link` に戻り、認証コードをセッションに交換します。
- Supabase 側の設定が必要です。
  - Authentication > Providers で Google を有効化（Google Cloud の OAuth クライアント ID とシークレットを登録）
  - Authentication の設定で「Allow manual linking」を有効化（マイページでの連携・解除に必要）
  - Authentication > URL Configuration の Redirect URLs に `<アプリの URL>/auth/callback/*` を追加

### 管理者権限
`User.role` が `ADMIN` のユーザーが管理者です（判定は `lib/auth.ts`）。
- 管理者は `/admin/user-management` で他のユーザーに割り当て・解除できます。
- 管理者が一人もいなくなるのを防ぐため、自分自身の権限変更と削除はできません。
- 一般ユーザーには、`User.permissions` で遊技台と店舗の「追加」「編集」「削除」を個別に許可できます（一覧は `lib/permissions.ts`）。変更はすぐに反映されます。新規登録したユーザーには「追加」だけを付けます（DB の初期値）。
- 管理者は個別の権限がなくてもすべての操作ができます。管理者にすると、個別の権限は消えます。
- ユーザー管理と統計、遊技台・店舗の統合（1つにまとめる）は管理者だけが使えます。
- 新しい環境で最初の管理者を登録するときは、そのユーザーで新規登録したあと、DB で次の SQL を実行します。

```sql
UPDATE "User" SET role = 'ADMIN' WHERE email = '管理者のメールアドレス';
```

## その他の特徴
- **グローバルCSS**: `app/globals.css`
- **TypeScript**: 全体的に型安全な開発が行われています。
- **ESLint**: コード品質のためにESLintが設定されています。

## デプロイ
Vercel の関数は `vercel.json` の `regions` で、Supabase のデータベースと同じソウル（`icn1`）で実行します。離れたリージョンで実行すると、クエリのたびに往復の時間がかかります。データベースを別のリージョンに移す場合は、ここも合わせて変更してください。
