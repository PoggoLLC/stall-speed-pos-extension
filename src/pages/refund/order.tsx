import React from "react";
import { useNavigate } from "react-router-dom";
import { host } from "@use-stall/extensions/host";
import type { RefundInput, RefundQuote } from "@use-stall/extensions";
import { FancyButton, Image, Input, Skeleton, Switch, Textarea } from "@use-stall/ui";
import { StAdd, StMinus, StPackage } from "@use-stall/icons";
import { toast } from "sonner";
import Pending from "../../components/pending";
import Shell from "../../components/shell";
import Tabs from "../../components/tabs";
import Field from "../../components/field";
import Summary, { Placeholder, line } from "../../components/summary";
import { message_of, useEntry } from "../../lib/data";
import { money, number_of } from "../../lib/money";

const { refunds } = host;

type Mode = "line_items" | "amount";

const MODES: { id: Mode; label: string; text: string }[] = [
  {
    id: "line_items",
    label: "Items",
    text: "Pick the items being returned. Each is refunded at the price it sold for, and you can put them back in stock.",
  },
  { id: "amount", label: "Amount", text: "Refund a set amount without picking items. Stock is not changed." },
];

const Stepper = ({ value, max, onChange }: { value: number; max: number; onChange: (value: number) => void }) => (
  <div className="flex shrink-0 items-center gap-2">
    <FancyButton
      variant="ghost"
      size="icon"
      aria-label="Less"
      type="button"
      disabled={value <= 0}
      onClick={() => onChange(value - 1)}
      className="size-8 rounded-full bg-muted hover:bg-accent disabled:opacity-40"
    >
      <StMinus className="size-3.5" />
    </FancyButton>
    <span className="w-6 text-center text-sm tabular-nums">{value}</span>
    <FancyButton
      variant="ghost"
      size="icon"
      aria-label="More"
      type="button"
      disabled={value >= max}
      onClick={() => onChange(value + 1)}
      className="size-8 rounded-full bg-muted hover:bg-accent disabled:opacity-40"
    >
      <StAdd className="size-3.5" />
    </FancyButton>
  </div>
);

const Thumb = ({ src, alt }: { src: string; alt: string }) =>
  src ? (
    <Image src={src} alt={alt} className="size-9 border border-border ring-0 ring-offset-0 shadow-none" />
  ) : (
    <span className="size-9 shrink-0 flex items-center justify-center rounded-md border border-border bg-muted text-muted-foreground">
      <StPackage className="size-4" />
    </span>
  );

const Lines = () => (
  <React.Fragment>
    {[0, 1].map((index) => (
      <div key={index} className="flex items-center gap-3 py-2">
        <Skeleton className="size-9 shrink-0 rounded-md" />
        <div className="flex flex-1 flex-col gap-1.5">
          <Skeleton className="h-3.5 w-28 rounded-sm" />
          <Skeleton className="h-3 w-20 rounded-sm" />
        </div>
        <Skeleton className="size-8 rounded-full" />
        <Skeleton className="h-3.5 w-6 rounded-sm" />
        <Skeleton className="size-8 rounded-full" />
      </div>
    ))}
  </React.Fragment>
);

const OrderRefund = ({ id, base }: { id: string; base: string }) => {
  const navigate = useNavigate();
  const entry = useEntry(id);
  const [mode, set_mode] = React.useState<Mode>("line_items");
  const [quantities, set_quantities] = React.useState<Record<string, number>>({});
  const [restock, set_restock] = React.useState(true);
  const [amount, set_amount] = React.useState("");
  const [reason, set_reason] = React.useState("");
  const [quote, set_quote] = React.useState<RefundQuote | null>(null);
  const [error, set_error] = React.useState("");
  const [busy, set_busy] = React.useState(false);

  const input = React.useMemo<RefundInput>(
    () => ({
      order_id: id,
      refund_type: mode,
      reason: reason.trim() || "Refund",
      amount: mode === "amount" ? number_of(amount) : 0,
      line_items:
        mode === "line_items"
          ? Object.entries(quantities)
              .filter(([, quantity]) => quantity > 0)
              .map(([line_id, quantity]) => ({ id: line_id, quantity, restock }))
          : [],
    }),
    [id, mode, reason, amount, quantities, restock],
  );

  React.useEffect(() => {
    let live = true;
    const timer = setTimeout(() => {
      refunds
        .quote(input)
        .then((next) => {
          if (!live) return;
          set_quote(next);
          set_error("");
        })
        .catch((reason: unknown) => live && set_error(message_of(reason, "Refunds need a connection")));
    }, 300);
    return () => {
      live = false;
      clearTimeout(timer);
    };
  }, [input]);

  if (!entry)
    return (
      <Shell title="Refund" action={null} wide={false}>
        {entry === null ? <p className="text-sm text-muted-foreground">Order not found.</p> : <Pending text="Loading..." />}
      </Shell>
    );

  const currency = quote?.currency || entry.order.currency || base;
  const thumbs = new Map((entry.order.line_items ?? []).map((item) => [item.id, item.thumbnail]));
  const issue = quote?.issues[0] ?? "";
  const picked = mode === "amount" ? number_of(amount) > 0 : input.line_items?.length;
  const ready = !!quote && !issue && !!reason.trim() && !!picked && (quote?.amount ?? 0) > 0;

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!ready || busy) return;
    set_busy(true);
    try {
      await refunds.create({ ...input, reason: reason.trim() });
      toast.success(`Refund of ${money(quote?.amount ?? 0, currency)} recorded`);
      navigate(-1);
    } catch (reason) {
      set_error(message_of(reason, "Couldn't refund this order"));
    } finally {
      set_busy(false);
    }
  };

  return (
    <Shell title={`Order #${entry.order.order_number}`} action={null} wide={false}>
      <form onSubmit={submit} className="flex flex-col gap-4">
        <Tabs value={mode} options={MODES} onChange={set_mode} />
        <p className="text-xs text-muted-foreground">{MODES.find((item) => item.id === mode)?.text}</p>

        {mode === "line_items" ? (
          <div className="my-2 flex flex-col gap-1">
            {!quote && !error ? <Lines /> : null}
            {(quote?.lines ?? []).map((item) => (
              <div key={item.id} className="flex items-center gap-3 py-2">
                <Thumb src={thumbs.get(item.id) ?? ""} alt={item.name} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium">{item.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {money(item.unit, currency)} · {item.available > 0 ? `${item.available} left` : "All refunded"}
                  </p>
                </div>
                <Stepper
                  value={quantities[item.id] ?? 0}
                  max={item.available}
                  onChange={(value) => set_quantities((current) => ({ ...current, [item.id]: value }))}
                />
              </div>
            ))}
            <label className="mt-5 flex items-center justify-between gap-3 rounded-10 border border-border bg-background shadow-xs px-4 py-3">
              <span>
                <span className="block text-sm font-medium">Restock items</span>
                <span className="block text-xs text-muted-foreground">
                  Return the refunded items to inventory at this order's location.
                </span>
              </span>
              <Switch checked={restock} onCheckedChange={set_restock} />
            </label>
          </div>
        ) : (
          <Field label="Amount" required hint="">
            <Input
              value={amount}
              inputMode="decimal"
              onChange={(event) => set_amount(event.target.value)}
              placeholder={quote ? quote.refundable.toFixed(2) : "0.00"}
              className="h-11 rounded-10"
            />
          </Field>
        )}

        <Field label="Reason" required hint="">
          <Textarea
            value={reason}
            maxLength={500}
            onChange={(event) => set_reason(event.target.value)}
            placeholder="Why is this order being refunded?"
            className="min-h-20"
          />
        </Field>

        {quote && quote.allocations.length > 0 ? (
          <div className="flex flex-col gap-2">
            <p className="text-xs font-medium text-muted-foreground">Refund to</p>
            {quote.allocations.map((allocation) => (
              <div key={allocation.payment_id} className="flex items-center justify-between gap-3 rounded-10 border border-border bg-background shadow-xs px-4 py-3 text-sm">
                <span className="truncate">
                  {allocation.route === "provider"
                    ? `Refunds to ${allocation.name}`
                    : `Pay back with ${quote.tenders.find((tender) => tender.id === allocation.tender_id)?.title ?? "cash"}`}
                </span>
                <span className="shrink-0 tabular-nums">{money(allocation.amount, currency)}</span>
              </div>
            ))}
          </div>
        ) : null}

        {quote ? (
          <Summary
            lines={[
              line("Paid", money(quote.paid, currency)),
              line("Already refunded", money(quote.refunded, currency)),
              line("Refunding now", money(quote.amount, currency), true),
              line("Left to refund", money(Math.max(quote.refundable - quote.amount, 0), currency)),
            ]}
          />
        ) : error ? null : (
          <Placeholder rows={4} />
        )}

        {error || (issue && picked) ? <p className="text-sm text-destructive">{error || issue}</p> : null}

        <FancyButton type="submit" variant="primary" className="h-12 w-full font-medium" loading={busy} disabled={!ready || busy}>
          Refund
        </FancyButton>
      </form>
    </Shell>
  );
};

export default OrderRefund;
