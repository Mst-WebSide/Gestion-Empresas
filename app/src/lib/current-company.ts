import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import type { Company } from "@/lib/types";

const COOKIE_NAME = "empresa_actual";

// Devuelve todas las empresas del usuario y cuál está seleccionada
// actualmente (según cookie), con fallback a la primera disponible.
export async function getCurrentCompany(): Promise<{
  companies: Company[];
  current: Company | null;
}> {
  const supabase = await createClient();
  const cookieStore = await cookies();

  const { data: memberships } = await supabase
    .from("company_members")
    .select("company_id, companies(*)")
    .order("created_at", { ascending: true });

  const companies: Company[] = (memberships ?? [])
    .map((m: any) => m.companies)
    .filter(Boolean);

  if (companies.length === 0) {
    return { companies: [], current: null };
  }

  const selectedId = cookieStore.get(COOKIE_NAME)?.value;
  const current =
    companies.find((c) => c.id === selectedId) ?? companies[0] ?? null;

  return { companies, current };
}

export { COOKIE_NAME as EMPRESA_COOKIE_NAME };
