import React from "react";
import { useNavigate } from "react-router-dom";
import { host } from "@use-stall/extensions/host";
import type { RuntimeProps, UnifiedOrderType, UnifiedPaymentCollectionType } from "@use-stall/types";
import { Button } from "@use-stall/ui";
import { StArrowBack, StArrowRight, StDialPad, StNoteEdit, StPay, StRefund, StUserAdd } from "@use-stall/icons";
import manifest from "../../extension.json";
import { rates } from "../../lib/data";
import { compact } from "../../lib/money";
import { outstanding, sales, start_of_day } from "../../lib/stats";

const { db, session, useLiveQuery } = host;

const ACTIONS = [
  { path: "charge", title: "Charge amount", Icon: StDialPad },
  { path: "pay", title: "Pay for order", Icon: StPay },
  { path: "refund", title: "Refund", Icon: StRefund },
  { path: "customer", title: "Add customer", Icon: StUserAdd },
  { path: "note", title: "Add note", Icon: StNoteEdit },
];

type TileProps = {
  top: React.ReactNode;
  label: string;
  onClick: (() => void) | null;
};

const Tile = ({ top, label, onClick }: TileProps) => (
  <div
    role={onClick ? "button" : undefined}
    onClick={onClick ?? undefined}
    className={`group relative aspect-[4/3] w-full min-w-0 rounded-2xl border border-border bg-background shadow-xs p-4 flex flex-col justify-between overflow-hidden select-none ${onClick ? "cursor-pointer transition-transform active:scale-[0.98]" : ""}`}
  >
    <div className="min-w-0 flex items-start">{top}</div>
    <div className="min-w-0 flex items-center justify-between gap-2">
      <span className="min-w-0 truncate text-sm font-medium text-muted-foreground">{label}</span>
      {onClick ? (
        <StArrowRight className="size-4 shrink-0 text-muted-foreground/50 transition-transform group-hover:translate-x-0.5" />
      ) : null}
    </div>
  </div>
);

const Value = ({ text }: { text: string }) => (
  <span className="max-w-full truncate text-2xl font-semibold leading-9 tabular-nums">{text}</span>
);

const Glyph = ({ children }: { children: React.ReactNode }) => (
  <span
    style={{ backgroundColor: manifest.color }}
    className="size-7 shrink-0 rounded-[0.5rem] ring-1 ring-border/50 ring-offset-2 ring-offset-background dark:ring-offset-muted shadow-sm center-flex text-white [&_svg]:size-4"
  >
    {children}
  </span>
);

const Home = ({ base_currency }: RuntimeProps) => {
  const navigate = useNavigate();
  const stats = useLiveQuery(
    async () => {
      const [orders, payments] = await Promise.all([db.orders.toArray(), db.payments.toArray()]);
      const rows = payments as UnifiedPaymentCollectionType[];
      return {
        ...sales(rows, start_of_day(), session.location()?.id ?? ""),
        open: outstanding(orders as UnifiedOrderType[], rows, rates()),
      };
    },
    [],
    null,
  );
  const currency = session.currency() || base_currency;
  const open = (path: string) => () => navigate(`/extensions/${manifest.id}/${path}`);

  return (
    <div className="relative w-full min-h-full flex justify-center">
      <div className="absolute top-5 left-5 z-10">
        <Button variant="outline" size="icon" aria-label="Back" onClick={() => navigate("/", { replace: true })} className="text-xs size-10 shrink-0">
          <StArrowBack />
        </Button>
      </div>
      <div className="w-full max-w-3xl h-fit shrink-0 m-auto center-flex flex-col pt-20 pb-32 px-5">
        <h1 className="text-2xl font-medium text-center truncate">{manifest.name}</h1>
        <p className="text-base text-muted-foreground text-center max-w-md">{session.location()?.name ?? ""}</p>
        <div className="mt-6 mx-auto w-full max-w-md md:max-w-none grid grid-cols-2 md:grid-cols-4 content-start gap-3">
          <Tile top={<Value text={stats ? compact(stats.gross, currency) : "--"} />} label="Gross today" onClick={null} />
          <Tile top={<Value text={stats ? compact(stats.net, currency) : "--"} />} label="Net today" onClick={null} />
          <Tile
            top={<Value text={stats ? String(stats.open).padStart(2, "0") : "--"} />}
            label="Outstanding"
            onClick={open("pay")}
          />
          {ACTIONS.map(({ path, title, Icon }) => (
            <Tile
              key={path}
              top={
                <Glyph>
                  <Icon />
                </Glyph>
              }
              label={title}
              onClick={open(path)}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default React.memo(Home);
