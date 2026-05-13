import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import * as React from "react";
import { format } from "date-fns";
import { ArrowDown, ArrowUp, ArrowUpDown, Edit3, Inbox, Plus, Search } from "lucide-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useProjects } from "@/lib/store";
import { StageBadge } from "@/components/projects/StageBadge";
import type { Project } from "@/lib/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/projects/")({
  component: ProjectsPage,
});

type SortKey = keyof Pick<Project, "builderFirm" | "city" | "stage" | "contactName" | "dateOfRegistration">;

function ProjectsPage() {
  const projects = useProjects((s) => s.projects);
  const [query, setQuery] = React.useState("");
  const [sortKey, setSortKey] = React.useState<SortKey>("dateOfRegistration");
  const [sortDir, setSortDir] = React.useState<"asc" | "desc">("desc");

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = projects;
    if (q) {
      list = list.filter((p) =>
        [p.builderFirm, p.siteAddress, p.contactName, p.contactNumber, p.city, p.stage, p.dealerName, p.requirement, p.note]
          .join(" ").toLowerCase().includes(q)
      );
    }
    list = [...list].sort((a, b) => {
      const av = a[sortKey] ?? "";
      const bv = b[sortKey] ?? "";
      const cmp = String(av).localeCompare(String(bv), undefined, { numeric: true });
      return sortDir === "asc" ? cmp : -cmp;
    });
    return list;
  }, [projects, query, sortKey, sortDir]);

  const toggleSort = (k: SortKey) => {
    if (sortKey === k) setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    else { setSortKey(k); setSortDir("asc"); }
  };

  return (
    <AppLayout title="Project List">
      <div className="max-w-7xl mx-auto space-y-5">
        <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
          <div className="relative flex-1 max-w-xl">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search projects, contact, city, stage…"
              className="pl-9 h-11 bg-card"
            />
          </div>
          <Link to="/projects/new" className="hidden lg:inline-flex">
            <Button className="bg-gradient-primary text-primary-foreground hover:opacity-95 h-11">
              <Plus className="h-4 w-4 mr-2" /> Add Project
            </Button>
          </Link>
        </div>

        {filtered.length === 0 ? (
          <EmptyState query={query} />
        ) : (
          <>
            {/* Card list — mobile / tablet */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 lg:hidden">
              {filtered.map((p, i) => (
                <Link
                  key={p.id}
                  to="/projects/$id" params={{ id: p.id }}
                  className="bg-card border border-border rounded-2xl p-4 shadow-card hover:shadow-elevated hover:border-primary/30 transition active:scale-[0.99] animate-slide-up"
                  style={{ animationDelay: `${i * 30}ms` }}
                >
                  <div className="flex items-start justify-between gap-3">
                    <h3 className="font-display font-semibold text-foreground leading-snug">{p.builderFirm}</h3>
                    <StageBadge stage={p.stage} />
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">{p.city || "—"}</p>
                  <div className="h-px bg-border my-3" />
                  <div className="flex items-center justify-between text-xs">
                    <div>
                      <p className="text-muted-foreground">Contact</p>
                      <p className="font-medium text-foreground mt-0.5">{p.contactName}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-muted-foreground">Registered</p>
                      <p className="font-medium text-foreground mt-0.5">{format(new Date(p.dateOfRegistration), "PP")}</p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>

            {/* Table — desktop */}
            <div className="hidden lg:block bg-card border border-border rounded-2xl shadow-card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead className="bg-muted/40">
                    <tr className="text-left text-xs uppercase tracking-wide text-muted-foreground">
                      <Th>#</Th>
                      <SortableTh label="Builder Firm" k="builderFirm" sortKey={sortKey} sortDir={sortDir} onSort={toggleSort} />
                      <Th>Site Address</Th>
                      <SortableTh label="Contact" k="contactName" sortKey={sortKey} sortDir={sortDir} onSort={toggleSort} />
                      <SortableTh label="City" k="city" sortKey={sortKey} sortDir={sortDir} onSort={toggleSort} />
                      <SortableTh label="Stage" k="stage" sortKey={sortKey} sortDir={sortDir} onSort={toggleSort} />
                      <SortableTh label="Date" k="dateOfRegistration" sortKey={sortKey} sortDir={sortDir} onSort={toggleSort} />
                      <Th className="text-right">Action</Th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((p, i) => (
                      <tr key={p.id} className={cn("border-t border-border hover:bg-muted/30 transition", i % 2 === 1 && "bg-muted/10")}>
                        <td className="px-4 py-3 text-muted-foreground">{i + 1}</td>
                        <td className="px-4 py-3 font-medium text-foreground">{p.builderFirm}</td>
                        <td className="px-4 py-3 text-muted-foreground max-w-xs truncate">{p.siteAddress}</td>
                        <td className="px-4 py-3">
                          <div className="leading-tight">
                            <p className="font-medium text-foreground">{p.contactName}</p>
                            <p className="text-xs text-muted-foreground">{p.contactNumber}</p>
                          </div>
                        </td>
                        <td className="px-4 py-3 text-foreground">{p.city || "—"}</td>
                        <td className="px-4 py-3"><StageBadge stage={p.stage} /></td>
                        <td className="px-4 py-3 text-muted-foreground whitespace-nowrap">{format(new Date(p.dateOfRegistration), "PP")}</td>
                        <td className="px-4 py-3 text-right">
                          <Link to="/projects/$id" params={{ id: p.id }}>
                            <Button variant="ghost" size="icon" className="text-primary hover:bg-primary/10" aria-label="Edit project">
                              <Edit3 className="h-4 w-4" />
                            </Button>
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </AppLayout>
  );
}

function Th({ children, className }: { children: React.ReactNode; className?: string }) {
  return <th className={cn("px-4 py-3 font-semibold", className)}>{children}</th>;
}

function SortableTh({ label, k, sortKey, sortDir, onSort }: { label: string; k: SortKey; sortKey: SortKey; sortDir: "asc" | "desc"; onSort: (k: SortKey) => void }) {
  const active = sortKey === k;
  return (
    <th className="px-4 py-3 font-semibold">
      <button onClick={() => onSort(k)} className={cn("inline-flex items-center gap-1.5 hover:text-foreground transition", active && "text-primary")}>
        {label}
        {!active && <ArrowUpDown className="h-3 w-3 opacity-50" />}
        {active && (sortDir === "asc" ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />)}
      </button>
    </th>
  );
}

function EmptyState({ query }: { query: string }) {
  return (
    <div className="bg-card border border-dashed border-border rounded-2xl py-16 px-6 text-center">
      <div className="h-16 w-16 rounded-2xl bg-primary/10 grid place-items-center mx-auto">
        <Inbox className="h-7 w-7 text-primary" />
      </div>
      <h3 className="font-display font-semibold text-lg mt-4">
        {query ? "No matching projects" : "No projects yet"}
      </h3>
      <p className="text-sm text-muted-foreground mt-1 max-w-sm mx-auto">
        {query ? "Try a different keyword or clear the search." : "Tap + to add your first one!"}
      </p>
      {!query && (
        <Link to="/projects/new" className="inline-flex mt-5">
          <Button className="bg-gradient-primary text-primary-foreground hover:opacity-95">
            <Plus className="h-4 w-4 mr-2" /> Add Project
          </Button>
        </Link>
      )}
    </div>
  );
}
