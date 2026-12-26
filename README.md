# パチンコ記録（pachi-app）

パチンコの回転数を記録し、台の回り具合を振り返るための Web アプリです。スマートフォンでの利用を想定しています。

遊技中に累計回転数を入力すると、平均回転数を自動で計算し、遊技台のボーダーと比べて表示します。

- 変更履歴: [CHANGELOG.md](./CHANGELOG.md)（アプリ内の `/release-notes` でも閲覧できます）
- データモデルと API の詳細: [SPEC.md](./SPEC.md)

## 目次

- [主な機能](#主な機能)
- [使い方](#使い方)
- [技術スタック](#技術スタック)
- [開発環境の構築](#開発環境の構築)
- [データベース](#データベース)
- [ディレクトリ構成](#ディレクトリ構成)
- [デプロイとリリース](#デプロイとリリース)
- [未対応の項目](#未対応の項目)

## 主な機能

### すべてのユーザー

| 機能 | 内容 |
| --- | --- |
| 遊技の記録 | 日付、遊技台、開始回転数、累計回転数を記録し、平均回転数を自動計算 |
| ボーダー判定 | 平均回転数とボーダーの差を「ボーダー以上／付近／未満」で表示 |
| 収支の記録 | 投資と回収を入力し、1 回ごと・月別・遊技台別の収支を表示 |
| 遊技台の検索 | 名前の一部で絞り込み（かな・カナ、全角・半角、大文字・小文字の違いは無視） |
| 遊技履歴 | 過去の記録の一覧、記録数と全体の平均、記録の削除 |
| マイページ | 遊技の統計、月別の平均（直近 6 か月）、遊技台別の平均、最近の遊技 |
| アカウント | プレイヤー名の設定、パスワードの変更、Google アカウントの連携と解除 |
| テーマ | システム設定／ライト／ダークの切り替え |

ログインには、メールアドレスとパスワード、または Google アカウントを使います。

### 管理者

| 画面 | 内容 |
| --- | --- |
| ダッシュボード（`/admin`） | ユーザー数や遊技数、直近 14 日の記録件数、人気の遊技台、新しいユーザー |
| 遊技台の管理（`/admin/add-machine`） | 遊技台の追加、名前とボーダーの編集 |
| ユーザー管理（`/admin/user-management`） | ロールの変更、プレイヤー名の編集、ユーザーの削除、Google 連携状況の確認 |

## 使い方

### 回転数を記録する

1. 遊技履歴の「新しい記録」を押します。日付には今日が入ります。
2. 「遊技台」に機種名の一部を入力し、候補から選びます。
3. 「遊技開始回転数」に、打ち始めたときの台の回転数を入力します。
4. **1,000 円分を打つごとに**、台に表示された回転数を「累計回転数」に入力して「追加」を押します。
5. 前回との差が一覧に加わり、平均回転数とボーダー判定が更新されます。

入力を間違えたときは「最後の記録を削除」で取り消せます。

### 収支を記録する

記録画面の「収支」に、投資と回収を円で入力します。入力は自動で保存されます。

- 収支は「回収 − 投資」です。両方を入力すると確定し、遊技履歴とマイページの合計に加わります。
- 片方だけの間は「未確定」と表示し、合計には含めません。回収がないときは `0` を入力してください。
- 貯玉や持ち玉は、円に換算して入力してください。

### 計算と判定のルール

- **回転数**: 今回の累計回転数 − 前回の累計回転数（最初の 1 回は遊技開始回転数との差）
- **平均回転数**: 回転数の合計 ÷ 追加した回数（小数第 2 位まで）
- **ボーダーとの差**: 平均回転数 − ボーダー（小数第 1 位まで）

| 差 | 表示 |
| --- | --- |
| プラス | ボーダー以上 |
| ±0 | ボーダー付近 |
| マイナス | ボーダー未満 |

- 1 回の「追加」を 1,000 円分とみなします。ほかの単位で記録すると、ボーダーと正しく比べられません。
- 累計回転数は、前回より大きい値だけを追加できます。
- 判定は、ボーダーを登録した遊技台を選んだときだけ表示します。ボーダーは管理者が登録します。

### 保存について

- 追加や削除は、保存の完了を待たずに画面へ反映します。保存に失敗すると、元の表示に戻してエラーを表示します。
- 「保存中...」の間にアプリを閉じると、その入力は保存されないことがあります。
- 「記録を作成できませんでした」と表示されたら「再試行」を押してください。成功するまで、その記録への入力は保存されません。

## 技術スタック

| 分類 | 使用技術 |
| --- | --- |
| フレームワーク | Next.js 16（App Router）、React 19、TypeScript |
| スタイル | Tailwind CSS 4 |
| データベース | PostgreSQL（Supabase）、Prisma 6 |
| 認証 | Supabase Auth（メールアドレス、Google） |
| ホスティング | Vercel |

## 開発環境の構築

### 1. 必要なもの

- Node.js 20.9 以上
- Supabase のプロジェクト

### 2. インストール

```bash
git clone https://github.com/ayatomomota/pachi-app.git
cd pachi-app
npm install
```

### 3. 環境変数

プロジェクトの直下に 2 つのファイルを作成します。どちらも Git の管理対象外です。

`.env`（Prisma のコマンドもこのファイルを読み込みます）

```bash
DATABASE_URL="postgresql://..."
```

`.env.local`

```bash
NEXT_PUBLIC_SUPABASE_URL="https://<プロジェクト ID>.supabase.co"
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY="..."
```

| 変数 | 内容 |
| --- | --- |
| `DATABASE_URL` | PostgreSQL の接続文字列。**秘密情報なので公開しないでください** |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase プロジェクトの URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Supabase の公開用キー（ブラウザに渡されます） |

> [!WARNING]
> `DATABASE_URL` に本番のデータベースを指定すると、手元での操作が本番のデータに反映されます。開発用のプロジェクトを分けることをおすすめします。

### 4. データベースの準備

テーブルを作成します。

```bash
npx prisma migrate deploy
npx prisma generate
```

続けて、Supabase の SQL Editor で次の SQL を実行します。新規登録したユーザーを `User` テーブルにも追加するトリガーです。**マイグレーションには含まれていないため、新しい環境では必ず実行してください。**

```sql
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public."User" (id, email)
  values (new.id, new.email);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();
```

最後に、公開用キーでテーブルを直接読み書きできないよう、権限を外します。このアプリは Row Level Security を使っていないため、**必ず実行してください。**

```sql
revoke all on all tables in schema public from anon, authenticated;
alter default privileges in schema public revoke all on tables from anon, authenticated;
```

### 5. Supabase の認証設定

- **Authentication > URL Configuration** の Redirect URLs に、`http://localhost:3000/auth/callback/*` と `<本番の URL>/auth/callback/*` を追加します。
- Google ログインを使う場合は、**Providers** で Google を有効にし、Google Cloud の OAuth クライアント ID とシークレットを登録します。
- マイページで Google を連携・解除できるようにするには、「Allow manual linking」を有効にします。

### 6. 起動

```bash
npm run dev
```

http://localhost:3000 を開きます。

### 7. 最初の管理者を登録する

アプリで新規登録したあと、SQL Editor で次の SQL を実行します。2 人目からは、ユーザー管理の画面で割り当てられます。

```sql
UPDATE "User" SET role = 'ADMIN' WHERE email = '管理者のメールアドレス';
```

自分自身のロール変更と削除はできません。管理者が一人もいなくなるのを防ぐためです。

### コマンド

| コマンド | 内容 |
| --- | --- |
| `npm run dev` | 開発サーバーを起動 |
| `npm run build` | Prisma Client を生成し、本番用にビルド（型チェックを含む） |
| `npm start` | ビルドしたアプリを起動 |
| `npm run lint` | ESLint を実行 |

## データベース

```text
User（ユーザー）1 ─── * Play（1 回の遊技）1 ─── * Record（回転数の記録）
                          * ─── 0..1 Machine（遊技台）
```

| テーブル | 主な項目 |
| --- | --- |
| `User` | メールアドレス、プレイヤー名、ロール（`USER` / `ADMIN`） |
| `Play` | 遊技日、遊技開始回転数、平均回転数、遊技台、投資、回収 |
| `Record` | 累計回転数、今回の回転数 |
| `Machine` | 名前、ボーダー（1,000 円あたりの回転数、任意） |

ユーザーを削除すると、その遊技と記録もすべて削除されます。

テーブルの読み書きは、サーバー側の Prisma からだけ行います。閲覧・編集の権限も、サーバー側で確認しています。Row Level Security は使っていないため、Supabase の `anon` / `authenticated` ロールにはテーブルの権限を与えません（[データベースの準備](#4-データベースの準備)を参照）。

## ディレクトリ構成

```text
app/
├── admin/          管理者用の画面
├── api/            API（遊技、回転数の記録、遊技台、ログアウト）
├── auth/           ログイン、新規登録、Google 認証からの戻り先
├── components/     画面の部品
├── hooks/          記録画面と一覧の状態管理
├── mypage/         マイページ
├── play/           遊技履歴と記録画面
└── release-notes/  リリースノート（CHANGELOG.md を表示）
lib/                認証、DB 接続、入力の検証などの共通処理
prisma/             スキーマとマイグレーション
types/              型定義
middleware.ts       ログインの確認とセッションの更新
vercel.json         Vercel の実行リージョン
```

## デプロイとリリース

`main` にマージすると、Vercel が本番環境へ自動でデプロイします。Vercel にも、[環境変数](#3-環境変数)の 3 つを設定してください。

1. `dev` ブランチで開発し、変更をコミットします。
2. `CHANGELOG.md` に内容を追記し、`npm version <バージョン> --no-git-tag-version` でバージョンを更新します。
3. `dev` から `main` への PR を作成し、Vercel のチェックが成功したら `v<バージョン>` のタグを付けます。
4. マイグレーションがある場合は、**マージする前に**本番のデータベースへ `npx prisma migrate deploy` で適用します。列の追加のように、公開中のバージョンもそのまま動く変更にしてください。
5. PR をマージします。

サーバーの処理は、データベースと同じソウル（`icn1`）で実行しています。データベースを別の地域に移すときは、`vercel.json` の `regions` も変更してください。

## 未対応の項目

- ユーザー管理の「新規追加」
- 記録画面で日付を空にしたときの保存
- 端末ごとのログアウト（現在は、ログアウトするとすべての端末からログアウトします）
