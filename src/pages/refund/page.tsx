import React from "react";
import { useSearchParams } from "react-router-dom";
import type { RuntimeProps } from "@use-stall/types";
import Shell from "../../components/shell";
import Tabs from "../../components/tabs";
import Picker, { refundable } from "../../components/picker";
import Empty from "../../components/empty";
import Row from "../../components/row";
import Search from "../../components/search";
import { useCharges } from "../../lib/data";
import { CENT, date, money } from "../../lib/money";
import OrderRefund from "./order";
import PaymentRefund from "./payment";

type Tab = "orders" | "payments";

const TABS: { id: Tab; label: string }[] = [
  { id: "orders", label: "Orders" },
  { id: "payments", label: "Charges" },
];

const Charges = ({ onPick }: { onPick: (id: string) => void }) => {
  const rows = useCharges();
  const [query, set_query] = React.useState("");
  const term = query.trim().toLowerCase();
  const list = rows
    .filter((row) => row.refundable > CENT)
    .filter(
      (row) =>
        !term ||
        `${row.payment.payment_method?.name ?? ""} ${row.payment.note ?? ""} ${row.payment.amount?.value ?? ""}`
          .toLowerCase()
          .includes(term),
    )
    .sort((a, b) => (b.payment.created_at ?? "").localeCompare(a.payment.created_at ?? ""))
    .slice(0, 50);

  return (
    <div className="flex flex-col gap-3">
      <Search value={query} onChange={set_query} placeholder="Search by method, note or amount" />
      {list.length ? (
        <div className="flex flex-col overflow-hidden rounded-2xl border border-border bg-background shadow-xs divide-y divide-border">
          {list.map((row) => (
            <Row
              key={row.payment.id}
              title={row.payment.note || row.payment.payment_method?.name || "Charge"}
              detail={`${row.payment.payment_method?.name ?? ""} · ${date(row.payment.created_at)}`}
              label="Refundable"
              value={money(row.refundable, row.payment.amount?.currency ?? "")}
              onPick={() => onPick(row.payment.id)}
            />
          ))}
        </div>
      ) : (
        <Empty
          title="No refundable charges"
          text="Completed charges without an order that still have money left to refund show here."
        />
      )}
    </div>
  );
};

const Refund = ({ base_currency }: RuntimeProps) => {
  const [params, set_params] = useSearchParams();
  const order = params.get("order") ?? "";
  const payment = params.get("payment") ?? "";
  const [tab, set_tab] = React.useState<Tab>("orders");

  if (order) return <OrderRefund id={order} base={base_currency} />;
  if (payment) return <PaymentRefund id={payment} />;

  return (
    <Shell title="Refund" action={null} wide={false}>
      <Tabs value={tab} options={TABS} onChange={set_tab} />
      {tab === "orders" ? (
        <Picker
          label="Refundable"
          amount={(entry) => entry.refundable}
          include={refundable}
          base={base_currency}
          empty={{ title: "No refundable orders", text: "Only paid orders that still have money left to refund are shown." }}
          onPick={(id) => set_params({ order: id })}
        />
      ) : (
        <Charges onPick={(id) => set_params({ payment: id })} />
      )}
    </Shell>
  );
};

export default React.memo(Refund);
