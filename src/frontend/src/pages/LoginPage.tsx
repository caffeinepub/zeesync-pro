import { Button } from "@/components/ui/button";
import { Clock, Shield, TrendingUp, Zap } from "lucide-react";
import { motion } from "motion/react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export function LoginPage() {
  const { login, isLoggingIn } = useInternetIdentity();

  return (
    <div
      className="min-h-screen bg-navy-deep flex flex-col"
      style={{
        background:
          "linear-gradient(160deg, oklch(0.12 0.07 258) 0%, oklch(0.18 0.06 255) 60%, oklch(0.22 0.05 250) 100%)",
      }}
    >
      {/* Logo Section */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-12">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-10"
        >
          <div className="inline-flex items-center gap-3 mb-6">
            <div className="w-14 h-14 rounded-2xl bg-cyan-accent flex items-center justify-center shadow-lg">
              <Zap
                className="w-8 h-8 text-navy-deep"
                style={{ color: "oklch(0.12 0.07 258)" }}
              />
            </div>
          </div>
          <h1 className="font-display text-4xl font-bold text-white tracking-tight mb-2">
            ZeeSync Pro
          </h1>
          <p className="text-base" style={{ color: "oklch(0.72 0.18 200)" }}>
            Sales Order Sync Platform
          </p>
        </motion.div>

        {/* Feature Pills */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="grid grid-cols-2 gap-3 mb-10 w-full max-w-sm"
        >
          {[
            { icon: Clock, label: "Auto Deadline Tracking" },
            { icon: TrendingUp, label: "Performance Analytics" },
            { icon: Shield, label: "Secure & Reliable" },
            { icon: Zap, label: "Instant GPS Sync" },
          ].map(({ icon: Icon, label }) => (
            <div
              key={label}
              className="flex items-center gap-2 rounded-xl px-3 py-2.5"
              style={{
                background: "oklch(1 0 0 / 0.07)",
                border: "1px solid oklch(1 0 0 / 0.12)",
              }}
            >
              <Icon
                className="w-4 h-4 flex-shrink-0"
                style={{ color: "oklch(0.72 0.18 200)" }}
              />
              <span
                className="text-xs font-medium"
                style={{ color: "oklch(0.88 0.02 240)" }}
              >
                {label}
              </span>
            </div>
          ))}
        </motion.div>

        {/* Login Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.5 }}
          className="w-full max-w-sm rounded-2xl p-6"
          style={{
            background: "oklch(1 0 0 / 0.06)",
            border: "1px solid oklch(1 0 0 / 0.12)",
            backdropFilter: "blur(20px)",
          }}
        >
          <p
            className="text-sm text-center mb-5"
            style={{ color: "oklch(0.78 0.03 240)" }}
          >
            Sign in with your Internet Identity to access ZeeSync Pro. Secure,
            fast, and always available.
          </p>
          <Button
            onClick={() => login()}
            disabled={isLoggingIn}
            data-ocid="login.primary_button"
            className="w-full h-12 text-base font-semibold rounded-xl"
            style={{
              background: "oklch(0.72 0.18 200)",
              color: "oklch(0.12 0.07 258)",
            }}
          >
            {isLoggingIn ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                Connecting...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <Shield className="w-5 h-5" />
                Sign In Securely
              </span>
            )}
          </Button>
        </motion.div>
      </div>

      {/* Footer */}
      <footer className="text-center py-6 px-4">
        <p className="text-xs" style={{ color: "oklch(0.55 0.04 250)" }}>
          Created by Mr Zeeshan Nisar
        </p>
        <p className="text-xs mt-1" style={{ color: "oklch(0.45 0.03 250)" }}>
          © {new Date().getFullYear()}.{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="underline underline-offset-2"
          >
            Built with ❤️ using caffeine.ai
          </a>
        </p>
      </footer>
    </div>
  );
}
