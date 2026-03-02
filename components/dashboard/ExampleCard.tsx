interface ExampleCardProps {
  label: string;
  value: string;
  subtext?: string;
  status?: "positive" | "negative" | "neutral";
}

export function ExampleCard({ label, value, subtext, status }: ExampleCardProps) {
  const colorClass =
    status === "positive"
      ? "text-green"
      : status === "negative"
        ? "text-red"
        : "text-ink";

  return (
    <div className="border border-stroke rounded bg-panel px-3 py-2">
      <div className="text-xs text-ink-muted uppercase tracking-wider">
        {label}
      </div>
      <div className={`text-base font-mono font-bold ${colorClass}`}>
        {value}
      </div>
      {subtext && (
        <div className="text-xs text-ink-muted">{subtext}</div>
      )}
    </div>
  );
}
