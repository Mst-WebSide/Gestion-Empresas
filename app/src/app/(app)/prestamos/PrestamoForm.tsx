"use client";

import { useRef } from "react";
import { crearPrestamo } from "./actions";

export function PrestamoForm() {
  const formRef = useRef<HTMLFormElement>(null);

  return (
    <form
      ref={formRef}
      action={async (formData) => {
        await crearPrestamo(formData);
        formRef.current?.reset();
      }}
      className="grid grid-cols-1 gap-3 rounded-xl border border-line-hairline bg-surface p-4 sm:grid-cols-5"
    >
      <input
        name="entidad"
        required
        placeholder="Persona o entidad que prestó"
        className="rounded-md border border-line-hairline px-3 py-2 text-sm sm:col-span-2"
      />
      <input
        name="monto_total"
        type="number"
        min="0"
        required
        placeholder="Monto prestado"
        className="rounded-md border border-line-hairline px-3 py-2 text-sm"
      />
      <input
        name="fecha"
        type="date"
        defaultValue={new Date().toISOString().slice(0, 10)}
        className="rounded-md border border-line-hairline px-3 py-2 text-sm"
      />
      <input
        name="notas"
        placeholder="Notas (opcional)"
        className="rounded-md border border-line-hairline px-3 py-2 text-sm"
      />

      <button
        type="submit"
        className="rounded-md bg-brand-blue px-3 py-2 text-sm font-medium text-white hover:opacity-90 sm:col-span-5"
      >
        Agregar préstamo
      </button>
    </form>
  );
}
