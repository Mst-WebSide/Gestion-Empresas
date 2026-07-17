"use client";

import { eliminarVenta } from "./actions";

export function DeleteVentaButton({
  id,
  movimientoId,
}: {
  id: string;
  movimientoId: string | null;
}) {
  return (
    <button
      onClick={() => eliminarVenta(id, movimientoId)}
      className="text-xs font-medium text-ink-muted hover:text-brand-red"
    >
      Eliminar
    </button>
  );
}
