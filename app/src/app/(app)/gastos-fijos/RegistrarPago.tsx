"use client";

import { useRef, useState } from "react";
import { registrarPagoGastoFijo, eliminarGastoFijo } from "./actions";

export function RegistrarPago({
  gastoFijoId,
  montoEstimado,
}: {
  gastoFijoId: string;
  montoEstimado: number;
}) {
  const [open, setOpen] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  if (!open) {
    return (
      <div className="flex justify-end gap-3">
        <button
          onClick={() => setOpen(true)}
          className="text-xs font-medium text-brand-blue hover:underline"
        >
          Registrar pago del mes
        </button>
        <button
          onClick={() => eliminarGastoFijo(gastoFijoId)}
          className="text-xs font-medium text-ink-muted hover:text-brand-red"
        >
          Eliminar
        </button>
      </div>
    );
  }

  return (
    <form
      ref={formRef}
      action={async (formData) => {
        await registrarPagoGastoFijo(formData);
        setOpen(false);
      }}
      className="flex flex-wrap items-center justify-end gap-2"
    >
      <input type="hidden" name="gasto_fijo_id" value={gastoFijoId} />
      <input
        type="month"
        name="periodo"
        required
        defaultValue={new Date().toISOString().slice(0, 7)}
        className="rounded-md border border-line-hairline px-2 py-1 text-xs"
      />
      <input
        type="number"
        name="monto"
        required
        min="0"
        defaultValue={montoEstimado || undefined}
        className="w-28 rounded-md border border-line-hairline px-2 py-1 text-xs"
      />
      <button
        type="submit"
        className="rounded-md bg-brand-blue px-2 py-1 text-xs font-medium text-white hover:opacity-90"
      >
        Guardar
      </button>
      <button
        type="button"
        onClick={() => setOpen(false)}
        className="text-xs text-ink-muted"
      >
        Cancelar
      </button>
    </form>
  );
}
