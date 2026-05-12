export const formatCurrency = (n: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(n);

export const formatCardNumber = (raw: string) =>
  raw.replace(/\D/g, "").slice(0, 19).replace(/(.{4})/g, "$1 ").trim();

export const formatAccountNumber = (raw: string) =>
  raw.replace(/\D/g, "").slice(0, 16).replace(/(.{4})/g, "$1 ").trim();

export const maskAccount = (raw: string) => {
  const digits = raw.replace(/\D/g, "");
  if (digits.length < 4) return digits;
  return "•••• " + digits.slice(-4);
};

export const detectCardBrand = (raw: string): "visa" | "mastercard" | "amex" | null => {
  const d = raw.replace(/\D/g, "");
  if (/^4/.test(d)) return "visa";
  if (/^(5[1-5]|2[2-7])/.test(d)) return "mastercard";
  if (/^3[47]/.test(d)) return "amex";
  return null;
};

export const generateRef = () =>
  "NZP-" +
  Date.now().toString(36).toUpperCase() +
  "-" +
  Math.random().toString(36).slice(2, 6).toUpperCase();
