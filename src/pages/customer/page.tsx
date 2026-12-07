import React from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { host } from "@use-stall/extensions/host";
import type { RuntimeProps, UnifiedCustomerType } from "@use-stall/types";
import { StUserAdd } from "@use-stall/icons";
import { toast } from "sonner";
import Pending from "../../components/pending";
import Shell from "../../components/shell";
import Picker, { any } from "../../components/picker";
import Empty from "../../components/empty";
import Row from "../../components/row";
import Search from "../../components/search";
import { name_of } from "../../lib/ledger";
import { message_of, useEntry } from "../../lib/data";
import { billing_of, customer_of, display, matches, type Draft } from "../../lib/customers";
import Create from "./create";

const { customers, db, offline_id, orders, session, useLiveQuery } = host;

const LIMIT = 50;

const Customer = ({ base_currency }: RuntimeProps) => {
  const navigate = useNavigate();
  const [params, set_params] = useSearchParams();
  const id = params.get("id") ?? "";
  const entry = useEntry(id);
  const [query, set_query] = React.useState("");
  const [creating, set_creating] = React.useState(false);
  const [busy, set_busy] = React.useState(false);
  const term = query.trim().toLowerCase();

  React.useEffect(() => {
    set_creating(false);
    set_query("");
  }, [id]);
  const list = useLiveQuery(
    async () => {
      const rows = (await db.customers.toArray()) as UnifiedCustomerType[];
      return rows.filter((row) => !row.deleted_at && matches(row, term)).slice(0, LIMIT);
    },
    [term],
    [] as UnifiedCustomerType[],
  );

  if (!id)
    return (
      <Shell title="Add customer" subtitle="Pick an order to add a customer to." action={null} wide={false}>
        <Picker
          label="Total"
          amount={(item) => Number(item.order.total) || 0}
          include={any}
          base={base_currency}
          empty={{ title: "No orders", text: "Open and recent orders show here." }}
          onPick={(value) => set_params({ id: value })}
        />
      </Shell>
    );

  if (!entry)
    return (
      <Shell title="Add customer" subtitle="" action={null} wide={false}>
        {entry === null ? <p className="text-sm text-muted-foreground">Order not found.</p> : <Pending text="Loading..." />}
      </Shell>
    );

  const { order } = entry;

  const assign = async (customer: UnifiedCustomerType) => {
    await orders.update(order.id, {
      customer_id: customer.id,
      billing: billing_of(customer),
      updated_at: new Date().toISOString(),
    });
    toast.success(`${display(customer)} added to order #${order.order_number}`);
    navigate(-1);
  };

  const run = async (work: () => Promise<void>, fallback: string) => {
    if (busy) return;
    set_busy(true);
    try {
      await work();
    } catch (error) {
      toast.error(message_of(error, fallback));
    } finally {
      set_busy(false);
    }
  };

  const create = (draft: Draft) =>
    run(async () => {
      const created = (await customers.create(
        customer_of(draft, offline_id(), new Date().toISOString()),
      )) as UnifiedCustomerType;
      await assign(created);
    }, "Couldn't add the customer");

  const country = /^[A-Za-z]{2}$/.test(session.location()?.country ?? "") ? String(session.location()?.country) : "";
  const current = name_of(order);
  const title = `Order #${order.order_number}`;

  if (creating)
    return (
      <Shell title="New customer" subtitle={title} action={null} wide={false}>
        <Create busy={busy} country={country} onSave={create} onCancel={() => set_creating(false)} />
      </Shell>
    );

  return (
    <Shell title={title} subtitle={current ? `Customer: ${current}` : "No customer yet"} action={null} wide={false}>
      <Search value={query} onChange={set_query} placeholder="Search customers by name, email or phone" />
      <button
        type="button"
        onClick={() => set_creating(true)}
        className="flex items-center gap-3 rounded-2xl border border-border bg-background shadow-xs px-4 py-3 text-left text-sm font-medium cursor-pointer transition-colors hover:bg-muted"
      >
        <StUserAdd className="size-5 text-muted-foreground" />
        Create customer
      </button>
      {list.length ? (
        <div className="flex flex-col overflow-hidden rounded-2xl border border-border bg-background shadow-xs divide-y divide-border">
          {list.map((customer) => (
            <Row
              key={customer.id}
              title={display(customer)}
              detail={[customer.email, customer.phone].filter(Boolean).join(" · ")}
              label=""
              value={customer.id === order.customer_id ? "On order" : ""}
              onPick={() => run(() => assign(customer), "Couldn't add the customer")}
            />
          ))}
        </div>
      ) : (
        <Empty title={term ? "No matching customers" : "No customers yet"} text="Create a customer to add them to this order." />
      )}
    </Shell>
  );
};

export default React.memo(Customer);
