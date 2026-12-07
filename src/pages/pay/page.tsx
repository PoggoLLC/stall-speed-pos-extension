import React from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { host } from "@use-stall/extensions/host";
import type { RuntimeProps } from "@use-stall/types";
import { FancyButton, Input, Textarea } from "@use-stall/ui";
import { toast } from "sonner";
import Pending from "../../components/pending";
import Shell from "../../components/shell";
import Picker, { due } from "../../components/picker";
import Field from "../../components/field";
import Summary, { line } from "../../components/summary";
import { is_closed, name_of } from "../../lib/ledger";
import { CENT, money, number_of, round } from "../../lib/money";
import { message_of, useEntry } from "../../lib/data";

const { pay } = host;

const PayOrder = ({ base_currency }: RuntimeProps) => {
  const navigate = useNavigate();
  const [params, set_params] = useSearchParams();
  const id = params.get("id") ?? "";
  const entry = useEntry(id);
  const [amount, set_amount] = React.useState("");
  const [note, set_note] = React.useState("");
  const [busy, set_busy] = React.useState(false);
  const filled = React.useRef("");

  React.useEffect(() => {
    if (!entry || filled.current === entry.order.id) return;
    filled.current = entry.order.id;
    set_amount(entry.due.toFixed(2));
  }, [entry]);

  if (!id)
    return (
      <Shell title="Pay for order" subtitle="Pick an order to collect payment." action={null} wide={false}>
        <Picker
          label="Due"
          amount={(item) => item.due}
          include={due}
          base={base_currency}
          empty={{ title: "No payable orders", text: "Orders with a balance left to pay show here." }}
          onPick={(value) => set_params({ id: value })}
        />
      </Shell>
    );

  if (!entry)
    return (
      <Shell title="Pay for order" subtitle="" action={null} wide={false}>
        {entry === null ? <p className="text-sm text-muted-foreground">Order not found.</p> : <Pending text="Loading..." />}
      </Shell>
    );

  const { order } = entry;
  const currency = order.currency || base_currency;
  const value = round(number_of(amount));
  const issue = is_closed(order)
    ? "This order can't take payments"
    : entry.due <= CENT
      ? "Nothing is due on this order"
      : value <= 0
        ? "Enter an amount"
        : value > entry.due + CENT
          ? `You can take up to ${money(entry.due, currency)}`
          : "";

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (issue || busy) return;
    set_busy(true);
    try {
      const result = await pay({
        order_id: order.id,
        amount: value,
        currency,
        note: note.trim(),
        done: () => navigate(-1),
      });
      if (result.status === "pending") toast.info("The payment is pending. It will update once it settles.");
    } catch (error) {
      toast.error(message_of(error, "Couldn't start the payment"));
    } finally {
      set_busy(false);
    }
  };

  const name = name_of(order);

  return (
    <Shell title={`Order #${order.order_number}`} subtitle={name} action={null} wide={false}>
      <Summary
        lines={[
          line("Total", money(number_of(order.total), currency)),
          line("Paid", money(entry.paid, currency)),
          line("Due", money(entry.due, currency), true),
        ]}
      />
      <form onSubmit={submit} className="flex flex-col gap-4">
        <Field label="Amount" required hint="">
          <Input value={amount} inputMode="decimal" onChange={(event) => set_amount(event.target.value)} className="h-11 rounded-xl" />
        </Field>
        <Field label="Note" required={false} hint="Saved on the payment.">
          <Textarea
            value={note}
            maxLength={500}
            onChange={(event) => set_note(event.target.value)}
            placeholder="e.g. Deposit, Invoice #123..."
            className="min-h-20"
          />
        </Field>
        {issue && amount ? <p className="text-sm text-destructive">{issue}</p> : null}
        <FancyButton type="submit" variant="primary" className="h-12 w-full" disabled={!!issue || busy}>
          {busy ? "Opening payment..." : `Take ${money(value, currency)}`}
        </FancyButton>
      </form>
    </Shell>
  );
};

export default React.memo(PayOrder);
