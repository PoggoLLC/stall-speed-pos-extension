import type { UnifiedOrderType, UnifiedPaymentCollectionType } from "@use-stall/types";
import { base_of, entries, is_orderless, is_refund, is_sale, type Rates } from "./ledger";
import { CENT, round } from "./money";

export const start_of_day = (now = new Date()) => {
  const day = new Date(now);
  day.setHours(0, 0, 0, 0);
  return day.toISOString();
};

const today = (payment: UnifiedPaymentCollectionType, since: string, location: string) =>
  (payment.created_at ?? "") >= since && (!location || !payment.location || payment.location === location);

export const sales = (payments: UnifiedPaymentCollectionType[], since: string, location: string) => {
  const rows = payments.filter((payment) => today(payment, since, location));
  const gross = round(rows.filter(is_sale).reduce((sum, payment) => sum + base_of(payment), 0));
  const refunded = round(rows.filter(is_refund).reduce((sum, payment) => sum + base_of(payment), 0));
  return { gross, refunded, net: round(gross - refunded) };
};

export const outstanding = (
  orders: UnifiedOrderType[],
  payments: UnifiedPaymentCollectionType[],
  rates: Rates,
) => {
  const due = entries(orders, payments, rates).filter((entry) => entry.due > CENT).length;
  const pending = payments.filter(
    (payment) => payment.status === "pending" && (payment.type ?? "sale") === "sale" && is_orderless(payment),
  ).length;
  return due + pending;
};
