import React from "react";
import { useNavigate } from "react-router-dom";
import { host } from "@use-stall/extensions/host";
import type { RuntimeProps } from "@use-stall/types";
import { FancyButton } from "@use-stall/ui";
import { toast } from "sonner";
import { StEdit } from "@use-stall/icons";
import NoteDialog from "../../components/note";
import { Actions, Back, Figure, Frame, Keypad, Pills, action } from "../../components/pad";
import { figure, input_of, money, number_of, round } from "../../lib/money";
import { message_of } from "../../lib/data";

const { pay, session } = host;

const QUICK = [100, 200, 300];

const Charge = ({ base_currency }: RuntimeProps) => {
  const navigate = useNavigate();
  const [value, set_value] = React.useState("");
  const [note, set_note] = React.useState("");
  const [noting, set_noting] = React.useState(false);
  const [busy, set_busy] = React.useState(false);
  const currency = session.active_currency() || base_currency;
  const amount = round(number_of(value));

  const charge = async () => {
    if (amount <= 0 || busy) return;
    set_busy(true);
    try {
      const result = await pay({ order_id: "", amount, currency, note, done: () => navigate(-1) });
      if (result.status === "completed") {
        set_value("");
        set_note("");
      }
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
        <button
          type="button"
          onClick={() => set_noting(true)}
          className="max-w-full flex items-center gap-1.5 text-sm text-foreground cursor-pointer"
        >
          <span className="max-w-32 truncate capitalize">{note || "Add note"}</span>
          <StEdit className="size-3.5 shrink-0" />
        </button>
        <Figure label="" segments={figure(value, currency)} />
        <Pills
          items={QUICK.map((item) => ({ label: money(item, currency), value: input_of(item), active: amount === item }))}
          onPick={set_value}
        />
      </section>
      <Keypad value={value} onChange={set_value} />
      <Actions>
        <FancyButton variant="primary" disabled={amount <= 0 || busy} onClick={charge} className={action}>
          Charge
        </FancyButton>
        <Back label="Cancel" disabled={busy} onClick={() => navigate(-1)} />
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

export default React.memo(Charge);
