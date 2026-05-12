export type TxStatus = "success" | "pending" | "failed";
export type Transaction = {
  id: string;
  ref: string;
  recipient: string;
  account: string;
  date: string;
  amount: number;
  fee: number;
  status: TxStatus;
  method: "Bank" | "Card";
  purpose: string;
};

export const transactions: Transaction[] = [
  { id: "1", ref: "NZP-9F2K3LX-A8B2", recipient: "Sarah Chen", account: "4532 1122 3344 8821", date: "2026-05-09T14:32:00Z", amount: 1250, fee: 18.75, status: "success", method: "Card", purpose: "Consulting" },
  { id: "2", ref: "NZP-9F1MZQR-K77P", recipient: "Acme Studios LLC", account: "DE89 3704 0044 0532", date: "2026-05-08T09:14:00Z", amount: 4820, fee: 72.30, status: "success", method: "Bank", purpose: "Invoice #2204" },
  { id: "3", ref: "NZP-9EZX44P-22LM", recipient: "James Okafor", account: "5400 2255 1199 0042", date: "2026-05-07T19:02:00Z", amount: 320, fee: 4.80, status: "pending", method: "Card", purpose: "Personal" },
  { id: "4", ref: "NZP-9EYQ81N-MM03", recipient: "Riko Tanaka", account: "GB29 NWBK 6016 1331", date: "2026-05-06T11:48:00Z", amount: 2100, fee: 31.50, status: "failed", method: "Bank", purpose: "Rent" },
  { id: "5", ref: "NZP-9EWAA0X-77LL", recipient: "Helena Vogt", account: "4716 9988 1122 0033", date: "2026-05-05T16:05:00Z", amount: 75, fee: 1.13, status: "success", method: "Card", purpose: "Subscription" },
  { id: "6", ref: "NZP-9ETKM02-PP91", recipient: "Northwind Co.", account: "FR14 2004 1010 0505", date: "2026-05-03T08:22:00Z", amount: 9600, fee: 144, status: "success", method: "Bank", purpose: "Payroll" },
  { id: "7", ref: "NZP-9EQK02Z-CC44", recipient: "Liam Patel", account: "5500 0011 2233 4455", date: "2026-05-01T20:11:00Z", amount: 460, fee: 6.90, status: "pending", method: "Card", purpose: "Gift" },
];

export const cashflow = [
  { day: "Mon", inflow: 4200, outflow: 1800 },
  { day: "Tue", inflow: 3100, outflow: 2400 },
  { day: "Wed", inflow: 5400, outflow: 3000 },
  { day: "Thu", inflow: 4800, outflow: 2100 },
  { day: "Fri", inflow: 6900, outflow: 4500 },
  { day: "Sat", inflow: 5200, outflow: 1900 },
  { day: "Sun", inflow: 7400, outflow: 2700 },
];

export const sparkline = Array.from({ length: 24 }, (_, i) => ({
  t: i,
  v: 48000 + Math.sin(i / 3) * 1800 + Math.cos(i / 7) * 1200 + i * 80,
}));

export const spending = [
  { name: "Transfers", value: 4200, color: "oklch(0.82 0.16 200)" },
  { name: "Subscriptions", value: 1100, color: "oklch(0.70 0.20 290)" },
  { name: "Food", value: 820, color: "oklch(0.75 0.18 155)" },
  { name: "Travel", value: 1640, color: "oklch(0.80 0.16 80)" },
  { name: "Other", value: 540, color: "oklch(0.65 0.10 250)" },
];

export const purposes = [
  "Personal Transfer", "Invoice Payment", "Payroll", "Rent",
  "Subscription", "Gift", "Consulting", "Other",
];
