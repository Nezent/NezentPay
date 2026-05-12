import { createFileRoute, Link } from "@tanstack/react-router";
import { AppLayout } from "@/components/AppLayout";
import { ArrowDownLeft, ArrowUpRight, Eye, EyeOff, Plus, Send, Wallet, TrendingUp } from "lucide-react";
import { useState } from "react";
import {
  AreaChart, Area, ResponsiveContainer, XAxis, YAxis, Tooltip, CartesianGrid,
  PieChart, Pie, Cell, LineChart, Line,
} from "recharts";
import { cashflow, sparkline, spending, transactions } from "@/lib/mock-data";
import { formatCurrency, maskAccount } from "@/lib/format";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Dashboard — NezentPay" },
      { name: "description", content: "Track balance, cash flow and recent transactions on NezentPay." },
    ],
  }),
  component: Dashboard,
});

function StatPill({ label, value, trend, positive }: { label: string; value: string; trend: string; positive?: boolean }) {
  return (
    <div className="glass rounded-2xl p-4">
      <div className="text-xs text-muted-foreground">{label}</div>
      <div className="mt-1 text-xl font-semibold">{value}</div>
      <div className={cn("mt-1 text-xs flex items-center gap-1", positive ? "text-success" : "text-destructive")}>
        {positive ? <ArrowUpRight className="h-3 w-3" /> : <ArrowDownLeft className="h-3 w-3" />}
        {trend}
      </div>
    </div>
  );
}

function Dashboard() {
  const [hidden, setHidden] = useState(false);
  const total = 84392.55;
  const recent = transactions.slice(0, 4);

  return (
    <AppLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">Welcome back, Nora</h1>
          <p className="text-sm text-muted-foreground mt-1">Here's what's moving through NezentPay today.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Hero balance */}
          <div className="lg:col-span-2 relative overflow-hidden rounded-3xl glass-strong p-6 md:p-8">
            <div className="absolute inset-0 gradient-mesh opacity-90 pointer-events-none" />
            <div className="absolute -top-20 -right-20 h-72 w-72 rounded-full bg-primary/20 blur-3xl pointer-events-none" />
            <div className="relative">
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-xs uppercase tracking-[0.25em] text-white/70">Total Balance</div>
                  <div className="mt-2 flex items-end gap-3">
                    <span className="text-4xl md:text-5xl font-semibold tracking-tight text-white">
                      {hidden ? "••••••" : formatCurrency(total)}
                    </span>
                    <button
                      onClick={() => setHidden((h) => !h)}
                      className="mb-2 text-white/70 hover:text-white transition-colors"
                    >
                      {hidden ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  <div className="mt-2 inline-flex items-center gap-1 rounded-full bg-success/15 text-success px-2.5 py-1 text-xs">
                    <TrendingUp className="h-3 w-3" /> +4.8% last 24h
                  </div>
                </div>
                <div className="hidden md:block text-right">
                  <div className="text-xs text-white/60">Account •• 4421</div>
                  <div className="text-xs text-white/60 mt-1">USD · Primary</div>
                </div>
              </div>

              <div className="mt-6 h-24">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={sparkline}>
                    <defs>
                      <linearGradient id="spark" x1="0" y1="0" x2="1" y2="0">
                        <stop offset="0%" stopColor="oklch(0.82 0.16 200)" />
                        <stop offset="100%" stopColor="oklch(0.70 0.20 290)" />
                      </linearGradient>
                    </defs>
                    <Line
                      type="monotone"
                      dataKey="v"
                      stroke="url(#spark)"
                      strokeWidth={2.5}
                      dot={false}
                      isAnimationActive
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-3">
                <Link to="/transfer" className="hover-glow rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 px-3 py-2.5 text-sm flex items-center gap-2 text-white">
                  <Send className="h-4 w-4" /> Send Money
                </Link>
                <button className="hover-glow rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 px-3 py-2.5 text-sm flex items-center gap-2 text-white">
                  <Plus className="h-4 w-4" /> Add Card
                </button>
                <button className="hover-glow rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 px-3 py-2.5 text-sm flex items-center gap-2 text-white">
                  <Wallet className="h-4 w-4" /> Request Funds
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-1 gap-5">
            <StatPill label="Inflow · 7d" value={formatCurrency(37100)} trend="+12.4%" positive />
            <StatPill label="Outflow · 7d" value={formatCurrency(18400)} trend="-3.1%" />
          </div>
        </div>

        {/* Charts row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          <div className="lg:col-span-2 glass rounded-3xl p-5 md:p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-semibold">Cash Flow</h3>
                <p className="text-xs text-muted-foreground">Inflow vs Outflow · last 7 days</p>
              </div>
              <div className="flex items-center gap-3 text-xs">
                <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-primary glow-cyan" /> Inflow</span>
                <span className="flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-[oklch(0.70_0.20_290)]" /> Outflow</span>
              </div>
            </div>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={cashflow} margin={{ top: 5, right: 10, bottom: 0, left: -10 }}>
                  <defs>
                    <linearGradient id="in" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="oklch(0.82 0.16 200)" stopOpacity={0.6} />
                      <stop offset="100%" stopColor="oklch(0.82 0.16 200)" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="out" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="oklch(0.70 0.20 290)" stopOpacity={0.5} />
                      <stop offset="100%" stopColor="oklch(0.70 0.20 290)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 6" stroke="oklch(1 0 0 / 0.06)" vertical={false} />
                  <XAxis dataKey="day" stroke="oklch(0.70 0.03 250)" fontSize={11} tickLine={false} axisLine={false} />
                  <YAxis stroke="oklch(0.70 0.03 250)" fontSize={11} tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{
                      background: "oklch(0.20 0.04 265 / 0.95)",
                      border: "1px solid oklch(1 0 0 / 0.1)",
                      borderRadius: 12,
                      fontSize: 12,
                    }}
                  />
                  <Area type="monotone" dataKey="inflow" stroke="oklch(0.82 0.16 200)" strokeWidth={2.5} fill="url(#in)" activeDot={{ r: 5, fill: "oklch(0.82 0.16 200)", stroke: "white", strokeWidth: 1 }} />
                  <Area type="monotone" dataKey="outflow" stroke="oklch(0.70 0.20 290)" strokeWidth={2.5} fill="url(#out)" activeDot={{ r: 5, fill: "oklch(0.70 0.20 290)", stroke: "white", strokeWidth: 1 }} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="glass rounded-3xl p-5 md:p-6">
            <h3 className="text-base font-semibold">Spending by Category</h3>
            <p className="text-xs text-muted-foreground">This month</p>
            <div className="h-56 mt-2 relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={spending} dataKey="value" innerRadius={55} outerRadius={85} paddingAngle={3} stroke="none">
                    {spending.map((s, i) => <Cell key={i} fill={s.color} />)}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      background: "oklch(0.20 0.04 265 / 0.95)",
                      border: "1px solid oklch(1 0 0 / 0.1)",
                      borderRadius: 12,
                      fontSize: 12,
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 grid place-items-center pointer-events-none">
                <div className="text-center">
                  <div className="text-[10px] uppercase tracking-widest text-muted-foreground">Total</div>
                  <div className="text-lg font-semibold">{formatCurrency(spending.reduce((a,b) => a+b.value, 0))}</div>
                </div>
              </div>
            </div>
            <div className="mt-3 space-y-1.5">
              {spending.map((s) => (
                <div key={s.name} className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-2">
                    <span className="h-2 w-2 rounded-full" style={{ background: s.color }} />
                    <span className="text-muted-foreground">{s.name}</span>
                  </div>
                  <span className="font-medium">{formatCurrency(s.value)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Recent activity */}
        <div className="glass rounded-3xl p-5 md:p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-base font-semibold">Recent Activity</h3>
            <Link to="/history" className="text-xs text-primary hover:underline">View all</Link>
          </div>
          <div className="space-y-2">
            {recent.map((t) => (
              <div key={t.id} className="flex items-center gap-3 rounded-xl px-3 py-2.5 hover:bg-white/5 transition-colors">
                <div className="h-9 w-9 rounded-xl bg-white/5 border border-white/5 grid place-items-center text-sm font-semibold text-primary">
                  {t.recipient.split(" ").map((p) => p[0]).slice(0, 2).join("")}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-medium truncate">{t.recipient}</div>
                  <div className="text-xs text-muted-foreground">{maskAccount(t.account)} · {t.purpose}</div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-semibold">−{formatCurrency(t.amount)}</div>
                  <div className={cn(
                    "text-[10px] uppercase tracking-wide",
                    t.status === "success" && "text-success",
                    t.status === "pending" && "text-warning",
                    t.status === "failed" && "text-destructive",
                  )}>{t.status}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
