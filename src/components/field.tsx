import React from "react";

type Props = {
  label: string;
  required: boolean;
  hint: string;
  children: React.ReactNode;
};

const Field = ({ label, required, hint, children }: Props) => (
  <label className="flex flex-col gap-1.5">
    <span className="text-xs font-medium text-muted-foreground">
      {label}
      {required ? <span className="text-destructive"> *</span> : null}
    </span>
    {children}
    {hint ? <span className="text-xs text-muted-foreground">{hint}</span> : null}
  </label>
);

export default Field;
