import { Link, useRouterState } from "@tanstack/react-router";
import { LayoutDashboard, Send, Wallet, History, ShieldCheck } from "lucide-react";
import logoUrl from "@/assets/logo.png";
import { cn } from "@/lib/utils";

const items = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/transfer", label: "Transfer", icon: Send },
  { to: "/wallet", label: "Wallet", icon: Wallet },
  { to: "/history", label: "History", icon: History },
  { to: "/security", label: "Security", icon: ShieldCheck },
] as const;

export function Sidebar() {
  const path = useRouterState({ select: (s) => s.location.pathname });

  return (
    <aside className="hidden md:flex sticky top-0 h-screen w-64 shrink-0 flex-col border-r border-white/5 glass px-4 py-6 z-20">
      <Link to="/" className="flex items-center gap-2 px-2 mb-8">
        <img src={logoUrl} alt="NezentPay logo" className="h-9 w-9 object-contain" />
        <div>
          <div className="text-base font-semibold tracking-tight">NezentPay</div>
          <div className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Secure Finance</div>
        </div>
      </Link>

      <nav className="flex flex-col gap-1">
        {items.map(({ to, label, icon: Icon }) => {
          const active = path === to;
          return (
            <Link
              key={to}
              to={to}
              className={cn(
                "group relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition-all",
                active
                  ? "bg-primary/10 text-primary border border-primary/30 glow-cyan"
                  : "text-muted-foreground hover:text-foreground hover:bg-white/5",
              )}
            >
              <Icon className="h-4 w-4" />
              <span className="font-medium">{label}</span>
              {active && (
                <span className="ml-auto h-1.5 w-1.5 rounded-full bg-primary animate-glow-pulse" />
              )}
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto rounded-2xl p-4 gradient-hero relative overflow-hidden">
        <div className="relative z-10">
          <div className="text-xs uppercase tracking-widest text-primary-foreground/80">Pro Plan</div>
          <div className="mt-1 text-sm font-semibold text-primary-foreground">Lower fees · 0.9%</div>
          <button className="mt-3 text-xs rounded-md bg-black/30 hover:bg-black/40 text-white px-2.5 py-1.5 backdrop-blur">
            Upgrade
          </button>
        </div>
      </div>
    </aside>
  );
}

export function MobileTabBar() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  return (
    <nav className="md:hidden fixed bottom-3 left-3 right-3 z-30 glass-strong rounded-2xl p-2 flex justify-around">
      {items.map(({ to, label, icon: Icon }) => {
        const active = path === to;
        return (
          <Link
            key={to}
            to={to}
            className={cn(
              "flex flex-col items-center gap-0.5 px-3 py-1.5 rounded-xl text-[10px] transition-colors",
              active ? "text-primary" : "text-muted-foreground"
            )}
          >
            <Icon className="h-5 w-5" />
            <span>{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
