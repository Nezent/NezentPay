import { useEffect, useState } from "react";
import logoUrl from "@/assets/logo.png";

const stages = ["Encrypting Tunnel…", "Verifying Card…", "Finalizing Settlement…"];

export function NezentLoader({ onDone }: { onDone: () => void }) {
  const [stage, setStage] = useState(0);
  useEffect(() => {
    const t1 = setTimeout(() => setStage(1), 1100);
    const t2 = setTimeout(() => setStage(2), 2200);
    const t3 = setTimeout(onDone, 3400);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, [onDone]);

  return (
    <div className="flex flex-col items-center gap-6 py-6">
      <div className="relative h-32 w-32">
        <div className="absolute inset-0 rounded-full border-2 border-primary/30 border-t-primary animate-spin-slow" />
        <div className="absolute inset-3 rounded-full border-2 border-[oklch(0.55_0.20_240)]/30 border-b-[oklch(0.55_0.20_240)] animate-spin-slower" />
        <div className="absolute inset-6 rounded-full grid place-items-center animate-glow-pulse">
          <img src={logoUrl} alt="NezentPay" className="h-12 w-12 object-contain" />
        </div>
      </div>
      <div className="space-y-2 text-center">
        {stages.map((s, i) => (
          <div
            key={s}
            className={`text-sm transition-all ${
              i === stage ? "text-primary font-medium" : i < stage ? "text-success" : "text-muted-foreground/50"
            }`}
          >
            {i < stage && "✓ "}
            {s}
          </div>
        ))}
      </div>
    </div>
  );
}
