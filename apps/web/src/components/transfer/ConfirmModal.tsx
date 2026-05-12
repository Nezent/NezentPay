import { useEffect, useRef, useState } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { ShieldCheck, X } from "lucide-react";
import { formatCurrency } from "@/lib/format";
import { NezentLoader } from "@/components/NezentLoader";
import { SuccessReceipt } from "@/components/SuccessReceipt";
import { toast } from "sonner";

type Stage = "review" | "otp" | "loading" | "success";

export function ConfirmModal({
  open, onClose, amount, fee, recipient, reference,
}: {
  open: boolean; onClose: () => void;
  amount: number; fee: number; recipient: string; reference: string;
}) {
  const [stage, setStage] = useState<Stage>("review");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [timer, setTimer] = useState(30);
  const inputs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (!open) {
      const t = setTimeout(() => { setStage("review"); setOtp(["","","","","",""]); setTimer(30); }, 200);
      return () => clearTimeout(t);
    }
  }, [open]);

  useEffect(() => {
    if (stage !== "otp" || timer <= 0) return;
    const t = setTimeout(() => setTimer((v) => v - 1), 1000);
    return () => clearTimeout(t);
  }, [stage, timer]);

  const total = amount + fee;
  const otpComplete = otp.every((d) => d !== "");

  const handleOtp = (i: number, v: string) => {
    const c = v.replace(/\D/g, "").slice(0, 1);
    const next = [...otp]; next[i] = c; setOtp(next);
    if (c && i < 5) inputs.current[i + 1]?.focus();
  };

  const verify = () => {
    setStage("loading");
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="glass-strong border-white/10 max-w-md p-0 overflow-hidden gap-0 [&>button]:hidden">
        <div className="relative">
          <div className="absolute inset-x-0 -top-32 h-64 gradient-mesh opacity-60 pointer-events-none" />

          <div className="relative px-6 pt-5 pb-4 flex items-center justify-between border-b border-white/5">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 rounded-lg bg-primary/15 grid place-items-center">
                <ShieldCheck className="h-4 w-4 text-primary" />
              </div>
              <div>
                <div className="text-sm font-semibold">
                  {stage === "review" && "Confirm Payment"}
                  {stage === "otp" && "3D Secure Verification"}
                  {stage === "loading" && "Processing"}
                  {stage === "success" && "Success"}
                </div>
                <div className="text-[10px] text-muted-foreground uppercase tracking-widest">NezentSecure</div>
              </div>
            </div>
            <button onClick={onClose} className="text-muted-foreground hover:text-foreground"><X className="h-4 w-4" /></button>
          </div>

          <div className="relative p-6">
            {stage === "review" && (
              <div className="space-y-5 animate-fade-in-up">
                <div className="rounded-2xl bg-white/5 border border-white/10 p-5 text-center">
                  <div className="text-xs text-muted-foreground uppercase tracking-widest">You're sending</div>
                  <div className="mt-1 text-4xl font-semibold tracking-tight">{formatCurrency(amount)}</div>
                  <div className="text-xs text-muted-foreground mt-1">to {recipient || "Recipient"}</div>
                </div>
                <div className="space-y-2 text-sm">
                  <Row label="Amount" value={formatCurrency(amount)} />
                  <Row label="Fee (1.5%)" value={formatCurrency(fee)} />
                  <div className="border-t border-white/5 pt-2">
                    <Row label="Total" value={formatCurrency(total)} bold />
                  </div>
                </div>
                <Button className="w-full hover-glow glow-cyan" onClick={() => setStage("otp")}>
                  Confirm & Verify Identity
                </Button>
              </div>
            )}

            {stage === "otp" && (
              <div className="space-y-5 animate-fade-in-up">
                <div className="text-center">
                  <p className="text-sm text-muted-foreground">
                    Enter the 6-digit code sent to <span className="text-foreground">••• 4421</span>
                  </p>
                </div>
                <div className="flex justify-between gap-2">
                  {otp.map((d, i) => (
                    <input
                      key={i}
                      ref={(el) => { inputs.current[i] = el; }}
                      value={d}
                      onChange={(e) => handleOtp(i, e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Backspace" && !otp[i] && i > 0) inputs.current[i - 1]?.focus();
                      }}
                      inputMode="numeric"
                      maxLength={1}
                      className="h-12 w-11 rounded-xl bg-white/5 border border-white/10 text-center text-lg font-semibold outline-none focus:border-primary focus:glow-cyan transition-all"
                    />
                  ))}
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">
                    {timer > 0 ? `Resend code in ${timer}s` : "Didn't receive a code?"}
                  </span>
                  <button
                    disabled={timer > 0}
                    onClick={() => { setTimer(30); toast.success("Code resent"); }}
                    className="text-primary disabled:text-muted-foreground/40 hover:underline"
                  >
                    Resend Code
                  </button>
                </div>
                <Button className="w-full hover-glow glow-cyan" disabled={!otpComplete} onClick={verify}>
                  Verify & Pay {formatCurrency(total)}
                </Button>
              </div>
            )}

            {stage === "loading" && <NezentLoader onDone={() => setStage("success")} />}

            {stage === "success" && (
              <SuccessReceipt
                amount={amount}
                recipient={recipient || "Recipient"}
                reference={reference}
                onClose={onClose}
              />
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function Row({ label, value, bold }: { label: string; value: string; bold?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-muted-foreground">{label}</span>
      <span className={bold ? "text-base font-semibold" : "font-medium"}>{value}</span>
    </div>
  );
}
