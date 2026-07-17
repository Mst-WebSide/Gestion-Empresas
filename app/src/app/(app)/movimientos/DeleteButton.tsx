"use client";

import { useTransition } from "react";
import { eliminarMovimiento } from "./actions";

export function DeleteButton({ id }: { id: string }) {
  const [isPending, startTransition] = useTransition();

  return (
    <button
      disabled={isPending}
      onClick={() =>
        startTransition(() => {
          eliminarMovimiento(id);
        })
      }
      className="text-xs font-medium text-ink-muted hover:text-brand-red"
    >
      Eliminar
    </button>
  );
}
