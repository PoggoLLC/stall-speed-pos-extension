import React from "react";
import { Skeleton } from "@use-stall/ui";

type Line = { label: string; value: string; strong: boolean };

const Summary = ({ lines }: { lines: Line[] }) => (
  <dl className="flex flex-col gap-2 rounded-10 border border-border bg-background shadow-xs p-4 text-sm">
    {lines.map((line) => (
      <div key={line.label} className="flex items-center justify-between gap-3">
        <dt className="text-muted-foreground">{line.label}</dt>
        <dd className={`tabular-nums ${line.strong ? "font-semibold" : ""}`}>{line.value}</dd>
      </div>
    ))}
  </dl>
);

export const Placeholder = ({ rows }: { rows: number }) => (
  <div className="flex flex-col gap-2 rounded-10 border border-border bg-background shadow-xs p-4">
    {Array.from({ length: rows }, (_, index) => (
      <div key={index} className="h-5 flex items-center justify-between gap-3">
        <Skeleton className="h-3.5 w-24 rounded-sm" />
        <Skeleton className="h-3.5 w-16 rounded-sm" />
      </div>
    ))}
  </div>
);

export const line = (label: string, value: string, strong = false): Line => ({ label, value, strong });

export default Summary;
