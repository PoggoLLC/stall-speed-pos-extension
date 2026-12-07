import React from "react";

type Props = {
  title: string;
  detail: string;
  label: string;
  value: string;
  onPick: () => void;
};

const Row = ({ title, detail, label, value, onPick }: Props) => (
  <button
    type="button"
    onClick={onPick}
    className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left cursor-pointer transition-colors hover:bg-muted"
  >
    <span className="min-w-0">
      <span className="block truncate text-sm font-medium">{title}</span>
      <span className="block truncate text-xs text-muted-foreground">{detail}</span>
    </span>
    <span className="shrink-0 text-right">
      <span className="block text-xs text-muted-foreground">{label}</span>
      <span className="block text-sm font-medium tabular-nums">{value}</span>
    </span>
  </button>
);

export default Row;
