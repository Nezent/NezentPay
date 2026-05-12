import { useMemo, useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CreditCard, Lock, ShieldCheck } from "lucide-react";
import { detectCardBrand, formatCardNumber } from "@/lib/format";
import { toast } from "sonner";
import { z } from "zod";

export type NewCard = {
  id: number;
  name: string;
  last: string;
  balance: number;
  gradient: string;
};

const gradients = [
  "linear-gradient(135deg, oklch(0.40 0.20 260), oklch(0.55 0.20 235) 55%, oklch(0.82 0.16 200))",
  "linear-gradient(135deg, oklch(0.30 0.15 250), oklch(0.55 0.20 235))",
  "linear-gradient(135deg, oklch(0.25 0.08 230), oklch(0.82 0.16 200))",
  "linear-gradient(135deg, oklch(0.35 0.18 250), oklch(0.70 0.18 220))",
];

const schema = z.object({
  holder: z.string().trim().min(2, "Cardholder name required").max(60),
  number: z.string().regex(/^\d{13,19}$/, "Card number must be 13-19 digits"),
  expiry: z.string().regex(/^(0[1-9]|1[0-2])\/\d{2}$/, "Use MM/YY"),
  cvc: z.string().regex(/^\d{3,4}$/, "CVC must be 3-4 digits"),
  label: z.string().trim().min(1, "Label required").max(30),
  currency: z.enum(["USD", "EUR", "GBP"]),
});

export function AddCardModal({
  open,
  onOpenChange,
  onAdd,
}: {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  onAdd: (card: NewCard) => void;
}) {
  const [holder, setHolder] = useState("");
  const [number, setNumber] = useState("");
  const [expiry, setExpiry] = useState("");
  const [cvc, setCvc] = useState("");
  const [label, setLabel] = useState("");
  const [currency, setCurrency] = useState<"USD" | "EUR" | "GBP">("USD");
  const [submitting, setSubmitting] = useState(false);

  const brand = useMemo(() => detectCardBrand(number), [number]);
  const last4 = number.replace(/\D/g, "").slice(-4);

  const reset = () => {
    setHolder(""); setNumber(""); setExpiry(""); setCvc(""); setLabel(""); setCurrency("USD");
  };

  const handleExpiry = (v: string) => {
    const d = v.replace(/\D/g, "").slice(0, 4);
    setExpiry(d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d);
  };

  const submit = async () => {
    const parsed = schema.safeParse({
      holder,
      number: number.replace(/\D/g, ""),
      expiry,
      cvc,
      label,
      currency,
    });
    if (!parsed.success) {
      toast.error(parsed.error.issues[0]?.message ?? "Invalid input");
      return;
    }
    setSubmitting(true);
    await new Promise((r) => setTimeout(r, 900));
    onAdd({
      id: Date.now(),
      name: `${label} · ${currency}`,
      last: last4,
      balance: 0,
      gradient: gradients[Math.floor(Math.random() * gradients.length)],
    });
    setSubmitting(false);
    toast.success("Card added securely");
    reset();
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={(v) => { if (!submitting) onOpenChange(v); }}>
      <DialogContent className="glass-strong border-white/10 sm:max-w-md max-h-[90vh] overflow-y-auto p-5">
        <DialogHeader className="space-y-1">
          <DialogTitle className="flex items-center gap-2 text-base">
            <CreditCard className="h-4 w-4 text-primary" /> Add a new card
          </DialogTitle>
          <DialogDescription className="text-xs">
            Securely link a debit or credit card to your NezentPay wallet.
          </DialogDescription>
        </DialogHeader>

        {/* Card Preview */}
        <div
          className="relative rounded-xl p-4 aspect-[2.2/1] overflow-hidden"
          style={{ backgroundImage: gradients[0] }}
        >
          <div className="absolute -bottom-10 -right-10 h-32 w-32 rounded-full bg-white/10 blur-2xl" />
          <div className="relative flex flex-col h-full justify-between text-white">
            <div className="flex items-center justify-between">
              <div className="text-[9px] uppercase tracking-widest text-white/70">
                {label || "New Card"} · {currency}
              </div>
              <div className="text-[10px] uppercase tracking-widest">{brand ?? "Card"}</div>
            </div>
            <div className="font-mono text-sm tracking-[0.2em]">
              {formatCardNumber(number) || "•••• •••• •••• ••••"}
            </div>
            <div className="flex items-end justify-between text-[10px]">
              <div>
                <div className="opacity-60 text-[8px] uppercase tracking-widest">Holder</div>
                <div className="font-medium">{holder || "FULL NAME"}</div>
              </div>
              <div>
                <div className="opacity-60 text-[8px] uppercase tracking-widest">Expires</div>
                <div className="font-medium">{expiry || "MM/YY"}</div>
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 mt-2">
          <div className="col-span-2">
            <Label htmlFor="holder" className="text-xs">Cardholder name</Label>
            <Input id="holder" value={holder} onChange={(e) => setHolder(e.target.value)} placeholder="Nora Albright" maxLength={60} />
          </div>
          <div className="col-span-2">
            <Label htmlFor="number" className="text-xs">Card number</Label>
            <Input
              id="number"
              value={formatCardNumber(number)}
              onChange={(e) => setNumber(e.target.value.replace(/\D/g, "").slice(0, 19))}
              placeholder="1234 5678 9012 3456"
              inputMode="numeric"
            />
          </div>
          <div>
            <Label htmlFor="expiry" className="text-xs">Expiry</Label>
            <Input id="expiry" value={expiry} onChange={(e) => handleExpiry(e.target.value)} placeholder="MM/YY" inputMode="numeric" />
          </div>
          <div>
            <Label htmlFor="cvc" className="text-xs">CVC</Label>
            <Input id="cvc" value={cvc} onChange={(e) => setCvc(e.target.value.replace(/\D/g, "").slice(0, 4))} placeholder="123" inputMode="numeric" />
          </div>
          <div>
            <Label htmlFor="label" className="text-xs">Label</Label>
            <Input id="label" value={label} onChange={(e) => setLabel(e.target.value)} placeholder="Travel" maxLength={30} />
          </div>
          <div>
            <Label className="text-xs">Currency</Label>
            <Select value={currency} onValueChange={(v) => setCurrency(v as "USD" | "EUR" | "GBP")}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="USD">USD</SelectItem>
                <SelectItem value="EUR">EUR</SelectItem>
                <SelectItem value="GBP">GBP</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs text-muted-foreground">
          <ShieldCheck className="h-3.5 w-3.5 text-success" />
          Encrypted end-to-end · 3D Secure verification supported
        </div>

        <DialogFooter>
          <button
            onClick={() => onOpenChange(false)}
            disabled={submitting}
            className="rounded-xl px-4 py-2.5 text-sm border border-white/10 hover:bg-white/5"
          >
            Cancel
          </button>
          <button
            onClick={submit}
            disabled={submitting}
            className="rounded-xl px-4 py-2.5 text-sm font-medium bg-primary text-primary-foreground hover-glow glow-cyan flex items-center gap-2 disabled:opacity-60"
          >
            <Lock className="h-4 w-4" />
            {submitting ? "Securing…" : "Add Card"}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
