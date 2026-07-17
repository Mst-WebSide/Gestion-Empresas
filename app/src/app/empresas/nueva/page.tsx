import { crearEmpresa } from "../actions";

export default async function NuevaEmpresaPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const params = await searchParams;

  return (
    <div className="flex min-h-screen items-center justify-center bg-plane px-4">
      <div className="w-full max-w-md rounded-xl border border-line-hairline bg-surface p-8 shadow-sm">
        <h1 className="mb-1 text-xl font-semibold text-ink-primary">
          Creá tu primera empresa
        </h1>
        <p className="mb-6 text-sm text-ink-secondary">
          Vas a poder agregar más empresas después y cambiar entre ellas como
          si fueran perfiles distintos.
        </p>

        {params.error && (
          <p className="mb-4 rounded-md bg-brand-red/10 px-3 py-2 text-sm text-brand-red">
            {params.error}
          </p>
        )}

        <form action={crearEmpresa} className="space-y-3">
          <div>
            <label className="mb-1 block text-xs font-medium text-ink-secondary">
              Nombre de la empresa
            </label>
            <input
              name="nombre"
              required
              className="w-full rounded-md border border-line-hairline px-3 py-2 text-sm outline-none focus:border-brand-blue"
              placeholder="Ej: Mariscos del Sur SpA"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-ink-secondary">
              Rubro
            </label>
            <input
              name="rubro"
              defaultValue="alimentos"
              className="w-full rounded-md border border-line-hairline px-3 py-2 text-sm outline-none focus:border-brand-blue"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-ink-secondary">
              RUT (opcional)
            </label>
            <input
              name="rut"
              className="w-full rounded-md border border-line-hairline px-3 py-2 text-sm outline-none focus:border-brand-blue"
              placeholder="76.xxx.xxx-x"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-md bg-brand-blue px-3 py-2 text-sm font-medium text-white hover:opacity-90"
          >
            Crear empresa
          </button>
        </form>
      </div>
    </div>
  );
}
