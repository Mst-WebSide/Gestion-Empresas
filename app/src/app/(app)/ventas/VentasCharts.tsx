"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatCLP } from "@/lib/format";

export type GananciaProducto = {
  producto: string;
  ganancia: number;
  margenPct: number;
  cantidad: number;
};

export type GananciaMes = {
  mes: string;
  ganancia: number;
};

const AXIS_TICK = { fill: "#898781", fontSize: 11 };

export function GananciaPorProductoChart({ data }: { data: GananciaProducto[] }) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 20, right: 16, left: 0, bottom: 5 }}>
          <CartesianGrid vertical={false} stroke="#e1e0d9" />
          <XAxis dataKey="producto" tick={AXIS_TICK} axisLine={{ stroke: "#c3c2b7" }} tickLine={false} />
          <YAxis tick={AXIS_TICK} axisLine={false} tickLine={false} width={80} tickFormatter={(v) => formatCLP(v)} />
          <Tooltip
            formatter={(value: number, name: string) => (name === "ganancia" ? formatCLP(value) : value)}
            contentStyle={{ borderRadius: 8, borderColor: "#e1e0d9", fontSize: 13 }}
          />
          <Bar dataKey="ganancia" name="Ganancia" fill="#2a78d6" radius={[4, 4, 0, 0]}>
            <LabelList
              dataKey="margenPct"
              position="top"
              formatter={(v: number) => `${v.toFixed(0)}%`}
              style={{ fill: "#52514e", fontSize: 11, fontWeight: 500 }}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
      <p className="mt-1 text-center text-xs text-ink-muted">
        La etiqueta sobre cada barra es el margen (% de ganancia sobre el precio de venta)
      </p>
    </div>
  );
}

export function ProductosMasVendidosChart({ data }: { data: GananciaProducto[] }) {
  const ordenado = [...data].sort((a, b) => b.cantidad - a.cantidad);
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={ordenado} layout="vertical" margin={{ top: 5, right: 24, left: 8, bottom: 5 }}>
          <CartesianGrid horizontal={false} stroke="#e1e0d9" />
          <XAxis type="number" tick={AXIS_TICK} axisLine={{ stroke: "#c3c2b7" }} tickLine={false} />
          <YAxis
            type="category"
            dataKey="producto"
            tick={AXIS_TICK}
            axisLine={false}
            tickLine={false}
            width={110}
          />
          <Tooltip contentStyle={{ borderRadius: 8, borderColor: "#e1e0d9", fontSize: 13 }} />
          <Bar dataKey="cantidad" name="Unidades vendidas" fill="#1baf7a" radius={[0, 4, 4, 0]}>
            <LabelList dataKey="cantidad" position="right" style={{ fill: "#52514e", fontSize: 11 }} />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export function GananciaPorMesChart({ data }: { data: GananciaMes[] }) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data}>
          <CartesianGrid vertical={false} stroke="#e1e0d9" />
          <XAxis dataKey="mes" tick={AXIS_TICK} axisLine={{ stroke: "#c3c2b7" }} tickLine={false} />
          <YAxis tick={AXIS_TICK} axisLine={false} tickLine={false} width={80} tickFormatter={(v) => formatCLP(v)} />
          <Tooltip formatter={(value: number) => formatCLP(value)} contentStyle={{ borderRadius: 8, borderColor: "#e1e0d9", fontSize: 13 }} />
          <Bar dataKey="ganancia" name="Ganancia" radius={[4, 4, 0, 0]}>
            {data.map((entry, i) => (
              <Cell key={i} fill={entry.ganancia >= 0 ? "#2a78d6" : "#e34948"} />
            ))}
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
