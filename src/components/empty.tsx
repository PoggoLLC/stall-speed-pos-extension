import React from "react";

const Empty = ({ title, text }: { title: string; text: string }) => (
  <div className="flex flex-col items-center gap-1 rounded-2xl border border-border bg-background shadow-xs px-6 py-10 text-center">
    <p className="text-sm font-medium">{title}</p>
    <p className="max-w-xs text-sm text-muted-foreground">{text}</p>
  </div>
);

export default Empty;
