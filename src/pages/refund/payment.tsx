import React from "react";
import { useNavigate } from "react-router-dom";
import { host } from "@use-stall/extensions/host";
import type { PaymentRefundQuote } from "@use-stall/extensions";
import type { UnifiedPaymentCollectionType } from "@use-stall/types";
import { FancyButton, Input, Textarea } from "@use-stall/ui";
import { toast } from "sonner";
import Pending from "../../components/pending";
import Shell from "../../components/shell";
import Field from "../../components/field";
import Summary, { line } from "../../components/summary";
import { message_of } from "../../lib/data";
import { CENT, date, money, number_of, round } from "../../lib/money";

const { db, refunds, useLiveQuery } = host;

const PaymentRefund = ({ id }: { id: string }) => {
  const navigate = useNavigate();
  const payment = useLiveQuery(
    async () => ((await db.payments.get(id)) as UnifiedPaymentCollectionType | undefined) ?? null,
    [id],
  );
  const [quote, set_quote] = React.useState<PaymentRefundQuote | null>(null);
  const [amount, set_amount] = React.useState("");
  const [reason, set_reason] = React.useState("");
  const [tender, set_tender] = React.useState("");
  const [error, set_error] = React.useState("");
  const [busy, set_busy] = React.useState(false);

  React.useEffect(() => {
    let live = true;
    refunds.payment
      .quote(id)
      .then((next) => {
        if (!live) return;
        set_quote(next);
        set_amount(next.refundable.toFixed(2));
        set_tender(next.tender_id);
      })
      .catch((reason: unknown) => live && set_error(message_of(reason, "Refunds need a connection")));
    return () => {
      live = false;
    };
  }, [id]);

  if (payment === undefined) return <Pending text="Loading..." />;

  const currency = quote?.currency || payment?.amount?.currency || "";
  const value = round(number_of(amount));
  const issue = !quote
    ? ""
    : quote.refundable <= CENT
      ? "This payment has already been refunded"
      : value <= 0
        ? "Enter an amount to refund"
        : value > quote.refundable + CENT
          ? `You can refund up to ${money(quote.refundable, currency)} on this payment`
          : "";
  const ready = !!quote && !issue && !!reason.trim() && (quote.route === "provider" || !!tender);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!ready || busy) return;
    set_busy(true);
    try {
      await refunds.payment.create(id, { amount: value, reason: reason.trim(), tender_id: tender });
      toast.success(`Refund of ${money(value, currency)} recorded`);
      navigate(-1);
    } catch (reason) {
      set_error(message_of(reason, "Couldn't refund this payment"));
    } finally {
      set_busy(false);
    }
  };

  const subtitle = payment
    ? `${payment.payment_method?.name ?? "Payment"} · ${date(payment.created_at)}`
    : "";

  return (
    <Shell title="Refund charge" subtitle={subtitle} action={null} wide={false}>
      <p className="text-sm text-muted-foreground">
        Refund part or all of this charge. The money goes back the way it was paid, or by hand if the method can't refund.
      </p>
      <form onSubmit={submit} className="flex flex-col gap-4">
        <Field label="Amount" required hint="">
          <Input value={amount} inputMode="decimal" onChange={(event) => set_amount(event.target.value)} className="h-11 rounded-xl" />
        </Field>
        <Field label="Reason" required hint="">
          <Textarea
            value={reason}
            maxLength={500}
            onChange={(event) => set_reason(event.target.value)}
            placeholder="Why is this payment being refunded?"
            className="min-h-20"
          />
        </Field>
        {quote && quote.route === "manual" ? (
          <div className="flex flex-col gap-2">
            <p className="text-xs font-medium text-muted-foreground">Pay back with</p>
            <div className="flex flex-wrap gap-2">
              {quote.tenders.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => set_tender(item.id)}
                  className={`h-9 rounded-full px-4 text-sm font-medium ${tender === item.id ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}
                >
                  {item.title}
                </button>
              ))}
            </div>
          </div>
        ) : null}
        {quote ? (
          <Summary
            lines={[
              line("Paid", money(quote.paid, currency)),
              line("Already refunded", money(quote.refunded, currency)),
              line("Refunding now", money(value, currency), true),
            ]}
          />
        ) : null}
        {error || issue ? <p className="text-sm text-destructive">{error || issue}</p> : null}
        <FancyButton type="submit" variant="primary" className="h-12 w-full" disabled={!ready || busy}>
          {busy ? "Refunding..." : `Refund ${money(value, currency)}`}
        </FancyButton>
      </form>
    </Shell>
  );
};

export default PaymentRefund;
