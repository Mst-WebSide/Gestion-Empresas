"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentCompany } from "@/lib/current-company";

export async function crearMovimiento(formData: FormData) {
  const supabase = await createClient();
  const { current } = await getCurrentCompany();
  if (!current) throw new Error("No hay empresa seleccionada");

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const tipo = String(formData.get("tipo"));
  const categoria = String(formData.get("categoria") || "otro");
  const monto = Number(formData.get("monto"));
  const monto_iva = formData.get("monto_iva") ? Number(formData.get("monto_iva")) : 0;
  const fecha = String(formData.get("fecha"));
  const descripcion = String(formData.get("descripcion") || "") || null;

  if (!["ingreso", "egreso"].includes(tipo) || !monto || !fecha) {
    throw new Error("Datos incompletos");
  }

  const { error } = await supabase.from("movimientos").insert({
    company_id: current.id,
    tipo,
    categoria,
    monto,
    monto_iva,
    fecha,
    descripcion,
    created_by: user?.id,
  });

  if (error) throw new Error(error.message);

  revalidatePath("/movimientos");
  revalidatePath("/dashboard");
}

export async function eliminarMovimiento(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("movimientos").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/movimientos");
  revalidatePath("/dashboard");
}
