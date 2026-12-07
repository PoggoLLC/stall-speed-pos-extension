# Speed POS

A point of sale for collecting payments quickly in person. Ideal for merchants who sell services or products that change from sale to sale, and don't need a product catalog. Built on `@use-stall/extensions`.

## What it does

- **Charge amount:** take a payment with no order. An optional note is saved on the payment.
- **Pay for order:** collect what's due on an order. The server settles the order when the payment syncs.
- **Refund:** refund an order by items (with restock) or by amount, or refund a charge that has no order.
- **Add customer:** attach an existing customer to an order, or create one with address suggestions.
- **Add note:** set the order's note (`customer_note`).

## Widgets

| Widget | Type | Opens |
|---|---|---|
| Charge amount | action | `/charge` |
| Refund | action | `/refund` |
| Gross sales today | value | — |
| Net sales today | value | — |
| Outstanding payments | value | `/pay` |

Gross and net are today's completed sales and refunds at the device's location, in the base currency. Outstanding counts orders with money due plus pending charges.

## Scopes

`orders:write`, `payments:write`, `refunds:write`, `customers:write`. Adding a note or a customer edits the order, so it needs `orders:write`.

## Online only

Refund quotes, refunding a charge and address suggestions need a connection. Charges, order payments with offline methods, notes and customers queue offline.

## Commands

```bash
bun install
bun run test
bun run dev
bun run check
bun run build
```
