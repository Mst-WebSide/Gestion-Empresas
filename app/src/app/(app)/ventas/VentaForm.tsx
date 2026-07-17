"use client";

import { useMemo, useRef, useState } from "react";
import { registrarVenta } from "./actions";
import type { Producto } from "@/lib/types";

export function VentaForm({ productos }: { productos: Producto[] }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [productoId, setProductoId] = useState("");
  const [tipoVenta, setTipoVenta] = useState<"mayor" | "detalle">("mayor");

  const productoSeleccionado = useMemo(
    () => productos.find((p) => p.id === productoId),
    [productoId, productos]
  );

  const precioSugerido =
    tipoVenta === "mayor"
      ? productoSeleccionado?.precio_venta_mayor
      : productoSeleccionado?.precio_venta_detalle;

  return (
    <form
      ref={formRef}
      action={async (formData) => {
        await registrarVenta(formData);
        formRef.current?.reset();
        setProductoId("");
      }}
      className="grid grid-cols-1 gap-3 rounded-xl border border-line-hairline bg-surface p-4 sm:grid-cols-6"
    >
      <select
        name="producto_id"
        required
        value={productoId}
        onChange={(e) => setProductoId(e.target.value)}
        className="rounded-md border border-line-hairline px-3 py-2 text-sm sm:col-span-2"
      >
        <option value="">Elegí un producto...</option>
        {productos.map((p) => (
          <option key={p.id} value={p.id}>
            {p.nombre}
          </option>
        ))}
      </select>

      <select
        name="tipo_venta"
        value={tipoVenta}
        onChange={(e) => setTipoVenta(e.target.value as "mayor" | "detalle")}
        className="rounded-md border border-line-hairline px-3 py-2 text-sm"
      >
        <option value="mayor">Al por mayor</option>
        <option value="detalle">Al detalle</option>
      </select>

      <input
        name="cantidad"
        type="number"
        step="0.0001"
        min="0"
        required
        placeholder="Cantidad"
        className="rounded-md border border-line-hairline px-3 py-2 text-sm"
      />

      <input
        key={precioSugerido}
        name="precio_unitario"
        type="number"
        step="1"
        min="0"
        required
        defaultValue={precioSugerido ?? ""}
        placeholder="Precio unitario"
        className="rounded-md border border-line-hairline px-3 py-2 text-sm"
      />

      <input
        name="fecha"
        type="date"
        required
        defaultValue={new Date().toISOString().slice(0, 10)}
        className="rounded-md border border-line-hairline px-3 py-2 text-sm"
      />

      <input
        name="cliente"
        placeholder="Cliente (opcional)"
        className="rounded-md border border-line-hairline px-3 py-2 text-sm sm:col-span-2"
      />
      <button
        type="submit"
        className="rounded-md bg-brand-blue px-3 py-2 text-sm font-medium text-white hover:opacity-90 sm:col-span-4"
      >
        Registrar venta
      </button>
    </form>
  );
}
