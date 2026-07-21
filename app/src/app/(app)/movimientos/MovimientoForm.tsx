"use client";

import { useRef } from "react";
import { crearMovimiento } from "./actions";

const CATEGORIAS = [
  "ventas",
  "compra_materia_prima",
  "sueldos",
  "transporte",
  "servicios_basicos",
  "arriendo",
  "otro",
];

export function MovimientoForm() {
  const formRef = useRef<HTMLFormElement>(null);

  return (
    <form
      ref={formRef}
      action={async (formData) => {
        await crearMovimiento(formData);
        formRef.current?.reset();
      }}
      className="grid grid-cols-1 gap-3 rounded-xl border border-line-hairline bg-surface p-4 sm:grid-cols-7"
    >
      <select
        name="tipo"
        required
        className="rounded-md border border-line-hairline px-3 py-2 text-sm sm:col-span-1"
      >
        <option value="ingreso">Ingreso</option>
        <option value="egreso">Egreso</option>
      </select>

      <select
        name="categoria"
        className="rounded-md border border-line-hairline px-3 py-2 text-sm sm:col-span-1"
      >
        {CATEGORIAS.map((c) => (
          <option key={c} value={c}>
            {c.replace(/_/g, " ")}
          </option>
        ))}
      </select>

      <input
        name="monto"
        type="number"
        step="1"
        min="0"
        required
        placeholder="Monto total"
        className="rounded-md border border-line-hairline px-3 py-2 text-sm sm:col-span-1"
      />

      <input
        name="monto_iva"
        type="number"
        step="1"
        min="0"
        placeholder="IVA incluido (opcional)"
        className="rounded-md border border-line-hairline px-3 py-2 text-sm sm:col-span-1"
      />

      <input
        name="fecha"
        type="date"
        required
        defaultValue={new Date().toISOString().slice(0, 10)}
        className="rounded-md border border-line-hairline px-3 py-2 text-sm sm:col-span-1"
      />

      <input
        name="descripcion"
        placeholder="Descripción (opcional)"
        className="rounded-md border border-line-hairline px-3 py-2 text-sm sm:col-span-1"
      />

      <button
        type="submit"
        className="rounded-md bg-brand-blue px-3 py-2 text-sm font-medium text-white hover:opacity-90 sm:col-span-1"
      >
        Agregar
      </button>
    </form>
  );
}
