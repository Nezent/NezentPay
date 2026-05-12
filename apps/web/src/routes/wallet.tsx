import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { AppLayout } from "@/components/AppLayout";
import { CreditCard, Plus, Wallet as WalletIcon, ArrowUpRight, ArrowDownLeft } from "lucide-react";
import { formatCurrency } from "@/lib/format";
import { AddCardModal, type NewCard } from "@/components/wallet/AddCardModal";

export const Route = createFileRoute("/wallet")({
  head: () => ({
    meta: [
      { title: "Wallet — NezentPay" },
      { name: "description", content: "Manage your cards, balances and funding sources." },
    ],
  }),
  component: WalletPage,
});

const initialCards: NewCard[] = [
  { id: 1, name: "Primary · USD", last: "4421", balance: 84392.55, gradient: "linear-gradient(135deg, oklch(0.40 0.20 260), oklch(0.55 0.20 235) 55%, oklch(0.82 0.16 200))" },
  { id: 2, name: "Travel · EUR", last: "8821", balance: 12420.10, gradient: "linear-gradient(135deg, oklch(0.30 0.15 250), oklch(0.55 0.20 235))" },
  { id: 3, name: "Savings · USD", last: "0042", balance: 39000, gradient: "linear-gradient(135deg, oklch(0.25 0.08 230), oklch(0.82 0.16 200))" },
];

function WalletPage() {
  const [cards, setCards] = useState<NewCard[]>(initialCards);
  const [open, setOpen] = useState(false);

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-end justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">Your Wallet</h1>
            <p className="text-sm text-muted-foreground mt-1">All your funds across cards & accounts.</p>
          </div>
          <button onClick={() => setOpen(true)} className="flex items-center gap-2 rounded-xl bg-primary text-primary-foreground px-4 py-2.5 text-sm font-medium hover-glow glow-cyan">
            <Plus className="h-4 w-4" /> Add Card
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {cards.map((c) => (
            <div
              key={c.id}
              className="relative rounded-2xl p-4 aspect-[1.9/1] overflow-hidden hover-glow"
              style={{ backgroundImage: c.gradient }}
            >
              <div className="absolute -bottom-10 -right-10 h-32 w-32 rounded-full bg-white/10 blur-2xl" />
              <div className="relative flex flex-col h-full justify-between text-white">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-[10px] uppercase tracking-widest text-white/70">{c.name}</div>
                    <div className="mt-1.5 text-xl font-semibold tracking-tight">{formatCurrency(c.balance)}</div>
                  </div>
                  <CreditCard className="h-5 w-5 text-white/80" />
                </div>
                <div className="flex items-end justify-between">
                  <div className="font-mono text-xs tracking-widest">•••• {c.last}</div>
                  <div className="text-[10px] uppercase tracking-widest opacity-80">NezentPay</div>
                </div>
              </div>
            </div>
          ))}
        </div>

        <AddCardModal
          open={open}
          onOpenChange={setOpen}
          onAdd={(c) => setCards((prev) => [...prev, c])}
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          <div className="glass rounded-3xl p-5 flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-success/15 grid place-items-center"><ArrowDownLeft className="h-5 w-5 text-success" /></div>
            <div>
              <div className="text-xs text-muted-foreground">Total Inflow · 30d</div>
              <div className="text-lg font-semibold">{formatCurrency(141000)}</div>
            </div>
          </div>
          <div className="glass rounded-3xl p-5 flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-destructive/15 grid place-items-center"><ArrowUpRight className="h-5 w-5 text-destructive" /></div>
            <div>
              <div className="text-xs text-muted-foreground">Total Outflow · 30d</div>
              <div className="text-lg font-semibold">{formatCurrency(76200)}</div>
            </div>
          </div>
          <div className="glass rounded-3xl p-5 flex items-center gap-4">
            <div className="h-12 w-12 rounded-xl bg-primary/15 grid place-items-center"><WalletIcon className="h-5 w-5 text-primary" /></div>
            <div>
              <div className="text-xs text-muted-foreground">Linked Accounts</div>
              <div className="text-lg font-semibold">3 active</div>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
