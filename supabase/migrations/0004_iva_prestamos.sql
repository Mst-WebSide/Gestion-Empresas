-- =========================================================================
-- IVA en movimientos + módulo de Préstamos
-- =========================================================================

-- Guarda el monto de IVA incluido en cada movimiento (cuando corresponde),
-- para poder separar la ganancia real del IVA que solo "pasa" por la
-- empresa (no es plata que quede, hay que declararlo/pagarlo al fisco).
alter table movimientos
  add column if not exists monto_iva numeric(14,2) not null default 0;

-- =========================================================================
-- PRÉSTAMOS: deudas con personas o entidades que prestan dinero
-- =========================================================================

create table prestamos (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies(id) on delete cascade,
  entidad text not null,               -- persona o entidad que prestó el dinero
  monto_total numeric(14,2) not null,
  fecha date not null default current_date,
  notas text,
  activo boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_prestamos_updated_at
  before update on prestamos
  for each row execute function set_updated_at();

-- Pagos/abonos hechos contra un préstamo. La deuda restante se calcula
-- siempre como monto_total - suma de pagos (ver vista prestamos_resumen).
create table prestamos_pagos (
  id uuid primary key default gen_random_uuid(),
  prestamo_id uuid not null references prestamos(id) on delete cascade,
  company_id uuid not null references companies(id) on delete cascade,
  monto numeric(14,2) not null,
  fecha date not null default current_date,
  notas text,
  created_at timestamptz not null default now()
);

-- Vista con el resumen de cada préstamo: total pagado, deuda restante,
-- y fechas de primer/último pago (usadas para estimar cuánto falta).
create or replace view prestamos_resumen
with (security_invoker = true) as
select
  p.id,
  p.company_id,
  p.entidad,
  p.monto_total,
  p.fecha,
  p.notas,
  p.activo,
  coalesce(sum(pp.monto), 0) as total_pagado,
  p.monto_total - coalesce(sum(pp.monto), 0) as deuda_restante,
  count(pp.id) as cantidad_pagos,
  min(pp.fecha) as primer_pago,
  max(pp.fecha) as ultimo_pago
from prestamos p
left join prestamos_pagos pp on pp.prestamo_id = p.id
group by p.id, p.company_id, p.entidad, p.monto_total, p.fecha, p.notas, p.activo;

alter table prestamos enable row level security;
alter table prestamos_pagos enable row level security;

create policy "prestamos_all" on prestamos
  for all using (is_company_member(company_id)) with check (is_company_member(company_id));

create policy "prestamos_pagos_all" on prestamos_pagos
  for all using (is_company_member(company_id)) with check (is_company_member(company_id));

create index idx_prestamos_company on prestamos(company_id);
create index idx_prestamos_pagos_prestamo on prestamos_pagos(prestamo_id, fecha desc);
