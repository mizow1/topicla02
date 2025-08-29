# Supabaseデータベースセットアップ手順

このプロジェクトでSupabaseが正常に動作するために必要なデータベースセットアップ手順です。

## 1. Supabaseプロジェクトの作成

1. [Supabase](https://supabase.com/)にアクセス
2. 新しいプロジェクトを作成
3. プロジェクト名とデータベースパスワードを設定

## 2. データベーススキーマの適用

以下の手順でデータベーススキーマを適用します：

1. Supabaseダッシュボードの「SQL Editor」を開く
2. `database/schema.sql`の内容をコピー＆ペースト
3. 「RUN」ボタンをクリックしてスキーマを実行

## 3. 環境変数の設定

Supabaseダッシュボードの「Settings」→「API」から以下の情報を取得し、`.env`ファイルに設定：

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
```

## 4. 認証設定

1. Supabaseダッシュボードの「Authentication」→「Settings」を開く
2. 「Site URL」に本番環境のURLを設定（開発中は `http://localhost:3000`）
3. 「Redirect URLs」に認証後のリダイレクトURLを追加

## 5. Row Level Security (RLS) の確認

データベーススキーマにはRLSポリシーが含まれていますが、以下の点を確認してください：

- 各テーブルでRLSが有効になっている
- 適切なポリシーが設定されている
- ユーザーが自分のデータのみアクセスできる

## 6. デバッグページでの確認

設定完了後、`/debug` ページでデータベース接続を確認できます：

- ユーザー認証の状態
- テーブルへのアクセス権限
- データベース接続の状態

## トラブルシューティング

### 404エラーが発生する場合

1. データベーススキーマが正しく適用されているか確認
2. RLSポリシーが正しく設定されているか確認
3. 環境変数が正しく設定されているか確認
4. ユーザーが正しく認証されているか確認

### テーブルが見つからない場合

- `public` スキーマにテーブルが作成されているか確認
- テーブル名が正しいか確認
- Supabase UIの「Table Editor」でテーブルの存在を確認

### 権限エラーが発生する場合

- RLSポリシーが適切に設定されているか確認
- `auth.uid()` 関数が正しく動作しているか確認
- サービスロールキーを使用する場合は適切な権限があるか確認