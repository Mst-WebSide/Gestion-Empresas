import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { getCurrentCompany } from "@/lib/current-company";
import { Sidebar } from "@/components/Sidebar";
import { CompanySwitcher } from "@/components/CompanySwitcher";
import { logout } from "../login/actions";
import Link from "next/link";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { companies, current } = await getCurrentCompany();

  if (companies.length === 0 || !current) {
    redirect("/empresas/nueva");
  }

  return (
    <div className="flex min-h-screen">
      <aside className="flex w-56 flex-shrink-0 flex-col justify-between border-r border-line-hairline bg-surface p-4">
        <div>
          <div className="mb-6 px-1">
            <p className="text-sm font-semibold text-ink-primary">
              Gestión Empresa
            </p>
          </div>
          <Sidebar />
        </div>
        <form action={logout}>
          <button className="w-full rounded-md px-3 py-2 text-left text-sm text-ink-secondary hover:bg-plane hover:text-ink-primary">
            Cerrar sesión
          </button>
        </form>
      </aside>

      <div className="flex-1">
        <header className="flex items-center justify-between border-b border-line-hairline bg-surface px-6 py-3">
          <CompanySwitcher companies={companies} currentId={current.id} />
          <Link
            href="/empresas/nueva"
            className="text-xs font-medium text-brand-blue hover:underline"
          >
            + Nueva empresa
          </Link>
        </header>
        <main className="p-6">{children}</main>
      </div>
    </div>
  );
}
