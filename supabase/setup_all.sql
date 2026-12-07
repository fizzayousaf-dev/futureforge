create table children(
 id uuid primary key default gen_random_uuid(),
 parent_id uuid not null default auth.uid() references auth.users on delete cascade,
 name text not null check (char_length(name) between 1 and 40),
 age int not null check (age between 1 and 18),
 interests text[] not null default '{}',
 consent boolean not null default false,
 code text not null default upper(substr(md5(random()::text),1,6)),
 created_at timestamptz not null default now());
create table roadmaps(
 id uuid primary key default gen_random_uuid(),
 child_id uuid not null references children on delete cascade,
 content jsonb not null,
 created_at timestamptz not null default now());
create table progress(
 roadmap_id uuid not null references roadmaps on delete cascade,
 task_key text not null,
 done boolean not null default true,
 primary key(roadmap_id,task_key));
alter table children enable row level security;
alter table roadmaps enable row level security;
alter table progress enable row level security;
create policy own_children on children for all using (parent_id=auth.uid()) with check (parent_id=auth.uid());
create policy own_roadmaps on roadmaps for all using (exists(select 1 from children c where c.id=child_id and c.parent_id=auth.uid())) with check (exists(select 1 from children c where c.id=child_id and c.parent_id=auth.uid()));
create policy own_progress on progress for all using (exists(select 1 from roadmaps r join children c on c.id=r.child_id where r.id=roadmap_id and c.parent_id=auth.uid())) with check (exists(select 1 from roadmaps r join children c on c.id=r.child_id where r.id=roadmap_id and c.parent_id=auth.uid()));

create table if not exists skill_content(skill text not null,grp text not null,lang text not null,content jsonb not null,created_at timestamptz not null default now(),primary key(skill,grp,lang));
alter table skill_content enable row level security;
create policy read_sc on skill_content for select to authenticated using (true);
create policy add_sc on skill_content for insert to authenticated with check (true);
create table if not exists attempts(id uuid primary key default gen_random_uuid(),child_id uuid not null references children on delete cascade,skill text not null,mission text not null,rating int not null check (rating between 1 and 5),feedback jsonb not null,created_at timestamptz not null default now());
alter table attempts enable row level security;
create policy own_attempts on attempts for all using (exists(select 1 from children c where c.id=child_id and c.parent_id=auth.uid())) with check (exists(select 1 from children c where c.id=child_id and c.parent_id=auth.uid()));
grant select,insert on skill_content to authenticated;
grant select,insert,update,delete on attempts to authenticated;
