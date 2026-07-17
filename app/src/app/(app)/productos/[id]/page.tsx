import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentCompany } from "@/lib/current-company";
import { formatCLP } from "@/lib/format";
import { RecetaLineaForm } from "./RecetaLineaForm";
import { DeleteLineaButton } from "./DeleteLineaButton";
import { eliminarProducto } from "../actions";
import type { Insumo, Producto, ProductoCosto } from "@/lib/types";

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

  const insumos: Insumo[] = insumosData ?? [];
  const costo: ProductoCosto | null = costoData;
  const p: Producto = producto;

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

      <div className="rounded-xl border border-line-hairline bg-surface p-4">
        <p className="text-xs font-medium text-ink-muted">
          Costo total actual por {p.unidad_venta}
        </p>
        <p className="mt-1 text-3xl font-semibold tabular-nums text-ink-primary">
          {formatCLP(costo?.costo_total ?? 0)}
        </p>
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
