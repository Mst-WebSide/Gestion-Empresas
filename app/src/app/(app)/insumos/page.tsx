import { createClient } from "@/lib/supabase/server";
import { getCurrentCompany } from "@/lib/current-company";
import { InsumoForm } from "./InsumoForm";
import { InsumoRow } from "./InsumoRow";
import type { Insumo } from "@/lib/types";

export default async function InsumosPage() {
  const supabase = await createClient();
  const { current } = await getCurrentCompany();
  if (!current) return null;

  const { data } = await supabase
    .from("insumos")
    .select("*")
    .eq("company_id", current.id)
    .eq("activo", true)
    .order("nombre");

  const insumos: Insumo[] = data ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-lg font-semibold text-ink-primary">Insumos</h1>
        <p className="text-sm text-ink-secondary">
          Materia prima, envases y otros insumos de {current.nombre}. Al
          actualizar un precio, queda guardado el historial automáticamente.
        </p>
      </div>

      <InsumoForm />

      <div className="overflow-hidden rounded-xl border border-line-hairline bg-surface">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-line-hairline text-left text-xs font-medium text-ink-muted">
              <th className="px-4 py-2">Nombre</th>
              <th className="px-4 py-2">Categoría</th>
              <th className="px-4 py-2">Proveedor</th>
              <th className="px-4 py-2">Unidad</th>
              <th className="px-4 py-2 text-right">Precio actual</th>
              <th className="px-4 py-2" />
            </tr>
          </thead>
          <tbody>
            {insumos.map((i) => (
              <InsumoRow key={i.id} insumo={i} />
            ))}
            {insumos.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-8 text-center text-ink-muted">
                  Todavía no hay insumos registrados.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
