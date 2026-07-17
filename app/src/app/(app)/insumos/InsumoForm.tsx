"use client";

import { useRef } from "react";
import { crearInsumo } from "./actions";

const CATEGORIAS = [
  "materia_prima",
  "envase",
  "bolsa",
  "insumo_trabajo",
  "transporte",
  "otro",
];

export function InsumoForm() {
  const formRef = useRef<HTMLFormElement>(null);

  return (
    <form
      ref={formRef}
      action={async (formData) => {
        await crearInsumo(formData);
        formRef.current?.reset();
      }}
      className="grid grid-cols-1 gap-3 rounded-xl border border-line-hairline bg-surface p-4 sm:grid-cols-6"
    >
      <input
        name="nombre"
        required
        placeholder="Ej: Machas jumbo, Bandeja 4s"
        className="rounded-md border border-line-hairline px-3 py-2 text-sm sm:col-span-2"
      />
      <select
        name="categoria"
        className="rounded-md border border-line-hairline px-3 py-2 text-sm"
      >
        {CATEGORIAS.map((c) => (
          <option key={c} value={c}>
            {c.replace(/_/g, " ")}
          </option>
        ))}
      </select>
      <input
        name="proveedor"
        placeholder="Proveedor"
        className="rounded-md border border-line-hairline px-3 py-2 text-sm"
      />
      <input
        name="unidad_medida"
        placeholder="Unidad (kg, unidad...)"
        defaultValue="kg"
        className="rounded-md border border-line-hairline px-3 py-2 text-sm"
      />
      <input
        name="precio_actual"
        type="number"
        min="0"
        step="1"
        required
        placeholder="Precio actual"
        className="rounded-md border border-line-hairline px-3 py-2 text-sm"
      />

      <button
        type="submit"
        className="rounded-md bg-brand-blue px-3 py-2 text-sm font-medium text-white hover:opacity-90 sm:col-span-6"
      >
        Agregar insumo
      </button>
    </form>
  );
}
