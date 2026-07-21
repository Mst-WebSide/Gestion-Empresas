"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentCompany } from "@/lib/current-company";

export async function crearPrestamo(formData: FormData) {
  const supabase = await createClient();
  const { current } = await getCurrentCompany();
  if (!current) throw new Error("No hay empresa seleccionada");

  const entidad = String(formData.get("entidad") ?? "").trim();
  const monto_total = Number(formData.get("monto_total"));
  const fecha = String(formData.get("fecha") || "") || new Date().toISOString().slice(0, 10);
  const notas = String(formData.get("notas") || "") || null;

  if (!entidad || !monto_total) throw new Error("Datos incompletos");

  const { error } = await supabase.from("prestamos").insert({
    company_id: current.id,
    entidad,
    monto_total,
    fecha,
    notas,
  });

  if (error) throw new Error(error.message);
  revalidatePath("/prestamos");
}

export async function registrarPagoPrestamo(formData: FormData) {
  const supabase = await createClient();
  const { current } = await getCurrentCompany();
  if (!current) throw new Error("No hay empresa seleccionada");

  const prestamo_id = String(formData.get("prestamo_id"));
  const monto = Number(formData.get("monto"));
  const fecha = String(formData.get("fecha") || "") || new Date().toISOString().slice(0, 10);
  const notas = String(formData.get("notas") || "") || null;

  if (!prestamo_id || !monto) throw new Error("Datos incompletos");

  const { error } = await supabase.from("prestamos_pagos").insert({
    prestamo_id,
    company_id: current.id,
    monto,
    fecha,
    notas,
  });

  if (error) throw new Error(error.message);
  revalidatePath("/prestamos");
}

export async function eliminarPagoPrestamo(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("prestamos_pagos").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/prestamos");
}

export async function eliminarPrestamo(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("prestamos").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/prestamos");
}
