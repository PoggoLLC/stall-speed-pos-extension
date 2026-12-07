import type { UnifiedOrderType, UnifiedPaymentCollectionType } from "@use-stall/types";
import { CENT, number_of, round } from "./money";

export const ORDERLESS = ["", "charge-amount"];

const CLOSED = ["refunded", "cancelled", "failed", "trash"];
const DEAD = ["failed", "cancelled"];

export type Entry = {
  order: UnifiedOrderType;
  paid: number;
  refunded: number;
  due: number;
  refundable: number;
};

export type Rates = { base: string; rates: Record<string, number> };

export const rate_of = (currency: string, { base, rates }: Rates) =>
  !currency || currency === base ? 1 : (rates[currency] ?? 1);

export const base_of = (payment: UnifiedPaymentCollectionType) =>
  Math.abs(number_of(payment.amount?.value)) / (number_of(payment.amount?.rate) || 1);

const value_in = (payment: UnifiedPaymentCollectionType, currency: string, rates: Rates) => {
  const value = Math.abs(number_of(payment.amount?.value));
  if (payment.amount?.currency === currency) return value;
  return base_of(payment) * rate_of(currency, rates);
};

export const is_closed = (order: UnifiedOrderType) => CLOSED.includes(order.status);

export const is_sale = (payment: UnifiedPaymentCollectionType) =>
  payment.status === "completed" && (payment.type ?? "sale") === "sale";

export const is_refund = (payment: UnifiedPaymentCollectionType) =>
  payment.type === "refund" && !DEAD.includes(payment.status);

export const is_orderless = (payment: UnifiedPaymentCollectionType) =>
  ORDERLESS.includes(payment.order_id ?? "");

export const ids_of = (order: UnifiedOrderType) =>
  [...new Set([order.id, order.metadata?.stall_offline_id ?? ""])].filter(Boolean);

export const entry_of = (
  order: UnifiedOrderType,
  payments: UnifiedPaymentCollectionType[],
  rates: Rates,
): Entry => {
  const total = number_of(order.total);
  const sum = (match: (payment: UnifiedPaymentCollectionType) => boolean) =>
    round(payments.filter(match).reduce((acc, payment) => acc + value_in(payment, order.currency, rates), 0));
  const noted = (Array.isArray(order.refunds) ? order.refunds : []).reduce(
    (acc, refund) => acc + number_of(refund.amount),
    0,
  );
  const paid = Math.max(
    sum(is_sale),
    number_of(order.payment?.total_amount),
    order.payment?.status === "paid" ? total : 0,
  );
  const refunded = Math.max(sum(is_refund), round(noted));
  return {
    order,
    paid,
    refunded,
    due: round(Math.max(total - paid, 0)),
    refundable: round(Math.max(paid - refunded, 0)),
  };
};

export const ledger = (
  orders: UnifiedOrderType[],
  payments: UnifiedPaymentCollectionType[],
  rates: Rates,
): Entry[] => {
  const by = new Map<string, UnifiedPaymentCollectionType[]>();
  for (const payment of payments) {
    if (!payment.order_id || is_orderless(payment)) continue;
    by.set(payment.order_id, [...(by.get(payment.order_id) ?? []), payment]);
  }
  return orders.map((order) => entry_of(order, ids_of(order).flatMap((id) => by.get(id) ?? []), rates));
};

export const entries = (
  orders: UnifiedOrderType[],
  payments: UnifiedPaymentCollectionType[],
  rates: Rates,
) => ledger(orders.filter((order) => !is_closed(order)), payments, rates);

export type Charge = { payment: UnifiedPaymentCollectionType; refunded: number; refundable: number };

export const charges = (payments: UnifiedPaymentCollectionType[]): Charge[] => {
  const refunds = new Map<string, number>();
  for (const payment of payments) {
    const parent = payment.parent_id ?? "";
    if (parent && is_refund(payment))
      refunds.set(parent, (refunds.get(parent) ?? 0) + Math.abs(number_of(payment.amount?.value)));
  }
  return payments
    .filter((payment) => is_sale(payment) && is_orderless(payment))
    .map((payment) => {
      const refunded = round(refunds.get(payment.id) ?? 0);
      return {
        payment,
        refunded,
        refundable: round(Math.max(Math.abs(number_of(payment.amount?.value)) - refunded, 0)),
      };
    });
};

export const name_of = (order: UnifiedOrderType) =>
  [order.billing?.first_name, order.billing?.last_name].filter(Boolean).join(" ").trim() ||
  order.billing?.company ||
  "";
