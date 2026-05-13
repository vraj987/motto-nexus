import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import * as React from "react";
import { Eye, EyeOff, KeyRound, Layers, Lock } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/lib/store";
import { toast } from "sonner";

export const Route = createFileRoute("/login")({
  component: LoginPage,
});

function LoginPage() {
  const [code, setCode] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [show, setShow] = React.useState(false);
  const navigate = useNavigate();
  const login = useAuth((s) => s.login);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!code || !password) return toast.error("Enter your code and password");
    login(code);
    toast.success("Welcome back!");
    navigate({ to: "/" });
  };

  return (
    <div className="min-h-screen w-full bg-gradient-auth flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-[420px] animate-fade-in">
        <div className="flex flex-col items-center gap-3 mb-6">
          <div className="h-14 w-14 rounded-2xl bg-white/15 backdrop-blur grid place-items-center shadow-fab">
            <Layers className="h-6 w-6 text-white" />
          </div>
          <div className="text-center">
            <h1 className="font-display text-2xl font-semibold text-white">Motto Project</h1>
            <p className="text-sm text-white/70 mt-1">Sign in to continue</p>
          </div>
        </div>

        <form onSubmit={submit} className="glass rounded-2xl p-6 sm:p-7 space-y-5">
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold uppercase tracking-wide text-white/80">Code</Label>
            <div className="relative">
              <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/60" />
              <Input
                value={code}
                onChange={(e) => setCode(e.target.value)}
                placeholder="Your unique code"
                className="pl-9 bg-white/10 border-white/20 text-white placeholder:text-white/50 focus-visible:ring-white/40"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs font-semibold uppercase tracking-wide text-white/80">Password</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/60" />
              <Input
                type={show ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="pl-9 pr-10 bg-white/10 border-white/20 text-white placeholder:text-white/50 focus-visible:ring-white/40"
              />
              <button
                type="button"
                onClick={() => setShow((s) => !s)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-white/60 hover:text-white"
                aria-label={show ? "Hide password" : "Show password"}
              >
                {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <Button type="submit" className="w-full bg-gradient-primary text-primary-foreground hover:opacity-95 h-11 text-sm font-semibold">
            Login
          </Button>

          <p className="text-center text-sm text-white/70">
            Don't have an account?{" "}
            <Link to="/register" className="text-white font-medium hover:underline">Register</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
