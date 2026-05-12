import { createFileRoute } from "@tanstack/react-router";
import { AppLayout } from "@/components/AppLayout";
import { ShieldCheck, Fingerprint, KeyRound, Smartphone, Bell, Eye } from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { toast } from "sonner";

export const Route = createFileRoute("/security")({
  head: () => ({
    meta: [
      { title: "Security Settings — NezentPay" },
      { name: "description", content: "Two-factor authentication, biometrics and device controls." },
    ],
  }),
  component: SecurityPage,
});

function SecurityPage() {
  const [twofa, setTwofa] = useState(true);
  const [bio, setBio] = useState(true);
  const [alerts, setAlerts] = useState(true);
  const [hideBalance, setHideBalance] = useState(false);

  return (
    <AppLayout>
      <div className="max-w-3xl space-y-6">
        <div>
          <h1 className="text-2xl md:text-3xl font-semibold tracking-tight">Security Settings</h1>
          <p className="text-sm text-muted-foreground mt-1">Protect your account and authorize every payment.</p>
        </div>

        <div className="glass rounded-3xl p-6 flex items-center gap-4">
          <div className="h-14 w-14 rounded-2xl bg-success/15 grid place-items-center">
            <ShieldCheck className="h-7 w-7 text-success" />
          </div>
          <div className="flex-1">
            <div className="text-sm font-semibold">Your account is well protected</div>
            <div className="text-xs text-muted-foreground">Security score 92/100 · Last review today</div>
          </div>
          <Button variant="outline" className="border-white/10 bg-white/5 hover:bg-white/10" onClick={() => toast.success("Audit started")}>
            Run Audit
          </Button>
        </div>

        <div className="glass rounded-3xl divide-y divide-white/5">
          <Toggle icon={KeyRound} title="Two-Factor Authentication" desc="Require a 6-digit code on every sign-in." value={twofa} onChange={setTwofa} />
          <Toggle icon={Fingerprint} title="Biometric Confirmation" desc="Use FaceID or fingerprint for payments above $200." value={bio} onChange={setBio} />
          <Toggle icon={Bell} title="Real-time Alerts" desc="Push notifications for every authorized transaction." value={alerts} onChange={setAlerts} />
          <Toggle icon={Eye} title="Hide Balance by Default" desc="Mask balances on dashboard until tapped." value={hideBalance} onChange={setHideBalance} />
        </div>

        <div className="glass rounded-3xl p-6">
          <div className="flex items-center gap-3 mb-4">
            <Smartphone className="h-5 w-5 text-primary" />
            <h3 className="font-semibold">Trusted Devices</h3>
          </div>
          <div className="space-y-3">
            {[
              { d: "iPhone 17 Pro · Lisbon", t: "Active now" },
              { d: "MacBook Air M4", t: "2 hours ago" },
              { d: "Chrome · Windows", t: "Last week" },
            ].map((d) => (
              <div key={d.d} className="flex items-center justify-between rounded-xl px-4 py-3 bg-white/5 border border-white/5">
                <div>
                  <div className="text-sm font-medium">{d.d}</div>
                  <div className="text-xs text-muted-foreground">{d.t}</div>
                </div>
                <button className="text-xs text-destructive hover:underline" onClick={() => toast.success("Device revoked")}>Revoke</button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

function Toggle({
  icon: Icon, title, desc, value, onChange,
}: { icon: React.ElementType; title: string; desc: string; value: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center gap-4 p-5">
      <div className="h-10 w-10 rounded-xl bg-primary/10 grid place-items-center">
        <Icon className="h-5 w-5 text-primary" />
      </div>
      <div className="flex-1">
        <div className="text-sm font-semibold">{title}</div>
        <div className="text-xs text-muted-foreground">{desc}</div>
      </div>
      <Switch checked={value} onCheckedChange={onChange} />
    </div>
  );
}
