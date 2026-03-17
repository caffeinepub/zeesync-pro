import { Button } from "@/components/ui/button";
import { CheckCircle2, UserCircle, Zap } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { toast } from "sonner";
import { useClaimBookerName } from "../hooks/useQueries";

const BOOKER_NAMES = [
  "Haroon",
  "Shakeel Ahmed",
  "Naila Yousaf",
  "Intikhab Alam",
  "Hammad Naeem",
  "Asim Rasheed",
  "Shahbaz Bajwa",
];

interface ClaimNamePageProps {
  onClaimed: (name: string) => void;
}

export function ClaimNamePage({ onClaimed }: ClaimNamePageProps) {
  const [selected, setSelected] = useState<string | null>(null);
  const claimMutation = useClaimBookerName();

  const handleClaim = async () => {
    if (!selected) return;
    try {
      await claimMutation.mutateAsync(selected);
      toast.success(`Welcome, ${selected}! Your profile is set up.`);
      onClaimed(selected);
    } catch (err: any) {
      toast.error(err.message ?? "Failed to claim name");
    }
  };

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{
        background:
          "linear-gradient(160deg, oklch(0.12 0.07 258) 0%, oklch(0.18 0.06 255) 60%, oklch(0.22 0.05 250) 100%)",
      }}
    >
      <div className="flex-1 flex flex-col items-center justify-center px-5 py-10">
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <div className="inline-flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-2xl bg-cyan-accent flex items-center justify-center">
              <Zap
                className="w-7 h-7"
                style={{ color: "oklch(0.12 0.07 258)" }}
              />
            </div>
          </div>
          <h1 className="font-display text-3xl font-bold text-white mb-2">
            Select Your Name
          </h1>
          <p className="text-sm" style={{ color: "oklch(0.72 0.04 240)" }}>
            Choose your profile to get started with ZeeSync Pro
          </p>
        </motion.div>

        <div className="w-full max-w-sm space-y-2.5">
          {BOOKER_NAMES.map((name, idx) => (
            <motion.button
              key={name}
              data-ocid={`claim.name.item.${idx + 1}`}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.06, duration: 0.35 }}
              onClick={() => setSelected(name)}
              className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-left transition-all ${
                selected === name
                  ? "ring-2 ring-cyan-accent"
                  : "hover:bg-white/10"
              }`}
              style={{
                background:
                  selected === name
                    ? "oklch(0.72 0.18 200 / 0.15)"
                    : "oklch(1 0 0 / 0.06)",
                border: `1px solid ${selected === name ? "oklch(0.72 0.18 200 / 0.5)" : "oklch(1 0 0 / 0.12)"}`,
              }}
            >
              <div
                className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0"
                style={{
                  background: "oklch(0.72 0.18 200 / 0.2)",
                  color: "oklch(0.72 0.18 200)",
                }}
              >
                {name.charAt(0)}
              </div>
              <span
                className="font-medium"
                style={{ color: "oklch(0.92 0.01 240)" }}
              >
                {name}
              </span>
              {selected === name && (
                <CheckCircle2
                  className="w-5 h-5 ml-auto"
                  style={{ color: "oklch(0.72 0.18 200)" }}
                />
              )}
            </motion.button>
          ))}
        </div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="w-full max-w-sm mt-6"
        >
          <Button
            onClick={handleClaim}
            disabled={!selected || claimMutation.isPending}
            className="w-full h-12 text-base font-semibold rounded-xl"
            style={{
              background: "oklch(0.72 0.18 200)",
              color: "oklch(0.12 0.07 258)",
            }}
          >
            {claimMutation.isPending ? (
              <span className="flex items-center gap-2">
                <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                Setting up...
              </span>
            ) : (
              <span className="flex items-center gap-2">
                <UserCircle className="w-5 h-5" />
                Confirm Identity
              </span>
            )}
          </Button>
        </motion.div>
      </div>

      <footer className="text-center py-5 px-4">
        <p className="text-xs" style={{ color: "oklch(0.45 0.03 250)" }}>
          Created by Mr Zeeshan Nisar
        </p>
      </footer>
    </div>
  );
}
