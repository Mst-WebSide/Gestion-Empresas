import { login, signup } from "./actions";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string; message?: string }>;
}) {
  const params = await searchParams;

  return (
    <div className="flex min-h-screen items-center justify-center bg-plane px-4">
      <div className="w-full max-w-sm rounded-xl border border-line-hairline bg-surface p-8 shadow-sm">
        <h1 className="mb-1 text-xl font-semibold text-ink-primary">
          Gestión Empresa
        </h1>
        <p className="mb-6 text-sm text-ink-secondary">
          Movimientos, facturas y costos de producción
        </p>

        {params.error && (
          <p className="mb-4 rounded-md bg-brand-red/10 px-3 py-2 text-sm text-brand-red">
            {params.error}
          </p>
        )}
        {params.message && (
          <p className="mb-4 rounded-md bg-status-good/10 px-3 py-2 text-sm text-status-good">
            {params.message}
          </p>
        )}

        <form className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-ink-secondary">
              Nombre completo (solo para crear cuenta)
            </label>
            <input
              name="full_name"
              type="text"
              className="w-full rounded-md border border-line-hairline px-3 py-2 text-sm outline-none focus:border-brand-blue"
              placeholder="Lucas..."
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-ink-secondary">
              Correo
            </label>
            <input
              name="email"
              type="email"
              required
              className="w-full rounded-md border border-line-hairline px-3 py-2 text-sm outline-none focus:border-brand-blue"
              placeholder="tucorreo@ejemplo.com"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-ink-secondary">
              Contraseña
            </label>
            <input
              name="password"
              type="password"
              required
              minLength={6}
              className="w-full rounded-md border border-line-hairline px-3 py-2 text-sm outline-none focus:border-brand-blue"
              placeholder="••••••••"
            />
          </div>

          <div className="flex gap-2 pt-2">
            <button
              formAction={login}
              className="flex-1 rounded-md bg-brand-blue px-3 py-2 text-sm font-medium text-white hover:opacity-90"
            >
              Iniciar sesión
            </button>
            <button
              formAction={signup}
              className="flex-1 rounded-md border border-line-hairline px-3 py-2 text-sm font-medium text-ink-primary hover:bg-plane"
            >
              Crear cuenta
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
