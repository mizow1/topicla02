# Design Document

## Overview

SEOトピッククラスターツールは、トピッククラスター理論に基づいてサイトのSEO評価を向上させるためのWebアプリケーションです。ユーザーはサイトのURLを登録し、自動分析によってトピッククラスターの提案を受け、高品質な記事を自動生成できます。

技術スタック：
- **フロントエンド**: Next.js 14 (App Router), TypeScript, Tailwind CSS
- **バックエンド**: Next.js API Routes, Supabase
- **データベース**: PostgreSQL (Supabase)
- **認証**: Supabase Auth
- **デプロイ**: Vercel
- **AI**: OpenAI GPT API

## Architecture

### システム構成図

```mermaid
graph TB
    A[ユーザー] --> B[Next.js Frontend]
    B --> C[Next.js API Routes]
    C --> D[Supabase Database]
    C --> E[OpenAI API]
    C --> F[Web Scraping Service]
    
    subgraph "Vercel"
        B
        C
    end
    
    subgraph "Supabase"
        D
        G[Auth Service]
    end
    
    B --> G
```

### データフロー

1. **ユーザー認証**: Supabase Authによる認証
2. **サイト登録**: URLの登録とクロール開始
3. **コンテンツ分析**: スクレイピングしたコンテンツをAIで分析
4. **トピッククラスター生成**: AI分析結果からトピッククラスターを生成
5. **記事生成**: 選択されたクラスターに基づいて記事を自動生成

## Components and Interfaces

### フロントエンドコンポーネント

#### 1. 認証関連
- `LoginForm`: ログインフォーム
- `SignupForm`: サインアップフォーム
- `AuthLayout`: 認証レイアウト

#### 2. ダッシュボード
- `Dashboard`: メインダッシュボード
- `SiteSelector`: サイト選択コンポーネント
- `SiteList`: サイト一覧表示

#### 3. サイト管理
- `SiteForm`: サイト追加フォーム
- `UrlList`: URL一覧表示
- `UrlManager`: URL管理コンポーネント

#### 4. トピッククラスター
- `TopicClusterTree`: ツリー構造表示コンポーネント
- `ClusterNode`: クラスターノードコンポーネント
- `ClusterForm`: クラスター追加フォーム

#### 5. 記事管理
- `ArticleEditor`: マークダウンエディター
- `ArticleList`: 記事一覧
- `ArticleExporter`: 記事エクスポート機能

### API エンドポイント

#### 認証
- `POST /api/auth/signup` - ユーザー登録
- `POST /api/auth/login` - ログイン
- `POST /api/auth/logout` - ログアウト

#### サイト管理
- `GET /api/sites` - サイト一覧取得
- `POST /api/sites` - サイト作成
- `PUT /api/sites/:id` - サイト更新
- `DELETE /api/sites/:id` - サイト削除

#### URL管理
- `GET /api/sites/:id/urls` - URL一覧取得
- `POST /api/sites/:id/urls` - URL追加
- `POST /api/sites/:id/crawl` - サイトクロール開始

#### 分析・トピッククラスター
- `POST /api/sites/:id/analyze` - サイト分析開始
- `GET /api/sites/:id/clusters` - トピッククラスター取得
- `POST /api/sites/:id/clusters` - クラスター追加生成

#### 記事管理
- `GET /api/articles` - 記事一覧取得
- `POST /api/articles/generate` - 記事生成
- `PUT /api/articles/:id` - 記事更新
- `GET /api/articles/:id/export` - 記事エクスポート

## Data Models

### User
```typescript
interface User {
  id: string;
  email: string;
  created_at: string;
  updated_at: string;
}
```

### Site
```typescript
interface Site {
  id: string;
  user_id: string;
  name: string;
  url: string;
  description?: string;
  analysis_status: 'pending' | 'analyzing' | 'completed' | 'failed';
  created_at: string;
  updated_at: string;
}
```

### SiteUrl
```typescript
interface SiteUrl {
  id: string;
  site_id: string;
  url: string;
  title?: string;
  content?: string;
  crawl_status: 'pending' | 'crawling' | 'completed' | 'failed';
  created_at: string;
  updated_at: string;
}
```

### TopicCluster
```typescript
interface TopicCluster {
  id: string;
  site_id: string;
  name: string;
  type: 'pillar' | 'cluster';
  parent_id?: string;
  title: string;
  meta_description: string;
  tags: string[];
  keywords: string[];
  position: { x: number; y: number };
  created_at: string;
  updated_at: string;
}
```

### Article
```typescript
interface Article {
  id: string;
  cluster_id: string;
  title: string;
  content: string;
  word_count: number;
  status: 'draft' | 'generating' | 'completed';
  created_at: string;
  updated_at: string;
}
```

## Error Handling

### エラーカテゴリ

1. **認証エラー**
   - 無効な認証情報
   - セッション期限切れ
   - 権限不足

2. **バリデーションエラー**
   - 不正な入力データ
   - 必須フィールドの欠如
   - データ形式エラー

3. **外部サービスエラー**
   - OpenAI API エラー
   - Webスクレイピングエラー
   - ネットワークエラー

4. **システムエラー**
   - データベース接続エラー
   - サーバー内部エラー

### エラーハンドリング戦略

- **フロントエンド**: React Error Boundaryとtoast通知
- **API**: 統一されたエラーレスポンス形式
- **ログ**: Vercelの組み込みログ機能を使用
- **リトライ機能**: 外部API呼び出しの自動リトライ

## Testing Strategy

### テスト種別

1. **単体テスト**
   - Jest + React Testing Library
   - API関数のテスト
   - ユーティリティ関数のテスト

2. **統合テスト**
   - API エンドポイントのテスト
   - データベース操作のテスト

3. **E2Eテスト**
   - Playwright使用
   - 主要なユーザーフローのテスト

### テスト対象

- ユーザー認証フロー
- サイト登録・管理機能
- トピッククラスター生成
- 記事生成機能
- データの永続化

### テスト環境

- **開発**: ローカル環境 + Supabase Local
- **ステージング**: Vercel Preview + Supabase Staging
- **本番**: Vercel Production + Supabase Production