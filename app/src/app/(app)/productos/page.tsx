import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getCurrentCompany } from "@/lib/current-company";
import { formatCLP } from "@/lib/format";
import { ProductoForm } from "./ProductoForm";
import type { Producto, ProductoCosto, ProductoStock } from "@/lib/types";

export default async function ProductosPage() {
  const supabase = await createClient();
  const { current } = await getCurrentCompany();
  if (!current) return null;

  const { data: productosData } = await supabase
    .from("productos")
    .select("*")
    .eq("company_id", current.id)
    .eq("activo", true)
    .order("nombre");

  const productos: Producto[] = productosData ?? [];

  const { data: costosData } = await supabase
    .from("producto_costos")
    .select("*")
    .eq("company_id", current.id);

  const costos: ProductoCosto[] = costosData ?? [];
  const costoPorProducto = new Map(costos.map((c) => [c.producto_id, c]));

  const { data: stockData } = await supabase
    .from("producto_stock")
    .select("*")
    .eq("company_id", current.id);

  const stocks: ProductoStock[] = stockData ?? [];
  const stockPorProducto = new Map(stocks.map((s) => [s.producto_id, s]));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-lg font-semibold text-ink-primary">
          Productos y costos de producción
        </h1>
        <p className="text-sm text-ink-secondary">
          Cada producto tiene su propia "receta" de insumos y mano de obra. El
          costo total se recalcula solo cuando cambian los precios de los
          insumos.
        </p>
      </div>

      <ProductoForm />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {productos.map((p) => {
          const costo = costoPorProducto.get(p.id);
          const stock = stockPorProducto.get(p.id);
          return (
            <Link
              key={p.id}
              href={`/productos/${p.id}`}
              className="rounded-xl border border-line-hairline bg-surface p-4 hover:border-brand-blue"
            >
              <p className="font-medium text-ink-primary">{p.nombre}</p>
              <p className="text-xs text-ink-muted">{p.unidad_venta}</p>
              <p className="mt-3 text-xl font-semibold tabular-nums text-ink-primary">
                {formatCLP(costo?.costo_total ?? 0)}
              </p>
              <p className="text-xs text-ink-muted">costo total actual</p>
              <p className="mt-2 text-sm font-medium text-ink-primary">
                Stock: {stock?.stock_actual ?? 0}
              </p>
            </Link>
          );
        })}
        {productos.length === 0 && (
          <p className="text-sm text-ink-muted">
            Todavía no hay productos. Creá el primero arriba.
          </p>
        )}
      </div>
    </div>
  );
}
