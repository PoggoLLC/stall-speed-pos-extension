export const CENT = 0.005;

export const round = (value: number) => Math.round((value + Number.EPSILON) * 100) / 100;

export const number_of = (value: unknown) => {
  const parsed = typeof value === "string" ? Number(value.replace(/,/g, "").trim()) : Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

const code_of = (currency: string) => (currency || "USD").toUpperCase();

const format = (currency: string, compact = false) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: code_of(currency),
    currencyDisplay: "narrowSymbol",
    ...(compact
      ? { notation: "compact", maximumFractionDigits: 1 }
      : { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
  });

export const money = (value: number, currency: string) => {
  try {
    return format(currency).format(value);
  } catch {
    return `${code_of(currency)} ${value.toFixed(2)}`;
  }
};

export const compact = (value: number, currency: string) => {
  try {
    return value < 1000 ? format(currency).format(value) : format(currency, true).format(value);
  } catch {
    return value.toFixed(0);
  }
};

export const symbol_of = (currency: string) => {
  try {
    const parts = format(currency).formatToParts(0);
    const at = parts.findIndex((part) => part.type === "integer");
    return parts
      .slice(0, at)
      .map((part) => part.value)
      .join("");
  } catch {
    return `${code_of(currency)} `;
  }
};

export type Segment = { text: string; dim: boolean };

export const figure = (raw: string, currency: string): Segment[] => {
  const [whole = "", fraction] = raw.split(".");
  const decimals = fraction ?? "";
  return [
    { text: symbol_of(currency), dim: !raw },
    { text: whole ? Number(whole).toLocaleString("en-US") : "0", dim: !whole },
    { text: ".", dim: fraction === undefined },
    { text: decimals, dim: false },
    { text: "0".repeat(Math.max(2 - decimals.length, 0)), dim: true },
  ].filter((segment) => segment.text);
};

export const key = (current: string, input: string) => {
  if (input === ".") {
    if (current.includes(".")) return current;
    return current ? `${current}.` : "0.";
  }
  if (!/^\d$/.test(input)) return current;
  const [, decimals = ""] = current.split(".");
  if (current.includes(".") && decimals.length >= 2) return current;
  if (current === "0") return input;
  if (current.replace(".", "").length >= 9) return current;
  return current + input;
};

export const input_of = (amount: number) => (amount > 0 ? amount.toFixed(2) : "");

export const date = (value: string) => {
  const parsed = new Date(value);
  if (!value || Number.isNaN(parsed.getTime())) return "";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(parsed);
};
