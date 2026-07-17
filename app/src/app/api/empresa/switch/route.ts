import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { EMPRESA_COOKIE_NAME } from "@/lib/current-company";

export async function POST(request: Request) {
  const { companyId } = await request.json();
  const supabase = await createClient();

  // Verifica que el usuario realmente pertenezca a esa empresa antes de
  // guardarla como seleccionada.
  const { data } = await supabase
    .from("company_members")
    .select("company_id")
    .eq("company_id", companyId)
    .maybeSingle();

  if (!data) {
    return NextResponse.json({ error: "No autorizado" }, { status: 403 });
  }

  const cookieStore = await cookies();
  cookieStore.set(EMPRESA_COOKIE_NAME, companyId, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });

  return NextResponse.json({ ok: true });
}
