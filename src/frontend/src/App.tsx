import { Toaster } from "@/components/ui/sonner";
import { useState } from "react";
import {
  type Booking,
  type ChatMessage,
  INITIAL_BOOKINGS,
  INITIAL_CHATS,
  WORKER_JOB_REQUESTS,
} from "./data/seedData";
import { ChatScreen } from "./pages/ChatScreen";
import { CustomerBookings } from "./pages/CustomerBookings";
import { CustomerHome } from "./pages/CustomerHome";
import { JobRequestForm } from "./pages/JobRequestForm";
import { LandingPage } from "./pages/LandingPage";
import { PhoneLogin } from "./pages/PhoneLogin";
import { WorkerDashboard } from "./pages/WorkerDashboard";
import { WorkerProfilePage } from "./pages/WorkerProfilePage";

export type Screen =
  | "landing"
  | "login"
  | "customer-home"
  | "worker-profile"
  | "job-request"
  | "customer-bookings"
  | "chat"
  | "worker-dashboard";

export type UserRole = "customer" | "worker";

export interface AppState {
  screen: Screen;
  role: UserRole | null;
  selectedWorkerId: string | null;
  bookings: Booking[];
  chats: ChatMessage[];
  workerJobRequests: Booking[];
  activeChatBookingId: string | null;
  customerTab: "home" | "bookings" | "profile";
}

export default function App() {
  const [state, setState] = useState<AppState>({
    screen: "landing",
    role: null,
    selectedWorkerId: null,
    bookings: INITIAL_BOOKINGS,
    chats: INITIAL_CHATS,
    workerJobRequests: WORKER_JOB_REQUESTS,
    activeChatBookingId: null,
    customerTab: "home",
  });

  const navigate = (screen: Screen, extra?: Partial<AppState>) => {
    setState((prev) => ({ ...prev, screen, ...extra }));
  };

  const addBooking = (b: Booking) =>
    setState((prev) => ({ ...prev, bookings: [b, ...prev.bookings] }));
  const sendMessage = (msg: ChatMessage) =>
    setState((prev) => ({ ...prev, chats: [...prev.chats, msg] }));
  const handleAcceptJob = (id: string) =>
    setState((prev) => ({
      ...prev,
      workerJobRequests: prev.workerJobRequests.map((j) =>
        j.id === id ? { ...j, status: "accepted" as const } : j,
      ),
    }));
  const handleRejectJob = (id: string) =>
    setState((prev) => ({
      ...prev,
      workerJobRequests: prev.workerJobRequests.map((j) =>
        j.id === id ? { ...j, status: "rejected" as const } : j,
      ),
    }));
  const markReviewLeft = (id: string) =>
    setState((prev) => ({
      ...prev,
      bookings: prev.bookings.map((b) =>
        b.id === id ? { ...b, reviewLeft: true } : b,
      ),
    }));

  const renderScreen = () => {
    switch (state.screen) {
      case "landing":
        return <LandingPage onLogin={() => navigate("login")} />;
      case "login":
        return (
          <PhoneLogin
            onCustomerLogin={() =>
              navigate("customer-home", { role: "customer" })
            }
            onWorkerLogin={() =>
              navigate("worker-dashboard", { role: "worker" })
            }
          />
        );
      case "customer-home":
        return (
          <CustomerHome
            onViewWorker={(id) =>
              navigate("worker-profile", { selectedWorkerId: id })
            }
            onViewBookings={() => navigate("customer-bookings")}
            onLogout={() => navigate("landing")}
          />
        );
      case "worker-profile":
        return (
          <WorkerProfilePage
            workerId={state.selectedWorkerId!}
            onBack={() => navigate("customer-home")}
            onRequestService={(id) =>
              navigate("job-request", { selectedWorkerId: id })
            }
          />
        );
      case "job-request":
        return (
          <JobRequestForm
            workerId={state.selectedWorkerId!}
            onBack={() => navigate("worker-profile")}
            onSubmit={(b) => {
              addBooking(b);
              navigate("customer-bookings");
            }}
          />
        );
      case "customer-bookings":
        return (
          <CustomerBookings
            bookings={state.bookings}
            onBack={() => navigate("customer-home")}
            onOpenChat={(bookingId) =>
              navigate("chat", { activeChatBookingId: bookingId })
            }
            onMarkReview={markReviewLeft}
          />
        );
      case "chat":
        return (
          <ChatScreen
            bookingId={state.activeChatBookingId!}
            bookings={state.bookings}
            messages={state.chats.filter(
              (m) => m.bookingId === state.activeChatBookingId,
            )}
            onBack={() => navigate("customer-bookings")}
            onSend={sendMessage}
          />
        );
      case "worker-dashboard":
        return (
          <WorkerDashboard
            jobRequests={state.workerJobRequests}
            onAccept={handleAcceptJob}
            onReject={handleRejectJob}
            onLogout={() => navigate("landing")}
          />
        );
      default:
        return <LandingPage onLogin={() => navigate("login")} />;
    }
  };

  return (
    <div className="min-h-dvh bg-muted">
      {renderScreen()}
      <Toaster position="top-center" richColors />
    </div>
  );
}
