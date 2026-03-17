import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CATEGORIES, WORKERS } from "../data/seedData";

interface Props {
  onLogin: () => void;
}

const STEPS = [
  {
    num: "01",
    title: "Choose a Service",
    desc: "Browse categories and pick the service you need.",
  },
  {
    num: "02",
    title: "Select a Worker",
    desc: "View profiles, ratings and pick the best expert near you.",
  },
  {
    num: "03",
    title: "Job Done!",
    desc: "Worker arrives, completes the job, you pay and rate.",
  },
];

export function LandingPage({ onLogin }: Props) {
  const featuredWorkers = WORKERS.filter((w) => w.isPremium).slice(0, 3);

  return (
    <div className="min-h-dvh bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-border">
        <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-blue-brand flex items-center justify-center">
              <span className="text-white font-bold text-sm">Q</span>
            </div>
            <span className="font-display font-bold text-navy text-lg">
              QuickUstaad
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={onLogin}
              className="text-navy"
            >
              Log In
            </Button>
            <Button
              size="sm"
              onClick={onLogin}
              className="bg-blue-brand text-white hover:opacity-90"
            >
              Sign Up
            </Button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="bg-gradient-to-br from-[oklch(0.15_0.06_258)] to-[oklch(0.22_0.08_255)] text-white py-16 px-4">
        <div className="max-w-2xl mx-auto text-center">
          <Badge className="mb-4 bg-white/20 text-white border-0 hover:bg-white/30">
            Pakistan's #1 Home Services
          </Badge>
          <h1 className="font-display text-4xl md:text-5xl font-bold mb-4 leading-tight">
            Find Reliable
            <span className="text-[oklch(0.75_0.18_195)]"> Local Experts</span>
            <br />
            Near You
          </h1>
          <p className="text-white/80 text-lg mb-8">
            Plumbers, electricians, AC mechanics, painters & more — booked in
            minutes.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Button
              onClick={onLogin}
              size="lg"
              className="bg-white text-[oklch(0.15_0.06_258)] hover:bg-white/90 font-semibold"
            >
              Find an Expert
            </Button>
            <Button
              onClick={onLogin}
              variant="outline"
              size="lg"
              className="border-white/40 text-white hover:bg-white/10"
            >
              Post a Job
            </Button>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-12 px-4 max-w-4xl mx-auto">
        <h2 className="font-display text-2xl font-bold text-center text-navy mb-8">
          Popular Services
        </h2>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
          {CATEGORIES.map((cat) => (
            <button
              type="button"
              key={cat.label}
              onClick={onLogin}
              className="flex flex-col items-center gap-2 p-3 rounded-xl bg-white border border-border shadow-card hover:shadow-card-hover hover:-translate-y-0.5 transition-all"
            >
              <span className="text-3xl">{cat.icon}</span>
              <span className="text-xs font-medium text-navy text-center">
                {cat.label}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section className="py-12 px-4 bg-muted">
        <div className="max-w-4xl mx-auto">
          <h2 className="font-display text-2xl font-bold text-center text-navy mb-8">
            How QuickUstaad Works
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {STEPS.map((s) => (
              <Card key={s.num} className="border-0 shadow-card">
                <CardContent className="pt-6 text-center">
                  <div className="w-12 h-12 rounded-full bg-blue-brand/10 text-blue-brand font-bold text-lg flex items-center justify-center mx-auto mb-3">
                    {s.num}
                  </div>
                  <h3 className="font-semibold text-navy mb-2">{s.title}</h3>
                  <p className="text-sm text-muted-foreground">{s.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Experts */}
      <section className="py-12 px-4 max-w-4xl mx-auto">
        <h2 className="font-display text-2xl font-bold text-center text-navy mb-8">
          Featured Local Experts
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {featuredWorkers.map((w) => (
            <Card
              key={w.id}
              className="border border-border shadow-card hover:shadow-card-hover transition-shadow cursor-pointer"
              onClick={onLogin}
            >
              <CardContent className="p-4 flex items-center gap-3">
                <div className="w-12 h-12 rounded-full bg-blue-brand/10 flex items-center justify-center text-2xl flex-shrink-0">
                  {w.avatar}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1">
                    <p className="font-semibold text-navy text-sm">{w.name}</p>
                    <Badge className="bg-[oklch(0.78_0.18_85)] text-white border-0 text-[10px] px-1 py-0">
                      Premium
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">{w.category}</p>
                  <div className="flex items-center gap-1 mt-1">
                    <span className="text-star text-xs">★</span>
                    <span className="text-xs font-medium">{w.rating}</span>
                    <span className="text-xs text-muted-foreground">
                      ({w.reviewCount})
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* CTA Banner */}
      <section className="py-12 px-4 bg-blue-brand text-white text-center">
        <h2 className="font-display text-2xl font-bold mb-3">
          Are You a Skilled Worker?
        </h2>
        <p className="text-white/80 mb-6">
          Join thousands of workers earning on QuickUstaad. Get jobs sent
          directly to you.
        </p>
        <Button
          onClick={onLogin}
          size="lg"
          className="bg-white text-blue-brand hover:bg-white/90 font-semibold"
        >
          Register as Worker
        </Button>
      </section>

      {/* Footer */}
      <footer className="bg-[oklch(0.10_0.05_260)] text-white/80 py-10 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-8 h-8 rounded-lg bg-blue-brand flex items-center justify-center">
              <span className="text-white font-bold text-sm">Q</span>
            </div>
            <span className="font-display font-bold text-white text-lg">
              QuickUstaad
            </span>
          </div>
          <p className="text-sm text-white/60 mb-6">
            Pakistan's trusted local services marketplace connecting customers
            with skilled workers.
          </p>
          <div className="border-t border-white/10 pt-4 text-center">
            <p className="text-xs text-white/50">
              Developed by{" "}
              <span className="text-white/80 font-medium">
                Mr Zeeshan Nisar
              </span>
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
