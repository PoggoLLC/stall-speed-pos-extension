import React from "react";
import { FancyButton, NumPad, cn } from "@use-stall/ui";
import { key, type Segment } from "../lib/money";

export const action = "w-full h-12 font-medium";

export const Frame = ({ children }: { children: React.ReactNode }) => (
  <div className="w-full min-h-full pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)]">
    <div className="mx-auto w-full max-w-90 min-h-full px-6 pt-10 pb-6 sm:py-10 flex flex-col justify-end sm:justify-center">
      <div className="w-full flex flex-col gap-6">{children}</div>
    </div>
  </div>
);

export const Actions = ({ children }: { children: React.ReactNode }) => (
  <div className="flex flex-col gap-3">{children}</div>
);

export const Back = ({ label, disabled, onClick }: { label: string; disabled: boolean; onClick: () => void }) => (
  <FancyButton
    variant="ghost"
    disabled={disabled}
    onClick={onClick}
    className={cn(action, "bg-background dark:bg-muted border border-border/50 dark:border-0")}
  >
    {label}
  </FancyButton>
);

const FLOOR = 20;

export const Figure = ({ label, segments, size = 48 }: { label: string; segments: Segment[]; size?: number }) => {
  const box = React.useRef<HTMLSpanElement>(null);
  const body = React.useRef<HTMLSpanElement>(null);
  const [scale, set_scale] = React.useState(1);
  const content = segments.map((segment) => segment.text).join("");

  const fit = React.useCallback(() => {
    const node = box.current;
    const style = node ? getComputedStyle(node) : null;
    const room =
      node && style ? node.clientWidth - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight) : 0;
    const width = body.current?.offsetWidth ?? 0;
    set_scale(room && width > room ? Math.max(room / width, FLOOR / size) : 1);
  }, [size]);

  React.useLayoutEffect(fit, [fit, content]);

  React.useEffect(() => {
    const observer = new ResizeObserver(fit);
    if (box.current) observer.observe(box.current);
    return () => observer.disconnect();
  }, [fit]);

  return (
    <div className="w-full flex flex-col items-center gap-1">
      {label ? <span className="text-sm text-muted-foreground">{label}</span> : null}
      <span ref={box} className="w-full px-2 flex items-center justify-center" style={{ height: size * 1.25 }}>
        <span
          ref={body}
          style={{ fontSize: size, transform: `scale(${scale})` }}
          className="shrink-0 whitespace-nowrap font-semibold leading-tight tabular-nums origin-center
          transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] will-change-transform"
        >
          {segments.map((segment, index) => (
            <span key={index} className={segment.dim ? "text-muted-foreground/40" : undefined}>
              {segment.text}
            </span>
          ))}
        </span>
      </span>
    </div>
  );
};

type Pill = { label: string; value: string; active: boolean };

export const Pills = ({ items, onPick }: { items: Pill[]; onPick: (value: string) => void }) => {
  if (!items.length || items.some((item) => item.label.length > 14)) return null;
  return (
    <div className="flex flex-nowrap justify-center gap-2">
      {items.map((item) => (
        <button
          key={item.label}
          type="button"
          onClick={() => onPick(item.value)}
          className={cn(
            "h-8 min-w-0 px-4 truncate rounded-full bg-muted text-sm font-medium tabular-nums cursor-pointer outline-none transition-colors hover:text-foreground",
            item.active ? "text-foreground" : "text-muted-foreground",
          )}
        >
          {item.label}
        </button>
      ))}
    </div>
  );
};

export const Keypad = ({ value, onChange }: { value: string; onChange: (value: string) => void }) => (
  <NumPad
    value={value}
    allowDot
    hide_values
    length={12}
    onChange={(next) => {
      if (next.length < value.length) return onChange(value.slice(0, -1));
      onChange(key(value, next.slice(-1)));
    }}
    numpadClassName="h-fit w-full overflow-visible divide-border"
    numRowsClassName="h-auto divide-x-0 gap-px bg-border"
    keysClassName="h-16 rounded-none border-0 bg-main-background! hover:bg-muted! before:hidden
    outline-none focus-visible:ring-0 focus-visible:ring-offset-0"
  />
);
