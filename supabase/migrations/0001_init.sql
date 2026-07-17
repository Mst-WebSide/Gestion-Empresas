-- =========================================================================
-- Esquema inicial: Sistema de gestión para empresas de alimentos
-- =========================================================================
-- Multi-empresa (multi-tenant): un mismo usuario puede pertenecer a varias
-- empresas y cambiar entre ellas como "perfiles". Todo está aislado por
-- company_id + Row Level Security (RLS).
-- =========================================================================

create extension if not exists "pgcrypto";

-- -------------------------------------------------------------------------
-- Función utilitaria: updated_at automático
-- -------------------------------------------------------------------------
create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

-- =========================================================================
-- EMPRESAS Y USUARIOS
-- =========================================================================

create table companies (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  rubro text default 'alimentos',
  rut text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_companies_updated_at
  before update on companies
  for each row execute function set_updated_at();

-- Extiende auth.users con datos de perfil
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text,
  created_at timestamptz not null default now()
);

-- Relación usuario <-> empresa, con rol (pensado para más adelante,
-- aunque hoy se use con un solo usuario admin por empresa)
create table company_members (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null default 'admin' check (role in ('admin', 'empleado')),
  created_at timestamptz not null default now(),
  unique (company_id, user_id)
);

-- Función helper para políticas RLS: ¿el usuario actual pertenece a esta empresa?
create or replace function is_company_member(target_company_id uuid)
returns boolean as $$
  select exists (
    select 1 from company_members
    where company_id = target_company_id
      and user_id = auth.uid()
  );
$$ language sql security definer stable;

-- =========================================================================
-- INSUMOS (materia prima, envases, embalajes, transporte...) + HISTORIAL
-- =========================================================================

create table insumos (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  nombre text not null,
  categoria text not null default 'otro'
    check (categoria in ('materia_prima','envase','bolsa','insumo_trabajo','transporte','otro')),
  proveedor text,
  unidad_medida text not null default 'unidad', -- kg, unidad, litro, caja...
  precio_actual numeric(14,2) not null default 0,
  activo boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_insumos_updated_at
  before update on insumos
  for each row execute function set_updated_at();

-- Historial de precios: cada vez que cambia precio_actual se guarda una fila
create table historial_precios_insumos (
  id uuid primary key default gen_random_uuid(),
  insumo_id uuid not null references insumos(id) on delete cascade,
  company_id uuid not null references companies(id) on delete cascade,
  precio numeric(14,2) not null,
  fecha timestamptz not null default now()
);

create or replace function registrar_historial_precio_insumo()
returns trigger as $$
begin
  if (TG_OP = 'INSERT') then
    insert into historial_precios_insumos (insumo_id, company_id, precio, fecha)
    values (new.id, new.company_id, new.precio_actual, now());
  elsif (TG_OP = 'UPDATE' and new.precio_actual is distinct from old.precio_actual) then
    insert into historial_precios_insumos (insumo_id, company_id, precio, fecha)
    values (new.id, new.company_id, new.precio_actual, now());
  end if;
  return new;
end;
$$ language plpgsql;

create trigger trg_insumos_historial
  after insert or update on insumos
  for each row execute function registrar_historial_precio_insumo();

-- =========================================================================
-- PRODUCTOS + RECETA (costo de producción)
-- =========================================================================

create table productos (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  nombre text not null,               -- ej: "Machas Jumbo", "Piure Conserva 500ml"
  unidad_venta text not null default 'bandeja', -- bandeja, envase 500ml, envase 1lt...
  descripcion text,
  activo boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_productos_updated_at
  before update on productos
  for each row execute function set_updated_at();

-- Cada línea de la "receta" de un producto: puede tomar el precio vigente
-- de un insumo del catálogo, o tener un costo manual (ej. mano de obra fija).
create table receta_producto (
  id uuid primary key default gen_random_uuid(),
  producto_id uuid not null references productos(id) on delete cascade,
  company_id uuid not null references companies(id) on delete cascade,
  insumo_id uuid references insumos(id) on delete set null,
  tipo_item text not null default 'otro'
    check (tipo_item in ('materia_prima','envase','bolsa','mano_obra','envio','otro')),
  descripcion text,                    -- etiqueta libre, ej "Mano de obra por bandeja"
  cantidad numeric(14,4) not null default 1,   -- cantidad usada / factor de rendimiento
  costo_unitario_manual numeric(14,2),         -- usado cuando no hay insumo_id
  orden int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_receta_producto_updated_at
  before update on receta_producto
  for each row execute function set_updated_at();

-- Vista: costo total vigente por producto, recalculado en base a precios actuales
-- security_invoker=true: la vista respeta el RLS del usuario que consulta,
-- en vez de usar los permisos de quien la creó.
create or replace view producto_costos
with (security_invoker = true) as
select
  rp.producto_id,
  p.company_id,
  p.nombre as producto_nombre,
  p.unidad_venta,
  sum(
    rp.cantidad * coalesce(i.precio_actual, rp.costo_unitario_manual, 0)
  ) as costo_total,
  jsonb_agg(
    jsonb_build_object(
      'id', rp.id,
      'tipo_item', rp.tipo_item,
      'descripcion', coalesce(rp.descripcion, i.nombre),
      'cantidad', rp.cantidad,
      'precio_unitario', coalesce(i.precio_actual, rp.costo_unitario_manual, 0),
      'subtotal', rp.cantidad * coalesce(i.precio_actual, rp.costo_unitario_manual, 0)
    ) order by rp.orden
  ) as detalle
from receta_producto rp
join productos p on p.id = rp.producto_id
left join insumos i on i.id = rp.insumo_id
group by rp.producto_id, p.company_id, p.nombre, p.unidad_venta;

-- =========================================================================
-- FACTURAS (compra y venta) con extracción por IA
-- =========================================================================

create table facturas (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  tipo text not null check (tipo in ('compra','venta')), -- recibida vs emitida
  archivo_url text,                    -- path en Supabase Storage
  proveedor_cliente text,
  rut text,
  folio text,
  fecha date,
  monto_neto numeric(14,2),
  monto_iva numeric(14,2),
  monto_total numeric(14,2),
  estado_extraccion text not null default 'pendiente'
    check (estado_extraccion in ('pendiente','procesando','extraido','confirmado','error')),
  datos_extraidos jsonb,               -- respuesta cruda de la IA
  notas text,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_facturas_updated_at
  before update on facturas
  for each row execute function set_updated_at();

-- =========================================================================
-- MOVIMIENTOS (ingresos / egresos)
-- =========================================================================

create table movimientos (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  tipo text not null check (tipo in ('ingreso','egreso')),
  categoria text not null default 'otro',
  monto numeric(14,2) not null,
  fecha date not null default current_date,
  descripcion text,
  factura_id uuid references facturas(id) on delete set null,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_movimientos_updated_at
  before update on movimientos
  for each row execute function set_updated_at();

-- =========================================================================
-- GASTOS FIJOS (luz, agua, arriendo, etc.)
-- =========================================================================

create table gastos_fijos (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  nombre text not null,                -- "Luz", "Agua", "Arriendo local"
  categoria text not null default 'otro',
  monto_estimado numeric(14,2) not null default 0,
  frecuencia text not null default 'mensual'
    check (frecuencia in ('mensual','bimestral','trimestral','anual','unico')),
  dia_vencimiento int,
  activo boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_gastos_fijos_updated_at
  before update on gastos_fijos
  for each row execute function set_updated_at();

-- Pagos reales mes a mes (el monto real puede variar del estimado)
create table gastos_fijos_pagos (
  id uuid primary key default gen_random_uuid(),
  gasto_fijo_id uuid not null references gastos_fijos(id) on delete cascade,
  company_id uuid not null references companies(id) on delete cascade,
  periodo date not null,               -- primer día del mes que corresponde
  monto numeric(14,2) not null,
  fecha_pago date,
  factura_id uuid references facturas(id) on delete set null,
  created_at timestamptz not null default now()
);

-- =========================================================================
-- ROW LEVEL SECURITY
-- =========================================================================

alter table companies enable row level security;
alter table profiles enable row level security;
alter table company_members enable row level security;
alter table insumos enable row level security;
alter table historial_precios_insumos enable row level security;
alter table productos enable row level security;
alter table receta_producto enable row level security;
alter table facturas enable row level security;
alter table movimientos enable row level security;
alter table gastos_fijos enable row level security;
alter table gastos_fijos_pagos enable row level security;

-- profiles: cada usuario ve y edita solo su propio perfil
create policy "profiles_self" on profiles
  for all using (id = auth.uid()) with check (id = auth.uid());

-- companies: solo miembros ven/edita su empresa
create policy "companies_member_select" on companies
  for select using (is_company_member(id));
create policy "companies_member_update" on companies
  for update using (is_company_member(id));
create policy "companies_insert_any_authenticated" on companies
  for insert with check (auth.uid() is not null);

-- company_members: un usuario ve las membresías de las empresas a las que pertenece
create policy "company_members_select" on company_members
  for select using (is_company_member(company_id));
create policy "company_members_insert" on company_members
  for insert with check (is_company_member(company_id) or user_id = auth.uid());

-- Plantilla genérica para tablas con company_id
create policy "insumos_all" on insumos
  for all using (is_company_member(company_id)) with check (is_company_member(company_id));

create policy "historial_precios_select" on historial_precios_insumos
  for select using (is_company_member(company_id));

create policy "productos_all" on productos
  for all using (is_company_member(company_id)) with check (is_company_member(company_id));

create policy "receta_producto_all" on receta_producto
  for all using (is_company_member(company_id)) with check (is_company_member(company_id));

create policy "facturas_all" on facturas
  for all using (is_company_member(company_id)) with check (is_company_member(company_id));

create policy "movimientos_all" on movimientos
  for all using (is_company_member(company_id)) with check (is_company_member(company_id));

create policy "gastos_fijos_all" on gastos_fijos
  for all using (is_company_member(company_id)) with check (is_company_member(company_id));

create policy "gastos_fijos_pagos_all" on gastos_fijos_pagos
  for all using (is_company_member(company_id)) with check (is_company_member(company_id));

-- =========================================================================
-- Trigger: crear profile automáticamente al registrarse
-- =========================================================================
create or replace function handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, new.raw_user_meta_data->>'full_name');
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function handle_new_user();

-- =========================================================================
-- Índices
-- =========================================================================
create index idx_movimientos_company_fecha on movimientos(company_id, fecha desc);
create index idx_facturas_company_fecha on facturas(company_id, fecha desc);
create index idx_insumos_company on insumos(company_id);
create index idx_productos_company on productos(company_id);
create index idx_receta_producto_producto on receta_producto(producto_id);
create index idx_historial_insumo on historial_precios_insumos(insumo_id, fecha desc);
create index idx_gastos_fijos_company on gastos_fijos(company_id);
