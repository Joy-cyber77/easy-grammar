create extension if not exists "pgcrypto";

create table if not exists students (
  id uuid primary key default gen_random_uuid(),
  class_code text not null,
  name text not null,
  created_at timestamptz not null default now(),
  unique (class_code, name)
);

create table if not exists progress (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references students(id) on delete cascade,
  topic_id text not null,
  completed boolean not null default false,
  best_score numeric not null default 0,
  last_attempt timestamptz not null default now(),
  unique (student_id, topic_id)
);

alter table students enable row level security;
alter table progress enable row level security;

-- 교실용: 익명 접속에 읽기/삽입/수정만 허용, 삭제 금지
create policy "students_select" on students for select using (true);
create policy "students_insert" on students for insert with check (true);
create policy "progress_select" on progress for select using (true);
create policy "progress_insert" on progress for insert with check (true);
create policy "progress_update" on progress for update using (true) with check (true);
