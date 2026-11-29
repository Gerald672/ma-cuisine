-- Module Cocktails : favoris + listes enregistrées (à exécuter une fois dans Supabase > SQL Editor)
create table if not exists public.cocktail_favorites (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  cocktail_id text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, cocktail_id)
);
create table if not exists public.cocktail_lists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  nom text not null,
  source_id text,
  cocktail_ids text[] not null default '{}',
  created_at timestamptz not null default now()
);
create index if not exists cocktail_lists_user_idx on public.cocktail_lists(user_id);

alter table public.cocktail_favorites enable row level security;
alter table public.cocktail_lists enable row level security;

do $$ begin
  drop policy if exists cocktail_favorites_select on public.cocktail_favorites;
  drop policy if exists cocktail_favorites_insert on public.cocktail_favorites;
  drop policy if exists cocktail_favorites_delete on public.cocktail_favorites;
  drop policy if exists cocktail_lists_select on public.cocktail_lists;
  drop policy if exists cocktail_lists_insert on public.cocktail_lists;
  drop policy if exists cocktail_lists_update on public.cocktail_lists;
  drop policy if exists cocktail_lists_delete on public.cocktail_lists;
end $$;

create policy cocktail_favorites_select on public.cocktail_favorites for select to authenticated using (user_id = (select auth.uid()));
create policy cocktail_favorites_insert on public.cocktail_favorites for insert to authenticated with check (user_id = (select auth.uid()));
create policy cocktail_favorites_delete on public.cocktail_favorites for delete to authenticated using (user_id = (select auth.uid()));
create policy cocktail_lists_select on public.cocktail_lists for select to authenticated using (user_id = (select auth.uid()));
create policy cocktail_lists_insert on public.cocktail_lists for insert to authenticated with check (user_id = (select auth.uid()));
create policy cocktail_lists_update on public.cocktail_lists for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy cocktail_lists_delete on public.cocktail_lists for delete to authenticated using (user_id = (select auth.uid()));
