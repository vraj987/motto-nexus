import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import * as React from "react";
import { Check, Eye, EyeOff, KeyRound, Layers, Lock, Phone, User as UserIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/lib/store";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/register")({
  component: RegisterPage,
});

function RegisterPage() {
  const [fullName, setFullName] = React.useState("");
  const [mobile, setMobile] = React.useState("");
  const [code, setCode] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [confirm, setConfirm] = React.useState("");
  const [show, setShow] = React.useState(false);
  const navigate = useNavigate();
  const register = useAuth((s) => s.register);

  const valid = {
    fullName: fullName.trim().length > 1,
    mobile: /^\d{10}$/.test(mobile),
    code: code.trim().length >= 3,
    password: password.length >= 6,
    confirm: confirm.length >= 6 && confirm === password,
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (Object.values(valid).some((v) => !v)) return toast.error("Please fix the highlighted fields");
    register({ fullName, mobile, code });
    toast.success("Account created!");
    navigate({ to: "/" });
  };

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

        <form onSubmit={submit} className="glass rounded-2xl p-6 sm:p-7 space-y-4">
          <Field label="Full Name" valid={fullName ? valid.fullName : undefined} icon={UserIcon}>
            <Input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Your full name" className={authInputCls(fullName, valid.fullName)} />
          </Field>
          <Field label="Mobile Number" valid={mobile ? valid.mobile : undefined} icon={Phone}>
            <Input inputMode="numeric" value={mobile} onChange={(e) => setMobile(e.target.value.replace(/\D/g, "").slice(0, 10))} placeholder="10-digit mobile" className={authInputCls(mobile, valid.mobile)} />
          </Field>
          <Field label="Code" valid={code ? valid.code : undefined} icon={KeyRound}>
            <Input value={code} onChange={(e) => setCode(e.target.value)} placeholder="Unique login code" className={authInputCls(code, valid.code)} />
          </Field>
          <Field label="Password" valid={password ? valid.password : undefined} icon={Lock}>
            <div className="relative">
              <Input type={show ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 6 characters" className={cn(authInputCls(password, valid.password), "pr-10")} />
              <button type="button" onClick={() => setShow((s) => !s)} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/60 hover:text-white">
                {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </Field>
          <Field label="Confirm Password" valid={confirm ? valid.confirm : undefined} icon={Lock}>
            <Input type={show ? "text" : "password"} value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="Re-enter password" className={authInputCls(confirm, valid.confirm)} />
          </Field>

          <Button type="submit" className="w-full bg-gradient-primary text-primary-foreground hover:opacity-95 h-11 text-sm font-semibold mt-2">
            Create Account
          </Button>

          <p className="text-center text-sm text-white/70">
            Already have an account?{" "}
            <Link to="/login" className="text-white font-medium hover:underline">Login</Link>
          </p>
        </form>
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
