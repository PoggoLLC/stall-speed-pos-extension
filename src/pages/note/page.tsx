import React from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { host } from "@use-stall/extensions/host";
import type { RuntimeProps } from "@use-stall/types";
import { FancyButton, Textarea } from "@use-stall/ui";
import { toast } from "sonner";
import Pending from "../../components/pending";
import Shell from "../../components/shell";
import Picker, { any } from "../../components/picker";
import { name_of } from "../../lib/ledger";
import { message_of, useEntry } from "../../lib/data";

const { orders } = host;

const Note = ({ base_currency }: RuntimeProps) => {
  const navigate = useNavigate();
  const [params, set_params] = useSearchParams();
  const id = params.get("id") ?? "";
  const entry = useEntry(id);
  const [text, set_text] = React.useState("");
  const [busy, set_busy] = React.useState(false);
  const filled = React.useRef("");

  React.useEffect(() => {
    if (!entry || filled.current === entry.order.id) return;
    filled.current = entry.order.id;
    set_text(entry.order.customer_note ?? "");
  }, [entry]);

  if (!id)
    return (
      <Shell title="Add note" subtitle="Pick an order to leave a note on." action={null} wide={false}>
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
      <Shell title="Add note" subtitle="" action={null} wide={false}>
        {entry === null ? <p className="text-sm text-muted-foreground">Order not found.</p> : <Pending text="Loading..." />}
      </Shell>
    );

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    if (busy) return;
    set_busy(true);
    try {
      await orders.update(entry.order.id, { customer_note: text.trim(), updated_at: new Date().toISOString() });
      toast.success("Note saved");
      navigate(-1);
    } catch (error) {
      toast.error(message_of(error, "Couldn't save the note"));
    } finally {
      set_busy(false);
    }
  };

  const changed = text.trim() !== (entry.order.customer_note ?? "").trim();

  return (
    <Shell title={`Order #${entry.order.order_number}`} subtitle={name_of(entry.order)} action={null} wide={false}>
      <form onSubmit={save} className="flex flex-col gap-4">
        <Textarea
          autoFocus
          value={text}
          maxLength={1000}
          onChange={(event) => set_text(event.target.value)}
          placeholder="e.g. Table 4, Invoice #123..."
          className="min-h-32"
        />
        <FancyButton type="submit" variant="primary" className="h-12 w-full" disabled={!changed || busy}>
          {busy ? "Saving..." : "Save note"}
        </FancyButton>
      </form>
    </Shell>
  );
};

export default React.memo(Note);
