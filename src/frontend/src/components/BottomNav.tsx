interface Props {
  active: "home" | "bookings" | "profile";
  onHome: () => void;
  onBookings: () => void;
  onProfile: () => void;
}

export function BottomNav({ active, onHome, onBookings, onProfile }: Props) {
  const items = [
    { key: "home" as const, icon: "🏠", label: "Home", action: onHome },
    {
      key: "bookings" as const,
      icon: "📝",
      label: "Bookings",
      action: onBookings,
    },
    {
      key: "profile" as const,
      icon: "👤",
      label: "Profile",
      action: onProfile,
    },
  ];

  return (
    <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-[430px] bg-white border-t border-border z-50">
      <div className="flex">
        {items.map((item) => (
          <button
            type="button"
            key={item.key}
            onClick={item.action}
            className={`flex-1 flex flex-col items-center gap-1 py-3 text-xs transition-colors ${
              active === item.key
                ? "text-blue-brand font-semibold"
                : "text-muted-foreground"
            }`}
          >
            <span className="text-xl">{item.icon}</span>
            <span>{item.label}</span>
            {active === item.key && (
              <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-8 h-0.5 bg-blue-brand rounded-full" />
            )}
          </button>
        ))}
      </div>
    </div>
  );
}
