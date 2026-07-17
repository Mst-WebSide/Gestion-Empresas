"use client";

import { useRef, useState } from "react";
import { agregarLineaReceta } from "../actions";
import type { Insumo } from "@/lib/types";

const TIPOS = [
  { value: "materia_prima", label: "Materia prima" },
  { value: "envase", label: "Envase" },
  { value: "bolsa", label: "Bolsa" },
  { value: "mano_obra", label: "Mano de obra" },
  { value: "envio", label: "Envío" },
  { value: "otro", label: "Otro" },
];

export function RecetaLineaForm({
  productoId,
  insumos,
}: {
  productoId: string;
  insumos: Insumo[];
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const [useManual, setUseManual] = useState(false);

  return (
    <form
      ref={formRef}
      action={async (formData) => {
        await agregarLineaReceta(formData);
        formRef.current?.reset();
        setUseManual(false);
      }}
      className="grid grid-cols-1 gap-2 rounded-lg border border-dashed border-line-hairline p-3 sm:grid-cols-7"
    >
      <input type="hidden" name="producto_id" value={productoId} />

      <select
        name="tipo_item"
        className="rounded-md border border-line-hairline px-2 py-1.5 text-xs sm:col-span-1"
      >
        {TIPOS.map((t) => (
          <option key={t.value} value={t.value}>
            {t.label}
          </option>
        ))}
      </select>

      {!useManual ? (
        <select
          name="insumo_id"
          className="rounded-md border border-line-hairline px-2 py-1.5 text-xs sm:col-span-2"
        >
          <option value="">Elegir insumo del catálogo...</option>
          {insumos.map((i) => (
            <option key={i.id} value={i.id}>
              {i.nombre} ({i.unidad_medida})
            </option>
          ))}
        </select>
      ) : (
        <input
          name="descripcion"
          placeholder="Descripción (ej: Mano de obra por bandeja)"
          className="rounded-md border border-line-hairline px-2 py-1.5 text-xs sm:col-span-2"
        />
      )}

      <label className="flex items-center gap-1 text-xs text-ink-secondary sm:col-span-1">
        <input
          type="checkbox"
          checked={useManual}
          onChange={(e) => setUseManual(e.target.checked)}
        />
        costo manual
      </label>

      <input
        name="cantidad"
        type="number"
        step="0.0001"
        defaultValue={1}
        placeholder="Cantidad"
        className="rounded-md border border-line-hairline px-2 py-1.5 text-xs sm:col-span-1"
      />

      {useManual && (
        <input
          name="costo_unitario_manual"
          type="number"
          step="1"
          placeholder="Costo unitario"
          className="rounded-md border border-line-hairline px-2 py-1.5 text-xs sm:col-span-1"
        />
      )}

      <button
        type="submit"
        className="rounded-md bg-brand-blue px-2 py-1.5 text-xs font-medium text-white hover:opacity-90 sm:col-span-1"
      >
        Agregar línea
      </button>
    </form>
  );
}
