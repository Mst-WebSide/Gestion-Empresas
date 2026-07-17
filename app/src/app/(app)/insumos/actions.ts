"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentCompany } from "@/lib/current-company";

export async function crearInsumo(formData: FormData) {
  const supabase = await createClient();
  const { current } = await getCurrentCompany();
  if (!current) throw new Error("No hay empresa seleccionada");

  const nombre = String(formData.get("nombre") ?? "").trim();
  const categoria = String(formData.get("categoria") || "otro");
  const proveedor = String(formData.get("proveedor") || "") || null;
  const unidad_medida = String(formData.get("unidad_medida") || "unidad");
  const precio_actual = Number(formData.get("precio_actual") || 0);

  if (!nombre) throw new Error("El nombre es obligatorio");

  const { error } = await supabase.from("insumos").insert({
    company_id: current.id,
    nombre,
    categoria,
    proveedor,
    unidad_medida,
    precio_actual,
  });

  if (error) throw new Error(error.message);
  revalidatePath("/insumos");
}

export async function actualizarPrecioInsumo(formData: FormData) {
  const supabase = await createClient();
  const id = String(formData.get("id"));
  const precio_actual = Number(formData.get("precio_actual"));

  const { error } = await supabase
    .from("insumos")
    .update({ precio_actual })
    .eq("id", id);

  if (error) throw new Error(error.message);
  revalidatePath("/insumos");
  revalidatePath("/productos");
}

export async function eliminarInsumo(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("insumos").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/insumos");
}
