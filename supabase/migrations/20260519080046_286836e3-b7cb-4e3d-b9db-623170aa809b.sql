
create table public.post_summaries (
  post_id text primary key,
  takeaways jsonb not null,
  summary text,
  model text,
  created_at timestamptz not null default now()
);
alter table public.post_summaries enable row level security;
create policy "post_summaries_public_read" on public.post_summaries for select using (true);
