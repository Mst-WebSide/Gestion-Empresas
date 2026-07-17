"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import type { Company } from "@/lib/types";

export function CompanySwitcher({
  companies,
  currentId,
}: {
  companies: Company[];
  currentId: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  async function handleChange(companyId: string) {
    await fetch("/api/empresa/switch", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ companyId }),
    });
    startTransition(() => {
      router.refresh();
    });
  }

  return (
    <select
      defaultValue={currentId}
      disabled={isPending}
      onChange={(e) => handleChange(e.target.value)}
      className="rounded-md border border-line-hairline bg-surface px-2 py-1.5 text-sm font-medium text-ink-primary outline-none focus:border-brand-blue"
    >
      {companies.map((c) => (
        <option key={c.id} value={c.id}>
          {c.nombre}
        </option>
      ))}
    </select>
  );
}
