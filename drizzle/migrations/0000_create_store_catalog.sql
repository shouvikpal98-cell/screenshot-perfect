create type public.app_role as enum ('admin', 'user');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null,
  role public.app_role not null,
  unique (user_id, role)
);
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "Users read own roles" on public.user_roles for select to authenticated using (user_id = (select auth.uid()));

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.user_roles where user_id = _user_id and role = _role) $$;
revoke execute on function public.has_role(uuid, public.app_role) from public, anon;
grant execute on function public.has_role(uuid, public.app_role) to authenticated, service_role;

create table public.categories (
  slug text primary key,
  name text not null,
  blurb text not null default '',
  sort_order integer not null default 0,
  image_url text,
  created_at timestamptz not null default now()
);
grant select on public.categories to anon, authenticated;
grant insert, update, delete on public.categories to authenticated;
grant all on public.categories to service_role;
alter table public.categories enable row level security;
create policy "Anyone reads categories" on public.categories for select to anon, authenticated using (true);
create policy "Admins insert categories" on public.categories for insert to authenticated with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update categories" on public.categories for update to authenticated using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete categories" on public.categories for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

create table public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  category_slug text not null references public.categories(slug) on update cascade on delete restrict,
  description text not null default '',
  processing text,
  storage text,
  alt_names text[] not null default '{}',
  variants jsonb not null default '[]'::jsonb,
  images text[] not null default '{}',
  featured boolean not null default false,
  sort_order integer not null default 0,
  status text not null default 'active',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index products_category_slug_idx on public.products (category_slug);
create index products_status_sort_idx on public.products (status, sort_order);
grant select on public.products to anon, authenticated;
grant insert, update, delete on public.products to authenticated;
grant all on public.products to service_role;
alter table public.products enable row level security;
create policy "Public reads active products" on public.products for select to anon using (status = 'active');
create policy "Signed-in reads active, admins read all" on public.products for select to authenticated using (status = 'active' or (select public.has_role((select auth.uid()), 'admin')));
create policy "Admins insert products" on public.products for insert to authenticated with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update products" on public.products for update to authenticated using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete products" on public.products for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

create table public.site_settings (
  key text primary key,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
grant select on public.site_settings to anon, authenticated;
grant insert, update, delete on public.site_settings to authenticated;
grant all on public.site_settings to service_role;
alter table public.site_settings enable row level security;
create policy "Anyone reads settings" on public.site_settings for select to anon, authenticated using (true);
create policy "Admins insert settings" on public.site_settings for insert to authenticated with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update settings" on public.site_settings for update to authenticated using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete settings" on public.site_settings for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

create table public.policies (
  slug text primary key,
  title text not null,
  body text not null,
  updated_at timestamptz not null default now()
);
grant select on public.policies to anon, authenticated;
grant insert, update, delete on public.policies to authenticated;
grant all on public.policies to service_role;
alter table public.policies enable row level security;
create policy "Anyone reads policies" on public.policies for select to anon, authenticated using (true);
create policy "Admins insert policies" on public.policies for insert to authenticated with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins update policies" on public.policies for update to authenticated using ((select public.has_role((select auth.uid()), 'admin'))) with check ((select public.has_role((select auth.uid()), 'admin')));
create policy "Admins delete policies" on public.policies for delete to authenticated using ((select public.has_role((select auth.uid()), 'admin')));

insert into public.user_roles (user_id, role) values ('4eddd598-cded-4afa-9a91-4b0def3c9e5a', 'admin');

insert into public.categories (slug, name, blurb, sort_order) values
  ('pulses', 'Pulses & Dals', 'Split dals for everyday cooking, from gavran mung to tur and chana.', 1),
  ('whole-legumes', 'Whole Legumes', 'Whole mung, red tur and chana, kept whole and unsplit.', 2),
  ('grains-millets', 'Grains & Millets', 'Bajra, jowar, unpolished rice and khapli wheat for the daily table.', 3),
  ('cold-pressed-oils', 'Cold-Pressed Oils', 'Oils extracted the traditional Lakdi Ghana way.', 4),
  ('natural-jaggery', 'Natural Jaggery', 'Jaggery as syrup, powder, cubes and blocks.', 5),
  ('flours-staples', 'Flours & Staples', 'Traditional flours and other staples, arriving soon.', 6);

insert into public.products (slug, name, category_slug, description, processing, alt_names, variants, featured, sort_order) values
  ('residue-free-gavran-mung-dal', 'Residue Free Gavran Mung Dal', 'pulses', 'Split gavran mung dal from our residue-free product range. A light, everyday dal for the family kitchen.', null, '{moong,moong dal,mung,green gram,split mung}', '[{"size":"500 gm","price":null,"available":true},{"size":"1 kg","price":null,"available":true}]', true, 1),
  ('residue-free-gavran-tur-dal', 'Residue Free Gavran Tur Dal', 'pulses', 'Split gavran tur dal from our residue-free product range, the staple behind everyday varan and dal.', null, '{toor,toor dal,arhar,pigeon pea,tur}', '[{"size":"500 gm","price":null,"available":true},{"size":"1 kg","price":null,"available":true}]', true, 2),
  ('residue-free-gavran-chana-dal', 'Residue Free Gavran Harbhara / Chana Dal', 'pulses', 'Split gavran harbhara (chana) dal from our residue-free product range.', null, '{harbara,harbhara,chana,chana dal,bengal gram,chickpea}', '[{"size":"500 gm","price":null,"available":true},{"size":"1 kg","price":null,"available":true}]', false, 3),
  ('residue-free-gavran-mung', 'Residue Free Gavran Mung', 'whole-legumes', 'Whole gavran mung from our residue-free product range, kept whole and unsplit.', null, '{moong,whole moong,green gram,mung}', '[{"size":"500 gm","price":null,"available":true},{"size":"1 kg","price":null,"available":true}]', false, 4),
  ('residue-free-gavran-red-tur', 'Residue Free Gavran Red Tur', 'whole-legumes', 'Whole gavran red tur from our residue-free product range.', null, '{toor,whole tur,red toor,pigeon pea,tur}', '[{"size":"500 gm","price":null,"available":true},{"size":"1 kg","price":null,"available":true}]', false, 5),
  ('residue-free-chana-harbara', 'Residue Free Chana / Harbara', 'whole-legumes', 'Whole chana (harbara) from our residue-free product range.', null, '{harbara,harbhara,chana,whole chana,bengal gram,chickpea}', '[{"size":"500 gm","price":null,"available":true},{"size":"1 kg","price":null,"available":true}]', false, 6),
  ('cold-pressed-coconut-oil', 'Cold Pressed / Lakdi Ghana Coconut Oil', 'cold-pressed-oils', 'Coconut oil extracted the traditional Lakdi Ghana way.', 'Cold pressed using the traditional Lakdi Ghana (wooden press) method.', '{lakdi ghana,wood pressed,cold pressed,coconut,nariyal,khobra}', '[{"size":"200 ml","price":null,"available":true}]', true, 7),
  ('cold-pressed-safflower-oil', 'Cold Pressed / Lakdi Ghana Safflower Oil', 'cold-pressed-oils', 'Safflower oil extracted the traditional Lakdi Ghana way.', 'Cold pressed using the traditional Lakdi Ghana (wooden press) method.', '{lakdi ghana,wood pressed,cold pressed,safflower,kardai,karadi}', '[{"size":"1 lit","price":null,"available":true},{"size":"5 lit","price":null,"available":true}]', false, 8),
  ('cold-pressed-sunflower-oil', 'Cold Pressed / Lakdi Ghana Sunflower Oil', 'cold-pressed-oils', 'Sunflower oil extracted the traditional Lakdi Ghana way.', 'Cold pressed using the traditional Lakdi Ghana (wooden press) method.', '{lakdi ghana,wood pressed,cold pressed,sunflower,suryaphool}', '[{"size":"1 lit","price":null,"available":true},{"size":"5 lit","price":null,"available":true}]', false, 9),
  ('cold-pressed-groundnut-oil', 'Cold Pressed / Lakdi Ghana Groundnut Oil', 'cold-pressed-oils', 'Groundnut oil extracted the traditional Lakdi Ghana way.', 'Cold pressed using the traditional Lakdi Ghana (wooden press) method.', '{lakdi ghana,wood pressed,cold pressed,groundnut,peanut,shengdana}', '[{"size":"1 lit","price":null,"available":true},{"size":"5 lit","price":null,"available":true}]', true, 10),
  ('residue-free-gavran-bajra', 'Residue Free Gavran Bajra', 'grains-millets', 'Gavran bajra from our residue-free product range, for bhakri and everyday millet cooking.', null, '{bajri,pearl millet,millet,bajra}', '[{"size":"2 kg","price":null,"available":true},{"size":"5 kg","price":null,"available":true}]', false, 11),
  ('residue-free-jamkhed-jowar', 'Residue Free Jamkhed Jowar', 'grains-millets', 'Jamkhed jowar from our residue-free product range, for bhakri and everyday millet cooking.', null, '{jwari,jowar,sorghum,millet,jamkhed}', '[{"size":"2 kg","price":null,"available":true},{"size":"5 kg","price":null,"available":true}]', true, 12),
  ('residue-free-unpolished-indrayani-rice', 'Residue Free Unpolished Indrayani Rice', 'grains-millets', 'Unpolished Indrayani rice from our residue-free product range.', 'Left unpolished.', '{indrayani,rice,tandul,chawal,unpolished}', '[{"size":"1 kg","price":null,"available":true},{"size":"2 kg","price":null,"available":true},{"size":"5 kg","price":null,"available":true}]', true, 13),
  ('residue-free-khapli-emmer-wheat', 'Residue Free Khapli / Emmer Wheat', 'grains-millets', 'Khapli (emmer) wheat from our residue-free product range.', null, '{khapli,emmer,wheat,gehu,gahu}', '[{"size":"2 kg","price":null,"available":true},{"size":"5 kg","price":null,"available":true}]', true, 14),
  ('natural-jaggery-syrup', 'Natural Jaggery Syrup', 'natural-jaggery', 'Natural jaggery in pourable syrup form.', null, '{jaggery,gul,gur,kakvi,liquid jaggery,syrup}', '[{"size":"500 ml","price":null,"available":true}]', false, 15),
  ('natural-jaggery-powder', 'Natural Jaggery Powder', 'natural-jaggery', 'Natural jaggery in an easy-to-use powder form.', null, '{jaggery,gul,gur,jaggery powder}', '[{"size":"500 gm","price":null,"available":true}]', true, 16),
  ('natural-jaggery-cubes', 'Natural Jaggery Cubes', 'natural-jaggery', 'Natural jaggery in small, ready-to-use cubes.', null, '{jaggery,gul,gur,jaggery cubes}', '[{"size":"500 gm","price":null,"available":true}]', false, 17),
  ('natural-jaggery-block', 'Natural Jaggery Block', 'natural-jaggery', 'Natural jaggery in a traditional block.', null, '{jaggery,gul,gur,jaggery block,dhep}', '[{"size":"950 gm","price":null,"available":true}]', false, 18);