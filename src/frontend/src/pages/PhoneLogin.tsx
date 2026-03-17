import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useState } from "react";
import { toast } from "sonner";

interface Props {
  onCustomerLogin: () => void;
  onWorkerLogin: () => void;
}

export function PhoneLogin({ onCustomerLogin, onWorkerLogin }: Props) {
  const [step, setStep] = useState<"phone" | "otp" | "role">("phone");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");

  const handleSendOtp = () => {
    if (phone.length < 10) {
      toast.error("Please enter a valid phone number");
      return;
    }
    toast.success(`OTP sent to ${phone}`);
    setStep("otp");
  };

  const handleVerifyOtp = () => {
    if (otp.length !== 4) {
      toast.error("Enter the 4-digit OTP");
      return;
    }
    toast.success("Phone verified!");
    setStep("role");
  };

  return (
    <div className="mobile-shell flex flex-col">
      {/* Header */}
      <div className="bg-[oklch(0.15_0.06_258)] text-white px-4 pt-12 pb-8">
        <div className="flex items-center gap-2 mb-6">
          <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center">
            <span className="text-white font-bold text-sm">Q</span>
          </div>
          <span className="font-display font-bold text-lg">QuickUstaad</span>
        </div>
        <h1 className="font-display text-2xl font-bold mb-1">
          {step === "phone"
            ? "Welcome Back"
            : step === "otp"
              ? "Verify OTP"
              : "Select Role"}
        </h1>
        <p className="text-white/70 text-sm">
          {step === "phone"
            ? "Enter your phone number to continue"
            : step === "otp"
              ? `We sent a code to ${phone}`
              : "How do you want to use QuickUstaad?"}
        </p>
      </div>

      <div className="flex-1 px-4 py-8 bg-background">
        {step === "phone" && (
          <div className="space-y-4">
            <div>
              <Label className="text-navy font-medium">Phone Number</Label>
              <div className="flex gap-2 mt-1">
                <div className="flex items-center px-3 border border-border rounded-lg bg-muted text-sm text-muted-foreground">
                  🇵🇰 +92
                </div>
                <Input
                  type="tel"
                  placeholder="3XX XXXXXXX"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="flex-1"
                  maxLength={11}
                />
              </div>
            </div>
            <Button
              onClick={handleSendOtp}
              className="w-full bg-blue-brand text-white hover:opacity-90"
              size="lg"
            >
              Send OTP
            </Button>
          </div>
        )}

        {step === "otp" && (
          <div className="space-y-4">
            <div>
              <Label className="text-navy font-medium">4-Digit OTP</Label>
              <Input
                type="number"
                placeholder="0000"
                value={otp}
                onChange={(e) => setOtp(e.target.value.slice(0, 4))}
                className="mt-1 text-center text-2xl tracking-widest"
                maxLength={4}
              />
            </div>
            <Button
              onClick={handleVerifyOtp}
              className="w-full bg-blue-brand text-white hover:opacity-90"
              size="lg"
            >
              Verify OTP
            </Button>
            <button
              type="button"
              onClick={() => setStep("phone")}
              className="w-full text-sm text-muted-foreground text-center"
            >
              Change number
            </button>
          </div>
        )}

        {step === "role" && (
          <div className="space-y-4">
            <p className="text-center text-muted-foreground text-sm mb-6">
              Choose how you want to continue
            </p>
            <button
              type="button"
              onClick={onCustomerLogin}
              className="w-full p-5 rounded-2xl border-2 border-blue-brand/20 bg-blue-brand/5 hover:border-blue-brand hover:bg-blue-brand/10 transition-all text-left"
            >
              <div className="flex items-center gap-4">
                <span className="text-3xl">📱</span>
                <div>
                  <p className="font-semibold text-navy">I need a service</p>
                  <p className="text-sm text-muted-foreground">
                    Find and hire skilled workers nearby
                  </p>
                </div>
              </div>
            </button>
            <button
              type="button"
              onClick={onWorkerLogin}
              className="w-full p-5 rounded-2xl border-2 border-teal/20 bg-teal/5 hover:border-teal hover:bg-teal/10 transition-all text-left"
            >
              <div className="flex items-center gap-4">
                <span className="text-3xl">🔨</span>
                <div>
                  <p className="font-semibold text-navy">I am a worker</p>
                  <p className="text-sm text-muted-foreground">
                    Receive jobs and grow your business
                  </p>
                </div>
              </div>
            </button>
          </div>
        )}
      </div>

      <div className="text-center text-xs text-muted-foreground pb-6">
        Developed by <span className="font-medium">Mr Zeeshan Nisar</span>
      </div>
    </div>
  );
}
