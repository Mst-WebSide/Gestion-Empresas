"use client";

import { crearProducto } from "./actions";

export function ProductoForm() {
  return (
    <form
      action={crearProducto}
      className="grid grid-cols-1 gap-3 rounded-xl border border-line-hairline bg-surface p-4 sm:grid-cols-4"
    >
      <input
        name="nombre"
        required
        placeholder="Ej: Machas Jumbo, Ostiones, Piure Conserva 500ml"
        className="rounded-md border border-line-hairline px-3 py-2 text-sm sm:col-span-2"
      />
      <input
        name="unidad_venta"
        placeholder="Unidad (bandeja, envase 500ml...)"
        defaultValue="bandeja"
        className="rounded-md border border-line-hairline px-3 py-2 text-sm"
      />
      <input
        name="precio_venta_mayor"
        type="number"
        min="0"
        placeholder="Precio venta mayor"
        className="rounded-md border border-line-hairline px-3 py-2 text-sm"
      />
      <input
        name="precio_venta_detalle"
        type="number"
        min="0"
        placeholder="Precio venta detalle"
        className="rounded-md border border-line-hairline px-3 py-2 text-sm"
      />
      <button
        type="submit"
        className="rounded-md bg-brand-blue px-3 py-2 text-sm font-medium text-white hover:opacity-90 sm:col-span-4"
      >
        Crear producto
      </button>
    </form>
  );
}
