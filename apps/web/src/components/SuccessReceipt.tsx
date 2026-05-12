import { Check, Download, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { formatCurrency } from "@/lib/format";

export function SuccessReceipt({
  reference, amount, recipient, onClose,
}: { reference: string; amount: number; recipient: string; onClose: () => void }) {
  const copy = () => {
    navigator.clipboard.writeText(reference);
    toast.success("Reference copied");
  };
  return (
    <div className="flex flex-col items-center text-center gap-5 py-2 animate-fade-in-up">
      <div className="relative h-24 w-24 rounded-full bg-success/15 grid place-items-center">
        <div className="absolute inset-0 rounded-full bg-success/10 animate-glow-pulse" />
        <svg viewBox="0 0 52 52" className="h-12 w-12">
          <circle cx="26" cy="26" r="24" fill="none" stroke="oklch(0.75 0.18 155)" strokeWidth="2" opacity="0.4" />
          <path
            d="M14 27 L23 36 L39 18"
            fill="none"
            stroke="oklch(0.75 0.18 155)"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeDasharray="60"
            strokeDashoffset="60"
            className="animate-draw-check"
          />
        </svg>
        <Check className="absolute h-0 w-0" />
      </div>

      <div>
        <h3 className="text-2xl font-semibold tracking-tight">Payment Sent</h3>
        <p className="text-sm text-muted-foreground mt-1">
          {formatCurrency(amount)} to <span className="text-foreground">{recipient}</span>
        </p>
      </div>

      <button onClick={copy} className="group flex items-center gap-2 rounded-lg bg-white/5 border border-white/10 px-3 py-2 text-xs hover:bg-white/10">
        <span className="text-muted-foreground">REF</span>
        <span className="font-mono">{reference}</span>
        <Copy className="h-3 w-3 text-muted-foreground group-hover:text-primary" />
      </button>

      <div className="flex gap-3 w-full">
        <Button variant="outline" className="flex-1 border-white/10 bg-white/5 hover:bg-white/10" onClick={() => toast.success("Receipt downloaded")}>
          <Download className="h-4 w-4" /> Download Receipt
        </Button>
        <Button className="flex-1 hover-glow glow-cyan" onClick={onClose}>Done</Button>
      </div>
    </div>
  );
}
