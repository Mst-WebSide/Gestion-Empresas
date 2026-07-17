import { createClient } from "@/lib/supabase/server";
import { getCurrentCompany } from "@/lib/current-company";
import { FacturaUploader } from "./FacturaUploader";
import { FacturaRow } from "./FacturaRow";
import type { Factura } from "@/lib/types";

export default async function FacturasPage() {
  const supabase = await createClient();
  const { current } = await getCurrentCompany();
  if (!current) return null;

  const { data } = await supabase
    .from("facturas")
    .select("*")
    .eq("company_id", current.id)
    .order("created_at", { ascending: false })
    .limit(100);

  const facturas: Factura[] = data ?? [];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-lg font-semibold text-ink-primary">Facturas</h1>
        <p className="text-sm text-ink-secondary">
          Subí la foto o PDF de la factura: la IA intenta leer los datos
          automáticamente y vos confirmás antes de que quede guardada.
        </p>
      </div>

      <FacturaUploader />

      <div className="space-y-3">
        {facturas.map((f) => (
          <FacturaRow key={f.id} factura={f} />
        ))}
        {facturas.length === 0 && (
          <p className="rounded-xl border border-dashed border-line-hairline p-8 text-center text-sm text-ink-muted">
            Todavía no subiste ninguna factura.
          </p>
        )}
      </div>
    </div>
  );
}
