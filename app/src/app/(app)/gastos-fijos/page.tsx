import { createClient } from "@/lib/supabase/server";
import { getCurrentCompany } from "@/lib/current-company";
import { formatCLP } from "@/lib/format";
import { GastoFijoForm } from "./GastoFijoForm";
import { RegistrarPago } from "./RegistrarPago";
import type { GastoFijo } from "@/lib/types";

export default async function GastosFijosPage() {
  const supabase = await createClient();
  const { current } = await getCurrentCompany();
  if (!current) return null;

  const { data } = await supabase
    .from("gastos_fijos")
    .select("*")
    .eq("company_id", current.id)
    .eq("activo", true)
    .order("nombre");

  const gastos: GastoFijo[] = data ?? [];
  const totalEstimadoMensual = gastos
    .filter((g) => g.frecuencia === "mensual")
    .reduce((acc, g) => acc + Number(g.monto_estimado), 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-lg font-semibold text-ink-primary">Gastos fijos</h1>
        <p className="text-sm text-ink-secondary">
          Luz, agua, arriendo y otros costos recurrentes de {current.nombre}. Total
          mensual estimado: <span className="font-medium text-ink-primary">{formatCLP(totalEstimadoMensual)}</span>
        </p>
      </div>

      <GastoFijoForm />

      <div className="overflow-hidden rounded-xl border border-line-hairline bg-surface">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-line-hairline text-left text-xs font-medium text-ink-muted">
              <th className="px-4 py-2">Nombre</th>
              <th className="px-4 py-2">Categoría</th>
              <th className="px-4 py-2">Frecuencia</th>
              <th className="px-4 py-2 text-right">Monto estimado</th>
              <th className="px-4 py-2" />
            </tr>
          </thead>
          <tbody>
            {gastos.map((g) => (
              <tr key={g.id} className="border-b border-line-hairline last:border-0">
                <td className="px-4 py-2 font-medium text-ink-primary">{g.nombre}</td>
                <td className="px-4 py-2 text-ink-secondary">
                  {g.categoria.replace(/_/g, " ")}
                </td>
                <td className="px-4 py-2 text-ink-secondary">{g.frecuencia}</td>
                <td className="px-4 py-2 text-right tabular-nums">
                  {formatCLP(g.monto_estimado)}
                </td>
                <td className="px-4 py-2">
                  <RegistrarPago gastoFijoId={g.id} montoEstimado={g.monto_estimado} />
                </td>
              </tr>
            ))}
            {gastos.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-ink-muted">
                  Todavía no hay gastos fijos registrados.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
