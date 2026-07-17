"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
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

  const { data: company, error } = await supabase
    .from("companies")
    .insert({ nombre, rubro, rut })
    .select()
    .single();

  if (error || !company) {
    redirect(
      `/empresas/nueva?error=${encodeURIComponent(error?.message ?? "Error al crear la empresa")}`
    );
  }

  const { error: memberError } = await supabase.from("company_members").insert({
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
