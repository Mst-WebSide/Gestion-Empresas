"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentCompany } from "@/lib/current-company";

export async function crearGastoFijo(formData: FormData) {
  const supabase = await createClient();
  const { current } = await getCurrentCompany();
  if (!current) throw new Error("No hay empresa seleccionada");

  const nombre = String(formData.get("nombre") ?? "").trim();
  const categoria = String(formData.get("categoria") || "otro");
  const monto_estimado = Number(formData.get("monto_estimado"));
  const frecuencia = String(formData.get("frecuencia") || "mensual");
  const dia_vencimiento = formData.get("dia_vencimiento")
    ? Number(formData.get("dia_vencimiento"))
    : null;

  if (!nombre || !monto_estimado) throw new Error("Datos incompletos");

  const { error } = await supabase.from("gastos_fijos").insert({
    company_id: current.id,
    nombre,
    categoria,
    monto_estimado,
    frecuencia,
    dia_vencimiento,
  });

  if (error) throw new Error(error.message);
  revalidatePath("/gastos-fijos");
}

export async function registrarPagoGastoFijo(formData: FormData) {
  const supabase = await createClient();
  const { current } = await getCurrentCompany();
  if (!current) throw new Error("No hay empresa seleccionada");

  const gasto_fijo_id = String(formData.get("gasto_fijo_id"));
  const monto = Number(formData.get("monto"));
  const periodo = String(formData.get("periodo"));

  const { error } = await supabase.from("gastos_fijos_pagos").insert({
    gasto_fijo_id,
    company_id: current.id,
    periodo: `${periodo}-01`,
    monto,
    fecha_pago: new Date().toISOString().slice(0, 10),
  });

  if (error) throw new Error(error.message);

  // También lo registramos como movimiento de egreso para que aparezca
  // en el flujo de caja general.
  await supabase.from("movimientos").insert({
    company_id: current.id,
    tipo: "egreso",
    categoria: "servicios_basicos",
    monto,
    fecha: new Date().toISOString().slice(0, 10),
    descripcion: `Pago gasto fijo (${periodo})`,
  });

  revalidatePath("/gastos-fijos");
  revalidatePath("/dashboard");
}

export async function eliminarGastoFijo(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("gastos_fijos").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/gastos-fijos");
}
