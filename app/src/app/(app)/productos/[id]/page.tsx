import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentCompany } from "@/lib/current-company";
import { formatCLP } from "@/lib/format";
import { RecetaLineaForm } from "./RecetaLineaForm";
import { DeleteLineaButton } from "./DeleteLineaButton";
import { PreciosVentaForm } from "./PreciosVentaForm";
import { eliminarProducto } from "../actions";
import type { Insumo, Producto, ProductoCosto, ProductoStock } from "@/lib/types";

export default async function ProductoDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const { current } = await getCurrentCompany();
  if (!current) return null;

  const { data: producto } = await supabase
    .from("productos")
    .select("*")
    .eq("id", id)
    .single();

  if (!producto) notFound();

  const { data: insumosData } = await supabase
    .from("insumos")
    .select("*")
    .eq("company_id", current.id)
    .eq("activo", true)
    .order("nombre");

  const { data: costoData } = await supabase
    .from("producto_costos")
    .select("*")
    .eq("producto_id", id)
    .maybeSingle();

  const { data: stockData } = await supabase
    .from("producto_stock")
    .select("*")
    .eq("producto_id", id)
    .maybeSingle();

  const insumos: Insumo[] = insumosData ?? [];
  const costo: ProductoCosto | null = costoData;
  const stock: ProductoStock | null = stockData;
  const p: Producto = producto;
  const costoUnitario = costo?.costo_total ?? 0;
  const valorInvertido = (stock?.stock_actual ?? 0) * costoUnitario;

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-lg font-semibold text-ink-primary">{p.nombre}</h1>
          <p className="text-sm text-ink-secondary">{p.unidad_venta}</p>
        </div>
        <form action={eliminarProducto.bind(null, p.id)}>
          <button
            type="submit"
            className="text-xs font-medium text-ink-muted hover:text-brand-red"
          >
            Eliminar producto
          </button>
        </form>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-xl border border-line-hairline bg-surface p-4">
          <p className="text-xs font-medium text-ink-muted">
            Costo total actual por {p.unidad_venta}
          </p>
          <p className="mt-1 text-2xl font-semibold tabular-nums text-ink-primary">
            {formatCLP(costoUnitario)}
          </p>
        </div>
        <div className="rounded-xl border border-line-hairline bg-surface p-4">
          <p className="text-xs font-medium text-ink-muted">Stock actual</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums text-ink-primary">
            {stock?.stock_actual ?? 0}
          </p>
          <p className="text-xs text-ink-muted">
            {stock?.total_producido ?? 0} producidas · {stock?.total_vendido ?? 0} vendidas
          </p>
        </div>
        <div className="rounded-xl border border-line-hairline bg-surface p-4">
          <p className="text-xs font-medium text-ink-muted">
            Capital invertido en este producto
          </p>
          <p className="mt-1 text-2xl font-semibold tabular-nums text-ink-primary">
            {formatCLP(valorInvertido)}
          </p>
        </div>
      </div>

      <div className="rounded-xl border border-line-hairline bg-surface p-4">
        <PreciosVentaForm
          productoId={p.id}
          precioMayor={p.precio_venta_mayor}
          precioDetalle={p.precio_venta_detalle}
        />
      </div>

      <div className="overflow-hidden rounded-xl border border-line-hairline bg-surface">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-line-hairline text-left text-xs font-medium text-ink-muted">
              <th className="px-4 py-2">Tipo</th>
              <th className="px-4 py-2">Ítem</th>
              <th className="px-4 py-2 text-right">Cantidad</th>
              <th className="px-4 py-2 text-right">Precio unitario</th>
              <th className="px-4 py-2 text-right">Subtotal</th>
              <th className="px-4 py-2" />
            </tr>
          </thead>
          <tbody>
            {(costo?.detalle ?? []).map((linea) => (
              <tr key={linea.id} className="border-b border-line-hairline last:border-0">
                <td className="px-4 py-2 text-ink-secondary">
                  {linea.tipo_item.replace(/_/g, " ")}
                </td>
                <td className="px-4 py-2 font-medium text-ink-primary">
                  {linea.descripcion}
                </td>
                <td className="px-4 py-2 text-right tabular-nums">
                  {linea.cantidad}
                </td>
                <td className="px-4 py-2 text-right tabular-nums">
                  {formatCLP(linea.precio_unitario)}
                </td>
                <td className="px-4 py-2 text-right tabular-nums font-medium">
                  {formatCLP(linea.subtotal)}
                </td>
                <td className="px-4 py-2 text-right">
                  <DeleteLineaButton id={linea.id} productoId={p.id} />
                </td>
              </tr>
            ))}
            {(!costo || costo.detalle.length === 0) && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-ink-muted">
                  Todavía no hay ítems en la receta de este producto.
                </td>
              </tr>
            )}
          </tbody>
        </table>
        <div className="p-3">
          <RecetaLineaForm productoId={p.id} insumos={insumos} />
        </div>
      </div>
    </div>
  );
}
