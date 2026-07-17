# Gestión Empresa

Aplicación web para gestionar movimientos, facturas, costos de producción,
insumos y gastos fijos de una o varias empresas (pensada para el rubro de
alimentos, pero sirve para cualquier PyME).

## Qué incluye

- **Multi-empresa**: un mismo usuario puede pertenecer a varias empresas y
  cambiar entre ellas como si fueran perfiles distintos.
- **Movimientos**: ingresos y egresos, con categoría, fecha y monto.
- **Facturas**: subida de PDF/imagen a Supabase Storage, con **extracción
  automática de datos por IA** (proveedor, RUT, folio, fecha, montos) que
  después confirmás o corregís antes de guardar.
- **Gastos fijos**: luz, agua, arriendo, etc., con registro de pago mes a mes.
- **Insumos**: catálogo de materia prima, envases, bolsas, transporte, con
  **historial automático de precios** cada vez que se actualiza un valor.
- **Productos y costos de producción**: cada producto tiene su propia
  "receta" (insumos + cantidades + mano de obra), y el costo total se
  recalcula solo según los precios vigentes de los insumos.
- **Panel**: gráficos de ingresos vs. egresos por mes y totales del mes actual.

## Estructura del proyecto

```
supabase/migrations/   -> esquema SQL (tablas, RLS, triggers)
app/                    -> proyecto Next.js (App Router + Supabase + Tailwind)
```

## 1. Configurar Supabase

1. Andá a tu proyecto en [supabase.com](https://supabase.com).
2. En **SQL Editor**, ejecutá en orden los archivos de `supabase/migrations/`
   (primero `0001_init.sql`, después `0002_storage.sql`).
3. En **Project Settings → API** copiá:
   - `Project URL`
   - `anon public key`
   - `service_role key` (¡no la compartas ni la subas a git!)

## 2. Variables de entorno

Copiá `app/.env.local.example` a `app/.env.local` y completá:

```
NEXT_PUBLIC_SUPABASE_URL=...
NEXT_PUBLIC_SUPABASE_ANON_KEY=...
SUPABASE_SERVICE_ROLE_KEY=...
ANTHROPIC_API_KEY=...
```

La `ANTHROPIC_API_KEY` se obtiene en [console.anthropic.com](https://console.anthropic.com)
y es la que permite leer automáticamente los datos de las facturas. Si no la
configurás, la app sigue funcionando pero las facturas quedan para carga manual.

## 3. Correr en local

```bash
cd app
npm install
npm run dev
```

Abrí http://localhost:3000 — te va a pedir crear una cuenta (con confirmación
por correo) y después crear tu primera empresa.

## 4. Desplegar en Vercel

1. Subí este proyecto a un repositorio de GitHub.
2. En [vercel.com](https://vercel.com) → **Add New Project** → importá el repo.
3. En **Root Directory** elegí la carpeta `app`.
4. Agregá las mismas 4 variables de entorno del paso 2 en **Settings →
   Environment Variables**.
5. Deploy. Vercel te da una URL pública (`https://tu-proyecto.vercel.app`) para
   entrar desde cualquier dispositivo.

## Notas sobre el modelo de costos de producción

Cada **producto** (ej: "Machas Jumbo", "Ostiones", "Piure Conserva 500ml")
tiene una lista de líneas ("receta"), cada una puede ser:

- Un **insumo del catálogo** (materia prima, envase, bolsa, transporte) — el
  costo se toma del precio *vigente* de ese insumo × la cantidad indicada.
- Un **costo manual** (por ejemplo, mano de obra por bandeja) — se define un
  valor fijo directamente en la línea.

El costo total del producto es la suma de todas sus líneas, y se recalcula
automáticamente cada vez que cambiás el precio de un insumo — no hace falta
tocar cada producto a mano.

## Seguridad

Todas las tablas tienen Row Level Security (RLS): un usuario solo puede ver y
modificar los datos de las empresas a las que pertenece (tabla
`company_members`). El bucket de Storage `facturas` sigue la misma regla por
carpeta (`{company_id}/archivo.pdf`).
