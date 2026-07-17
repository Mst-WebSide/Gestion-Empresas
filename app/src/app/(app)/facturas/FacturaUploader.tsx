"use client";

import { useRef, useState } from "react";
import { subirFactura } from "./actions";

export function FacturaUploader() {
  const formRef = useRef<HTMLFormElement>(null);
  const [loading, setLoading] = useState(false);

  return (
    <form
      ref={formRef}
      action={async (formData) => {
        setLoading(true);
        try {
          await subirFactura(formData);
          formRef.current?.reset();
        } finally {
          setLoading(false);
        }
      }}
      className="flex flex-wrap items-center gap-3 rounded-xl border border-line-hairline bg-surface p-4"
    >
      <select
        name="tipo"
        className="rounded-md border border-line-hairline px-3 py-2 text-sm"
      >
        <option value="compra">Factura recibida (compra)</option>
        <option value="venta">Factura emitida (venta)</option>
      </select>

      <input
        name="archivo"
        type="file"
        accept="application/pdf,image/*"
        required
        className="text-sm"
      />

      <button
        type="submit"
        disabled={loading}
        className="rounded-md bg-brand-blue px-3 py-2 text-sm font-medium text-white hover:opacity-90 disabled:opacity-50"
      >
        {loading ? "Subiendo y leyendo con IA…" : "Subir factura"}
      </button>
    </form>
  );
}
