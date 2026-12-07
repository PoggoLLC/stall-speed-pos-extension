import React from "react";
import { useNavigate } from "react-router-dom";
import { host } from "@use-stall/extensions/host";
import type { RuntimeProps, UnifiedOrderType, UnifiedPaymentCollectionType } from "@use-stall/types";
import { StDialPad, StNoteEdit, StPay, StRefund, StUserAdd } from "@use-stall/icons";
import Shell from "../../components/shell";
import { rates } from "../../lib/data";
import { compact } from "../../lib/money";
import { outstanding, sales, start_of_day } from "../../lib/stats";

const { db, session, useLiveQuery } = host;

const ACTIONS = [
  { path: "charge", title: "Charge amount", text: "Take a payment without an order", Icon: StDialPad },
  { path: "pay", title: "Pay for order", text: "Collect what's due on an order", Icon: StPay },
  { path: "refund", title: "Refund", text: "Refund an order or a charge", Icon: StRefund },
  { path: "customer", title: "Add customer", text: "Attach a customer to an order", Icon: StUserAdd },
  { path: "note", title: "Add note", text: "Leave a note on an order", Icon: StNoteEdit },
];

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
  const figures = [
    { label: "Gross today", value: stats ? compact(stats.gross, currency) : "--" },
    { label: "Net today", value: stats ? compact(stats.net, currency) : "--" },
    { label: "Outstanding", value: stats ? String(stats.open) : "--" },
  ];

  return (
    <Shell title="Speed POS" subtitle={session.location()?.name ?? ""} action={null} wide>
      <section className="grid grid-cols-3 gap-3">
        {figures.map((figure) => (
          <div key={figure.label} className="rounded-2xl bg-muted/50 px-4 py-3">
            <p className="text-xs text-muted-foreground">{figure.label}</p>
            <p className="truncate text-xl font-semibold tabular-nums">{figure.value}</p>
          </div>
        ))}
      </section>
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {ACTIONS.map(({ path, title, text, Icon }) => (
          <button
            key={path}
            type="button"
            onClick={() => navigate(`/extensions/speed-pos/${path}`)}
            className="flex min-h-32 flex-col justify-between gap-4 rounded-2xl bg-muted/50 p-4 text-left transition-colors hover:bg-muted"
          >
            <Icon className="size-6 text-primary" />
            <span>
              <span className="block text-sm font-semibold">{title}</span>
              <span className="block text-xs text-muted-foreground">{text}</span>
            </span>
          </button>
        ))}
      </section>
    </Shell>
  );
};

export default React.memo(Home);
