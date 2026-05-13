import { createFileRoute, Link } from "@tanstack/react-router";
import { AppLayout } from "@/components/layout/AppLayout";
import { useProjects, useAuth } from "@/lib/store";
import { ListChecks, PlusCircle, Layers, TrendingUp } from "lucide-react";
import { StageBadge } from "@/components/projects/StageBadge";
import { format } from "date-fns";

export const Route = createFileRoute("/")({
  component: HomePage,
});

function HomePage() {
  return (
    <AppLayout title="Home">
      <Dashboard />
    </AppLayout>
  );
}

function Dashboard() {
  const projects = useProjects((s) => s.projects);
  const user = useAuth((s) => s.user);

  const counts = {
    total: projects.length,
    design: projects.filter((p) => p.stage === "Design Selection Done").length,
    sample: projects.filter((p) => p.stage === "Sample Submitted").length,
    mockup: projects.filter((p) => p.stage === "Mock Up Done").length,
    supply: projects.filter((p) => p.stage === "Supply On Going").length,
  };

  const recent = [...projects]
    .sort((a, b) => +new Date(b.dateOfRegistration) - +new Date(a.dateOfRegistration))
    .slice(0, 4);

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <section className="bg-gradient-primary rounded-2xl p-6 sm:p-8 text-primary-foreground shadow-elevated relative overflow-hidden">
        <div className="absolute -right-10 -top-10 h-48 w-48 rounded-full bg-white/10 blur-2xl" />
        <p className="text-sm opacity-80">Welcome back,</p>
        <h2 className="font-display text-2xl sm:text-3xl font-semibold mt-1">{user?.fullName || "Team"}</h2>
        <p className="text-sm opacity-80 mt-2 max-w-md">
          Track every builder site, sample, mockup and supply phase from one place.
        </p>
        <div className="flex flex-wrap gap-3 mt-5">
          <Link to="/projects/new" className="inline-flex items-center gap-2 bg-white/15 hover:bg-white/25 backdrop-blur px-4 py-2 rounded-lg text-sm font-medium transition">
            <PlusCircle className="h-4 w-4" /> Add Project
          </Link>
          <Link to="/projects" className="inline-flex items-center gap-2 bg-white text-primary px-4 py-2 rounded-lg text-sm font-semibold hover:bg-white/90 transition">
            <ListChecks className="h-4 w-4" /> View Projects
          </Link>
        </div>
      </section>

      <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <Stat icon={Layers} label="Total Projects" value={counts.total} tint="primary" />
        <Stat icon={TrendingUp} label="Design Selection" value={counts.design} tint="design" />
        <Stat icon={TrendingUp} label="Sample Submitted" value={counts.sample} tint="sample" />
        <Stat icon={TrendingUp} label="Supply On Going" value={counts.supply} tint="supply" />
      </section>

      <section>
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-display font-semibold text-lg">Recent Projects</h3>
          <Link to="/projects" className="text-sm text-primary font-medium hover:underline">View all</Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {recent.map((p) => (
            <Link
              key={p.id}
              to="/projects/$id" params={{ id: p.id }}
              className="bg-card border border-border rounded-xl p-4 shadow-card hover:shadow-elevated hover:border-primary/30 transition group"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-display font-semibold text-foreground truncate group-hover:text-primary">{p.builderFirm}</p>
                  <p className="text-xs text-muted-foreground mt-0.5 truncate">{p.city} • {p.contactName}</p>
                </div>
                <StageBadge stage={p.stage} />
              </div>
              <p className="text-xs text-muted-foreground mt-3">Registered {format(new Date(p.dateOfRegistration), "PP")}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

function Stat({ icon: Icon, label, value, tint }: { icon: React.ElementType; label: string; value: number; tint: "primary" | "design" | "sample" | "supply" }) {
  const tintMap: Record<string, string> = {
    primary: "bg-primary/10 text-primary",
    design: "bg-stage-design/15 text-stage-design",
    sample: "bg-stage-sample/15 text-stage-sample",
    supply: "bg-stage-supply/15 text-stage-supply",
  };
  return (
    <div className="bg-card border border-border rounded-xl p-4 shadow-card">
      <div className={`h-9 w-9 rounded-lg grid place-items-center ${tintMap[tint]}`}>
        <Icon className="h-4 w-4" />
      </div>
      <p className="text-xs text-muted-foreground mt-3">{label}</p>
      <p className="font-display text-2xl font-semibold mt-0.5">{value}</p>
    </div>
  );
}
