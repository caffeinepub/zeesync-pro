import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { BottomNav } from "../components/BottomNav";
import { CATEGORIES, type Category, WORKERS } from "../data/seedData";

interface Props {
  onViewWorker: (id: string) => void;
  onViewBookings: () => void;
  onLogout: () => void;
}

export function CustomerHome({
  onViewWorker,
  onViewBookings,
  onLogout,
}: Props) {
  const [search, setSearch] = useState("");
  const [activeCategory, setActiveCategory] = useState<Category | "All">("All");
  const [filterAvailable, setFilterAvailable] = useState(false);
  const [filterTopRated, setFilterTopRated] = useState(false);

  const filtered = WORKERS.filter((w) => {
    const matchSearch =
      w.name.toLowerCase().includes(search.toLowerCase()) ||
      w.category.toLowerCase().includes(search.toLowerCase());
    const matchCat = activeCategory === "All" || w.category === activeCategory;
    const matchAvail = !filterAvailable || w.isAvailable;
    const matchRating = !filterTopRated || w.rating >= 4.7;
    return matchSearch && matchCat && matchAvail && matchRating;
  });

  return (
    <div className="mobile-shell bottom-nav-safe bg-muted">
      {/* Header */}
      <div className="bg-[oklch(0.15_0.06_258)] text-white px-4 pt-10 pb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <p className="text-white/70 text-sm">Good morning 👋</p>
            <h1 className="font-display text-xl font-bold">Find a Service</h1>
          </div>
          <button
            type="button"
            onClick={onLogout}
            className="text-white/60 text-xs"
          >
            Logout
          </button>
        </div>
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
            🔍
          </span>
          <Input
            placeholder="Search services or workers..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 bg-white/10 border-0 text-white placeholder:text-white/50 focus-visible:ring-white/30"
          />
        </div>
      </div>

      <div className="px-4 py-4">
        {/* Categories */}
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          <button
            type="button"
            onClick={() => setActiveCategory("All")}
            className={`flex-shrink-0 px-4 py-2 rounded-full text-sm font-medium transition-all ${
              activeCategory === "All"
                ? "bg-blue-brand text-white"
                : "bg-white text-navy border border-border"
            }`}
          >
            All
          </button>
          {CATEGORIES.map((c) => (
            <button
              type="button"
              key={c.label}
              onClick={() => setActiveCategory(c.label)}
              className={`flex-shrink-0 flex items-center gap-1 px-3 py-2 rounded-full text-sm font-medium transition-all ${
                activeCategory === c.label
                  ? "bg-blue-brand text-white"
                  : "bg-white text-navy border border-border"
              }`}
            >
              <span>{c.icon}</span>
              {c.label}
            </button>
          ))}
        </div>

        {/* Smart Filters */}
        <div className="flex gap-2 mt-3">
          <button
            type="button"
            onClick={() => setFilterAvailable(!filterAvailable)}
            className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
              filterAvailable
                ? "bg-teal text-white"
                : "bg-white text-muted-foreground border border-border"
            }`}
          >
            ⚫ Available Now
          </button>
          <button
            type="button"
            onClick={() => setFilterTopRated(!filterTopRated)}
            className={`flex-shrink-0 px-3 py-1.5 rounded-full text-xs font-medium transition-all ${
              filterTopRated
                ? "bg-[oklch(0.78_0.18_85)] text-white"
                : "bg-white text-muted-foreground border border-border"
            }`}
          >
            ★ Top Rated
          </button>
        </div>

        {/* Workers List */}
        <div className="mt-4 space-y-3">
          <p className="text-sm font-medium text-muted-foreground">
            {filtered.length} workers found
          </p>
          {filtered.map((worker) => (
            <button
              type="button"
              key={worker.id}
              onClick={() => onViewWorker(worker.id)}
              className="w-full bg-white rounded-2xl p-4 shadow-card hover:shadow-card-hover transition-all text-left"
            >
              <div className="flex items-start gap-3">
                <div className="w-12 h-12 rounded-full bg-blue-brand/10 flex items-center justify-center text-2xl flex-shrink-0">
                  {worker.avatar}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <p className="font-semibold text-navy">{worker.name}</p>
                      {worker.isPremium && (
                        <Badge className="bg-[oklch(0.78_0.18_85)] text-white border-0 text-[10px] px-1.5 py-0">
                          Premium
                        </Badge>
                      )}
                    </div>
                    <span className="text-xs text-muted-foreground">
                      {worker.distance}
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {worker.category} • {worker.experienceYears} yrs exp
                  </p>
                  <div className="flex items-center justify-between mt-2">
                    <div className="flex items-center gap-1">
                      <span className="text-star text-sm">★</span>
                      <span className="text-sm font-medium">
                        {worker.rating}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        ({worker.reviewCount} reviews)
                      </span>
                    </div>
                    <Badge
                      className={
                        worker.isAvailable
                          ? "bg-teal/10 text-teal border-teal/20"
                          : "bg-muted text-muted-foreground border-0"
                      }
                    >
                      {worker.isAvailable ? "• Available" : "Busy"}
                    </Badge>
                  </div>
                </div>
              </div>
            </button>
          ))}
          {filtered.length === 0 && (
            <div className="text-center py-12 text-muted-foreground">
              <p className="text-4xl mb-3">🔍</p>
              <p>No workers found. Try different filters.</p>
            </div>
          )}
        </div>
      </div>

      <BottomNav
        active="home"
        onHome={() => {}}
        onBookings={onViewBookings}
        onProfile={() => {}}
      />
      <div className="text-center text-[10px] text-muted-foreground pb-20 pt-2">
        Developed by <span className="font-medium">Mr Zeeshan Nisar</span>
      </div>
    </div>
  );
}
