import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import * as React from "react";
import { ArrowLeft, ArrowRight, Layers, Phone, ShieldCheck } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { useAuth } from "@/lib/store";
import { sendOtpApi, verifyOtpApi } from "@/lib/api";
import { toast } from "sonner";

export const Route = createFileRoute("/login")({
  component: LoginPage,
});

function LoginPage() {
  const [step, setStep] = React.useState<"mobile" | "otp">("mobile");
  const [mobile, setMobile] = React.useState("");
  const [otp, setOtp] = React.useState("");
  const [resendIn, setResendIn] = React.useState(0);
  const [loading, setLoading] = React.useState(false);

  const navigate = useNavigate();
  const loginWithApiUser = useAuth((s) => s.loginWithApiUser);

  // Countdown timer for resend
  React.useEffect(() => {
    if (resendIn <= 0) return;
    const t = setTimeout(() => setResendIn((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [resendIn]);

  // ── Step 1: Send OTP ────────────────────────────────────────────────────────
  const sendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^\d{10}$/.test(mobile)) {
      toast.error("Enter a valid 10-digit mobile number");
      return;
    }

    setLoading(true);
    try {
      const res = await sendOtpApi(mobile);
      if (res.status === "1") {
        setStep("otp");
        setResendIn(30);
        setOtp("");
        toast.success(`OTP sent to +91 ${mobile}`);
      } else {
        toast.error(res.error || "Failed to send OTP");
      }
    } catch (err: any) {
      toast.error(err.message || "Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // ── Step 2: Verify OTP ──────────────────────────────────────────────────────
  const verify = async (e: React.FormEvent) => {
    e.preventDefault();
    if (otp.length !== 6) {
      toast.error("Enter the 6-digit OTP");
      return;
    }

    setLoading(true);
    try {
      const res = await verifyOtpApi(mobile, otp);
      if (res.status === "1" && res.result && res.result.length > 0) {
         localStorage.setItem("Loginmobilenumber", mobile);
        loginWithApiUser(res.result[0]); // store full user row
        toast.success("Welcome back!");
        navigate({ to: "/" });
      } else {
        toast.error(res.error || "Invalid OTP. Please try again.");
      }
    } catch (err: any) {
      toast.error(err.message || "Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // ── Resend OTP ──────────────────────────────────────────────────────────────
  const resendOtp = async () => {
    setLoading(true);
    try {
      const res = await sendOtpApi(mobile);
      if (res.status === "1") {
        setResendIn(30);
        setOtp("");
        toast.success("OTP resent");
      } else {
        toast.error(res.error || "Failed to resend OTP");
      }
    } catch (err: any) {
      toast.error(err.message || "Network error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-gradient-auth flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-[440px] animate-fade-in">
        {/* Logo / Heading */}
        <div className="flex flex-col items-center gap-3 mb-6">
          <div className="h-14 w-14 rounded-2xl bg-white/15 backdrop-blur grid place-items-center shadow-fab">
            <Layers className="h-6 w-6 text-white" />
          </div>
          <div className="text-center">
            <h1 className="font-display text-2xl font-semibold text-white">Motto Project</h1>
            <p className="text-sm text-white/70 mt-1">
              {step === "mobile" ? "Sign in with your mobile number" : "Verify your number"}
            </p>
          </div>
        </div>

        {step === "mobile" ? (
          /* ── Mobile number step ─────────────────────────────────────────── */
          <form onSubmit={sendOtp} className="glass rounded-2xl p-6 sm:p-7 space-y-5">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold uppercase tracking-wide text-white/80">
                Mobile Number
              </Label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-white/70 text-sm font-medium pointer-events-none flex items-center gap-1.5">
                  <Phone className="h-4 w-4" /> +91
                </span>
                <Input
                  inputMode="numeric"
                  value={mobile}
                  onChange={(e) => setMobile(e.target.value.replace(/\D/g, "").slice(0, 10))}
                  placeholder="10-digit mobile"
                  className="pl-[68px] bg-white/10 border-white/20 text-white placeholder:text-white/50 focus-visible:ring-white/40 h-11"
                  disabled={loading}
                />
              </div>
              <p className="text-[11px] text-white/60 pt-1">
                We'll send a 6-digit OTP to verify your number.
              </p>
            </div>

            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-primary text-primary-foreground hover:opacity-95 h-11 text-sm font-semibold"
            >
              {loading ? "Sending…" : (
                <>Send OTP <ArrowRight className="h-4 w-4 ml-1.5" /></>
              )}
            </Button>

            {/* <p className="text-center text-sm text-white/70">
              Don't have an account?{" "}
              <Link to="/register" className="text-white font-medium hover:underline">
                Register
              </Link>
            </p> */}
          </form>
        ) : (
          /* ── OTP verification step ──────────────────────────────────────── */
          <form onSubmit={verify} className="glass rounded-2xl p-6 sm:p-7 space-y-5">
            <button
              type="button"
              onClick={() => setStep("mobile")}
              className="flex items-center gap-1.5 text-xs text-white/70 hover:text-white"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Change number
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

            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-primary text-primary-foreground hover:opacity-95 h-11 text-sm font-semibold"
            >
              {loading ? "Verifying…" : "Verify & Login"}
            </Button>

            <div className="text-center text-sm text-white/70">
              Didn't receive it?{" "}
              {resendIn > 0 ? (
                <span className="text-white/50">Resend in {resendIn}s</span>
              ) : (
                <button
                  type="button"
                  onClick={resendOtp}
                  disabled={loading}
                  className="text-white font-medium hover:underline disabled:opacity-50"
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