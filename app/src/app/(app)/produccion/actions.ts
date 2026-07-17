"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentCompany } from "@/lib/current-company";

export async function registrarProduccion(formData: FormData) {
  const supabase = await createClient();
  const { current } = await getCurrentCompany();
  if (!current) throw new Error("No hay empresa seleccionada");

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const producto_id = String(formData.get("producto_id"));
  const cantidad = Number(formData.get("cantidad"));
  const fecha = String(formData.get("fecha"));
  const notas = String(formData.get("notas") || "") || null;

  if (!producto_id || !cantidad || cantidad <= 0) {
    throw new Error("Datos incompletos");
  }

  // Tomamos el costo de producción vigente en este momento (según la
  // receta y los precios actuales de los insumos) como "foto" del costo
  // de este lote, para poder valorizar el stock aunque después cambien
  // los precios de los insumos.
  const { data: costo } = await supabase
    .from("producto_costos")
    .select("costo_total")
    .eq("producto_id", producto_id)
    .maybeSingle();

  const { error } = await supabase.from("producciones").insert({
    company_id: current.id,
    producto_id,
    cantidad,
    costo_unitario: costo?.costo_total ?? 0,
    fecha,
    notas,
    created_by: user?.id,
  });

  if (error) throw new Error(error.message);

  revalidatePath("/produccion");
  revalidatePath("/productos");
  revalidatePath(`/productos/${producto_id}`);
  revalidatePath("/dashboard");
}

export async function eliminarProduccion(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("producciones").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/produccion");
  revalidatePath("/productos");
  revalidatePath("/dashboard");
}
