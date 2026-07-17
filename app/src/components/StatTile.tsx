import clsx from "clsx";

export function StatTile({
  label,
  value,
  tone = "neutral",
}: {
  label: string;
  value: string;
  tone?: "neutral" | "good" | "critical";
}) {
  return (
    <div className="rounded-xl border border-line-hairline bg-surface p-4">
      <p className="text-xs font-medium text-ink-muted">{label}</p>
      <p
        className={clsx(
          "mt-1 text-2xl font-semibold tabular-nums",
          tone === "good" && "text-status-good",
          tone === "critical" && "text-status-critical",
          tone === "neutral" && "text-ink-primary"
        )}
      >
        {value}
      </p>
    </div>
  );
}
