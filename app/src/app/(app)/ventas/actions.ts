"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentCompany } from "@/lib/current-company";

export async function registrarVenta(formData: FormData) {
  const supabase = await createClient();
  const { current } = await getCurrentCompany();
  if (!current) throw new Error("No hay empresa seleccionada");

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const producto_id = String(formData.get("producto_id"));
  const tipo_venta = String(formData.get("tipo_venta") || "detalle");
  const cantidad = Number(formData.get("cantidad"));
  const precio_unitario = Number(formData.get("precio_unitario"));
  const cliente = String(formData.get("cliente") || "") || null;
  const fecha = String(formData.get("fecha"));

  if (!producto_id || !cantidad || cantidad <= 0 || !precio_unitario || !fecha) {
    throw new Error("Datos incompletos");
  }

  const [{ data: costo }, { data: producto }] = await Promise.all([
    supabase
      .from("producto_costos")
      .select("costo_total")
      .eq("producto_id", producto_id)
      .maybeSingle(),
    supabase.from("productos").select("nombre").eq("id", producto_id).single(),
  ]);

  const costo_unitario = costo?.costo_total ?? 0;

  const { data: movimiento, error: movError } = await supabase
    .from("movimientos")
    .insert({
      company_id: current.id,
      tipo: "ingreso",
      categoria: tipo_venta === "mayor" ? "ventas" : "ventas",
      monto: cantidad * precio_unitario,
      fecha,
      descripcion: `Venta ${tipo_venta} - ${producto?.nombre ?? ""}${cliente ? " a " + cliente : ""}`,
      created_by: user?.id,
    })
    .select()
    .single();

  if (movError) throw new Error(movError.message);

  const { error } = await supabase.from("ventas").insert({
    company_id: current.id,
    producto_id,
    tipo_venta,
    cantidad,
    precio_unitario,
    costo_unitario,
    cliente,
    fecha,
    movimiento_id: movimiento?.id ?? null,
    created_by: user?.id,
  });

  if (error) throw new Error(error.message);

  revalidatePath("/ventas");
  revalidatePath("/produccion");
  revalidatePath("/productos");
  revalidatePath("/movimientos");
  revalidatePath("/dashboard");
}

export async function eliminarVenta(id: string, movimientoId: string | null) {
  const supabase = await createClient();
  const { error } = await supabase.from("ventas").delete().eq("id", id);
  if (error) throw new Error(error.message);

  if (movimientoId) {
    await supabase.from("movimientos").delete().eq("id", movimientoId);
  }

  revalidatePath("/ventas");
  revalidatePath("/produccion");
  revalidatePath("/movimientos");
  revalidatePath("/dashboard");
}
