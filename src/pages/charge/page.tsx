import React from "react";
import { useNavigate } from "react-router-dom";
import { host } from "@use-stall/extensions/host";
import type { RuntimeProps } from "@use-stall/types";
import { FancyButton, NumPad } from "@use-stall/ui";
import { StNoteEdit } from "@use-stall/icons";
import Shell from "../../components/shell";
import NoteDialog from "../../components/note";
import { cents_to_amount, money } from "../../lib/money";
import { message_of } from "../../lib/data";
import { toast } from "sonner";

const { pay, session } = host;

const MAX = 9;

const QUICK = [10, 20, 50, 100];

const Charge = ({ base_currency }: RuntimeProps) => {
  const navigate = useNavigate();
  const [digits, set_digits] = React.useState("");
  const [note, set_note] = React.useState("");
  const [noting, set_noting] = React.useState(false);
  const [busy, set_busy] = React.useState(false);
  const currency = session.active_currency() || base_currency;
  const amount = cents_to_amount(digits);

  const reset = () => {
    set_digits("");
    set_note("");
  };

  const charge = async () => {
    if (amount <= 0 || busy) return;
    set_busy(true);
    try {
      const result = await pay({ order_id: "", amount, currency, note, done: () => navigate(-1) });
      if (result.status === "completed") reset();
      if (result.status === "pending") toast.info("The payment is pending. It will update once it settles.");
    } catch (error) {
      toast.error(message_of(error, "Couldn't start the payment"));
    } finally {
      set_busy(false);
    }
  };

  const pen = (
    <button
      type="button"
      aria-label="Add note"
      onClick={() => set_noting(true)}
      className={`flex size-9 items-center justify-center rounded-full transition-colors ${note ? "bg-primary text-primary-foreground" : "bg-muted/70 hover:bg-muted"}`}
    >
      <StNoteEdit className="size-4" />
    </button>
  );

  return (
    <Shell title="Charge amount" subtitle="" action={pen} wide={false}>
      <section className="flex flex-col items-center gap-4 py-4">
        <p className="text-5xl font-semibold tabular-nums">{money(amount, currency)}</p>
        {note ? <p className="max-w-xs truncate text-sm text-muted-foreground">{note}</p> : null}
        <div className="flex flex-wrap justify-center gap-2">
          {QUICK.map((value) => (
            <button
              key={value}
              type="button"
              onClick={() => set_digits(String(value * 100))}
              className="h-8 rounded-full bg-muted/70 px-3 text-sm font-medium tabular-nums transition-colors hover:bg-muted"
            >
              {money(value, currency)}
            </button>
          ))}
        </div>
      </section>
      <div className="h-72">
        <NumPad value={digits} onChange={(next) => set_digits(next.replace(/^0+/, ""))} allowDot={false} length={MAX} hide_values />
      </div>
      <FancyButton variant="primary" className="h-12 w-full" disabled={amount <= 0 || busy} onClick={charge}>
        {busy ? "Opening payment..." : `Charge ${money(amount, currency)}`}
      </FancyButton>
      <NoteDialog
        open={noting}
        value={note}
        onClose={() => set_noting(false)}
        onSave={(value) => {
          set_note(value);
          set_noting(false);
        }}
      />
    </Shell>
  );
};

export default React.memo(Charge);
