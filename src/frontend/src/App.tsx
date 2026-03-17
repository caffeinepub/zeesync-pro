import { Skeleton } from "@/components/ui/skeleton";
import { Toaster } from "@/components/ui/sonner";
import { useEffect, useState } from "react";
import { UserRole } from "./backend.d";
import { useInternetIdentity } from "./hooks/useInternetIdentity";
import { useMyProfile, useUserRole } from "./hooks/useQueries";
import { AdminDashboard } from "./pages/AdminDashboard";
import { BookerView } from "./pages/BookerView";
import { ClaimNamePage } from "./pages/ClaimNamePage";
import { LoginPage } from "./pages/LoginPage";

function LoadingScreen() {
  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center gap-4"
      style={{
        background:
          "linear-gradient(160deg, oklch(0.12 0.07 258) 0%, oklch(0.18 0.06 255) 60%, oklch(0.22 0.05 250) 100%)",
      }}
    >
      <div
        className="w-14 h-14 rounded-2xl flex items-center justify-center animate-pulse"
        style={{ background: "oklch(0.72 0.18 200)" }}
      >
        <span
          className="text-2xl font-bold"
          style={{ color: "oklch(0.12 0.07 258)" }}
        >
          Z
        </span>
      </div>
      <p
        className="text-sm font-medium"
        style={{ color: "oklch(0.72 0.18 200)" }}
      >
        Loading ZeeSync Pro...
      </p>
    </div>
  );
}

export default function App() {
  const { identity, isInitializing } = useInternetIdentity();
  const { data: role, isLoading: roleLoading } = useUserRole();
  const { data: profile, isLoading: profileLoading } = useMyProfile();
  const [claimedName, setClaimedName] = useState<string | null>(null);

  const isLoggedIn = !!identity;

  // Show loading while initializing identity or fetching role
  if (isInitializing || (isLoggedIn && (roleLoading || profileLoading))) {
    return (
      <>
        <LoadingScreen />
        <Toaster position="top-center" richColors />
      </>
    );
  }

  // Not logged in
  if (!isLoggedIn) {
    return (
      <>
        <LoginPage />
        <Toaster position="top-center" richColors />
      </>
    );
  }

  // Admin
  if (role === UserRole.admin) {
    return (
      <>
        <AdminDashboard />
        <Toaster position="top-center" richColors />
      </>
    );
  }

  // User (order booker) — check if they have a profile
  if (role === UserRole.user) {
    const name = claimedName ?? profile;
    if (!name) {
      return (
        <>
          <ClaimNamePage onClaimed={(n) => setClaimedName(n)} />
          <Toaster position="top-center" richColors />
        </>
      );
    }
    return (
      <>
        <BookerView bookerName={name} />
        <Toaster position="top-center" richColors />
      </>
    );
  }

  // Guest — show login
  return (
    <>
      <LoginPage />
      <Toaster position="top-center" richColors />
    </>
  );
}
