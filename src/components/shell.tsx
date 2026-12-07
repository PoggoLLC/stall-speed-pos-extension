import React from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@use-stall/ui";
import { StArrowBack } from "@use-stall/icons";

type Props = {
  title: string;
  subtitle: string;
  action: React.ReactNode;
  children: React.ReactNode;
  wide: boolean;
};

const Shell = ({ title, subtitle, action, children, wide }: Props) => {
  const navigate = useNavigate();
  return (
    <div className="w-full min-h-full pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
      <div className={`mx-auto w-full px-5 pt-6 pb-10 flex flex-col gap-6 ${wide ? "max-w-3xl" : "max-w-lg"}`}>
        <header className="flex items-center gap-3">
          <Button variant="outline" size="icon" aria-label="Back" onClick={() => navigate(-1)} className="text-xs size-10 shrink-0">
            <StArrowBack />
          </Button>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-lg font-semibold">{title}</h1>
            {subtitle ? <p className="truncate text-sm text-muted-foreground">{subtitle}</p> : null}
          </div>
          {action}
        </header>
        {children}
      </div>
    </div>
  );
};

export default Shell;
