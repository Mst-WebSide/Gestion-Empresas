"use client";

import { useEffect, useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { createClient } from "@/lib/supabase/client";
import { formatCLP, formatDate } from "@/lib/format";

export function InsumoPriceChart({ insumoId }: { insumoId: string }) {
  const [data, setData] = useState<{ fecha: string; precio: number }[] | null>(
    null
  );

  useEffect(() => {
    const supabase = createClient();
    supabase
      .from("historial_precios_insumos")
      .select("fecha, precio")
      .eq("insumo_id", insumoId)
      .order("fecha", { ascending: true })
      .then(({ data }) => {
        setData(
          (data ?? []).map((d) => ({
            fecha: formatDate(d.fecha),
            precio: Number(d.precio),
          }))
        );
      });
  }, [insumoId]);

  if (!data) {
    return <p className="p-3 text-xs text-ink-muted">Cargando historial…</p>;
  }

  if (data.length < 2) {
    return (
      <p className="p-3 text-xs text-ink-muted">
        Todavía no hay suficiente historial de precios para graficar.
      </p>
    );
  }

  return (
    <div className="h-40 w-full p-2">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data}>
          <CartesianGrid vertical={false} stroke="#e1e0d9" />
          <XAxis
            dataKey="fecha"
            tick={{ fill: "#898781", fontSize: 11 }}
            axisLine={{ stroke: "#c3c2b7" }}
            tickLine={false}
          />
          <YAxis
            tick={{ fill: "#898781", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            width={80}
            tickFormatter={(v) => formatCLP(v)}
          />
          <Tooltip formatter={(v: number) => formatCLP(v)} />
          <Line
            type="monotone"
            dataKey="precio"
            stroke="#2a78d6"
            strokeWidth={2}
            dot={{ r: 3, fill: "#2a78d6" }}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
