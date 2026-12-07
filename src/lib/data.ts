import { host } from "@use-stall/extensions/host";
import type { UnifiedOrderType, UnifiedPaymentCollectionType } from "@use-stall/types";
import { charges, entries, entry_of, ids_of, type Charge, type Entry, type Rates } from "./ledger";

const { db, session, useLiveQuery } = host;

export const rates = (): Rates => ({ base: session.currency(), rates: session.rates() });

export const useEntries = () =>
  useLiveQuery(
    async () => {
      const [orders, payments] = await Promise.all([
        db.orders.orderBy("created_at").reverse().limit(500).toArray(),
        db.payments.toArray(),
      ]);
      return entries(orders as UnifiedOrderType[], payments as UnifiedPaymentCollectionType[], rates());
    },
    [],
    [] as Entry[],
  );

export const useEntry = (id: string) =>
  useLiveQuery(
    async () => {
      if (!id) return null;
      const order = (await db.orders.get(id)) as UnifiedOrderType | undefined;
      if (!order) return null;
      const payments = await db.payments.where("order_id").anyOf(ids_of(order)).toArray();
      return entry_of(order, payments as UnifiedPaymentCollectionType[], rates());
    },
    [id],
  );

export const useCharges = () =>
  useLiveQuery(
    async () => charges((await db.payments.toArray()) as UnifiedPaymentCollectionType[]),
    [],
    [] as Charge[],
  );

export const message_of = (error: unknown, fallback: string) =>
  error instanceof Error && error.message ? error.message : fallback;
