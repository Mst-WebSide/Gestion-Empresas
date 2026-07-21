import { createClient } from "@/lib/supabase/server";
import { getCurrentCompany } from "@/lib/current-company";
import { formatCLP, formatDate } from "@/lib/format";
import { MovimientoForm } from "./MovimientoForm";
import { DeleteButton } from "./DeleteButton";
import type { Movimiento } from "@/lib/types";

export default async function MovimientosPage() {
  const supabase = await createClient();
  const { current } = await getCurrentCompany();
  if (!current) return null;

  const { data } = await supabase
    .from("movimientos")
    .select("*")
    .eq("company_id", current.id)
    .order("fecha", { ascending: false })
    .limit(200);

  const movimientos: Movimiento[] = data ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-lg font-semibold text-ink-primary">Movimientos</h1>
        <p className="text-sm text-ink-secondary">
          Ingresos y egresos de {current.nombre}
        </p>
      </div>

      <MovimientoForm />

      <div className="overflow-hidden rounded-xl border border-line-hairline bg-surface">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-line-hairline text-left text-xs font-medium text-ink-muted">
              <th className="px-4 py-2">Fecha</th>
              <th className="px-4 py-2">Tipo</th>
              <th className="px-4 py-2">Categoría</th>
              <th className="px-4 py-2">Descripción</th>
              <th className="px-4 py-2 text-right">Monto</th>
              <th className="px-4 py-2 text-right">IVA incluido</th>
              <th className="px-4 py-2" />
            </tr>
          </thead>
          <tbody>
            {movimientos.map((m) => (
              <tr key={m.id} className="border-b border-line-hairline last:border-0">
                <td className="px-4 py-2 tabular-nums">{formatDate(m.fecha)}</td>
                <td className="px-4 py-2">
                  <span
                    className={
                      m.tipo === "ingreso"
                        ? "rounded-full bg-brand-blue/10 px-2 py-0.5 text-xs font-medium text-brand-blue"
                        : "rounded-full bg-brand-red/10 px-2 py-0.5 text-xs font-medium text-brand-red"
                    }
                  >
                    {m.tipo}
                  </span>
                </td>
                <td className="px-4 py-2 text-ink-secondary">
                  {m.categoria.replace(/_/g, " ")}
                </td>
                <td className="px-4 py-2 text-ink-secondary">
                  {m.descripcion ?? "-"}
                </td>
                <td className="px-4 py-2 text-right tabular-nums">
                  {formatCLP(m.monto)}
                </td>
                <td className="px-4 py-2 text-right tabular-nums text-ink-muted">
                  {m.monto_iva ? formatCLP(m.monto_iva) : "-"}
                </td>
                <td className="px-4 py-2 text-right">
                  <DeleteButton id={m.id} />
                </td>
              </tr>
            ))}
            {movimientos.length === 0 && (
              <tr>
                <td colSpan={7} className="px-4 py-8 text-center text-ink-muted">
                  Todavía no hay movimientos registrados.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
