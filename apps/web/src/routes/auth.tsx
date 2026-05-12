import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import logoUrl from "@/assets/logo.png";
import { Loader2 } from "lucide-react";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Sign in — NezentPay" },
      { name: "description", content: "Sign in or create your NezentPay account." },
    ],
  }),
  component: AuthPage,
});

const emailSchema = z.string().trim().email("Enter a valid email").max(255);
const passwordSchema = z.string().min(8, "Min 8 characters").max(72);
const nameSchema = z.string().trim().min(2, "Enter your name").max(80);

function AuthPage() {
  const navigate = useNavigate();

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate({ to: "/" });
    });
  }, [navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md glass rounded-3xl p-8 border border-white/10">
        <div className="flex flex-col items-center gap-2 mb-6">
          <img src={logoUrl} alt="NezentPay" className="h-12 w-12 object-contain" />
          <h1 className="text-2xl font-semibold">Welcome to NezentPay</h1>
          <p className="text-sm text-muted-foreground">Secure money, beautifully moved.</p>
        </div>

        <Tabs defaultValue="login" className="w-full">
          <TabsList className="grid grid-cols-2 w-full mb-6 p-1 rounded-xl bg-white/5 border border-white/5 h-auto gap-1">
            <TabsTrigger value="login" className="rounded-lg py-2.5 text-sm font-medium data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:glow-cyan text-muted-foreground">Sign in</TabsTrigger>
            <TabsTrigger value="register" className="rounded-lg py-2.5 text-sm font-medium data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:glow-cyan text-muted-foreground">Create account</TabsTrigger>
          </TabsList>
          <TabsContent value="login">
            <LoginForm onSuccess={() => navigate({ to: "/" })} />
          </TabsContent>
          <TabsContent value="register">
            <RegisterForm onSuccess={() => navigate({ to: "/" })} />
          </TabsContent>
        </Tabs>
        <p className="mt-6 text-center text-xs text-muted-foreground">
          By continuing you agree to our terms.
        </p>
        <div className="mt-2 text-center">
          <Link to="/" className="text-xs text-muted-foreground hover:text-foreground">Back home</Link>
        </div>
      </div>
    </div>
  );
}

function LoginForm({ onSuccess }: { onSuccess: () => void }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const emailResult = emailSchema.safeParse(email);
    if (!emailResult.success) return toast.error(emailResult.error.issues[0].message);
    const passResult = passwordSchema.safeParse(password);
    if (!passResult.success) return toast.error(passResult.error.issues[0].message);

    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: emailResult.data,
      password: passResult.data,
    });
    setLoading(false);
    if (error) return toast.error(error.message);
    toast.success("Welcome back!");
    onSuccess();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="login-email">Email</Label>
        <Input id="login-email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@nezent.io" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="login-pass">Password</Label>
        <Input id="login-pass" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
      </div>
      <Button type="submit" className="w-full" disabled={loading}>
        {loading && <Loader2 className="h-4 w-4 animate-spin" />}
        Sign in
      </Button>
    </form>
  );
}

function RegisterForm({ onSuccess }: { onSuccess: () => void }) {
  const [step, setStep] = useState<"form" | "otp">("form");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [resendIn, setResendIn] = useState(0);

  useEffect(() => {
    if (resendIn <= 0) return;
    const t = setTimeout(() => setResendIn((v) => v - 1), 1000);
    return () => clearTimeout(t);
  }, [resendIn]);

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    const nameResult = nameSchema.safeParse(name);
    if (!nameResult.success) return toast.error(nameResult.error.issues[0].message);
    const emailResult = emailSchema.safeParse(email);
    if (!emailResult.success) return toast.error(emailResult.error.issues[0].message);
    const passResult = passwordSchema.safeParse(password);
    if (!passResult.success) return toast.error(passResult.error.issues[0].message);
    if (password !== confirmPassword) return toast.error("Passwords do not match");

    setLoading(true);
    const { error } = await supabase.auth.signUp({
      email: emailResult.data,
      password: passResult.data,
      options: {
        data: { full_name: nameResult.data },
        emailRedirectTo: `${window.location.origin}/`,
      },
    });
    setLoading(false);
    if (error) return toast.error(error.message);
    toast.success("Verification code sent to your email");
    setResendIn(120);
    setStep("otp");
  }

  async function handleVerify(e: React.FormEvent) {
    e.preventDefault();
    if (otp.length !== 6) return toast.error("Enter the 6-digit code");
    setLoading(true);
    const { error } = await supabase.auth.verifyOtp({
      email,
      token: otp,
      type: "signup",
    });
    setLoading(false);
    if (error) return toast.error(error.message);
    toast.success("Account verified!");
    onSuccess();
  }

  async function resend() {
    if (resendIn > 0) return;
    const { error } = await supabase.auth.resend({ type: "signup", email });
    if (error) return toast.error(error.message);
    setResendIn(120);
    toast.success("Code resent");
  }

  if (step === "otp") {
    return (
      <form onSubmit={handleVerify} className="space-y-4">
        <div className="text-sm text-muted-foreground text-center">
          We've sent a 6-digit code to <span className="text-foreground">{email}</span>
        </div>
        <div className="flex justify-center">
          <InputOTP maxLength={6} value={otp} onChange={setOtp}>
            <InputOTPGroup>
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <InputOTPSlot key={i} index={i} className="h-11 w-11" />
              ))}
            </InputOTPGroup>
          </InputOTP>
        </div>
        <Button type="submit" className="w-full" disabled={loading}>
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          Verify & continue
        </Button>
        <div className="flex items-center justify-between text-xs">
          <button type="button" className="text-muted-foreground hover:text-foreground" onClick={() => setStep("form")}>← Back</button>
          <button
            type="button"
            disabled={resendIn > 0}
            className="text-primary hover:underline disabled:text-muted-foreground/50 disabled:no-underline"
            onClick={resend}
          >
            {resendIn > 0
              ? `Resend in ${Math.floor(resendIn / 60)}:${String(resendIn % 60).padStart(2, "0")}`
              : "Resend code"}
          </button>
        </div>
      </form>
    );
  }

  return (
    <form onSubmit={handleRegister} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="reg-name">Full name</Label>
        <Input id="reg-name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Nora Khan" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="reg-email">Email</Label>
        <Input id="reg-email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@nezent.io" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="reg-pass">Password</Label>
        <Input id="reg-pass" type="password" autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 8 characters" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="reg-pass2">Confirm password</Label>
        <Input id="reg-pass2" type="password" autoComplete="new-password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Re-enter password" />
      </div>
      <Button type="submit" className="w-full" disabled={loading}>
        {loading && <Loader2 className="h-4 w-4 animate-spin" />}
        Send verification code
      </Button>
    </form>
  );
}
