"use client";

import { useRef, useState } from "react";
import {
  registrarPagoPrestamo,
  eliminarPagoPrestamo,
  eliminarPrestamo,
} from "./actions";
import { formatCLP, formatDate } from "@/lib/format";
import type { PrestamoPago, PrestamoResumen } from "@/lib/types";

export function PrestamoCard({
  prestamo,
  pagos,
  etaLabel,
}: {
  prestamo: PrestamoResumen;
  pagos: PrestamoPago[];
  etaLabel: string;
}) {
  const [showPagos, setShowPagos] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  const progreso =
    prestamo.monto_total > 0
      ? Math.min(100, Math.round((prestamo.total_pagado / prestamo.monto_total) * 100))
      : 0;
  const saldado = prestamo.deuda_restante <= 0;

  return (
    <div className="rounded-xl border border-line-hairline bg-surface p-4">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="text-sm font-semibold text-ink-primary">{prestamo.entidad}</p>
          <p className="text-xs text-ink-muted">
            Prestado el {formatDate(prestamo.fecha)}
            {prestamo.notas ? ` · ${prestamo.notas}` : ""}
          </p>
        </div>
        <button
          onClick={() => {
            if (confirm(`¿Eliminar el préstamo de ${prestamo.entidad}? Esto también borra sus pagos.`)) {
              eliminarPrestamo(prestamo.id);
            }
          }}
          className="text-xs font-medium text-ink-muted hover:text-brand-red"
        >
          Eliminar préstamo
        </button>
      </div>

      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div>
          <p className="text-xs text-ink-muted">Monto prestado</p>
          <p className="text-sm font-medium tabular-nums text-ink-primary">
            {formatCLP(prestamo.monto_total)}
          </p>
        </div>
        <div>
          <p className="text-xs text-ink-muted">Pagado</p>
          <p className="text-sm font-medium tabular-nums text-status-good">
            {formatCLP(prestamo.total_pagado)}
          </p>
        </div>
        <div>
          <p className="text-xs text-ink-muted">Deuda restante</p>
          <p
            className={`text-sm font-semibold tabular-nums ${
              saldado ? "text-status-good" : "text-brand-red"
            }`}
          >
            {saldado ? "Saldado" : formatCLP(prestamo.deuda_restante)}
          </p>
        </div>
      </div>

      <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-plane">
        <div
          className="h-full rounded-full bg-brand-blue"
          style={{ width: `${progreso}%` }}
        />
      </div>
      <p className="mt-1 text-xs text-ink-muted">
        {progreso}% pagado{!saldado && etaLabel ? ` · ${etaLabel}` : ""}
      </p>

      <div className="mt-3 flex flex-wrap gap-3">
        {!saldado && (
          <button
            onClick={() => setShowForm((s) => !s)}
            className="text-xs font-medium text-brand-blue hover:underline"
          >
            {showForm ? "Cancelar" : "Registrar pago"}
          </button>
        )}
        {pagos.length > 0 && (
          <button
            onClick={() => setShowPagos((s) => !s)}
            className="text-xs font-medium text-ink-secondary hover:underline"
          >
            {showPagos ? "Ocultar pagos" : `Ver pagos (${pagos.length})`}
          </button>
        )}
      </div>

      {showForm && (
        <form
          ref={formRef}
          action={async (formData) => {
            await registrarPagoPrestamo(formData);
            formRef.current?.reset();
            setShowForm(false);
          }}
          className="mt-3 grid grid-cols-1 gap-2 border-t border-line-hairline pt-3 sm:grid-cols-4"
        >
          <input type="hidden" name="prestamo_id" value={prestamo.id} />
          <input
            name="monto"
            type="number"
            min="0"
            required
            placeholder="Monto del pago"
            className="rounded-md border border-line-hairline px-2 py-1.5 text-xs"
          />
          <input
            name="fecha"
            type="date"
            defaultValue={new Date().toISOString().slice(0, 10)}
            className="rounded-md border border-line-hairline px-2 py-1.5 text-xs"
          />
          <input
            name="notas"
            placeholder="Notas (opcional)"
            className="rounded-md border border-line-hairline px-2 py-1.5 text-xs"
          />
          <button
            type="submit"
            className="rounded-md bg-brand-blue px-3 py-1.5 text-xs font-medium text-white hover:opacity-90"
          >
            Guardar pago
          </button>
        </form>
      )}

      {showPagos && (
        <div className="mt-3 space-y-1 border-t border-line-hairline pt-3">
          {pagos.map((p) => (
            <div
              key={p.id}
              className="flex items-center justify-between text-xs text-ink-secondary"
            >
              <span>
                {formatDate(p.fecha)} — {formatCLP(p.monto)}
                {p.notas ? ` (${p.notas})` : ""}
              </span>
              <button
                onClick={() => eliminarPagoPrestamo(p.id)}
                className="font-medium text-ink-muted hover:text-brand-red"
              >
                Eliminar
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
