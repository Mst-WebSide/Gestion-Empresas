"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { formatCLP } from "@/lib/format";

export type MonthlyPoint = {
  mes: string;
  ingresos: number;
  egresos: number;
};

export function MonthlyChart({ data }: { data: MonthlyPoint[] }) {
  return (
    <div className="h-72 w-full">
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} barGap={2}>
          <CartesianGrid vertical={false} stroke="#e1e0d9" />
          <XAxis
            dataKey="mes"
            axisLine={{ stroke: "#c3c2b7" }}
            tickLine={false}
            tick={{ fill: "#898781", fontSize: 12 }}
          />
          <YAxis
            axisLine={false}
            tickLine={false}
            tick={{ fill: "#898781", fontSize: 12 }}
            tickFormatter={(v) => formatCLP(v)}
            width={90}
          />
          <Tooltip
            formatter={(value: number) => formatCLP(value)}
            contentStyle={{
              borderRadius: 8,
              borderColor: "#e1e0d9",
              fontSize: 13,
            }}
          />
          <Legend wrapperStyle={{ fontSize: 13 }} />
          <Bar
            dataKey="ingresos"
            name="Ingresos"
            fill="#2a78d6"
            radius={[4, 4, 0, 0]}
          />
          <Bar
            dataKey="egresos"
            name="Egresos"
            fill="#e34948"
            radius={[4, 4, 0, 0]}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
