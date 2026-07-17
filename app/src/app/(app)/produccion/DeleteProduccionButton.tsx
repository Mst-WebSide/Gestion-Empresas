"use client";

import { eliminarProduccion } from "./actions";

export function DeleteProduccionButton({ id }: { id: string }) {
  return (
    <button
      onClick={() => eliminarProduccion(id)}
      className="text-xs font-medium text-ink-muted hover:text-brand-red"
    >
      Eliminar
    </button>
  );
}
