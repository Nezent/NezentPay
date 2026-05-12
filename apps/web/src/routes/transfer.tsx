import { createFileRoute } from "@tanstack/react-router";
import { AppLayout } from "@/components/AppLayout";
import { useMemo, useState } from "react";
import { Building2, CreditCard, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { detectCardBrand, formatAccountNumber, formatCardNumber, generateRef } from "@/lib/format";
import { purposes } from "@/lib/mock-data";
import { ConfirmModal } from "@/components/transfer/ConfirmModal";
import { toast } from "sonner";

export const Route = createFileRoute("/transfer")({
  head: () => ({
    meta: [
      { title: "Transfer — NezentPay" },
      { name: "description", content: "Send money via bank transfer or card with secure 3DS verification." },
    ],
  }),
  component: TransferPage,
});

type Tab = "bank" | "card";

function CardBrandIcon({ brand }: { brand: ReturnType<typeof detectCardBrand> }) {
  if (!brand) return <CreditCard className="h-5 w-5 text-muted-foreground" />;
  const labels: Record<string, string> = { visa: "VISA", mastercard: "MC", amex: "AMEX" };
  const colors: Record<string, string> = {
    visa: "bg-[oklch(0.50_0.22_265)]",
    mastercard: "bg-[oklch(0.65_0.22_25)]",
    amex: "bg-[oklch(0.82_0.16_200)] text-primary-foreground",
  };
  return (
    <span className={cn("rounded px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-white", colors[brand])}>
      {labels[brand]}
    </span>
  );
}

function TransferPage() {
  const [tab, setTab] = useState<Tab>("bank");
  const [recipient, setRecipient] = useState("");
  const [number, setNumber] = useState("");
  const [amount, setAmount] = useState("");
  const [purpose, setPurpose] = useState(purposes[0]);
  const [openConfirm, setOpenConfirm] = useState(false);

  const brand = useMemo(() => (tab === "card" ? detectCardBrand(number) : null), [tab, number]);
  const numericAmount = parseFloat(amount.replace(/[^\d.]/g, "")) || 0;
  const fee = numericAmount * 0.015;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!recipient || !number || numericAmount <= 0) {
      toast.error("Please fill all required fields");
      return;
    }
    setOpenConfirm(true);
  };

  return (
    <AppLayout>
      <div className="max-w-2xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">Send Money</h1>
          <p className="text-sm text-muted-foreground mt-1">Transfers are encrypted end-to-end and protected with 3D Secure.</p>
        </div>

        <div className="glass rounded-3xl p-5 md:p-7">
          {/* Tabs */}
          <div className="grid grid-cols-2 p-1 rounded-xl bg-white/5 border border-white/5 mb-6">
            {[
              { v: "bank" as const, label: "Bank Account", icon: Building2 },
              { v: "card" as const, label: "Card Number", icon: CreditCard },
            ].map(({ v, label, icon: Icon }) => (
              <button
                key={v}
                onClick={() => { setTab(v); setNumber(""); }}
                className={cn(
                  "flex items-center justify-center gap-2 rounded-lg py-2.5 text-sm font-medium transition-all",
                  tab === v ? "bg-primary text-primary-foreground glow-cyan" : "text-muted-foreground hover:text-foreground"
                )}
              >
                <Icon className="h-4 w-4" /> {label}
              </button>
            ))}
          </div>

          <form onSubmit={submit} className="space-y-5">
            <Field label="Recipient Name">
              <input
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                placeholder="e.g. Sarah Chen"
                className="w-full bg-transparent outline-none text-sm"
              />
            </Field>

            <Field label={tab === "bank" ? "Account / IBAN Number" : "Card Number"}>
              <input
                value={number}
                onChange={(e) => setNumber(tab === "card" ? formatCardNumber(e.target.value) : formatAccountNumber(e.target.value))}
                placeholder={tab === "card" ? "1234 5678 9012 3456" : "DE89 3704 0044 0532"}
                inputMode="numeric"
                className="w-full bg-transparent outline-none text-sm font-mono tracking-wide"
              />
              {tab === "card" && (
                <div className="ml-2"><CardBrandIcon brand={brand} /></div>
              )}
            </Field>

            <div className="rounded-2xl bg-white/5 border border-white/10 p-5 hover-glow">
              <div className="text-xs uppercase tracking-widest text-muted-foreground mb-2">Amount</div>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-light text-muted-foreground">USD</span>
                <input
                  value={amount}
                  onChange={(e) => setAmount(e.target.value.replace(/[^\d.]/g, ""))}
                  placeholder="0.00"
                  inputMode="decimal"
                  className="flex-1 bg-transparent outline-none text-4xl md:text-5xl font-semibold tracking-tight text-foreground placeholder:text-muted-foreground/40"
                />
              </div>
              {numericAmount > 0 && (
                <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground border-t border-white/5 pt-3">
                  <span>Fee (1.5%)</span>
                  <span className="text-foreground">${fee.toFixed(2)}</span>
                </div>
              )}
            </div>

            <Field label="Purpose of Payment">
              <select
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                className="w-full bg-transparent outline-none text-sm"
              >
                {purposes.map((p) => (
                  <option key={p} value={p} className="bg-popover text-popover-foreground">{p}</option>
                ))}
              </select>
            </Field>

            <Button type="submit" size="lg" className="w-full hover-glow glow-cyan font-semibold">
              <Lock className="h-4 w-4" /> Continue Securely
            </Button>
          </form>
        </div>
      </div>

      <ConfirmModal
        open={openConfirm}
        onClose={() => setOpenConfirm(false)}
        amount={numericAmount}
        fee={fee}
        recipient={recipient}
        reference={generateRef()}
      />
    </AppLayout>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <label className="block text-xs uppercase tracking-widest text-muted-foreground mb-2">{label}</label>
      <div className="flex items-center gap-2 rounded-xl bg-white/5 border border-white/10 px-4 py-3 focus-within:border-primary/50 focus-within:glow-cyan transition-all">
        {children}
      </div>
    </div>
  );
}
