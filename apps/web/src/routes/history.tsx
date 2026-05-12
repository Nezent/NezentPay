import { createFileRoute } from "@tanstack/react-router";
import { AppLayout } from "@/components/AppLayout";
import { transactions, type Transaction } from "@/lib/mock-data";
import { formatCurrency, maskAccount } from "@/lib/format";
import { useState } from "react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { Inbox, Search, Filter } from "lucide-react";

export const Route = createFileRoute("/history")({
  head: () => ({
    meta: [
      { title: "Transaction History — NezentPay" },
      { name: "description", content: "Browse and inspect every payment, transfer and refund on your account." },
    ],
  }),
  component: HistoryPage,
});

function StatusBadge({ s }: { s: Transaction["status"] }) {
  const map = {
    success: "bg-success/15 text-success border-success/30",
    pending: "bg-warning/15 text-warning border-warning/30",
    failed: "bg-destructive/15 text-destructive border-destructive/30",
  } as const;
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-medium uppercase tracking-wide", map[s])}>
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {s}
    </span>
  );
}

function HistoryPage() {
  const [active, setActive] = useState<Transaction | null>(null);
  const [query, setQuery] = useState("");
  const filtered = transactions.filter(
    (t) => t.recipient.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <AppLayout>
      <div className="space-y-6">
        <div className="flex items-end justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">Transaction History</h1>
            <p className="text-sm text-muted-foreground mt-1">Every payment, in one place.</p>
          </div>
          <div className="flex gap-2">
            <div className="flex items-center gap-2 rounded-xl bg-white/5 border border-white/10 px-3 py-2">
              <Search className="h-4 w-4 text-muted-foreground" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search recipient"
                className="bg-transparent text-sm outline-none w-44"
              />
            </div>
            <button className="flex items-center gap-2 rounded-xl bg-white/5 border border-white/10 px-3 py-2 text-sm hover:bg-white/10">
              <Filter className="h-4 w-4" /> Filter
            </button>
          </div>
        </div>

        <div className="glass rounded-3xl overflow-hidden">
          {filtered.length === 0 ? (
            <EmptyState />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-xs uppercase tracking-widest text-muted-foreground border-b border-white/5">
                    <th className="px-5 py-3 font-medium">Status</th>
                    <th className="px-5 py-3 font-medium">Recipient</th>
                    <th className="px-5 py-3 font-medium">Date</th>
                    <th className="px-5 py-3 font-medium text-right">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((t) => (
                    <tr
                      key={t.id}
                      onClick={() => setActive(t)}
                      className="border-b border-white/5 last:border-0 hover:bg-white/5 cursor-pointer transition-colors"
                    >
                      <td className="px-5 py-4"><StatusBadge s={t.status} /></td>
                      <td className="px-5 py-4">
                        <div className="font-medium">{t.recipient}</div>
                        <div className="text-xs text-muted-foreground font-mono">{maskAccount(t.account)}</div>
                      </td>
                      <td className="px-5 py-4 text-muted-foreground">
                        {new Date(t.date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                      </td>
                      <td className="px-5 py-4 text-right font-semibold">−{formatCurrency(t.amount)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      <Sheet open={!!active} onOpenChange={(v) => !v && setActive(null)}>
        <SheetContent className="glass-strong border-white/10 sm:max-w-md">
          <SheetHeader>
            <SheetTitle>Transaction Details</SheetTitle>
          </SheetHeader>
          {active && (
            <div className="mt-6 space-y-5">
              <div className="rounded-2xl gradient-mesh p-5 text-center">
                <div className="text-xs uppercase tracking-widest text-white/70">Amount</div>
                <div className="text-3xl font-semibold mt-1 text-white">{formatCurrency(active.amount)}</div>
                <div className="mt-2"><StatusBadge s={active.status} /></div>
              </div>
              <DetailRow label="Recipient" value={active.recipient} />
              <DetailRow label="Account" value={maskAccount(active.account)} mono />
              <DetailRow label="Method" value={active.method} />
              <DetailRow label="Purpose" value={active.purpose} />
              <DetailRow label="Fee" value={formatCurrency(active.fee)} />
              <DetailRow label="Date" value={new Date(active.date).toLocaleString()} />
              <DetailRow label="Reference" value={active.ref} mono />
            </div>
          )}
        </SheetContent>
      </Sheet>
    </AppLayout>
  );
}

function DetailRow({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  return (
    <div className="flex items-center justify-between border-b border-white/5 pb-3">
      <span className="text-xs uppercase tracking-widest text-muted-foreground">{label}</span>
      <span className={cn("text-sm", mono && "font-mono")}>{value}</span>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="py-20 flex flex-col items-center text-center px-6">
      <div className="relative h-32 w-32 mb-5">
        <div className="absolute inset-0 rounded-full gradient-mesh opacity-50 blur-2xl" />
        <div className="relative h-full w-full rounded-3xl glass grid place-items-center">
          <Inbox className="h-12 w-12 text-primary" />
        </div>
      </div>
      <h3 className="text-lg font-semibold">No activity yet</h3>
      <p className="text-sm text-muted-foreground mt-1 max-w-sm">
        Your future transactions will appear here. Send your first payment to get started.
      </p>
    </div>
  );
}
