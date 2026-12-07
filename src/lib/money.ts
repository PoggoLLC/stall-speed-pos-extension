export const CENT = 0.005;

export const round = (value: number) => Math.round(value * 100) / 100;

export const number_of = (value: unknown) => {
  const parsed = typeof value === "string" ? Number(value.replace(/,/g, "").trim()) : Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

export const money = (value: number, currency: string) => {
  try {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency: (currency || "USD").toUpperCase(),
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  } catch {
    return `${value.toFixed(2)} ${currency.toUpperCase()}`;
  }
};

export const compact = (value: number, currency: string) => {
  try {
    return new Intl.NumberFormat(undefined, {
      style: "currency",
      currency: (currency || "USD").toUpperCase(),
      notation: "compact",
      maximumFractionDigits: value < 1000 ? 2 : 1,
    }).format(value);
  } catch {
    return value.toFixed(0);
  }
};

export const cents_to_amount = (digits: string) => round((Number(digits) || 0) / 100);

export const date = (value: string) => {
  const parsed = new Date(value);
  if (!value || Number.isNaN(parsed.getTime())) return "";
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(parsed);
};
