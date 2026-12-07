import React from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { host } from "@use-stall/extensions/host";
import type { RuntimeProps } from "@use-stall/types";
import { FancyButton } from "@use-stall/ui";
import { toast } from "sonner";
import NoteDialog from "../../components/note";
import Pending from "../../components/pending";
import Shell from "../../components/shell";
import Picker, { due } from "../../components/picker";
import { Actions, Back, Figure, Frame, Keypad, Pills, action } from "../../components/pad";
import { is_closed, name_of } from "../../lib/ledger";
import { CENT, figure, input_of, money, number_of, round } from "../../lib/money";
import { message_of, useEntry } from "../../lib/data";

const { pay } = host;

const PayOrder = ({ base_currency }: RuntimeProps) => {
  const navigate = useNavigate();
  const [params, set_params] = useSearchParams();
  const id = params.get("id") ?? "";
  const entry = useEntry(id);
  const [value, set_value] = React.useState("");
  const [note, set_note] = React.useState("");
  const [noting, set_noting] = React.useState(false);
  const [busy, set_busy] = React.useState(false);
  const filled = React.useRef("");

  React.useEffect(() => {
    if (!entry || filled.current === entry.order.id) return;
    filled.current = entry.order.id;
    set_value(input_of(round(entry.due)));
  }, [entry]);

  if (!id)
    return (
      <Shell title="Pay for order" subtitle="Pick an order to collect payment" action={null} wide={false}>
        <Picker
          label="Due"
          amount={(item) => item.due}
          include={due}
          base={base_currency}
          empty={{ title: "No payable orders", text: "Orders with a balance left to pay show here." }}
          onPick={(next) => set_params({ id: next })}
        />
      </Shell>
    );

  if (!entry)
    return (
      <Shell title="Pay for order" subtitle="" action={null} wide={false}>
        {entry === null ? (
          <p className="text-sm text-muted-foreground text-center">Order not found.</p>
        ) : (
          <Pending text="Loading..." />
        )}
      </Shell>
    );

  const { order } = entry;
  const currency = order.currency || base_currency;
  const amount = round(number_of(value));
  const left = round(entry.due);
  const issue = is_closed(order)
    ? "This order can't take payments"
    : left <= CENT
      ? "Nothing is due on this order"
      : amount > left + CENT
        ? `You can take up to ${money(left, currency)}`
        : "";
  const half = round(left / 2);
  const pills = [left, ...(half >= 1 && half < left ? [half] : [])];
  const name = name_of(order);

  const submit = async () => {
    if (issue || amount <= 0 || busy) return;
    set_busy(true);
    try {
      const result = await pay({ order_id: order.id, amount, currency, note, done: () => navigate(-1) });
      if (result.status === "pending") toast.info("The payment is pending. It will update once it settles.");
    } catch (error) {
      toast.error(message_of(error, "Couldn't start the payment"));
    } finally {
      set_busy(false);
    }
  };

  return (
    <Frame>
      <section className="flex flex-col items-center gap-4">
        <Figure label={`#${order.order_number}${name ? ` · ${name}` : ""}`} segments={figure(value, currency)} />
        <Pills
          items={pills.map((item) => ({ label: money(item, currency), value: input_of(item), active: amount === item }))}
          onPick={set_value}
        />
        {issue ? (
          <span className="text-sm text-destructive text-center">{issue}</span>
        ) : (
          <button
            type="button"
            onClick={() => set_noting(true)}
            className="max-w-full truncate text-sm text-muted-foreground cursor-pointer transition-colors hover:text-foreground"
          >
            {note || "Add note"}
          </button>
        )}
      </section>
      <Keypad value={value} onChange={set_value} />
      <Actions>
        <FancyButton variant="primary" disabled={!!issue || amount <= 0 || busy} onClick={submit} className={action}>
          Take payment
        </FancyButton>
        <Back label="Back" disabled={busy} onClick={() => navigate(-1)} />
      </Actions>
      <NoteDialog
        open={noting}
        value={note}
        onClose={() => set_noting(false)}
        onSave={(text) => {
          set_note(text);
          set_noting(false);
        }}
      />
    </Frame>
  );
};

export default React.memo(PayOrder);
