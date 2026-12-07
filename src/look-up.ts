import type {
  ExtensionLookupAction,
  ExtensionLookupGroup,
  UnifiedOrderType,
  UnifiedPaymentCollectionType,
} from "@use-stall/types";
import { host } from "@use-stall/extensions/host";
import { charges, is_closed, is_orderless, is_sale, ledger, name_of } from "./lib/ledger";
import { rates } from "./lib/data";
import { CENT, date, money } from "./lib/money";

const { db, session } = host;

const BASE = "/extensions/speed-pos";

type Row = Record<string, any>;

const page = (path: string, query: string) => `${BASE}/${path}?${query}`;

const load = async () => {
  const [orders, payments] = await Promise.all([db.orders.toArray(), db.payments.toArray()]);
  return { orders: orders as UnifiedOrderType[], payments: payments as UnifiedPaymentCollectionType[] };
};

const orders = async () => {
  const { orders, payments } = await load();
  return ledger(orders, payments, rates()).map(({ order, due, refundable }) => ({
    ...order,
    customer_name: name_of(order),
    due,
    due_text: money(due, order.currency || session.currency()),
    refundable,
    closed: is_closed(order),
  }));
};

const providers = async () => {
  const methods = (await db.payment_methods.toArray()) as { provider?: { id?: string; logo?: string } }[];
  return new Map(methods.map((item) => [item.provider?.id ?? "", item.provider?.logo ?? ""]));
};

const payments = async () => {
  const [{ payments }, logos] = await Promise.all([load(), providers()]);
  const left = new Map(charges(payments).map((charge) => [charge.payment.id, charge.refundable]));
  return payments
    .filter((payment) => is_sale(payment) && is_orderless(payment))
    .map((payment) => ({
      id: payment.id,
      created_at: payment.created_at,
      title: payment.payment_method?.name || payment.payment_method?.type || "Payment",
      subtitle: date(payment.created_at),
      logo: payment.payment_method?.logo || logos.get(payment.provider_id ?? "") || "",
      left: money(left.get(payment.id) ?? 0, payment.amount?.currency || session.currency()),
      refundable: left.get(payment.id) ?? 0,
      target: `payment=${encodeURIComponent(payment.id)}`,
    }));
};

const refunds = async () => {
  const [list, paid] = await Promise.all([orders(), payments()]);
  return [
    ...list
      .filter((item) => item.refundable > CENT)
      .map((item) => ({
        id: item.id,
        created_at: item.created_at,
        title: `#${item.order_number}`,
        subtitle: item.customer_name,
        logo: "",
        left: money(item.refundable, item.currency || session.currency()),
        refundable: item.refundable,
        target: `order=${encodeURIComponent(item.id)}`,
      })),
    ...paid.filter((item) => item.refundable > CENT),
  ];
};

const go = (
  id: string,
  label: string,
  to: (item: Row) => string,
  when: (item: Row) => boolean,
): ExtensionLookupAction => ({
  id,
  label,
  close_on_complete: true,
  reopen_on_return: true,
  when,
  run: ({ item, helpers }) => {
    if (item?.id) helpers.navigate(to(item));
  },
});

const order_id = (item: Row) => `id=${encodeURIComponent(item.id)}`;

const PAY = go("pay", "Pay for order", (item) => page("pay", order_id(item)), (item) => !item.closed && item.due > CENT);

const CUSTOMER = go("customer", "Add customer", (item) => page("customer", order_id(item)), (item) => !item.closed);

const NOTE = go("note", "Add note", (item) => page("note", order_id(item)), () => true);

const CHARGE: ExtensionLookupAction = {
  id: "charge",
  label: "Charge amount",
  close_on_complete: true,
  always_show: true,
  run: ({ helpers }) => helpers.navigate(BASE),
};

const REFUND = go("refund", "Refund", (item) => page("refund", item.target), (item) => item.refundable > CENT);

const ORDER_KEYS: ExtensionLookupGroup["keys"] = {
  id: "id",
  image: "",
  fallback: "",
  title: { value: "#{{order_number}}", format: "string" },
  description: { value: "{{customer_name}}", format: "string" },
  right: { value: "{{status}}", format: "status" },
};

export const LOOK_UP: ExtensionLookupGroup[] = [
  {
    id: "due",
    title: "Outstanding",
    data_origin: "remote",
    source: "orders",
    fetch: async () => (await orders()).filter((item) => !item.closed && item.due > CENT),
    filters: [],
    sorting: { key: "created_at", order: "desc" },
    keys: { ...ORDER_KEYS, right: { value: "{{due_text}}", format: "string" } },
    actions: [PAY, CUSTOMER, NOTE, CHARGE],
  },
  {
    id: "refunds",
    title: "Refunds",
    data_origin: "remote",
    source: "orders",
    fetch: refunds,
    filters: [],
    sorting: { key: "created_at", order: "desc" },
    keys: {
      id: "id",
      image: "logo",
      fallback: "",
      title: { value: "{{title}}", format: "string" },
      description: { value: "{{subtitle}}", format: "string" },
      right: { value: "{{left}}", format: "string" },
    },
    actions: [REFUND, CHARGE],
  },
];
