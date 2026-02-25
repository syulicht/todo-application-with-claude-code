-- =============================================
-- TaskFlow - Supabase セットアップ SQL
-- Supabase Dashboard > SQL Editor で実行
-- =============================================

-- tasks テーブル作成
CREATE TABLE IF NOT EXISTS tasks (
  id          UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id     UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  title       TEXT NOT NULL,
  description TEXT,
  status      TEXT DEFAULT 'todo'   CHECK (status IN ('todo', 'in_progress', 'done')),
  priority    TEXT DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high')),
  category    TEXT,
  due_date    DATE,
  position    INTEGER DEFAULT 0,
  created_at  TIMESTAMPTZ DEFAULT NOW(),
  updated_at  TIMESTAMPTZ DEFAULT NOW()
);

-- インデックス（パフォーマンス向上）
CREATE INDEX IF NOT EXISTS tasks_user_id_idx ON tasks(user_id);
CREATE INDEX IF NOT EXISTS tasks_position_idx ON tasks(user_id, position);

-- Row Level Security（他ユーザーのデータを見せない）
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;

CREATE POLICY "自分のタスクのみ参照" ON tasks
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "自分のタスクのみ作成" ON tasks
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "自分のタスクのみ更新" ON tasks
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "自分のタスクのみ削除" ON tasks
  FOR DELETE USING (auth.uid() = user_id);

-- updated_at 自動更新トリガー
CREATE OR REPLACE FUNCTION update_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER tasks_updated_at
  BEFORE UPDATE ON tasks
  FOR EACH ROW EXECUTE FUNCTION update_updated_at();
