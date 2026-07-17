"use client";

import { useState } from "react";
import { formatCLP } from "@/lib/format";
import { actualizarPrecioInsumo, eliminarInsumo } from "./actions";
import { InsumoPriceChart } from "./InsumoPriceChart";
import type { Insumo } from "@/lib/types";

export function InsumoRow({ insumo }: { insumo: Insumo }) {
  const [editing, setEditing] = useState(false);
  const [showChart, setShowChart] = useState(false);

  return (
    <>
      <tr className="border-b border-line-hairline last:border-0">
        <td className="px-4 py-2 font-medium text-ink-primary">{insumo.nombre}</td>
        <td className="px-4 py-2 text-ink-secondary">
          {insumo.categoria.replace(/_/g, " ")}
        </td>
        <td className="px-4 py-2 text-ink-secondary">{insumo.proveedor ?? "-"}</td>
        <td className="px-4 py-2 text-ink-secondary">{insumo.unidad_medida}</td>
        <td className="px-4 py-2 text-right tabular-nums">
          {editing ? (
            <form
              action={async (formData) => {
                await actualizarPrecioInsumo(formData);
                setEditing(false);
              }}
              className="flex items-center justify-end gap-1"
            >
              <input type="hidden" name="id" value={insumo.id} />
              <input
                name="precio_actual"
                type="number"
                min="0"
                defaultValue={insumo.precio_actual}
                autoFocus
                className="w-24 rounded-md border border-line-hairline px-2 py-1 text-right text-xs"
              />
              <button
                type="submit"
                className="rounded-md bg-brand-blue px-2 py-1 text-xs font-medium text-white"
              >
                OK
              </button>
            </form>
          ) : (
            <button onClick={() => setEditing(true)} className="hover:underline">
              {formatCLP(insumo.precio_actual)}
            </button>
          )}
        </td>
        <td className="px-4 py-2">
          <div className="flex justify-end gap-3">
            <button
              onClick={() => setShowChart((s) => !s)}
              className="text-xs font-medium text-brand-blue hover:underline"
            >
              {showChart ? "Ocultar historial" : "Ver historial"}
            </button>
            <button
              onClick={() => eliminarInsumo(insumo.id)}
              className="text-xs font-medium text-ink-muted hover:text-brand-red"
            >
              Eliminar
            </button>
          </div>
        </td>
      </tr>
      {showChart && (
        <tr className="border-b border-line-hairline bg-plane/40 last:border-0">
          <td colSpan={6}>
            <InsumoPriceChart insumoId={insumo.id} />
          </td>
        </tr>
      )}
    </>
  );
}
