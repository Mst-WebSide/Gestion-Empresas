"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import clsx from "clsx";

const links = [
  { href: "/dashboard", label: "Panel" },
  { href: "/movimientos", label: "Movimientos" },
  { href: "/facturas", label: "Facturas" },
  { href: "/gastos-fijos", label: "Gastos fijos" },
  { href: "/prestamos", label: "Préstamos" },
  { href: "/insumos", label: "Insumos" },
  { href: "/productos", label: "Productos y costos" },
  { href: "/produccion", label: "Producción y stock" },
  { href: "/ventas", label: "Ventas" },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col gap-1">
      {links.map((link) => {
        const active = pathname?.startsWith(link.href);
        return (
          <Link
            key={link.href}
            href={link.href}
            className={clsx(
              "rounded-md px-3 py-2 text-sm font-medium transition-colors",
              active
                ? "bg-brand-blue/10 text-brand-blue"
                : "text-ink-secondary hover:bg-plane hover:text-ink-primary"
            )}
          >
            {link.label}
          </Link>
        );
      })}
    </nav>
  );
}
