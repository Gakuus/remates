-- ══════════════════════════════════════════════════════════════════════════
-- 0003 — Contenido editable del sitio (CMS estilo Shopify)
-- Un único documento JSON con ajustes, cabecera, pie, portada y páginas.
-- ══════════════════════════════════════════════════════════════════════════

create table if not exists site_content (
  id         smallint primary key check (id = 1),
  payload    jsonb not null,
  updated_at timestamptz not null default now()
);

drop trigger if exists trg_site_content_updated_at on site_content;
create trigger trg_site_content_updated_at
  before update on site_content
  for each row execute function set_updated_at();

alter table site_content enable row level security;

drop policy if exists public_read_site_content on site_content;
create policy public_read_site_content on site_content
  for select using (true);

drop policy if exists admin_all_site_content on site_content;
create policy admin_all_site_content on site_content
  for all using (is_admin()) with check (is_admin());
