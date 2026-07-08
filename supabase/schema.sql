create table if not exists public.pages (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null,
  category text not null default '文档目录',
  status text not null default 'published' check (status in ('draft', 'published')),
  updated_at timestamptz not null default now(),
  source_url text default '',
  tags text[] not null default '{}',
  meta jsonb not null default '{}'::jsonb
);

create table if not exists public.page_blocks (
  id uuid primary key default gen_random_uuid(),
  page_id uuid not null references public.pages(id) on delete cascade,
  sort_order integer not null default 0,
  type text not null,
  payload jsonb not null default '{}'::jsonb
);

create table if not exists public.nav_items (
  id uuid primary key default gen_random_uuid(),
  code text,
  title text not null,
  category text not null default '文档目录',
  target_type text not null default 'page' check (target_type in ('page', 'external', 'pdf')),
  target_value text not null,
  sort_order integer not null default 0,
  is_visible boolean not null default true
);

create table if not exists public.page_versions (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  editor text not null default 'admin',
  snapshot jsonb not null default '{}'::jsonb
);

alter table public.nav_items add column if not exists code text;

create index if not exists idx_pages_status on public.pages(status);
create index if not exists idx_page_blocks_page_id on public.page_blocks(page_id, sort_order);
create index if not exists idx_nav_items_sort on public.nav_items(category, sort_order);
create unique index if not exists idx_nav_items_code on public.nav_items(code) where code is not null;
create index if not exists idx_page_versions_created_at on public.page_versions(created_at desc);

alter table public.pages enable row level security;
alter table public.page_blocks enable row level security;
alter table public.nav_items enable row level security;
alter table public.page_versions enable row level security;

drop policy if exists "public can read published pages" on public.pages;
create policy "public can read published pages"
on public.pages
for select
using (status = 'published');

drop policy if exists "public can read blocks of published pages" on public.page_blocks;
create policy "public can read blocks of published pages"
on public.page_blocks
for select
using (
  exists (
    select 1
    from public.pages
    where public.pages.id = page_blocks.page_id
      and public.pages.status = 'published'
  )
);

drop policy if exists "public can read visible nav items" on public.nav_items;
create policy "public can read visible nav items"
on public.nav_items
for select
using (is_visible = true);

drop policy if exists "authenticated can manage pages" on public.pages;
create policy "authenticated can manage pages"
on public.pages
for all
to authenticated
using (true)
with check (true);

drop policy if exists "authenticated can manage page_blocks" on public.page_blocks;
create policy "authenticated can manage page_blocks"
on public.page_blocks
for all
to authenticated
using (true)
with check (true);

drop policy if exists "authenticated can manage nav_items" on public.nav_items;
create policy "authenticated can manage nav_items"
on public.nav_items
for all
to authenticated
using (true)
with check (true);

drop policy if exists "authenticated can manage page_versions" on public.page_versions;
create policy "authenticated can manage page_versions"
on public.page_versions
for all
to authenticated
using (true)
with check (true);
