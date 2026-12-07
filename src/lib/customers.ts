import type { UnifiedCustomerAddressType, UnifiedCustomerType } from "@use-stall/types";
import type { Place } from "@use-stall/extensions";

export type Draft = {
  first_name: string;
  last_name: string;
  phone: string;
  email: string;
  company: string;
  address_1: string;
  address_2: string;
  city: string;
  province: string;
  postal_code: string;
  country_code: string;
};

export const BLANK: Draft = {
  first_name: "",
  last_name: "",
  phone: "",
  email: "",
  company: "",
  address_1: "",
  address_2: "",
  city: "",
  province: "",
  postal_code: "",
  country_code: "",
};

export const display = (customer: UnifiedCustomerType) =>
  [customer.first_name, customer.last_name].filter(Boolean).join(" ").trim() ||
  customer.company_name ||
  customer.email ||
  customer.phone ||
  "Customer";

export const matches = (customer: UnifiedCustomerType, term: string) =>
  !term ||
  `${display(customer)} ${customer.email ?? ""} ${customer.phone ?? ""}`.toLowerCase().includes(term);

export const address_of = (draft: Draft): UnifiedCustomerAddressType => ({
  address_name: "",
  company: draft.company.trim(),
  first_name: draft.first_name.trim(),
  last_name: draft.last_name.trim(),
  address_1: draft.address_1.trim(),
  address_2: draft.address_2.trim(),
  city: draft.city.trim(),
  country_code: draft.country_code.trim().toUpperCase(),
  province: draft.province.trim(),
  postal_code: draft.postal_code.trim(),
  metadata: {},
});

export const customer_of = (draft: Draft, id: string, now: string): UnifiedCustomerType => {
  const address = address_of(draft);
  return {
    id,
    email: draft.email.trim(),
    company_name: draft.company.trim(),
    first_name: draft.first_name.trim(),
    last_name: draft.last_name.trim(),
    phone: draft.phone.trim(),
    billing_address: address,
    shipping_address: address,
    metadata: {
      stall_offline_id: id,
      stall_offline_created_at: now,
      stall_offline_updated_at: now,
      stall_offline_deleted_at: "",
    },
    created_at: now,
    updated_at: now,
    deleted_at: "",
  };
};

export const billing_of = (customer: UnifiedCustomerType): UnifiedCustomerAddressType => ({
  ...customer.billing_address,
  first_name: customer.billing_address?.first_name || customer.first_name || "",
  last_name: customer.billing_address?.last_name || customer.last_name || "",
  company: customer.billing_address?.company || customer.company_name || "",
  metadata: customer.billing_address?.metadata ?? {},
});

export const fill = (draft: Draft, place: Place): Draft => ({
  ...draft,
  address_1: place.address_1 || place.name,
  city: place.city,
  province: place.province,
  postal_code: place.postal_code,
  country_code: place.country_code,
});

export const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const problem = (draft: Draft) => {
  if (!draft.first_name.trim() && !draft.last_name.trim() && !draft.company.trim()) return "Enter a name or company";
  if (draft.email.trim() && !EMAIL.test(draft.email.trim())) return "Enter a valid email";
  return "";
};
