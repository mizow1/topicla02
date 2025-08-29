# SEO Topic Cluster Tool

トピッククラスター理論に基づいて、あなたのサイトのSEO評価を向上させる記事構成と記事作成をサポートするWebアプリケーションです。

## 機能

### 🔐 ユーザー認証
- メールアドレスとパスワードによるアカウント作成・ログイン
- Supabase Authによる安全な認証システム

### 🌐 サイト管理
- 複数のサイトを登録・管理
- 参考URLから自動的にサイト情報を取得
- サイトごとにデータを分離管理

### 🕷️ Webスクレイピング
- 登録したサイトの同階層以下URLを自動取得
- 手動でのURL追加も可能
- コンテンツの自動取得と保存

### 🤖 AI分析
- OpenAI GPTを使用したサイトコンテンツの包括的分析
- SEO改善のための戦略的提案
- トピッククラスター理論に基づいた記事構成提案

### 📊 トピッククラスター管理
- ピラーページとクラスターページの可視化
- ツリー構造での直感的な管理
- 既存コンテンツとの重複回避

### ✍️ 記事生成・編集
- AIによる2万文字以上の高品質記事生成
- マークダウンエディターでの記事編集
- リアルタイムプレビュー機能
- マークダウン・HTML形式でのエクスポート

## 技術スタック

- **フロントエンド**: Next.js 14, TypeScript, Tailwind CSS
- **バックエンド**: Next.js API Routes
- **データベース**: PostgreSQL (Supabase)
- **認証**: Supabase Auth
- **AI**: OpenAI GPT API
- **スクレイピング**: Puppeteer, Cheerio
- **デプロイ**: Vercel

## セットアップ

### 前提条件
- Node.js 18以上
- npm または yarn
- Supabaseアカウント
- OpenAI APIキー

### インストール

1. リポジトリのクローンまたはダウンロード
```bash
cd seo-topic-cluster-tool
```

2. 依存関係のインストール
```bash
npm install
```

3. 環境変数の設定
`.env`ファイルを編集し、以下の変数を設定：

```env
# Supabase Configuration
NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key

# OpenAI Configuration
OPENAI_API_KEY=your_openai_api_key

# Gemini API (オプション)
GEMINI_API_KEY=your_gemini_api_key
```

4. データベースのセットアップ
Supabaseプロジェクトで`database/schema.sql`を実行してテーブルを作成

5. 開発サーバーの起動
```bash
npm run dev
```

ブラウザで http://localhost:3000 にアクセス

### Supabaseセットアップ

1. [Supabase](https://supabase.com)でプロジェクトを作成
2. `database/schema.sql`の内容をSQLエディターで実行
3. 認証設定でEmail認証を有効化
4. プロジェクト設定からAPIキーを取得し、環境変数に設定

### OpenAI APIセットアップ

1. [OpenAI](https://openai.com/api/)でアカウント作成
2. APIキーを生成
3. 課金設定を行い、使用制限を設定
4. 環境変数にAPIキーを設定

## 使用方法

### 基本的なワークフロー

1. **アカウント作成・ログイン**
   - 初回利用時はアカウントを作成
   - メールアドレスとパスワードでログイン

2. **サイト登録**
   - ダッシュボードから新しいサイトを追加
   - 分析対象のサイトURLを入力

3. **URLクロール**
   - サイト詳細ページでクロールを開始
   - 自動的にサイト内のURLを収集

4. **AI分析実行**
   - 分析ボタンをクリックしてAI分析を開始
   - サイトの概要とトピッククラスターが自動生成

5. **記事生成**
   - トピッククラスタータブで生成したい記事を選択
   - 記事生成ボタンをクリック

6. **記事編集・エクスポート**
   - 生成された記事をマークダウンエディターで編集
   - マークダウンまたはHTML形式でエクスポート

### 高度な使用方法

- **手動URL追加**: 特定のページを手動で追加して分析対象に含める
- **クラスター構造の調整**: 生成されたトピッククラスターの構造を調整
- **記事の段階的生成**: 必要な記事のみを選択的に生成
- **コンテンツの継続的改善**: 定期的な再分析とコンテンツ更新

## ファイル構造

```
src/
├── app/                    # Next.js App Router
│   ├── api/               # APIエンドポイント
│   ├── auth/              # 認証ページ
│   ├── dashboard/         # ダッシュボード
│   ├── sites/             # サイト管理
│   └── articles/          # 記事編集
├── components/            # Reactコンポーネント
│   ├── auth/             # 認証関連
│   ├── dashboard/        # ダッシュボード関連
│   ├── sites/            # サイト管理関連
│   └── articles/         # 記事関連
├── lib/                  # ユーティリティライブラリ
│   ├── supabase.ts       # Supabaseクライアント
│   ├── ai.ts             # AI分析ロジック
│   └── scraper.ts        # Webスクレイピング
├── types/                # TypeScript型定義
└── utils/                # ヘルパー関数
```

## API エンドポイント

### サイト管理
- `POST /api/sites/crawl` - サイトクロール開始
- `POST /api/sites/analyze` - サイト分析開始

### 記事管理
- `POST /api/articles/generate` - 記事生成開始

## 貢献

このプロジェクトは開発中です。バグ報告や機能提案をお待ちしています。

## ライセンス

このプロジェクトはMITライセンスの下で公開されています。

## 注意事項

- OpenAI APIの使用には料金が発生します
- Webスクレイピングは対象サイトの利用規約を遵守してください
- 大量のコンテンツ生成時はAPI制限にご注意ください
- 本ツールは教育・研究目的での使用を推奨します