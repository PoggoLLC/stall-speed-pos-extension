import { describe, expect, test } from "bun:test";
import type { UnifiedCustomerType, UnifiedOrderType, UnifiedPaymentCollectionType } from "@use-stall/types";
import { charges, entries, entry_of, is_orderless } from "../src/lib/ledger";
import { outstanding, sales, start_of_day } from "../src/lib/stats";
import { billing_of, customer_of, fill, problem, BLANK } from "../src/lib/customers";
import { compact, figure, key, money } from "../src/lib/money";

const RATES = { base: "USD", rates: { USD: 1, ZAR: 20 } };
const NOW = "2026-12-06T12:00:00.000Z";

const order = (id: string, total: number, status = "processing", extra: Partial<UnifiedOrderType> = {}) =>
  ({
    id,
    order_number: id,
    status,
    currency: "USD",
    total,
    refunds: [],
    payment: { total_amount: 0, status: "pending" },
    metadata: { stall_offline_id: "" },
    billing: { first_name: "", last_name: "", company: "" },
    created_at: NOW,
    ...extra,
  }) as unknown as UnifiedOrderType;

const payment = (
  id: string,
  order_id: string,
  value: number,
  extra: Partial<UnifiedPaymentCollectionType> = {},
) =>
  ({
    id,
    order_id,
    parent_id: "",
    type: "sale",
    status: "completed",
    amount: { value, currency: "USD", base_currency: "USD", rate: 1 },
    location: "loc",
    created_at: NOW,
    ...extra,
  }) as unknown as UnifiedPaymentCollectionType;

describe("ledger", () => {
  test("works out paid, due and refundable per order", () => {
    const entry = entry_of(order("o1", 30), [payment("p1", "o1", 10), payment("r1", "o1", 4, { type: "refund" })], RATES);
    expect(entry).toMatchObject({ paid: 10, refunded: 4, due: 20, refundable: 6 });
  });

  test("converts payments taken in another currency", () => {
    const zar = payment("p1", "o1", 200, { amount: { value: 200, currency: "ZAR", base_currency: "USD", rate: 20 } as never });
    expect(entry_of(order("o1", 30), [zar], RATES).paid).toBe(10);
  });

  test("skips closed orders and charges without an order", () => {
    const rows = entries(
      [order("o1", 10), order("o2", 10, "cancelled")],
      [payment("p1", "o1", 5), payment("c1", "charge-amount", 99)],
      RATES,
    );
    expect(rows.map((row) => row.order.id)).toEqual(["o1"]);
    expect(rows[0]!.due).toBe(5);
  });

  test("finds refundable charges and nets their refunds", () => {
    const list = charges([
      payment("c1", "charge-amount", 25),
      payment("c2", "", 10),
      payment("r1", "charge-amount", 5, { type: "refund", parent_id: "c1" }),
      payment("p1", "o1", 40),
    ]);
    expect(list.map((row) => [row.payment.id, row.refundable])).toEqual([
      ["c1", 20],
      ["c2", 10],
    ]);
    expect(is_orderless(payment("x", "charge-amount", 1))).toBe(true);
  });
});

describe("stats", () => {
  const since = "2026-12-06T00:00:00.000Z";

  test("adds up today's gross and net in the base currency", () => {
    const rows = [
      payment("p1", "o1", 10),
      payment("p2", "charge-amount", 400, { amount: { value: 400, currency: "ZAR", base_currency: "USD", rate: 20 } as never }),
      payment("r1", "o1", 5, { type: "refund" }),
      payment("p3", "o1", 50, { created_at: "2026-12-05T10:00:00.000Z" }),
      payment("p4", "o1", 50, { status: "failed" }),
      payment("p5", "o1", 50, { location: "elsewhere" }),
    ];
    expect(sales(rows, since, "loc")).toEqual({ gross: 30, refunded: 5, net: 25 });
  });

  test("counts orders with money due and pending charges", () => {
    const orders = [order("o1", 10), order("o2", 10), order("o3", 10, "completed", { payment: { total_amount: 10, status: "paid" } as never })];
    const payments = [payment("p1", "o2", 10), payment("c1", "charge-amount", 5, { status: "pending" })];
    expect(outstanding(orders, payments, RATES)).toBe(2);
  });

  test("starts the day at local midnight", () => {
    const start = new Date(start_of_day(new Date(2026, 11, 6, 15, 30)));
    expect([start.getHours(), start.getMinutes(), start.getDate()]).toEqual([0, 0, 6]);
  });
});

describe("customers", () => {
  test("builds a customer with the same billing and shipping address", () => {
    const customer = customer_of({ ...BLANK, first_name: " Amy ", email: "amy@example.com", country_code: "za" }, "c1", NOW);
    expect(customer.first_name).toBe("Amy");
    expect(customer.billing_address).toEqual(customer.shipping_address);
    expect(customer.billing_address.country_code).toBe("ZA");
    expect(customer.metadata.stall_offline_id).toBe("c1");
  });

  test("fills the address from a place", () => {
    const place = { id: "1", name: "1 Long St", detail: "", address_1: "1 Long St", city: "Cape Town", province: "WC", postal_code: "8001", country_code: "ZA" };
    expect(fill(BLANK, place)).toMatchObject({ address_1: "1 Long St", city: "Cape Town", postal_code: "8001" });
  });

  test("needs a name or company and a valid email", () => {
    expect(problem(BLANK)).toBe("Enter a name or company");
    expect(problem({ ...BLANK, company: "Acme", email: "nope" })).toBe("Enter a valid email");
    expect(problem({ ...BLANK, first_name: "Amy" })).toBe("");
  });

  test("uses the customer's name when the billing address has none", () => {
    const customer = { first_name: "Ben", last_name: "K", company_name: "", billing_address: { first_name: "", last_name: "", company: "" } } as unknown as UnifiedCustomerType;
    expect(billing_of(customer)).toMatchObject({ first_name: "Ben", last_name: "K" });
  });
});

describe("money", () => {
  test("keypad input keeps two decimals and one dot", () => {
    const typed = (keys: string[]) => keys.reduce(key, "");
    expect(typed(["1", "2", ".", "5", "0", "9"])).toBe("12.50");
    expect(typed([".", ".", "5"])).toBe("0.5");
    expect(typed(["0", "7"])).toBe("7");
  });

  test("formats like Flex regardless of browser locale", () => {
    expect(money(1234.5, "ZAR")).toMatch(/^R\s1,234\.50$/);
    expect(money(10, "USD")).toBe("$10.00");
    expect(figure("12.5", "USD").map((part) => part.text).join("")).toBe("$12.50");
  });

  test("formats compact amounts short enough for a widget", () => {
    expect(compact(1234567, "USD").length).toBeLessThanOrEqual(16);
  });
});
