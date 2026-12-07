import type { ExtensionLookupAction, ExtensionLookupGroup } from "@use-stall/types";

const page = (path: string, id = "") => `/extensions/speed-pos/${path}${id ? `?${path === "refund" ? "order" : "id"}=${encodeURIComponent(id)}` : ""}`;

const action = (id: string, label: string, path: string): ExtensionLookupAction => ({
  id,
  label,
  close_on_complete: true,
  reopen_on_return: true,
  run: ({ item, helpers }) => {
    if (!item?.id) return;
    helpers.navigate(page(path, String(item.id)));
  },
});

export const LOOK_UP: ExtensionLookupGroup[] = [
  {
    id: "orders",
    title: "Orders",
    data_origin: "local",
    source: "orders",
    filters: [],
    sorting: { key: "created_at", order: "desc" },
    keys: {
      id: "id",
      image: "",
      fallback: "./icons/orders.png",
      title: { value: "#{{order_number}}", format: "string" },
      description: { value: "{{created_at}}", format: "date" },
      right: { value: "{{status}}", format: "status" },
    },
    actions: [
      action("pay", "Pay for order", "pay"),
      action("refund", "Refund", "refund"),
      action("customer", "Add customer", "customer"),
      action("note", "Add note", "note"),
      {
        id: "charge",
        label: "Charge amount",
        close_on_complete: true,
        always_show: true,
        run: ({ helpers }) => helpers.navigate(page("charge")),
      },
    ],
  },
];
