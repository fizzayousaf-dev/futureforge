-- Run once in the Supabase SQL Editor
create table if not exists skill_content(skill text not null,grp text not null,lang text not null,content jsonb not null,created_at timestamptz not null default now(),primary key(skill,grp,lang));
alter table skill_content enable row level security;
create policy read_sc on skill_content for select to authenticated using (true);
create policy add_sc on skill_content for insert to authenticated with check (true);
create table if not exists attempts(id uuid primary key default gen_random_uuid(),child_id uuid not null references children on delete cascade,skill text not null,mission text not null,rating int not null check (rating between 1 and 5),feedback jsonb not null,created_at timestamptz not null default now());
alter table attempts enable row level security;
create policy own_attempts on attempts for all using (exists(select 1 from children c where c.id=child_id and c.parent_id=auth.uid())) with check (exists(select 1 from children c where c.id=child_id and c.parent_id=auth.uid()));
grant select,insert on skill_content to authenticated;
grant select,insert,update,delete on attempts to authenticated;
