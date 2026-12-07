import React from "react";

type Line = { label: string; value: string; strong: boolean };

const Summary = ({ lines }: { lines: Line[] }) => (
  <dl className="flex flex-col gap-2 rounded-2xl border border-border bg-background shadow-xs p-4 text-sm">
    {lines.map((line) => (
      <div key={line.label} className="flex items-center justify-between gap-3">
        <dt className="text-muted-foreground">{line.label}</dt>
        <dd className={`tabular-nums ${line.strong ? "font-semibold" : ""}`}>{line.value}</dd>
      </div>
    ))}
  </dl>
);

export const line = (label: string, value: string, strong = false): Line => ({ label, value, strong });

export default Summary;
