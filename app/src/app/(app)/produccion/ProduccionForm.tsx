"use client";

import { useRef } from "react";
import { registrarProduccion } from "./actions";
import type { Producto } from "@/lib/types";

export function ProduccionForm({ productos }: { productos: Producto[] }) {
  const formRef = useRef<HTMLFormElement>(null);

  return (
    <form
      ref={formRef}
      action={async (formData) => {
        await registrarProduccion(formData);
        formRef.current?.reset();
      }}
      className="grid grid-cols-1 gap-3 rounded-xl border border-line-hairline bg-surface p-4 sm:grid-cols-5"
    >
      <select
        name="producto_id"
        required
        className="rounded-md border border-line-hairline px-3 py-2 text-sm sm:col-span-2"
      >
        <option value="">Elegí un producto...</option>
        {productos.map((p) => (
          <option key={p.id} value={p.id}>
            {p.nombre}
          </option>
        ))}
      </select>
      <input
        name="cantidad"
        type="number"
        step="0.0001"
        min="0"
        required
        placeholder="Cantidad producida"
        className="rounded-md border border-line-hairline px-3 py-2 text-sm"
      />
      <input
        name="fecha"
        type="date"
        required
        defaultValue={new Date().toISOString().slice(0, 10)}
        className="rounded-md border border-line-hairline px-3 py-2 text-sm"
      />
      <button
        type="submit"
        className="rounded-md bg-brand-blue px-3 py-2 text-sm font-medium text-white hover:opacity-90"
      >
        Registrar producción
      </button>
      <input
        name="notas"
        placeholder="Notas (opcional)"
        className="rounded-md border border-line-hairline px-3 py-2 text-sm sm:col-span-5"
      />
    </form>
  );
}
