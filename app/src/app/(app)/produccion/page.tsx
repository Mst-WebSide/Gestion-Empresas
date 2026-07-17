import { createClient } from "@/lib/supabase/server";
import { getCurrentCompany } from "@/lib/current-company";
import { formatCLP, formatDate } from "@/lib/format";
import { ProduccionForm } from "./ProduccionForm";
import { DeleteProduccionButton } from "./DeleteProduccionButton";
import type { Producto, ProductoCosto, ProductoStock, Produccion } from "@/lib/types";

export default async function ProduccionPage() {
  const supabase = await createClient();
  const { current } = await getCurrentCompany();
  if (!current) return null;

  const [{ data: productosData }, { data: stockData }, { data: costosData }, { data: produccionesData }] =
    await Promise.all([
      supabase
        .from("productos")
        .select("*")
        .eq("company_id", current.id)
        .eq("activo", true)
        .order("nombre"),
      supabase.from("producto_stock").select("*").eq("company_id", current.id),
      supabase.from("producto_costos").select("*").eq("company_id", current.id),
      supabase
        .from("producciones")
        .select("*, productos(nombre, unidad_venta)")
        .eq("company_id", current.id)
        .order("fecha", { ascending: false })
        .limit(50),
    ]);

  const productos: Producto[] = productosData ?? [];
  const stocks: ProductoStock[] = stockData ?? [];
  const costos: ProductoCosto[] = costosData ?? [];
  const costoPorProducto = new Map(costos.map((c) => [c.producto_id, c]));
  const producciones: (Produccion & { productos: { nombre: string; unidad_venta: string } | null })[] =
    produccionesData ?? [];

  const valorInvertidoTotal = stocks.reduce((acc, s) => {
    const costo = costoPorProducto.get(s.producto_id)?.costo_total ?? 0;
    return acc + Math.max(s.stock_actual, 0) * costo;
  }, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-lg font-semibold text-ink-primary">Producción y stock</h1>
        <p className="text-sm text-ink-secondary">
          Registrá cada lote producido para llevar el stock de cada producto y
          saber cuánto capital tenés invertido en inventario.
        </p>
      </div>

      <ProduccionForm productos={productos} />

      <div className="overflow-hidden rounded-xl border border-line-hairline bg-surface">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-line-hairline text-left text-xs font-medium text-ink-muted">
              <th className="px-4 py-2">Producto</th>
              <th className="px-4 py-2 text-right">Producido</th>
              <th className="px-4 py-2 text-right">Vendido</th>
              <th className="px-4 py-2 text-right">Stock actual</th>
              <th className="px-4 py-2 text-right">Costo unitario</th>
              <th className="px-4 py-2 text-right">Valor invertido</th>
            </tr>
          </thead>
          <tbody>
            {stocks.map((s) => {
              const costo = costoPorProducto.get(s.producto_id)?.costo_total ?? 0;
              return (
                <tr key={s.producto_id} className="border-b border-line-hairline last:border-0">
                  <td className="px-4 py-2 font-medium text-ink-primary">
                    {s.producto_nombre}
                  </td>
                  <td className="px-4 py-2 text-right tabular-nums">{s.total_producido}</td>
                  <td className="px-4 py-2 text-right tabular-nums">{s.total_vendido}</td>
                  <td className="px-4 py-2 text-right tabular-nums font-medium">
                    {s.stock_actual}
                  </td>
                  <td className="px-4 py-2 text-right tabular-nums">{formatCLP(costo)}</td>
                  <td className="px-4 py-2 text-right tabular-nums font-medium">
                    {formatCLP(Math.max(s.stock_actual, 0) * costo)}
                  </td>
                </tr>
              );
            })}
            {stocks.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-ink-muted">
                  Todavía no hay stock registrado.
                </td>
              </tr>
            )}
          </tbody>
          {stocks.length > 0 && (
            <tfoot>
              <tr className="border-t border-line-hairline bg-plane/50">
                <td colSpan={5} className="px-4 py-2 text-right text-xs font-medium text-ink-secondary">
                  Total capital invertido en stock
                </td>
                <td className="px-4 py-2 text-right text-sm font-semibold tabular-nums">
                  {formatCLP(valorInvertidoTotal)}
                </td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>

      <div>
        <h2 className="mb-3 text-sm font-semibold text-ink-primary">Historial de producción</h2>
        <div className="overflow-hidden rounded-xl border border-line-hairline bg-surface">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line-hairline text-left text-xs font-medium text-ink-muted">
                <th className="px-4 py-2">Fecha</th>
                <th className="px-4 py-2">Producto</th>
                <th className="px-4 py-2 text-right">Cantidad</th>
                <th className="px-4 py-2 text-right">Costo unitario (foto)</th>
                <th className="px-4 py-2">Notas</th>
                <th className="px-4 py-2" />
              </tr>
            </thead>
            <tbody>
              {producciones.map((p) => (
                <tr key={p.id} className="border-b border-line-hairline last:border-0">
                  <td className="px-4 py-2 tabular-nums">{formatDate(p.fecha)}</td>
                  <td className="px-4 py-2 font-medium text-ink-primary">
                    {p.productos?.nombre ?? "-"}
                  </td>
                  <td className="px-4 py-2 text-right tabular-nums">{p.cantidad}</td>
                  <td className="px-4 py-2 text-right tabular-nums">
                    {formatCLP(p.costo_unitario)}
                  </td>
                  <td className="px-4 py-2 text-ink-secondary">{p.notas ?? "-"}</td>
                  <td className="px-4 py-2 text-right">
                    <DeleteProduccionButton id={p.id} />
                  </td>
                </tr>
              ))}
              {producciones.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-ink-muted">
                    Todavía no hay producción registrada.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
