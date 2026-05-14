import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import * as React from "react";
import { ArrowLeft, ArrowRight, Check, KeyRound, Layers, Phone, ShieldCheck, User as UserIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { useAuth } from "@/lib/store";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/register")({
  component: RegisterPage,
});

function RegisterPage() {
  const [step, setStep] = React.useState<"details" | "otp">("details");
  const [fullName, setFullName] = React.useState("");
  const [mobile, setMobile] = React.useState("");
  const [code, setCode] = React.useState("");
  const [otp, setOtp] = React.useState("");
  const [resendIn, setResendIn] = React.useState(0);
  const navigate = useNavigate();
  const register = useAuth((s) => s.register);

  React.useEffect(() => {
    if (resendIn <= 0) return;
    const t = setTimeout(() => setResendIn((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [resendIn]);

  const valid = {
    fullName: fullName.trim().length > 1,
    mobile: /^\d{10}$/.test(mobile),
    code: code.trim().length >= 3,
  };
  const allValid = Object.values(valid).every(Boolean);

  const sendOtp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!allValid) return toast.error("Please fill all fields correctly");
    setStep("otp");
    setResendIn(30);
    toast.success(`OTP sent to +91 ${mobile}`, { description: "Use 123456 for demo" });
  };

  const verify = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length !== 6) return toast.error("Enter the 6-digit OTP");
    register({ fullName, mobile, code });
    toast.success("Account created!");
    navigate({ to: "/" });
  };

  const steps = [
    { n: 1, label: "Details" },
    { n: 2, label: "Verify" },
  ];

  return (
    <div className="min-h-screen w-full bg-gradient-auth flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-[460px] animate-fade-in">
        <div className="flex flex-col items-center gap-3 mb-6">
          <div className="h-14 w-14 rounded-2xl bg-white/15 backdrop-blur grid place-items-center shadow-fab">
            <Layers className="h-6 w-6 text-white" />
          </div>
          <div className="text-center">
            <h1 className="font-display text-2xl font-semibold text-white">Create your account</h1>
            <p className="text-sm text-white/70 mt-1">Join Motto Project today</p>
          </div>
        </div>

        {/* Stepper */}
        <div className="flex items-center justify-center gap-2 mb-5">
          {steps.map((s, i) => {
            const active = (step === "details" && s.n === 1) || (step === "otp" && s.n === 2);
            const done = step === "otp" && s.n === 1;
            return (
              <React.Fragment key={s.n}>
                <div className={cn(
                  "flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium transition",
                  active && "bg-white text-navy",
                  done && "bg-white/20 text-white",
                  !active && !done && "bg-white/10 text-white/60",
                )}>
                  <span className={cn(
                    "h-5 w-5 rounded-full grid place-items-center text-[10px]",
                    active ? "bg-navy text-white" : done ? "bg-white text-navy" : "bg-white/20 text-white/70"
                  )}>
                    {done ? <Check className="h-3 w-3" /> : s.n}
                  </span>
                  {s.label}
                </div>
                {i < steps.length - 1 && <div className="h-px w-6 bg-white/30" />}
              </React.Fragment>
            );
          })}
        </div>

        {step === "details" ? (
          <form onSubmit={sendOtp} className="glass rounded-2xl p-6 sm:p-7 space-y-4">
            <Field label="Full Name" valid={fullName ? valid.fullName : undefined} icon={UserIcon}>
              <Input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Your full name" className={authInputCls(fullName, valid.fullName)} />
            </Field>
            <Field label="Mobile Number" valid={mobile ? valid.mobile : undefined} icon={Phone}>
              <Input inputMode="numeric" value={mobile} onChange={(e) => setMobile(e.target.value.replace(/\D/g, "").slice(0, 10))} placeholder="10-digit mobile" className={authInputCls(mobile, valid.mobile)} />
            </Field>
            <Field label="Code" valid={code ? valid.code : undefined} icon={KeyRound}>
              <Input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Unique login code" className={authInputCls(code, valid.code)} />
            </Field>

            <Button type="submit" className="w-full bg-gradient-primary text-primary-foreground hover:opacity-95 h-11 text-sm font-semibold mt-2">
              Send OTP <ArrowRight className="h-4 w-4 ml-1.5" />
            </Button>

            <p className="text-center text-sm text-white/70">
              Already have an account?{" "}
              <Link to="/login" className="text-white font-medium hover:underline">Login</Link>
            </p>
          </form>
        ) : (
          <form onSubmit={verify} className="glass rounded-2xl p-6 sm:p-7 space-y-5">
            <button
              type="button"
              onClick={() => setStep("details")}
              className="flex items-center gap-1.5 text-xs text-white/70 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Edit details
            </button>

            <div className="text-center space-y-1">
              <div className="mx-auto h-12 w-12 rounded-full bg-white/10 grid place-items-center">
                <ShieldCheck className="h-5 w-5 text-white" />
              </div>
              <p className="text-sm text-white/80 pt-2">Enter the OTP sent to</p>
              <p className="text-white font-semibold">+91 {mobile}</p>
            </div>

            <div className="flex justify-center">
              <InputOTP maxLength={6} value={otp} onChange={setOtp}>
                <InputOTPGroup className="gap-2">
                  {[0, 1, 2, 3, 4, 5].map((i) => (
                    <InputOTPSlot
                      key={i}
                      index={i}
                      className="h-12 w-11 rounded-lg border border-white/25 bg-white/10 text-white text-base font-semibold first:rounded-l-lg last:rounded-r-lg"
                    />
                  ))}
                </InputOTPGroup>
              </InputOTP>
            </div>

            <Button type="submit" className="w-full bg-gradient-primary text-primary-foreground hover:opacity-95 h-11 text-sm font-semibold">
              Verify & Create Account
            </Button>

            <div className="text-center text-sm text-white/70">
              Didn't receive it?{" "}
              {resendIn > 0 ? (
                <span className="text-white/50">Resend in {resendIn}s</span>
              ) : (
                <button
                  type="button"
                  onClick={() => { setResendIn(30); toast.success("OTP resent"); }}
                  className="text-white font-medium hover:underline"
                >
                  Resend OTP
                </button>
              )}
            </div>
          </form>
        )}
      </div>
    </div>
  );
}

function authInputCls(value: string, ok?: boolean) {
  return cn(
    "pl-9 bg-white/10 border-white/20 text-white placeholder:text-white/50 focus-visible:ring-white/40",
    value && ok === true && "border-success/70",
    value && ok === false && "border-destructive/80",
  );
}

function Field({ label, valid, icon: Icon, children }: { label: string; valid?: boolean; icon: React.ElementType; children: React.ReactNode }) {
  return (
    <div className="space-y-1.5">
      <Label className="text-xs font-semibold uppercase tracking-wide text-white/80 flex items-center justify-between">
        <span>{label}</span>
        {valid === true && <Check className="h-3.5 w-3.5 text-success" />}
      </Label>
      <div className="relative">
        <Icon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/60 z-10" />
        {children}
      </div>
    </div>
  );
}
