-- 統計検定2級ドリル: クラウド同期用のテーブル
-- 100日週間トラッカー・家計簿と同じ共有Supabaseプロジェクト(wgfchfcfgznfhdyefnpg)にテーブルを追加する。
-- 実行方法: Supabaseダッシュボード > SQL Editor > New query に貼り付けて実行する。何度実行しても壊れない。
--
-- 1ユーザー1行。アプリの記録(解答の記録・復習リスト・ノートの見直し・模試履歴など)を data にJSONで丸ごと入れる。
-- 端末が2台以上あるときは updated_at が新しい方をアプリ側で採用する。
-- ログインはメールアドレス+パスワード(家計簿と同じ)。匿名ログインだと端末ごとに別人になり、スマホとPCで共有できないため。

create table if not exists public.stats2_progress (
  user_id uuid primary key default auth.uid() references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

alter table public.stats2_progress enable row level security;

drop policy if exists "select own stats2_progress" on public.stats2_progress;
create policy "select own stats2_progress"
  on public.stats2_progress for select
  using (auth.uid() = user_id);

drop policy if exists "insert own stats2_progress" on public.stats2_progress;
create policy "insert own stats2_progress"
  on public.stats2_progress for insert
  with check (auth.uid() = user_id);

drop policy if exists "update own stats2_progress" on public.stats2_progress;
create policy "update own stats2_progress"
  on public.stats2_progress for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "delete own stats2_progress" on public.stats2_progress;
create policy "delete own stats2_progress"
  on public.stats2_progress for delete
  using (auth.uid() = user_id);
