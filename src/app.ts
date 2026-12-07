import type { StallExtension, UnifiedOrderType, UnifiedPaymentCollectionType } from "@use-stall/types";
import { host } from "@use-stall/extensions/host";
import { LOOK_UP } from "./look-up";
import { rates } from "./lib/data";
import { compact } from "./lib/money";
import { outstanding, sales, start_of_day } from "./lib/stats";

const { db, session } = host;

const today = async () =>
  sales(
    (await db.payments.where("created_at").above(start_of_day()).toArray()) as UnifiedPaymentCollectionType[],
    start_of_day(),
    session.location()?.id ?? "",
  );

const app: StallExtension = {
  pages: [
    { index: true, id: "home", ui: "home" },
    { index: false, id: "charge", ui: "charge" },
    { index: false, id: "pay", ui: "pay" },
    { index: false, id: "refund", ui: "refund" },
    { index: false, id: "note", ui: "note" },
    { index: false, id: "customer", ui: "customer" },
  ],
  lookup: LOOK_UP,
  handlers: {
    gross: async () => compact((await today()).gross, session.currency()),
    net: async () => compact((await today()).net, session.currency()),
    outstanding: async () => {
      const [orders, payments] = await Promise.all([db.orders.toArray(), db.payments.toArray()]);
      return outstanding(orders as UnifiedOrderType[], payments as UnifiedPaymentCollectionType[], rates());
    },
  },
};

export default app;
