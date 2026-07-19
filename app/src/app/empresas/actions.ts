"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient, createServiceRoleClient } from "@/lib/supabase/server";
import { EMPRESA_COOKIE_NAME } from "@/lib/current-company";

export async function crearEmpresa(formData: FormData) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const nombre = String(formData.get("nombre") ?? "").trim();
  const rubro = String(formData.get("rubro") ?? "alimentos");
  const rut = String(formData.get("rut") ?? "") || null;

  if (!nombre) {
    redirect("/empresas/nueva?error=El%20nombre%20es%20obligatorio");
  }

  // Se usa el cliente con service_role para estos dos inserts: la creación de
  // la primera empresa es una operación de "bootstrap" (el usuario todavía no
  // es miembro de ninguna empresa, así que no hay forma de que una política
  // basada en company_members lo autorice). La autenticación ya se validó
  // arriba con supabase.auth.getUser() (llamada real al servidor de Auth, no
  // una simple lectura de cookie), así que es seguro usarla acá.
  const admin = createServiceRoleClient();

  const { data: company, error } = await admin
    .from("companies")
    .insert({ nombre, rubro, rut })
    .select()
    .single();

  if (error || !company) {
    redirect(
      `/empresas/nueva?error=${encodeURIComponent(error?.message ?? "Error al crear la empresa")}`
    );
  }

  const { error: memberError } = await admin.from("company_members").insert({
    company_id: company.id,
    user_id: user!.id,
    role: "admin",
  });

  if (memberError) {
    redirect(`/empresas/nueva?error=${encodeURIComponent(memberError.message)}`);
  }

  const cookieStore = await cookies();
  cookieStore.set(EMPRESA_COOKIE_NAME, company.id, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });

  redirect("/dashboard");
}
