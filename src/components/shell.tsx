import React from "react";
import { useNavigate } from "react-router-dom";
import { FancyButton } from "@use-stall/ui";
import { StBack } from "@use-stall/icons";

type Props = {
  title: string;
  action: React.ReactNode;
  children: React.ReactNode;
  wide: boolean;
};

const Shell = ({ title, action, children, wide }: Props) => {
  const navigate = useNavigate();
  return (
    <div className="w-full min-h-full pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
      <div className={`mx-auto w-full px-5 pt-6 pb-10 flex flex-col gap-6 ${wide ? "max-w-3xl" : "max-w-lg"}`}>
        <header className="flex items-center gap-3">
          <FancyButton
            variant="ghost"
            size="icon"
            aria-label="Back"
            onClick={() => navigate(-1)}
            className="size-10 shrink-0 bg-background dark:bg-muted border border-border/50 dark:border-0"
          >
            <StBack className="size-4" />
          </FancyButton>
          <span className="flex-1" />
          {action}
        </header>
        <div className="mt-3 flex flex-col gap-1.5">
          <h1 className="truncate text-lg font-semibold">{title}</h1>
          <div className="flex flex-col gap-6">{children}</div>
        </div>
      </div>
    </div>
  );
};

export default Shell;
