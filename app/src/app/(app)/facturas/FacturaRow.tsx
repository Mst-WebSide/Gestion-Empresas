"use client";

import { useState } from "react";
import { confirmarFactura, eliminarFactura, urlFirmadaFactura } from "./actions";
import { formatCLP, formatDate } from "@/lib/format";
import type { Factura } from "@/lib/types";

const ESTADO_LABEL: Record<Factura["estado_extraccion"], string> = {
  pendiente: "Pendiente",
  procesando: "Procesando…",
  extraido: "Revisar datos",
  confirmado: "Confirmada",
  error: "Error",
};

const ESTADO_COLOR: Record<Factura["estado_extraccion"], string> = {
  pendiente: "bg-brand-yellow/10 text-brand-yellow",
  procesando: "bg-brand-blue/10 text-brand-blue",
  extraido: "bg-brand-orange/10 text-brand-orange",
  confirmado: "bg-status-good/10 text-status-good",
  error: "bg-brand-red/10 text-brand-red",
};

export function FacturaRow({ factura }: { factura: Factura }) {
  const [expanded, setExpanded] = useState(
    factura.estado_extraccion === "extraido" || factura.estado_extraccion === "pendiente"
  );

  async function verArchivo() {
    if (!factura.archivo_url) return;
    const url = await urlFirmadaFactura(factura.archivo_url);
    window.open(url, "_blank");
  }

  return (
    <div className="rounded-xl border border-line-hairline bg-surface p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-3">
          <span
            className={`rounded-full px-2 py-0.5 text-xs font-medium ${ESTADO_COLOR[factura.estado_extraccion]}`}
          >
            {ESTADO_LABEL[factura.estado_extraccion]}
          </span>
          <span className="text-sm font-medium text-ink-primary">
            {factura.proveedor_cliente ?? "Sin proveedor/cliente"}
          </span>
          <span className="text-xs text-ink-muted">
            {factura.tipo === "compra" ? "Compra" : "Venta"} · {formatDate(factura.fecha)}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm font-semibold tabular-nums text-ink-primary">
            {formatCLP(factura.monto_total)}
          </span>
          {factura.archivo_url && (
            <button
              onClick={verArchivo}
              className="text-xs font-medium text-brand-blue hover:underline"
            >
              Ver archivo
            </button>
          )}
          <button
            onClick={() => setExpanded((e) => !e)}
            className="text-xs font-medium text-ink-secondary hover:underline"
          >
            {expanded ? "Cerrar" : "Editar"}
          </button>
          <button
            onClick={() => eliminarFactura(factura.id)}
            className="text-xs font-medium text-ink-muted hover:text-brand-red"
          >
            Eliminar
          </button>
        </div>
      </div>

      {expanded && (
        <form
          action={confirmarFactura}
          className="mt-4 grid grid-cols-1 gap-2 border-t border-line-hairline pt-4 sm:grid-cols-4"
        >
          <input type="hidden" name="id" value={factura.id} />

          <select
            name="tipo"
            defaultValue={factura.tipo}
            className="rounded-md border border-line-hairline px-2 py-1.5 text-xs"
          >
            <option value="compra">Compra</option>
            <option value="venta">Venta</option>
          </select>
          <input
            name="proveedor_cliente"
            defaultValue={factura.proveedor_cliente ?? ""}
            placeholder="Proveedor / cliente"
            className="rounded-md border border-line-hairline px-2 py-1.5 text-xs sm:col-span-2"
          />
          <input
            name="rut"
            defaultValue={factura.rut ?? ""}
            placeholder="RUT"
            className="rounded-md border border-line-hairline px-2 py-1.5 text-xs"
          />
          <input
            name="folio"
            defaultValue={factura.folio ?? ""}
            placeholder="Folio"
            className="rounded-md border border-line-hairline px-2 py-1.5 text-xs"
          />
          <input
            name="fecha"
            type="date"
            defaultValue={factura.fecha ?? ""}
            className="rounded-md border border-line-hairline px-2 py-1.5 text-xs"
          />
          <input
            name="monto_neto"
            type="number"
            defaultValue={factura.monto_neto ?? ""}
            placeholder="Monto neto"
            className="rounded-md border border-line-hairline px-2 py-1.5 text-xs"
          />
          <input
            name="monto_iva"
            type="number"
            defaultValue={factura.monto_iva ?? ""}
            placeholder="IVA"
            className="rounded-md border border-line-hairline px-2 py-1.5 text-xs"
          />
          <input
            name="monto_total"
            type="number"
            required
            defaultValue={factura.monto_total ?? ""}
            placeholder="Monto total"
            className="rounded-md border border-line-hairline px-2 py-1.5 text-xs"
          />

          <label className="flex items-center gap-1 text-xs text-ink-secondary sm:col-span-2">
            <input
              type="checkbox"
              name="crear_movimiento"
              defaultChecked={factura.estado_extraccion !== "confirmado"}
            />
            Crear movimiento de {factura.tipo === "venta" ? "ingreso" : "egreso"} asociado
          </label>

          <button
            type="submit"
            className="rounded-md bg-brand-blue px-3 py-1.5 text-xs font-medium text-white hover:opacity-90 sm:col-span-4"
          >
            Confirmar datos
          </button>
        </form>
      )}
    </div>
  );
}
