"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getCurrentCompany } from "@/lib/current-company";
import { extraerDatosFactura } from "@/lib/anthropic";

export async function subirFactura(formData: FormData) {
  const supabase = await createClient();
  const { current } = await getCurrentCompany();
  if (!current) throw new Error("No hay empresa seleccionada");

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const file = formData.get("archivo") as File | null;
  const tipo = String(formData.get("tipo") || "compra");

  if (!file || file.size === 0) throw new Error("Elegí un archivo");

  const ext = file.name.split(".").pop();
  const path = `${current.id}/${crypto.randomUUID()}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from("facturas")
    .upload(path, file, { contentType: file.type });

  if (uploadError) throw new Error(uploadError.message);

  const { data: factura, error: insertError } = await supabase
    .from("facturas")
    .insert({
      company_id: current.id,
      tipo,
      archivo_url: path,
      estado_extraccion: "procesando",
      created_by: user?.id,
    })
    .select()
    .single();

  if (insertError) throw new Error(insertError.message);

  // Intentamos la extracción automática. Si falla (por ejemplo, no hay
  // ANTHROPIC_API_KEY configurada), la factura queda igual guardada con
  // estado "pendiente" para carga manual.
  try {
    const arrayBuffer = await file.arrayBuffer();
    const base64 = Buffer.from(arrayBuffer).toString("base64");

    const datos = await extraerDatosFactura({
      base64,
      mediaType: file.type || "application/pdf",
    });

    await supabase
      .from("facturas")
      .update({
        estado_extraccion: "extraido",
        proveedor_cliente: datos.proveedor_cliente ?? null,
        rut: datos.rut ?? null,
        folio: datos.folio ?? null,
        fecha: datos.fecha ?? null,
        monto_neto: datos.monto_neto ?? null,
        monto_iva: datos.monto_iva ?? null,
        monto_total: datos.monto_total ?? null,
        datos_extraidos: datos,
      })
      .eq("id", factura.id);
  } catch (e) {
    await supabase
      .from("facturas")
      .update({
        estado_extraccion: "pendiente",
        notas: e instanceof Error ? e.message : "Error en extracción automática",
      })
      .eq("id", factura.id);
  }

  revalidatePath("/facturas");
}

export async function confirmarFactura(formData: FormData) {
  const supabase = await createClient();
  const { current } = await getCurrentCompany();
  if (!current) throw new Error("No hay empresa seleccionada");

  const id = String(formData.get("id"));
  const proveedor_cliente = String(formData.get("proveedor_cliente") || "") || null;
  const rut = String(formData.get("rut") || "") || null;
  const folio = String(formData.get("folio") || "") || null;
  const fecha = String(formData.get("fecha") || "") || null;
  const monto_neto = formData.get("monto_neto") ? Number(formData.get("monto_neto")) : null;
  const monto_iva = formData.get("monto_iva") ? Number(formData.get("monto_iva")) : null;
  const monto_total = Number(formData.get("monto_total"));
  const tipo = String(formData.get("tipo"));
  const crearMovimiento = formData.get("crear_movimiento") === "on";

  const { error } = await supabase
    .from("facturas")
    .update({
      proveedor_cliente,
      rut,
      folio,
      fecha,
      monto_neto,
      monto_iva,
      monto_total,
      tipo,
      estado_extraccion: "confirmado",
    })
    .eq("id", id);

  if (error) throw new Error(error.message);

  if (crearMovimiento && fecha && monto_total) {
    await supabase.from("movimientos").insert({
      company_id: current.id,
      tipo: tipo === "venta" ? "ingreso" : "egreso",
      categoria: tipo === "venta" ? "ventas" : "compra_materia_prima",
      monto: monto_total,
      monto_iva: monto_iva ?? 0,
      fecha,
      descripcion: proveedor_cliente
        ? `Factura ${folio ?? ""} - ${proveedor_cliente}`.trim()
        : `Factura ${folio ?? ""}`.trim(),
      factura_id: id,
    });
  }

  revalidatePath("/facturas");
  revalidatePath("/movimientos");
  revalidatePath("/dashboard");
}

export async function eliminarFactura(id: string) {
  const supabase = await createClient();
  const { error } = await supabase.from("facturas").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/facturas");
}

export async function urlFirmadaFactura(path: string) {
  const supabase = await createClient();
  const { data, error } = await supabase.storage
    .from("facturas")
    .createSignedUrl(path, 60 * 5);
  if (error) throw new Error(error.message);
  return data.signedUrl;
}
