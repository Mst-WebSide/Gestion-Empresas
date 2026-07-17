import { createClient } from "@/lib/supabase/server";
import { getCurrentCompany } from "@/lib/current-company";
import { formatCLP, formatDate, monthLabel } from "@/lib/format";
import { VentaForm } from "./VentaForm";
import { DeleteVentaButton } from "./DeleteVentaButton";
import {
  GananciaPorProductoChart,
  GananciaPorMesChart,
  ProductosMasVendidosChart,
  type GananciaProducto,
  type GananciaMes,
} from "./VentasCharts";
import type { Producto, Venta } from "@/lib/types";

export default async function VentasPage() {
  const supabase = await createClient();
  const { current } = await getCurrentCompany();
  if (!current) return null;

  const desde = new Date();
  desde.setMonth(desde.getMonth() - 11);
  desde.setDate(1);

  const [{ data: productosData }, { data: ventasData }] = await Promise.all([
    supabase
      .from("productos")
      .select("*")
      .eq("company_id", current.id)
      .eq("activo", true)
      .order("nombre"),
    supabase
      .from("ventas")
      .select("*, productos(nombre)")
      .eq("company_id", current.id)
      .order("fecha", { ascending: false })
      .limit(200),
  ]);

  const productos: Producto[] = productosData ?? [];
  const ventas: (Venta & { productos: { nombre: string } | null })[] = ventasData ?? [];

  // --- Agregaciones solo para venta al por mayor (según lo pedido) ---
  const ventasMayor = ventas.filter((v) => v.tipo_venta === "mayor");

  const porProducto = new Map<string, GananciaProducto>();
  for (const v of ventasMayor) {
    const nombre = v.productos?.nombre ?? "Producto";
    const ingreso = v.cantidad * v.precio_unitario;
    const costo = v.cantidad * v.costo_unitario;
    const ganancia = ingreso - costo;
    const prev = porProducto.get(nombre) ?? {
      producto: nombre,
      ganancia: 0,
      margenPct: 0,
      cantidad: 0,
    };
    prev.ganancia += ganancia;
    prev.cantidad += v.cantidad;
    porProducto.set(nombre, prev);
  }
  // margen % = ganancia acumulada / ingreso acumulado
  const ingresoPorProducto = new Map<string, number>();
  for (const v of ventasMayor) {
    const nombre = v.productos?.nombre ?? "Producto";
    ingresoPorProducto.set(
      nombre,
      (ingresoPorProducto.get(nombre) ?? 0) + v.cantidad * v.precio_unitario
    );
  }
  for (const [nombre, g] of porProducto) {
    const ingreso = ingresoPorProducto.get(nombre) ?? 0;
    g.margenPct = ingreso > 0 ? (g.ganancia / ingreso) * 100 : 0;
  }
  const gananciaPorProducto = Array.from(porProducto.values());

  const bucketsMes = new Map<string, GananciaMes>();
  for (let i = 0; i < 12; i++) {
    const d = new Date(desde);
    d.setMonth(d.getMonth() + i);
    bucketsMes.set(`${d.getFullYear()}-${d.getMonth()}`, { mes: monthLabel(d), ganancia: 0 });
  }
  for (const v of ventasMayor) {
    const d = new Date(v.fecha);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    const bucket = bucketsMes.get(key);
    if (!bucket) continue;
    bucket.ganancia += v.cantidad * v.precio_unitario - v.cantidad * v.costo_unitario;
  }
  const gananciaPorMes = Array.from(bucketsMes.values());

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-lg font-semibold text-ink-primary">Ventas</h1>
        <p className="text-sm text-ink-secondary">
          Registrá ventas al por mayor y al detalle. Cada venta descuenta stock
          y suma al capital líquido.
        </p>
      </div>

      <VentaForm productos={productos} />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-xl border border-line-hairline bg-surface p-4">
          <h2 className="mb-1 text-sm font-semibold text-ink-primary">
            Ganancia por producto (venta mayor)
          </h2>
          {gananciaPorProducto.length > 0 ? (
            <GananciaPorProductoChart data={gananciaPorProducto} />
          ) : (
            <p className="py-10 text-center text-sm text-ink-muted">
              Todavía no hay ventas al por mayor registradas.
            </p>
          )}
        </div>

        <div className="rounded-xl border border-line-hairline bg-surface p-4">
          <h2 className="mb-1 text-sm font-semibold text-ink-primary">
            Productos más vendidos (venta mayor)
          </h2>
          {gananciaPorProducto.length > 0 ? (
            <ProductosMasVendidosChart data={gananciaPorProducto} />
          ) : (
            <p className="py-10 text-center text-sm text-ink-muted">
              Todavía no hay ventas al por mayor registradas.
            </p>
          )}
        </div>

        <div className="rounded-xl border border-line-hairline bg-surface p-4 lg:col-span-2">
          <h2 className="mb-1 text-sm font-semibold text-ink-primary">
            Ganancia mensual (venta mayor)
          </h2>
          <GananciaPorMesChart data={gananciaPorMes} />
        </div>
      </div>

      <div>
        <h2 className="mb-3 text-sm font-semibold text-ink-primary">Historial de ventas</h2>
        <div className="overflow-hidden rounded-xl border border-line-hairline bg-surface">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-line-hairline text-left text-xs font-medium text-ink-muted">
                <th className="px-4 py-2">Fecha</th>
                <th className="px-4 py-2">Producto</th>
                <th className="px-4 py-2">Tipo</th>
                <th className="px-4 py-2">Cliente</th>
                <th className="px-4 py-2 text-right">Cantidad</th>
                <th className="px-4 py-2 text-right">Precio unit.</th>
                <th className="px-4 py-2 text-right">Total</th>
                <th className="px-4 py-2 text-right">Ganancia</th>
                <th className="px-4 py-2" />
              </tr>
            </thead>
            <tbody>
              {ventas.map((v) => {
                const total = v.cantidad * v.precio_unitario;
                const ganancia = total - v.cantidad * v.costo_unitario;
                return (
                  <tr key={v.id} className="border-b border-line-hairline last:border-0">
                    <td className="px-4 py-2 tabular-nums">{formatDate(v.fecha)}</td>
                    <td className="px-4 py-2 font-medium text-ink-primary">
                      {v.productos?.nombre ?? "-"}
                    </td>
                    <td className="px-4 py-2 text-ink-secondary">
                      {v.tipo_venta === "mayor" ? "Mayor" : "Detalle"}
                    </td>
                    <td className="px-4 py-2 text-ink-secondary">{v.cliente ?? "-"}</td>
                    <td className="px-4 py-2 text-right tabular-nums">{v.cantidad}</td>
                    <td className="px-4 py-2 text-right tabular-nums">
                      {formatCLP(v.precio_unitario)}
                    </td>
                    <td className="px-4 py-2 text-right tabular-nums">{formatCLP(total)}</td>
                    <td className="px-4 py-2 text-right tabular-nums font-medium">
                      {formatCLP(ganancia)}
                    </td>
                    <td className="px-4 py-2 text-right">
                      <DeleteVentaButton id={v.id} movimientoId={v.movimiento_id} />
                    </td>
                  </tr>
                );
              })}
              {ventas.length === 0 && (
                <tr>
                  <td colSpan={9} className="px-4 py-8 text-center text-ink-muted">
                    Todavía no hay ventas registradas.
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
