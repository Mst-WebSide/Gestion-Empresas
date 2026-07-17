"use client";

import { useState } from "react";
import { actualizarPreciosVenta } from "../actions";
import { formatCLP } from "@/lib/format";

export function PreciosVentaForm({
  productoId,
  precioMayor,
  precioDetalle,
}: {
  productoId: string;
  precioMayor: number | null;
  precioDetalle: number | null;
}) {
  const [editing, setEditing] = useState(false);

  if (!editing) {
    return (
      <div className="flex items-center gap-4 text-sm">
        <span className="text-ink-secondary">
          Venta mayor: <b className="text-ink-primary">{formatCLP(precioMayor)}</b>
        </span>
        <span className="text-ink-secondary">
          Venta detalle: <b className="text-ink-primary">{formatCLP(precioDetalle)}</b>
        </span>
        <button
          onClick={() => setEditing(true)}
          className="text-xs font-medium text-brand-blue hover:underline"
        >
          Editar precios
        </button>
      </div>
    );
  }

  return (
    <form
      action={async (formData) => {
        await actualizarPreciosVenta(formData);
        setEditing(false);
      }}
      className="flex flex-wrap items-center gap-2"
    >
      <input type="hidden" name="id" value={productoId} />
      <input
        name="precio_venta_mayor"
        type="number"
        min="0"
        defaultValue={precioMayor ?? undefined}
        placeholder="Precio mayor"
        className="w-32 rounded-md border border-line-hairline px-2 py-1 text-xs"
      />
      <input
        name="precio_venta_detalle"
        type="number"
        min="0"
        defaultValue={precioDetalle ?? undefined}
        placeholder="Precio detalle"
        className="w-32 rounded-md border border-line-hairline px-2 py-1 text-xs"
      />
      <button
        type="submit"
        className="rounded-md bg-brand-blue px-2 py-1 text-xs font-medium text-white"
      >
        Guardar
      </button>
      <button
        type="button"
        onClick={() => setEditing(false)}
        className="text-xs text-ink-muted"
      >
        Cancelar
      </button>
    </form>
  );
}
