-- ============ roles ============
create type public.app_role as enum ('admin', 'editor', 'user');

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade not null,
  role public.app_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);

grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;

create policy "Users can read their own roles" on public.user_roles
  for select to authenticated using (user_id = auth.uid());
create policy "Admins manage roles" on public.user_roles
  for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

-- ============ shared helpers ============
create or replace function public.update_updated_at_column()
returns trigger language plpgsql set search_path = public as $$
begin new.updated_at = now(); return new; end; $$;

-- ============ media ============
create table public.media (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,
  storage_path text,
  alt_en text not null default '',
  alt_id text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.media to anon;
grant select, insert, update, delete on public.media to authenticated;
grant all on public.media to service_role;
alter table public.media enable row level security;
create policy "Media is public" on public.media for select using (true);
create policy "Admins write media" on public.media for all to authenticated
  using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
create trigger media_updated_at before update on public.media
  for each row execute function public.update_updated_at_column();

-- ============ site settings ============
create table public.site_settings (
  id uuid primary key default gen_random_uuid(),
  key text not null unique,
  value_en text not null default '',
  value_id text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.site_settings to anon;
grant select, insert, update, delete on public.site_settings to authenticated;
grant all on public.site_settings to service_role;
alter table public.site_settings enable row level security;
create policy "Settings are public" on public.site_settings for select using (true);
create policy "Admins write settings" on public.site_settings for all to authenticated
  using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
create trigger site_settings_updated_at before update on public.site_settings
  for each row execute function public.update_updated_at_column();

-- ============ nav / footer ============
create table public.nav_items (
  id uuid primary key default gen_random_uuid(),
  placement text not null default 'header',
  key text not null,
  label_en text not null,
  label_id text not null,
  href text not null default '',
  badge_en text,
  badge_id text,
  sort_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (placement, key)
);
grant select on public.nav_items to anon;
grant select, insert, update, delete on public.nav_items to authenticated;
grant all on public.nav_items to service_role;
alter table public.nav_items enable row level security;
create policy "Nav is public" on public.nav_items for select using (true);
create policy "Admins write nav" on public.nav_items for all to authenticated
  using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
create trigger nav_items_updated_at before update on public.nav_items
  for each row execute function public.update_updated_at_column();

-- ============ page content (singleton field maps) ============
create table public.page_content (
  id uuid primary key default gen_random_uuid(),
  page text not null,
  key text not null,
  value_en text not null default '',
  value_id text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (page, key)
);
grant select on public.page_content to anon;
grant select, insert, update, delete on public.page_content to authenticated;
grant all on public.page_content to service_role;
alter table public.page_content enable row level security;
create policy "Page content is public" on public.page_content for select using (true);
create policy "Admins write page content" on public.page_content for all to authenticated
  using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
create trigger page_content_updated_at before update on public.page_content
  for each row execute function public.update_updated_at_column();

-- ordered repeating lists (hero lines, values, stats, paragraphs, fleet, addresses)
create table public.content_items (
  id uuid primary key default gen_random_uuid(),
  page text not null,
  group_key text not null,
  sort_order integer not null default 0,
  title_en text not null default '',
  title_id text not null default '',
  body_en text not null default '',
  body_id text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index content_items_lookup on public.content_items (page, group_key, sort_order);
grant select on public.content_items to anon;
grant select, insert, update, delete on public.content_items to authenticated;
grant all on public.content_items to service_role;
alter table public.content_items enable row level security;
create policy "Content items are public" on public.content_items for select using (true);
create policy "Admins write content items" on public.content_items for all to authenticated
  using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
create trigger content_items_updated_at before update on public.content_items
  for each row execute function public.update_updated_at_column();

-- ============ awards ============
create table public.awards (
  id uuid primary key default gen_random_uuid(),
  kind text not null default 'Award',
  year text not null,
  title text not null,
  awarded_by text not null default '',
  sort_order integer not null default 0,
  is_published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.awards to anon;
grant select, insert, update, delete on public.awards to authenticated;
grant all on public.awards to service_role;
alter table public.awards enable row level security;
create policy "Awards are public" on public.awards for select using (is_published);
create policy "Admins write awards" on public.awards for all to authenticated
  using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
create trigger awards_updated_at before update on public.awards
  for each row execute function public.update_updated_at_column();

-- ============ products ============
create table public.products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  sort_order integer not null default 0,
  is_published boolean not null default true,
  thumb_media_key text,
  hero_media_key text,
  title_en text not null default '',
  title_id text not null default '',
  desc_en text not null default '',
  desc_id text not null default '',
  lines_en text,
  lines_id text,
  mail_subject text not null default '',
  mail_body text not null default '',
  hero_title_en text not null default '',
  hero_title_id text not null default '',
  tag_en text not null default '',
  tag_id text not null default '',
  section_title_en text,
  section_title_id text,
  coming_soon_cta_en text,
  coming_soon_cta_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.products to anon;
grant select, insert, update, delete on public.products to authenticated;
grant all on public.products to service_role;
alter table public.products enable row level security;
create policy "Products are public" on public.products for select using (is_published);
create policy "Admins write products" on public.products for all to authenticated
  using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
create trigger products_updated_at before update on public.products
  for each row execute function public.update_updated_at_column();

-- section body paragraphs + coming soon paragraphs
create table public.product_paragraphs (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  kind text not null default 'section',
  sort_order integer not null default 0,
  body_en text not null default '',
  body_id text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.product_paragraphs to anon;
grant select, insert, update, delete on public.product_paragraphs to authenticated;
grant all on public.product_paragraphs to service_role;
alter table public.product_paragraphs enable row level security;
create policy "Product paragraphs are public" on public.product_paragraphs for select using (true);
create policy "Admins write product paragraphs" on public.product_paragraphs for all to authenticated
  using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
create trigger product_paragraphs_updated_at before update on public.product_paragraphs
  for each row execute function public.update_updated_at_column();

create table public.product_cards (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  sort_order integer not null default 0,
  title_en text not null default '',
  title_id text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.product_cards to anon;
grant select, insert, update, delete on public.product_cards to authenticated;
grant all on public.product_cards to service_role;
alter table public.product_cards enable row level security;
create policy "Product cards are public" on public.product_cards for select using (true);
create policy "Admins write product cards" on public.product_cards for all to authenticated
  using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
create trigger product_cards_updated_at before update on public.product_cards
  for each row execute function public.update_updated_at_column();

create table public.product_card_lines (
  id uuid primary key default gen_random_uuid(),
  card_id uuid not null references public.product_cards(id) on delete cascade,
  sort_order integer not null default 0,
  text_en text not null default '',
  text_id text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.product_card_lines to anon;
grant select, insert, update, delete on public.product_card_lines to authenticated;
grant all on public.product_card_lines to service_role;
alter table public.product_card_lines enable row level security;
create policy "Product card lines are public" on public.product_card_lines for select using (true);
create policy "Admins write product card lines" on public.product_card_lines for all to authenticated
  using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
create trigger product_card_lines_updated_at before update on public.product_card_lines
  for each row execute function public.update_updated_at_column();

create table public.product_logos (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  media_key text not null,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.product_logos to anon;
grant select, insert, update, delete on public.product_logos to authenticated;
grant all on public.product_logos to service_role;
alter table public.product_logos enable row level security;
create policy "Product logos are public" on public.product_logos for select using (true);
create policy "Admins write product logos" on public.product_logos for all to authenticated
  using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
create trigger product_logos_updated_at before update on public.product_logos
  for each row execute function public.update_updated_at_column();

-- ============ granular asphalt (BGA / LGA) ============
create table public.granular_asphalt_products (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  sort_order integer not null default 0,
  is_published boolean not null default true,
  hero_media_key text,
  report_media_key text,
  eyebrow_en text not null default '', eyebrow_id text not null default '',
  name_en text not null default '', name_id text not null default '',
  full_name_en text not null default '', full_name_id text not null default '',
  origin_en text not null default '', origin_id text not null default '',
  introduction_en text not null default '', introduction_id text not null default '',
  bitumen_label_en text not null default '', bitumen_label_id text not null default '',
  bitumen_value_en text not null default '', bitumen_value_id text not null default '',
  use_label_en text not null default '', use_label_id text not null default '',
  use_value_en text not null default '', use_value_id text not null default '',
  overview_title_en text not null default '', overview_title_id text not null default '',
  applications_title_en text not null default '', applications_title_id text not null default '',
  benefits_title_en text not null default '', benefits_title_id text not null default '',
  lab_title_en text not null default '', lab_title_id text not null default '',
  lab_description_en text not null default '', lab_description_id text not null default '',
  lab_pending_en text not null default '', lab_pending_id text not null default '',
  inquiry_title_en text not null default '', inquiry_title_id text not null default '',
  inquiry_body_en text not null default '', inquiry_body_id text not null default '',
  inquiry_cta_en text not null default '', inquiry_cta_id text not null default '',
  back_label_en text not null default '', back_label_id text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.granular_asphalt_products to anon;
grant select, insert, update, delete on public.granular_asphalt_products to authenticated;
grant all on public.granular_asphalt_products to service_role;
alter table public.granular_asphalt_products enable row level security;
create policy "Granular asphalt is public" on public.granular_asphalt_products for select using (is_published);
create policy "Admins write granular asphalt" on public.granular_asphalt_products for all to authenticated
  using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
create trigger granular_asphalt_products_updated_at before update on public.granular_asphalt_products
  for each row execute function public.update_updated_at_column();

create table public.granular_asphalt_lines (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.granular_asphalt_products(id) on delete cascade,
  kind text not null,
  sort_order integer not null default 0,
  text_en text not null default '',
  text_id text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.granular_asphalt_lines to anon;
grant select, insert, update, delete on public.granular_asphalt_lines to authenticated;
grant all on public.granular_asphalt_lines to service_role;
alter table public.granular_asphalt_lines enable row level security;
create policy "Granular asphalt lines are public" on public.granular_asphalt_lines for select using (true);
create policy "Admins write granular asphalt lines" on public.granular_asphalt_lines for all to authenticated
  using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
create trigger granular_asphalt_lines_updated_at before update on public.granular_asphalt_lines
  for each row execute function public.update_updated_at_column();

create table public.granular_asphalt_benefits (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.granular_asphalt_products(id) on delete cascade,
  sort_order integer not null default 0,
  title_en text not null default '', title_id text not null default '',
  description_en text not null default '', description_id text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
grant select on public.granular_asphalt_benefits to anon;
grant select, insert, update, delete on public.granular_asphalt_benefits to authenticated;
grant all on public.granular_asphalt_benefits to service_role;
alter table public.granular_asphalt_benefits enable row level security;
create policy "Granular asphalt benefits are public" on public.granular_asphalt_benefits for select using (true);
create policy "Admins write granular asphalt benefits" on public.granular_asphalt_benefits for all to authenticated
  using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
create trigger granular_asphalt_benefits_updated_at before update on public.granular_asphalt_benefits
  for each row execute function public.update_updated_at_column();

-- ============================================================
-- SEED DATA
-- ============================================================
insert into public.media (key, alt_en, alt_id) values
  ('hero-home','Asphalt road','Jalan aspal'),
  ('hero-about','Blueprint','Cetak biru'),
  ('hq','Aspindo head office','Kantor pusat Aspindo'),
  ('industry-bg','Industrial site','Area industri'),
  ('ship','Tanker ship','Kapal tanker'),
  ('logo-pertamina','Pertamina logo','Logo Pertamina'),
  ('logo-esso','Esso logo','Logo Esso'),
  ('thumb-asphalt','Asphalt','Aspal'),
  ('thumb-lpg','LPG','LPG'),
  ('thumb-bbm','BBM','BBM'),
  ('thumb-seafood','Seafood','Makanan laut'),
  ('hero-asphalt','Asphalt','Aspal'),
  ('hero-lpg','LPG cylinders','Tabung LPG'),
  ('hero-bbm','Fuel','Bahan bakar'),
  ('hero-seafood','Seafood','Makanan laut'),
  ('lab-report-bga','BGA laboratory report','Laporan laboratorium BGA'),
  ('lab-report-lga','LGA laboratory report','Laporan laboratorium LGA');

insert into public.site_settings (key, value_en, value_id) values
  ('email','bsean@aspindogroup.com','bsean@aspindogroup.com'),
  ('whatsapp','https://wa.me/6281938191551?text=I''m%20interested%20to%20know%20about%20your%20products','https://wa.me/6281938191551?text=I''m%20interested%20to%20know%20about%20your%20products'),
  ('copyright','Copyright 2021. All rights reserved.','Copyright 2021. All rights reserved.'),
  ('lang_toggle_en','ID','ID'),
  ('lang_toggle_id','EN','EN');

insert into public.nav_items (placement, key, label_en, label_id, href, sort_order) values
  ('header','home','Home','Menu Utama','/',1),
  ('header','products','Products','Produk','',2),
  ('header','blog','Blog','Berita','/blog',3),
  ('header','about','About','Tentang Kami','/about',4),
  ('header','contact','Contact','Kontak','/contact',5),
  ('footer','about','About','Tentang Kami','/about',1),
  ('footer','products','Products','Produk','/products/asphalt',2),
  ('footer','blog','Blog','Berita','/blog',3),
  ('footer','contact','Contact','Kontak','/contact',4);

insert into public.nav_items (placement, key, label_en, label_id, href, sort_order, badge_en, badge_id) values
  ('products','asphalt','Asphalt','Aspal','/products/asphalt',1,null,null),
  ('products','lpg','LPG','LPG','/products/lpg',2,null,null),
  ('products','bbm','BBM','BBM','/products/bbm',3,null,null),
  ('products','seafood','Seafood','Seafood','/products/seafood',4,'Upcoming','Upcoming');

insert into public.page_content (page, key, value_en, value_id) values
  ('footer','head_office','Head Office','Head Office'),
  ('home','banner_title','Aspindo Group','Aspindo Group'),
  ('home','banner_body','Founded in 1980, Aspindo Group has grown into an industry-leading Asphalt manufacturer in Indonesia. Our services include providing solution to infrastructure requirements and shipment across the nation.','Didirikan pada tahun 1980, Aspindo Group telah berkembang menjadi salah satu perusahaan terbesar di Indonesia dalam bidang pembuatan aspal. Perusahaan kami melayani dalam pemberian solusi kebutuhan pembangunan infrastruktur dan pengiriman aspal ke seluruh Indonesia.'),
  ('home','values_title','OUR CORE VALUES','NILAI UTAMA'),
  ('home','values_cta','Call us on Whatsapp','Hubungi Kami di Whatsapp'),
  ('home','selection_title','Product Selection','Produk Kami'),
  ('home','inquiry','Submit Inquiry','Kirim Pesan'),
  ('home','fleet_title','artillery','Armada'),
  ('about','hero_title','About Aspindo','Tentang Aspindo'),
  ('about','section_title','Our Company - Aspindo Group','Perusahaan - Aspindo Group'),
  ('contact','covid_title','Have COVID-19 Question?','Pertanyaan Mengenai COVID-19?'),
  ('contact','covid_cta','Email Us Now','Kirim E-Mail Sekarang'),
  ('contact','title','Contact Us','Kontak Kami'),
  ('contact','intro','Put your name and email, we will surely get back to you.','letakkan email beserta nama anda dan pihak marketing kami akan menghubungi anda kembali.'),
  ('contact','name','Name','Name'),
  ('contact','email','Email','Email'),
  ('contact','message','Message','Message'),
  ('contact','submit','Submit','Kirim'),
  ('contact','sent','Message sent — we''ll get back to you soon.','Pesan terkirim — kami akan segera menghubungi anda.'),
  ('contact','failed','Something went wrong. Please email us directly.','Terjadi kesalahan. Silakan email kami secara langsung.'),
  ('contact','head_office','Head Office','Head Office'),
  ('contact','jakarta','Jakarta','Jakarta'),
  ('blog','title','Blog','Berita');

insert into public.content_items (page, group_key, sort_order, title_en, title_id, body_en, body_id) values
  ('home','hero_title',1,'Indonesia''s Leading','Indonesia''s Leading','',''),
  ('home','hero_title',2,'Industrial Supplier','Industrial Supplier','',''),
  ('home','hero_sub',1,'Delivered.','Delivered.','',''),
  ('home','hero_sub',2,'Innovative.','Innovative.','',''),
  ('home','hero_sub',3,'Satisfied.','Satisfied.','',''),
  ('home','values',1,'EXCELLENT SERVICE','PELAYANAN YANG BAIK','is our COMMITMENT.','adalah komitmen kami'),
  ('home','values',2,'CUSTOMER SATISFACTION','KEPUASAN PELANGGAN','is our VALUE.','menjadi TUJUAN kami'),
  ('home','values',3,'EXPANSION','PERLUASAN','is our MISSION.','adalah MISI kami'),
  ('home','stats',1,'4','4','Asphalt Terminal','Terminal Aspal'),
  ('home','stats',2,'200','200','Tanker Truck','Truk Tanker'),
  ('home','stats',3,'2','2','Tanker Ship','Kapal Tanker'),
  ('home','fleet',1,'Truck','Truk','In enabling a mobile transportation on land, PT.Aspindo has dedicated itself to legally own 200 trucks available to increase mobility and provide better customer experience.','Untuk memampukan transportasi dalam darat, Aspindo saat ini memiliki 200 truk yang siap untuk dimobilisasi dalam pengiriman darat.'),
  ('home','fleet',2,'Ship','Kapal','As our business expands from 1980, PT.Aspindo has managed to legally own 2 tangker ships to give better services to our business partners as well a drastic cost reduction.','Dalam upaya memberikan kepuasan dan pelayanan ekstra, terutama untuk pengiriman ke luar pulau jawa, Aspindo saat ini memiliki 2 kapal tanker yang siap untuk dimobilisasi dimana 1 kapal tanker dapat memuat lebih dari 150 aspal drum.'),
  ('about','paragraphs',1,'','','Founded in 1980, Aspindo Group has grown into an industry-leading Asphalt manufacturer in Indonesia. Our services include providing solution to infrastructure requirements and shipment across the nation.','Didirikan pada tahun 1980, Aspindo Group telah berkembang menjadi salah satu perusahaan terbesar di Indonesia dalam bidang pembuatan aspal. Perusahaan kami melayani dalam pemberian solusi kebutuhan pembangunan infrastruktur dan pengiriman aspal ke seluruh Indonesia.'),
  ('about','paragraphs',2,'','','Aspindo Group head office is located in Surabaya, having a land in Gresik as a warehouse for all operational and manpower to operate and conduct various task concerning making and mixing Asphalt.','Kantor utama Aspindo Group terletak di kota Surabaya dan mempunyai tanah di kota Gresik dimana tanah tersebut menjadi tempat penyimpanan sekaligus tempat operasional kebutuhan aspal.'),
  ('about','paragraphs',3,'','','Planning to expand its reach, Aspindo has placed a branch office in SCBD area, Jakarta in 2021.','Dalam upaya memperluas jangkauan, Aspindo telah membuka cabang di Jakarta di area SCBD pada tahun 2021.'),
  ('about','stats',1,'18','18','Asphalt Awards','Penghargaan Aspal'),
  ('about','stats',2,'1','1','LPG Awards','Penghargaan LPG'),
  ('contact','head_office_lines',1,'','','Kertajaya 94','Kertajaya 94'),
  ('contact','head_office_lines',2,'','','Surabaya','Surabaya'),
  ('contact','jakarta_lines',1,'','','Treasury Tower, District 8','Treasury Tower, District 8'),
  ('contact','jakarta_lines',2,'','','SCBD, Jakarta Selatan','SCBD, Jakarta Selatan');

insert into public.awards (kind, year, title, awarded_by, sort_order) values
  ('Award','2019','Best 1st non fuel Agent Aspal Curah Kapal','Corporate Marketing Director',1),
  ('Award','2019','Best of Distributor Aspal Drum','Corporate Marketing Director',2),
  ('Award','2019','Best 3rd non fuel Agent Aspal Drum','Corporate Marketing Director',3),
  ('Award','2019','Best Volume Agent Aspal','GM Operation Region V',4),
  ('Award','2019','Best Target Achievement Aspal Curah kapal Jatim balinus','Petrochemical MOR V',5),
  ('Award','2019','The Best Bitumen Distributor Aspal Curah kapal Pertamina','Corporate Sales Region V',6),
  ('Award','2019','Best Volume Aspal Curah kapal Jatim balinus','Petrochemical MOR V',7),
  ('Award','2019','The Best Bitumen Distributor','Corporate Sales Region V',8),
  ('Award','2018','#1 Best Asphalt Drum Distributor','General Manager Marketing Operation Region V',9),
  ('Award','2018','#1 Best Asphalt Drum Distributor','VP Petrochemical Trading',10),
  ('Award','2017','#1 Best Asphalt Drum Distributor','VP Petrochemical Trading',11),
  ('Award','2017','#1 Best Asphalt Agent','General Manager Marketing Operation Region V',12),
  ('LPG','2017','The Best Agen LPG NPSO Domestic Gas Region V Rayon VI','General Manager Marketing Operation Region V',13),
  ('Award','2016','Best Agent For Asphalt Drum','General Manager Marketing Operation Region V',14),
  ('Award','2016','#3 Best Aspal Curah Kapal Group Distributor','VP Petrochemical Trading and Bitumen Pertamina Solution',15),
  ('Award','2016','#1 best asphalt drum distributor','Bitumen Pertamina Solution for Durable Rod',16),
  ('Award','2014','Award for achieving asphalt selling quantity','VP Petrochemical Trading',17);

insert into public.products (slug, sort_order, thumb_media_key, hero_media_key, title_en, title_id, desc_en, desc_id, lines_en, lines_id, mail_subject, mail_body, hero_title_en, hero_title_id, tag_en, tag_id, section_title_en, section_title_id, coming_soon_cta_en, coming_soon_cta_id) values
  ('asphalt',1,'thumb-asphalt','hero-asphalt','ASPHALT','Aspal',
   'We are one of the biggest Asphalt Suppliers in Indonesia. With 31 years of experience, we are committed to provide better experience and services to our business partners.',
   'Kami adalah salah satu supplier aspal terbesar di Indonesia. Dengan pengalaman lebih dari 30 tahun, kami berkomitmen untuk menyediakan pelayanan yang baik untuk rekanan kami.',
   E'Our products are shipped in :\nDrums | Bulk | Platinum Bag', E'Produk Kami terdiri dari :\nDrums | Bulk | Platinum Bag',
   'Asphalt Web Inquiry','Tell me more about your Asphalt Product!','All about asphalt','Tentang Aspal','Asphalt','Aspal',
   'Partnering With Pertamina and Esso','Mitra terbaik PT.Pertamina dan Esso', null, null),
  ('lpg',2,'thumb-lpg','hero-lpg','LPG','LPG',
   'Aspindo is now shipping LPGs to houses and FnB industry. With professional services and reliable partners, we are shipping LPG in java island.',
   'Aspindo kini menyediakan LPG untuk kebutuhan rumah maupun industry FnB. dengan pelayanan yang profesional dan rekanan yang terpercaya, Aspindo saat ini mengirimkan LPG ke pulau jawa.',
   E'Our products include :\n50kg | 12kg | Bright Gas', E'Produk Kami meliputi LPG dalam ukuran :\n50kg | 12kg | Bright Gas',
   'LPG Web Inquiry','Tell me more about your LPG Product!','All about LPG','Tentang LPG','LPG','LPG','LPG','LPG', null, null),
  ('bbm',3,'thumb-bbm','hero-bbm','BBM','BBM',
   'Aspindo expanding its energy business to fuels. We are now shipping Bio-Diesel fuels across the java island.',
   'Aspindo telah melebarkan sayapnya dalam bisnis Energi. Aspindo mengirimkan Bahan Bakar industry Bio-Diesel ke seluruh pulau jawa',
   null, null,
   'BBM Web Inquiry','Tell me more about your BBM Product!','All about BBM','All about BBM','BBM','BBM',
   'Bio-Diesel Supply','Bio-Diesel Supply', null, null),
  ('seafood',4,'thumb-seafood','hero-seafood','SEAFOOD','SEAFOOD',
   E'With the help of KML Group, We are expanding our business to seafood export and import.\nStay Tune for more',
   E'Aspindo Group saat ini sedang membangun kerjasama dengan KML Group, dimana bisnis kali ini tidak berhubungan dengan energi melainkan makanan laut.\nStay Tune for more',
   null, null,
   'Seafood Web Inquiry','Tell me more about your seafood industry!','All about Seafood','Tentang Seafood','Seafood','Seafood',
   null, null, 'Submit Inquiry','Kirim Pesan');

insert into public.product_paragraphs (product_id, kind, sort_order, body_en, body_id)
select id,'section',1,
  'Partnering with Pertamina and Esso, two giant energy company, we provide industrial level quality for all our asphalt. Our Team will thoroughly check the measurements and specifications required for the specific project you are working on.',
  'PT.Aspindo telah bermitra dengan PT.Pertamina dan Esso, 2 Perusahaan besar dalam bidang energi. Kami berkomitmen untuk memberikan kualitas terbaik untuk produk aspal. untuk memberikan pelayanan yang terbaik, tim kami mengecek kondisi dan spesifikasi yang tertera secara seksama sebelum pengiriman.'
from public.products where slug='asphalt';

insert into public.product_paragraphs (product_id, kind, sort_order, body_en, body_id)
select id,'section',1,
  'LPG is widely used in Indonesia for cooking. we provide wide variants of LPG to meet with the demand in Indonesia. From people living in small homes, apartments and people who work in the FnB Industry',
  'LPG mempunyai dampak yang besar terhadap bidang FnB di Indonesia. Kami Menyediakan berbagai macam varian LPG untuk memenuhi kebutuhan industri FnB maupun kebutuhan primer dalam rumah tangga.'
from public.products where slug='lpg';
insert into public.product_paragraphs (product_id, kind, sort_order, body_en, body_id)
select id,'section',2,
  'Our business in LPG have only just reached 3 years and gradually expanding, starting from Java Island.',
  'Bisnis LPG PT.Aspindo saat ini telah menyentuh tahun ke 4 dan akan tetap melayani anda dengan maksimal.'
from public.products where slug='lpg';

insert into public.product_paragraphs (product_id, kind, sort_order, body_en, body_id)
select id,'section',1,
  'Industrial business in gasoline is an expansion of the current energy business, Utilizing all the current infrastructure we own to provide the increasing demand of Industrial gasoline in Indonesia.',
  'Kebutuhan Industri di Indonesia akan bahan bakar diesel sangatlah besar. Kami berusaha untuk memberikan pelayanan yang terbaik dan komplit.'
from public.products where slug='bbm';
insert into public.product_paragraphs (product_id, kind, sort_order, body_en, body_id)
select id,'section',2,
  'Our business in Bio-Diesel have only just reached 3 years and gradually expanding, starting from Java Island.',
  'Bisnis bahan bakar Bio-Diesel PT.Aspindo adalah bisnis energi terbaru PT.Aspindo dimana saat ini baru dapat mengirim di pulau Jawa.'
from public.products where slug='bbm';

insert into public.product_paragraphs (product_id, kind, sort_order, body_en, body_id)
select id,'coming_soon',1,
  'Partnering with one of the giant seafood industry in Indonesia has enable Aspindo to expand its market to exports & imports industry.',
  'Dengan bermitra dengan salah satu perusahaan terbesar dalam industry seafood, Aspindo telah mengembangkan sayap dalam industri ekspor impor.'
from public.products where slug='seafood';
insert into public.product_paragraphs (product_id, kind, sort_order, body_en, body_id)
select id,'coming_soon',2,'We will bring you updates on this business section.','Kami akan memberikan berita lebih lanjut.'
from public.products where slug='seafood';
insert into public.product_paragraphs (product_id, kind, sort_order, body_en, body_id)
select id,'coming_soon',3,'Stay Tune for More!','Stay Tune for More!'
from public.products where slug='seafood';

insert into public.product_logos (product_id, media_key, sort_order)
select id,'logo-pertamina',1 from public.products where slug in ('asphalt','lpg','bbm');
insert into public.product_logos (product_id, media_key, sort_order)
select id,'logo-esso',2 from public.products where slug='asphalt';

-- product cards
with c as (
  insert into public.product_cards (product_id, sort_order, title_en, title_id)
  select p.id, v.ord, v.ten, v.tid
  from public.products p
  join (values
    ('asphalt',1,'Drum Asphalt','Aspal Drum'),
    ('asphalt',2,'Bag Asphalt','Aspal Karung'),
    ('asphalt',3,'Bulk Asphalt','Aspal Curah'),
    ('lpg',1,'LPG 50kg','LPG 50kg'),
    ('lpg',2,'LPG 12kg','LPG 12kg'),
    ('lpg',3,'Bright Gas','Bright Gas'),
    ('bbm',1,'Bio-Diesel','Bio-Diesel')
  ) as v(slug,ord,ten,tid) on v.slug = p.slug
  returning id, product_id, sort_order
)
insert into public.product_card_lines (card_id, sort_order, text_en, text_id)
select c.id, l.ord, l.ten, l.tid
from c
join public.products p on p.id = c.product_id
join (values
  ('asphalt',1,1,'Aspal Pen 60/70','Aspal Pen 60/70'),
  ('asphalt',1,2,'155kg nett weight','Berat Neto 155kg'),
  ('asphalt',1,3,'International Quality','Kualitas Internasional'),
  ('asphalt',1,4,'Ship Nationwide','Pengiriman ke seluruh Indonesia'),
  ('asphalt',2,1,'Aspal Pen 60/70','Aspal Pen 60/70'),
  ('asphalt',2,2,'30 & 50kg nett weight','Berat Neto 30 & 50kg'),
  ('asphalt',2,3,'International Quality','Kualitas Internasional'),
  ('asphalt',2,4,'Ship Nationwide','Pengiriman ke Seluruh Indonesia'),
  ('asphalt',3,1,'Aspal Pen 60/70','Aspal Pen 60/70'),
  ('asphalt',3,2,'15 tonnes nett weight','Berat Neto 15 Ton'),
  ('asphalt',3,3,'International Quality','Kualitas Internasional'),
  ('asphalt',3,4,'Ship Java Island','Pengiriman Pulau Jawa'),
  ('lpg',1,1,'50kg nett weight','Berat Neto 50kg'),
  ('lpg',1,2,'Restaurant & Small Business Friendly','Untuk Restaurant dan usaha kecil menengah'),
  ('lpg',2,1,'12kg nett weight','Berat Neto12kg'),
  ('lpg',2,2,'Suitable for home','Untuk Keperluan Rumah Tangga'),
  ('lpg',3,1,'12kg / 5.5kg nett weight','Berat Neto 12kg / 5.5kg'),
  ('lpg',3,2,'Suitable for apartments','Untuk Apartemen'),
  ('bbm',1,1,'Local & Import','Local & Import'),
  ('bbm',1,2,'Low rated Sulfur','Low rated Sulfur'),
  ('bbm',1,3,'MIGAS Standard Quality','MIGAS Standard Quality'),
  ('bbm',1,4,'Ship Java Island','Ship Java Island')
) as l(slug,card_ord,ord,ten,tid) on l.slug = p.slug and l.card_ord = c.sort_order;

-- granular asphalt
insert into public.granular_asphalt_products (
  slug, sort_order, hero_media_key, report_media_key,
  eyebrow_en, eyebrow_id, name_en, name_id, full_name_en, full_name_id, origin_en, origin_id,
  introduction_en, introduction_id, bitumen_label_en, bitumen_label_id, bitumen_value_en, bitumen_value_id,
  use_label_en, use_label_id, use_value_en, use_value_id, overview_title_en, overview_title_id,
  applications_title_en, applications_title_id, benefits_title_en, benefits_title_id,
  lab_title_en, lab_title_id, lab_description_en, lab_description_id, lab_pending_en, lab_pending_id,
  inquiry_title_en, inquiry_title_id, inquiry_body_en, inquiry_body_id, inquiry_cta_en, inquiry_cta_id,
  back_label_en, back_label_id
) values
('bga',1,'hero-asphalt','lab-report-bga',
 'Natural Asbuton · Kabungka','Asbuton Alam · Kabungka',
 'Aspal B 5/20 BGA','Aspal B 5/20 BGA','Buton Granular Asphalt','Buton Granular Asphalt',
 'Kabungka Mine, Buton Island','Tambang Kabungka, Pulau Buton',
 'A natural granular asphalt engineered as an additive to improve the performance and durability of conventional asphalt mixtures.',
 'Aspal granular alami yang digunakan sebagai bahan tambah untuk meningkatkan kinerja dan daya tahan campuran aspal konvensional.',
 'Natural bitumen content','Kandungan bitumen alami','≈ 20%','± 20%',
 'Recommended blend','Campuran yang disarankan','Pen 60/70','Pen 60/70',
 'A stronger asphalt mix','Campuran aspal yang lebih kuat',
 'Recommended environments','Lingkungan penggunaan','Performance benefits','Keunggulan kinerja',
 'Laboratory results','Hasil laboratorium',
 'The official BGA laboratory report will be presented here in its original form for accurate technical reference.',
 'Laporan laboratorium resmi BGA akan ditampilkan dalam bentuk aslinya untuk referensi teknis yang akurat.',
 'Laboratory report image pending','Gambar laporan laboratorium belum tersedia',
 'Discuss BGA for your project','Konsultasikan BGA untuk proyek Anda',
 'Tell our team about your asphalt specification, project environment, and required volume.',
 'Sampaikan spesifikasi aspal, lingkungan proyek, dan volume yang Anda butuhkan kepada tim kami.',
 'Submit BGA inquiry','Kirim pertanyaan BGA','Back to asphalt products','Kembali ke produk aspal'),
('lga',2,'hero-asphalt','lab-report-lga',
 'Natural Asbuton · Lawele','Asbuton Alam · Lawele',
 'Aspal B 50/30 LGA','Aspal B 50/30 LGA','Lawele Granular Asphalt','Lawele Granular Asphalt',
 'Lawele Mine, Buton Island','Tambang Lawele, Pulau Buton',
 'A high-bitumen natural granular asphalt developed for stable, resilient pavement across heavy-traffic and varied-climate conditions.',
 'Aspal granular alami berkadar bitumen tinggi untuk perkerasan yang stabil dan tangguh pada lalu lintas berat serta kondisi iklim yang beragam.',
 'Natural bitumen content','Kandungan bitumen alami','≈ 30%','± 30%',
 'Applications','Aplikasi','Hot Mix · Buton Seal · LPMA · CPHMA','Hot Mix · Buton Seal · LPMA · CPHMA',
 'Natural performance for demanding roads','Kinerja alami untuk jalan berstandar tinggi',
 'Suitable applications','Aplikasi yang sesuai','Performance benefits','Keunggulan kinerja',
 'Laboratory results','Hasil laboratorium',
 'The official LGA laboratory report will be presented here in its original form for accurate technical reference.',
 'Laporan laboratorium resmi LGA akan ditampilkan dalam bentuk aslinya untuk referensi teknis yang akurat.',
 'Laboratory report image pending','Gambar laporan laboratorium belum tersedia',
 'Discuss LGA for your project','Konsultasikan LGA untuk proyek Anda',
 'Tell our team about your application, traffic conditions, and required volume.',
 'Sampaikan jenis aplikasi, kondisi lalu lintas, dan volume yang Anda butuhkan kepada tim kami.',
 'Submit LGA inquiry','Kirim pertanyaan LGA','Back to asphalt products','Kembali ke produk aspal');

insert into public.granular_asphalt_lines (product_id, kind, sort_order, text_en, text_id)
select g.id, v.kind, v.ord, v.ten, v.tid
from public.granular_asphalt_products g
join (values
 ('bga','overview',1,'Aspal B 5/20 BGA is natural asbuton sourced from the Kabungka mine on Buton Island, with approximately 20% bitumen content.','Aspal B 5/20 BGA merupakan asbuton alami dari tambang Kabungka di Pulau Buton dengan kandungan bitumen sekitar 20%.'),
 ('bga','overview',2,'Combined with Pen 60/70 asphalt, BGA acts as a performance additive that improves mixture quality for demanding infrastructure projects.','Bila dipadukan dengan aspal Pen 60/70, BGA berfungsi sebagai bahan tambah yang meningkatkan mutu campuran untuk proyek infrastruktur dengan kebutuhan tinggi.'),
 ('bga','application',1,'Toll roads','Jalan tol'),
 ('bga','application',2,'Ports','Pelabuhan'),
 ('bga','application',3,'Industrial areas','Kawasan industri'),
 ('lga','overview',1,'Aspal B 50/30 LGA is natural asbuton sourced from the Lawele mine on Buton Island, with approximately 30% bitumen content.','Aspal B 50/30 LGA merupakan asbuton alami dari tambang Lawele di Pulau Buton dengan kandungan bitumen sekitar 30%.'),
 ('lga','overview',2,'Its versatile characteristics support Hot Mix, Buton Seal, LPMA, and CPHMA applications where stability and long-term resistance are essential.','Karakteristiknya mendukung aplikasi Hot Mix, Buton Seal, LPMA, dan CPHMA yang membutuhkan stabilitas serta ketahanan jangka panjang.'),
 ('lga','application',1,'Hot Mix','Hot Mix'),
 ('lga','application',2,'Buton Seal','Buton Seal'),
 ('lga','application',3,'LPMA','LPMA'),
 ('lga','application',4,'CPHMA','CPHMA')
) as v(slug,kind,ord,ten,tid) on v.slug = g.slug;

insert into public.granular_asphalt_benefits (product_id, sort_order, title_en, title_id, description_en, description_id)
select g.id, v.ord, v.ten, v.tid, v.den, v.did
from public.granular_asphalt_products g
join (values
 ('bga',1,'Hard wearing','Tahan aus','Supports durable pavement performance under demanding use.','Mendukung ketahanan perkerasan pada penggunaan yang berat.'),
 ('bga',2,'Deformation resistant','Tahan deformasi','Helps the asphalt mixture resist rutting and permanent deformation.','Membantu campuran aspal menahan alur dan perubahan bentuk permanen.'),
 ('bga',3,'Oxidation resistant','Tahan oksidasi','Provides strong resistance to ageing caused by oxidation.','Memberikan ketahanan tinggi terhadap penuaan akibat oksidasi.'),
 ('bga',4,'Infrastructure ready','Siap untuk infrastruktur','Suited to toll roads, port facilities, and industrial zones.','Sesuai untuk jalan tol, fasilitas pelabuhan, dan kawasan industri.'),
 ('lga',1,'High stability','Stabilitas tinggi','Designed to help pavement remain stable under sustained loading.','Membantu perkerasan tetap stabil dalam menerima beban berkelanjutan.'),
 ('lga',2,'Deformation resistant','Tahan deformasi','Supports resistance to rutting and permanent surface deformation.','Mendukung ketahanan terhadap alur dan perubahan bentuk permukaan permanen.'),
 ('lga',3,'Oxidation resistant','Tahan oksidasi','Helps preserve pavement performance against oxidative ageing.','Membantu menjaga kinerja perkerasan dari penuaan akibat oksidasi.'),
 ('lga',4,'Climate adaptable','Adaptif terhadap iklim','Suited to heavy traffic and a broad range of climate conditions.','Sesuai untuk lalu lintas berat dan berbagai kondisi iklim.')
) as v(slug,ord,ten,tid,den,did) on v.slug = g.slug;