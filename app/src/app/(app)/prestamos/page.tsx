import { createClient } from "@/lib/supabase/server";
import { getCurrentCompany } from "@/lib/current-company";
import { formatCLP, monthLabel } from "@/lib/format";
import { PrestamoForm } from "./PrestamoForm";
import { PrestamoCard } from "./PrestamoCard";
import type { PrestamoPago, PrestamoResumen } from "@/lib/types";

// Estima cuántos meses faltan para llegar a $0 de deuda, en base al ritmo
// promedio de pago desde el primer abono registrado.
function estimarTiempoRestante(prestamo: PrestamoResumen): string {
  if (prestamo.deuda_restante <= 0) return "";
  if (!prestamo.primer_pago || prestamo.total_pagado <= 0) {
    return "Todavía sin pagos registrados para estimar el tiempo restante";
  }

  const primerPago = new Date(prestamo.primer_pago);
  const ahora = new Date();
  const mesesTranscurridos = Math.max(
    1,
    (ahora.getFullYear() - primerPago.getFullYear()) * 12 +
      (ahora.getMonth() - primerPago.getMonth()) +
      1
  );

  const promedioMensual = prestamo.total_pagado / mesesTranscurridos;
  if (promedioMensual <= 0) {
    return "Todavía sin pagos registrados para estimar el tiempo restante";
  }

  const mesesRestantes = Math.ceil(prestamo.deuda_restante / promedioMensual);
  const fechaEstimada = new Date(ahora.getFullYear(), ahora.getMonth() + mesesRestantes, 1);

  return `A tu ritmo actual (${formatCLP(promedioMensual)}/mes), terminarías de pagar en ~${mesesRestantes} ${
    mesesRestantes === 1 ? "mes" : "meses"
  } (alrededor de ${monthLabel(fechaEstimada)})`;
}

export default async function PrestamosPage() {
  const supabase = await createClient();
  const { current } = await getCurrentCompany();
  if (!current) return null;

  const { data: resumenData } = await supabase
    .from("prestamos_resumen")
    .select("*")
    .eq("company_id", current.id)
    .eq("activo", true)
    .order("fecha", { ascending: false });

  const prestamos: PrestamoResumen[] = resumenData ?? [];

  const { data: pagosData } = await supabase
    .from("prestamos_pagos")
    .select("*")
    .eq("company_id", current.id)
    .order("fecha", { ascending: false });

  const pagos: PrestamoPago[] = pagosData ?? [];
  const pagosPorPrestamo = new Map<string, PrestamoPago[]>();
  for (const p of pagos) {
    const lista = pagosPorPrestamo.get(p.prestamo_id) ?? [];
    lista.push(p);
    pagosPorPrestamo.set(p.prestamo_id, lista);
  }

  const deudaTotal = prestamos.reduce(
    (acc, p) => acc + Math.max(0, p.deuda_restante),
    0
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-lg font-semibold text-ink-primary">Préstamos</h1>
        <p className="text-sm text-ink-secondary">
          Deudas de {current.nombre} con personas o entidades que te prestaron
          dinero. Deuda total pendiente:{" "}
          <span className="font-medium text-ink-primary">{formatCLP(deudaTotal)}</span>
        </p>
      </div>

      <PrestamoForm />

      <div className="space-y-4">
        {prestamos.map((p) => (
          <PrestamoCard
            key={p.id}
            prestamo={p}
            pagos={pagosPorPrestamo.get(p.id) ?? []}
            etaLabel={estimarTiempoRestante(p)}
          />
        ))}
        {prestamos.length === 0 && (
          <div className="rounded-xl border border-line-hairline bg-surface p-8 text-center text-sm text-ink-muted">
            Todavía no hay préstamos registrados.
          </div>
        )}
      </div>
    </div>
  );
}
