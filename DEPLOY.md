# デプロイ手順

## 1. Supabase セットアップ

1. [supabase.com](https://supabase.com) にログイン
2. 「New Project」でプロジェクト作成
3. `Settings > API` を開き以下をメモ:
   - **Project URL** → `NEXT_PUBLIC_SUPABASE_URL`
   - **anon / public key** → `NEXT_PUBLIC_SUPABASE_ANON_KEY`

4. `SQL Editor` を開き `supabase-schema.sql` の内容を全選択して実行

5. `Authentication > Providers > Email` が有効なことを確認

---

## 2. .env.local を埋める

```env
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJxxx...
```

---

## 3. ローカルで動作確認

```bash
npm run dev
# http://localhost:3000 を開く
```

---

## 4. GitHub にプッシュ

```bash
git init
git add .
git commit -m "initial commit"
git remote add origin https://github.com/<your-username>/taskflow.git
git push -u origin main
```

---

## 5. Vercel にデプロイ

1. [vercel.com](https://vercel.com) にログイン
2. 「Add New Project」→ GitHubリポジトリを選択
3. 「Environment Variables」に以下を追加:

| Key | Value |
|-----|-------|
| `NEXT_PUBLIC_SUPABASE_URL` | SupabaseのProject URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabaseのanon key |

4. 「Deploy」ボタンを押すだけ → 完了

---

## 6. Supabase に本番URLを登録

1. Supabase Dashboard > `Authentication > URL Configuration`
2. **Site URL** に `https://your-app.vercel.app` を設定
3. **Redirect URLs** に `https://your-app.vercel.app/auth/callback` を追加

---

## フェーズ2（チーム機能）追加時の拡張ポイント

- `workspaces` テーブルを追加してマルチテナント対応
- `workspace_members` テーブルで招待/権限管理
- tasks に `assigned_to`, `workspace_id` カラムを追加
- Supabase RLS ポリシーをワークスペース単位に更新
