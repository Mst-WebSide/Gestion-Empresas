import { createClient } from "@/lib/supabase/server";
import { getCurrentCompany } from "@/lib/current-company";
import { StatTile } from "@/components/StatTile";
import { MonthlyChart, type MonthlyPoint } from "@/components/MonthlyChart";
import { formatCLP, monthLabel } from "@/lib/format";
import type { Movimiento, CapitalEmpresa } from "@/lib/types";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { current } = await getCurrentCompany();
  if (!current) return null;

  const desde = new Date();
  desde.setMonth(desde.getMonth() - 11);
  desde.setDate(1);

  const { data: movimientos } = await supabase
    .from("movimientos")
    .select("*")
    .eq("company_id", current.id)
    .gte("fecha", desde.toISOString().slice(0, 10))
    .order("fecha", { ascending: true });

  const rows: Movimiento[] = movimientos ?? [];

  // Agrupar por mes (últimos 12 meses). Los montos de "ingresos"/"egresos"
  // del gráfico se mantienen con IVA incluido (es la plata que realmente
  // entra/sale de la cuenta), pero además acumulamos el IVA por separado
  // para poder mostrar la ganancia real (sin IVA) y el IVA total del mes.
  const buckets = new Map<
    string,
    MonthlyPoint & { ivaIngresos: number; ivaEgresos: number }
  >();
  for (let i = 0; i < 12; i++) {
    const d = new Date(desde);
    d.setMonth(d.getMonth() + i);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    buckets.set(key, {
      mes: monthLabel(d),
      ingresos: 0,
      egresos: 0,
      ivaIngresos: 0,
      ivaEgresos: 0,
    });
  }

  for (const m of rows) {
    const d = new Date(m.fecha);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    const bucket = buckets.get(key);
    if (!bucket) continue;
    const iva = Number(m.monto_iva ?? 0);
    if (m.tipo === "ingreso") {
      bucket.ingresos += Number(m.monto);
      bucket.ivaIngresos += iva;
    } else {
      bucket.egresos += Number(m.monto);
      bucket.ivaEgresos += iva;
    }
  }

  const chartData = Array.from(buckets.values()).map(
    ({ mes, ingresos, egresos }) => ({ mes, ingresos, egresos })
  );

  const now = new Date();
  const mesActualKey = `${now.getFullYear()}-${now.getMonth()}`;
  const mesActual = buckets.get(mesActualKey) ?? {
    mes: "",
    ingresos: 0,
    egresos: 0,
    ivaIngresos: 0,
    ivaEgresos: 0,
  };
  // Ganancia real = ingresos netos (sin IVA) - egresos netos (sin IVA).
  const ingresosNeto = mesActual.ingresos - mesActual.ivaIngresos;
  const egresosNeto = mesActual.egresos - mesActual.ivaEgresos;
  const gananciaMes = ingresosNeto - egresosNeto;
  // IVA a pagar al fisco: el que cobraste en ventas menos el que pagaste en compras.
  const ivaMes = mesActual.ivaIngresos - mesActual.ivaEgresos;

  const { count: facturasPendientes } = await supabase
    .from("facturas")
    .select("id", { count: "exact", head: true })
    .eq("company_id", current.id)
    .in("estado_extraccion", ["pendiente", "extraido", "procesando"]);

  const { data: capitalData } = await supabase
    .from("capital_empresa")
    .select("*")
    .eq("company_id", current.id)
    .maybeSingle();

  const capital: CapitalEmpresa | null = capitalData;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-lg font-semibold text-ink-primary">
          Panel — {current.nombre}
        </h1>
        <p className="text-sm text-ink-secondary">
          Resumen del mes actual y evolución de los últimos 12 meses
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <StatTile label="Facturación mes actual" value={formatCLP(mesActual.ingresos)} />
        <StatTile label="Gastos mes actual" value={formatCLP(mesActual.egresos)} />
        <StatTile
          label="IVA total mes actual"
          value={formatCLP(ivaMes)}
        />
        <StatTile
          label="Ganancia mes actual (sin IVA)"
          value={formatCLP(gananciaMes)}
          tone={gananciaMes >= 0 ? "good" : "critical"}
        />
        <StatTile
          label="Facturas por revisar"
          value={String(facturasPendientes ?? 0)}
        />
      </div>

      <p className="text-xs text-ink-muted">
        IVA total: lo cobrado en ventas menos lo pagado en compras del mes (lo
        que corresponde declarar/pagar, no es ganancia). Ganancia: ingresos
        menos gastos, ya descontado el IVA.
      </p>

      <p className="text-xs text-ink-muted">
        Líquido: acumulado histórico de todo lo vendido (a precio de venta).
        Invertido: valor a costo del stock que todavía no se vendió.
      </p>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatTile
          label="Capital líquido (vendido)"
          value={formatCLP(capital?.capital_liquido ?? 0)}
        />
        <StatTile
          label="Capital invertido (stock)"
          value={formatCLP(capital?.capital_invertido ?? 0)}
        />
        <StatTile
          label="Capital total"
          value={formatCLP(
            (capital?.capital_liquido ?? 0) + (capital?.capital_invertido ?? 0)
          )}
        />
      </div>

      <div className="rounded-xl border border-line-hairline bg-surface p-4">
        <h2 className="mb-3 text-sm font-semibold text-ink-primary">
          Ingresos vs. egresos por mes
        </h2>
        <MonthlyChart data={chartData} />
      </div>
    </div>
  );
}
