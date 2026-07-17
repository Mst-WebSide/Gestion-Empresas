"use client";

import { eliminarLineaReceta } from "../actions";

export function DeleteLineaButton({
  id,
  productoId,
}: {
  id: string;
  productoId: string;
}) {
  return (
    <button
      onClick={() => eliminarLineaReceta(id, productoId)}
      className="text-xs font-medium text-ink-muted hover:text-brand-red"
    >
      Eliminar
    </button>
  );
}
