import React from "react";
import type { Entry } from "../lib/ledger";
import { name_of } from "../lib/ledger";
import { CENT, date, money } from "../lib/money";
import { useEntries } from "../lib/data";
import Empty from "./empty";
import Row from "./row";
import Search from "./search";

type Props = {
  label: string;
  amount: (entry: Entry) => number;
  include: (entry: Entry) => boolean;
  empty: { title: string; text: string };
  base: string;
  onPick: (id: string) => void;
};

const LIMIT = 50;

const Picker = ({ label, amount, include, empty, base, onPick }: Props) => {
  const rows = useEntries();
  const [query, set_query] = React.useState("");
  const term = query.trim().toLowerCase().replace(/^#/, "");
  const list = rows
    .filter(include)
    .filter((entry) => !term || `${entry.order.order_number} ${name_of(entry.order)}`.toLowerCase().includes(term))
    .slice(0, LIMIT);

  return (
    <div className="flex flex-col gap-3">
      <Search value={query} onChange={set_query} placeholder="Search by order number or customer" />
      {list.length ? (
        <div className="flex flex-col overflow-hidden rounded-2xl border border-border bg-background shadow-xs divide-y divide-border">
          {list.map((entry) => {
            const currency = entry.order.currency || base;
            const name = name_of(entry.order);
            return (
              <Row
                key={entry.order.id}
                title={`#${entry.order.order_number}${name ? ` · ${name}` : ""}`}
                detail={`${date(entry.order.created_at)} · ${money(Number(entry.order.total) || 0, currency)}`}
                label={label}
                value={money(amount(entry), currency)}
                onPick={() => onPick(entry.order.id)}
              />
            );
          })}
        </div>
      ) : (
        <Empty title={term ? "No matching orders" : empty.title} text={term ? "Try another order number or name." : empty.text} />
      )}
    </div>
  );
};

export const due = (entry: Entry) => entry.due > CENT;

export const refundable = (entry: Entry) => entry.refundable > CENT;

export const any = () => true;

export default Picker;
