"use client";

import { useRef } from "react";
import { crearGastoFijo } from "./actions";

export function GastoFijoForm() {
  const formRef = useRef<HTMLFormElement>(null);

  return (
    <form
      ref={formRef}
      action={async (formData) => {
        await crearGastoFijo(formData);
        formRef.current?.reset();
      }}
      className="grid grid-cols-1 gap-3 rounded-xl border border-line-hairline bg-surface p-4 sm:grid-cols-5"
    >
      <input
        name="nombre"
        required
        placeholder="Ej: Luz, Agua, Arriendo"
        className="rounded-md border border-line-hairline px-3 py-2 text-sm sm:col-span-2"
      />
      <input
        name="categoria"
        placeholder="Categoría"
        defaultValue="servicios_basicos"
        className="rounded-md border border-line-hairline px-3 py-2 text-sm"
      />
      <input
        name="monto_estimado"
        type="number"
        min="0"
        required
        placeholder="Monto estimado"
        className="rounded-md border border-line-hairline px-3 py-2 text-sm"
      />
      <select
        name="frecuencia"
        className="rounded-md border border-line-hairline px-3 py-2 text-sm"
      >
        <option value="mensual">Mensual</option>
        <option value="bimestral">Bimestral</option>
        <option value="trimestral">Trimestral</option>
        <option value="anual">Anual</option>
        <option value="unico">Único</option>
      </select>

      <button
        type="submit"
        className="rounded-md bg-brand-blue px-3 py-2 text-sm font-medium text-white hover:opacity-90 sm:col-span-5"
      >
        Agregar gasto fijo
      </button>
    </form>
  );
}
