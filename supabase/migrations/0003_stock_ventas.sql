-- =========================================================================
-- Stock, producción, ventas (mayor/detalle) y capital líquido/invertido
-- =========================================================================

alter table productos add column if not exists precio_venta_mayor numeric(14,2);
alter table productos add column if not exists precio_venta_detalle numeric(14,2);

-- -------------------------------------------------------------------------
-- PRODUCCIÓN: cada lote que entra a stock, con el costo de producción
-- vigente en ese momento (para poder valorizar el inventario después
-- aunque cambien los precios de los insumos).
-- -------------------------------------------------------------------------
create table producciones (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  producto_id uuid not null references productos(id) on delete cascade,
  cantidad numeric(14,4) not null check (cantidad > 0),
  costo_unitario numeric(14,2) not null default 0,
  fecha date not null default current_date,
  notas text,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

-- -------------------------------------------------------------------------
-- VENTAS: al por mayor o al detalle. Cada venta descuenta stock y genera
-- un movimiento de ingreso automáticamente.
-- -------------------------------------------------------------------------
create table ventas (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  producto_id uuid not null references productos(id) on delete cascade,
  tipo_venta text not null check (tipo_venta in ('mayor','detalle')),
  cantidad numeric(14,4) not null check (cantidad > 0),
  precio_unitario numeric(14,2) not null,
  costo_unitario numeric(14,2) not null default 0, -- snapshot del costo al momento de vender
  cliente text,
  fecha date not null default current_date,
  movimiento_id uuid references movimientos(id) on delete set null,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);

-- -------------------------------------------------------------------------
-- Vista: stock actual por producto (producido - vendido)
-- -------------------------------------------------------------------------
create or replace view producto_stock
with (security_invoker = true) as
select
  p.id as producto_id,
  p.company_id,
  p.nombre as producto_nombre,
  p.unidad_venta,
  coalesce(prod.total_producido, 0) as total_producido,
  coalesce(vend.total_vendido, 0) as total_vendido,
  coalesce(prod.total_producido, 0) - coalesce(vend.total_vendido, 0) as stock_actual
from productos p
left join (
  select producto_id, sum(cantidad) as total_producido
  from producciones
  group by producto_id
) prod on prod.producto_id = p.id
left join (
  select producto_id, sum(cantidad) as total_vendido
  from ventas
  group by producto_id
) vend on vend.producto_id = p.id;

-- -------------------------------------------------------------------------
-- Vista: capital líquido (vendido) e invertido (stock a costo actual) por empresa
-- -------------------------------------------------------------------------
create or replace view capital_empresa
with (security_invoker = true) as
select
  c.id as company_id,
  coalesce((
    select sum(v.cantidad * v.precio_unitario)
    from ventas v
    where v.company_id = c.id
  ), 0) as capital_liquido,
  coalesce((
    select sum(ps.stock_actual * coalesce(pc.costo_total, 0))
    from producto_stock ps
    left join producto_costos pc on pc.producto_id = ps.producto_id
    where ps.company_id = c.id and ps.stock_actual > 0
  ), 0) as capital_invertido
from companies c;

-- -------------------------------------------------------------------------
-- RLS
-- -------------------------------------------------------------------------
alter table producciones enable row level security;
alter table ventas enable row level security;

create policy "producciones_all" on producciones
  for all using (is_company_member(company_id)) with check (is_company_member(company_id));

create policy "ventas_all" on ventas
  for all using (is_company_member(company_id)) with check (is_company_member(company_id));

create index idx_producciones_producto on producciones(producto_id);
create index idx_producciones_company_fecha on producciones(company_id, fecha desc);
create index idx_ventas_producto on ventas(producto_id);
create index idx_ventas_company_fecha on ventas(company_id, fecha desc);
