"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentCompany } from "@/lib/current-company";

export async function crearProducto(formData: FormData) {
  const supabase = await createClient();
  const { current } = await getCurrentCompany();
  if (!current) throw new Error("No hay empresa seleccionada");

  const nombre = String(formData.get("nombre") ?? "").trim();
  const unidad_venta = String(formData.get("unidad_venta") || "bandeja");
  const descripcion = String(formData.get("descripcion") || "") || null;
  const precio_venta_mayor = formData.get("precio_venta_mayor")
    ? Number(formData.get("precio_venta_mayor"))
    : null;
  const precio_venta_detalle = formData.get("precio_venta_detalle")
    ? Number(formData.get("precio_venta_detalle"))
    : null;

  if (!nombre) throw new Error("El nombre es obligatorio");

  const { data, error } = await supabase
    .from("productos")
    .insert({
      company_id: current.id,
      nombre,
      unidad_venta,
      descripcion,
      precio_venta_mayor,
      precio_venta_detalle,
    })
    .select()
    .single();

  if (error) throw new Error(error.message);

  revalidatePath("/productos");
  redirect(`/productos/${data.id}`);
}

export async function actualizarPreciosVenta(formData: FormData) {
  const supabase = await createClient();
  const id = String(formData.get("id"));
  const precio_venta_mayor = formData.get("precio_venta_mayor")
    ? Number(formData.get("precio_venta_mayor"))
    : null;
  const precio_venta_detalle = formData.get("precio_venta_detalle")
    ? Number(formData.get("precio_venta_detalle"))
    : null;

  const { error } = await supabase
    .from("productos")
    .update({ precio_venta_mayor, precio_venta_detalle })
    .eq("id", id);

  if (error) throw new Error(error.message);

  revalidatePath(`/productos/${id}`);
  revalidatePath("/productos");
  revalidatePath("/ventas");
}

export async function eliminarProducto(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("productos").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/productos");
  redirect("/productos");
}

export async function agregarLineaReceta(formData: FormData) {
  const supabase = await createClient();
  const { current } = await getCurrentCompany();
  if (!current) throw new Error("No hay empresa seleccionada");

  const producto_id = String(formData.get("producto_id"));
  const tipo_item = String(formData.get("tipo_item") || "otro");
  const insumo_id = String(formData.get("insumo_id") || "") || null;
  const descripcion = String(formData.get("descripcion") || "") || null;
  const cantidad = Number(formData.get("cantidad") || 1);
  const costo_unitario_manual = formData.get("costo_unitario_manual")
    ? Number(formData.get("costo_unitario_manual"))
    : null;

  if (!producto_id) throw new Error("Falta el producto");
  if (!insumo_id && costo_unitario_manual === null) {
    throw new Error("Elegí un insumo o indicá un costo manual");
  }

  const { error } = await supabase.from("receta_producto").insert({
    producto_id,
    company_id: current.id,
    insumo_id,
    tipo_item,
    descripcion,
    cantidad,
    costo_unitario_manual,
  });

  if (error) throw new Error(error.message);

  revalidatePath(`/productos/${producto_id}`);
  revalidatePath("/productos");
}

export async function eliminarLineaReceta(id: string, productoId: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("receta_producto").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath(`/productos/${productoId}`);
  revalidatePath("/productos");
}
