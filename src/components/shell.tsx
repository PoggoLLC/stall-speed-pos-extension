import React from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import { StArrowLeft } from "@use-stall/icons";

type Props = {
  title: string;
  subtitle: string;
  action: React.ReactNode;
  children: React.ReactNode;
  wide: boolean;
};

const variants = {
  initial: { opacity: 0, y: 8 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: 8 },
};

const Shell = ({ title, subtitle, action, children, wide }: Props) => {
  const navigate = useNavigate();
  return (
    <motion.div
      variants={variants}
      initial="initial"
      animate="animate"
      exit="exit"
      className="h-full w-full overflow-y-auto px-5 pb-8 pt-[max(1.25rem,env(safe-area-inset-top))]"
    >
      <div className={`mx-auto flex w-full flex-col gap-5 ${wide ? "max-w-3xl" : "max-w-xl"}`}>
        <header className="flex items-start gap-3">
          <button
            type="button"
            aria-label="Back"
            onClick={() => navigate(-1)}
            className="flex size-9 shrink-0 items-center justify-center rounded-full bg-muted/70 text-foreground transition-colors hover:bg-muted"
          >
            <StArrowLeft className="size-4" />
          </button>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-lg font-semibold leading-9">{title}</h1>
            {subtitle ? <p className="text-sm text-muted-foreground">{subtitle}</p> : null}
          </div>
          {action}
        </header>
        {children}
      </div>
    </motion.div>
  );
};

export default Shell;
