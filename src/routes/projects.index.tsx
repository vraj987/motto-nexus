import { createFileRoute, Link } from "@tanstack/react-router";
import * as React from "react";
import { format } from "date-fns";
import {
  ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight, Download,
  Edit3, Filter, Inbox, Loader2, Plus, RotateCcw, Search, X,
} from "lucide-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useProjects } from "@/lib/store";
import { StageBadge } from "@/components/projects/StageBadge";
import type { Project, Stage } from "@/lib/types";
import { cn } from "@/lib/utils";
import { toast } from "sonner";

export const Route = createFileRoute("/projects/")({
  component: ProjectsPage,
});

type SortKey = keyof Pick<Project, "id" | "builderFirm" | "siteAddress" | "contactName" | "city" | "stage" | "dateOfRegistration">;

const STAGES: Stage[] = ["Design Selection Done", "Sample Submitted", "Mock Up Done", "Supply On Going"];
const PAGE_SIZE = 5;

interface ApiFilters {
  builderFirm: string;
  city: string;
  stage: string; // "" = all
  startDate?: Date;
  endDate?: Date;
}

// Mock API call — replace endpoint later. Mimics a real fetch with latency.
async function fetchProjects(all: Project[], f: ApiFilters): Promise<Project[]> {
  await new Promise((r) => setTimeout(r, 350));
  return all.filter((p) => {
    if (f.builderFirm && !p.builderFirm.toLowerCase().includes(f.builderFirm.toLowerCase())) return false;
    if (f.city && !(p.city || "").toLowerCase().includes(f.city.toLowerCase())) return false;
    if (f.stage && p.stage !== f.stage) return false;
    const d = new Date(p.dateOfRegistration);
    if (f.startDate && d < new Date(f.startDate.setHours(0, 0, 0, 0))) return false;
    if (f.endDate && d > new Date(f.endDate.setHours(23, 59, 59, 999))) return false;
    return true;
  });
}

const emptyFilters: ApiFilters = { builderFirm: "", city: "", stage: "" };

function ProjectsPage() {
  const projects = useProjects((s) => s.projects);
  const [query, setQuery] = React.useState("");
  // Change these two useState defaults:
  const [sortKey, setSortKey] = React.useState<SortKey>("id");
  const [sortDir, setSortDir] = React.useState<"asc" | "desc">("desc");

  // Filters that go to the API
  const [draft, setDraft] = React.useState<ApiFilters>(emptyFilters);
  const [applied, setApplied] = React.useState<ApiFilters>(emptyFilters);
  const [results, setResults] = React.useState<Project[]>(projects);
  const [loading, setLoading] = React.useState(false);
  const [page, setPage] = React.useState(1);
  const [filtersOpen, setFiltersOpen] = React.useState(false);

  // Run "API" call whenever applied filters or store changes
  React.useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetchProjects(projects, applied).then((list) => {
      if (!cancelled) {
        setResults(list);
        setLoading(false);
      }
    });
    return () => { cancelled = true; };
  }, [projects, applied]);

  // Local search + sort (search stays local; filters go to API)
  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = results;
    if (q) {
      list = list.filter((p) =>
        [p.builderFirm, p.siteAddress, p.contactName, p.contactNumber, p.city, p.stage, p.dealerName, p.requirement, p.note]
          .join(" ").toLowerCase().includes(q)
      );
    }
    return [...list].sort((a, b) => {
      // Handle id as numeric sort
      if (sortKey === "id") {
        const cmp = Number(a.id) - Number(b.id);
        return sortDir === "asc" ? cmp : -cmp;
      }
      // Handle date as date sort
      if (sortKey === "dateOfRegistration") {
        const cmp = +new Date(a.dateOfRegistration) - +new Date(b.dateOfRegistration);
        return sortDir === "asc" ? cmp : -cmp;
      }
      // Handle all other fields as string sort
      const av = a[sortKey] ?? "";
      const bv = b[sortKey] ?? "";
      const cmp = String(av).localeCompare(String(bv), undefined, { numeric: true });
      return sortDir === "asc" ? cmp : -cmp;
    });
  }, [results, query, sortKey, sortDir]);

  // Pagination
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paged = React.useMemo(
    () => filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE),
    [filtered, safePage],
  );

  React.useEffect(() => { setPage(1); }, [applied, query]);

  const toggleSort = (k: SortKey) => {
    if (sortKey === k) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortKey(k);
      // Default to desc for ID, asc for other fields
      setSortDir(k === "id" ? "desc" : "asc");
    }
  };

  const applyFilters = () => { setApplied(draft); setFiltersOpen(false); };
  const resetFilters = () => { setDraft(emptyFilters); setApplied(emptyFilters); };

  const activeFilterCount =
    (applied.builderFirm ? 1 : 0) + (applied.city ? 1 : 0) +
    (applied.stage ? 1 : 0) + (applied.startDate ? 1 : 0) + (applied.endDate ? 1 : 0);

  const downloadCsv = () => {
    if (filtered.length === 0) return toast.error("Nothing to download");
    const headers = [
      "Builder Firm", "Site Address", "Contact Name", "Contact Number", "City",
      "Stage", "Date of Registration", "Requirement", "Req Month", "Req Year",
      "Dealer Name", "Note", "Products",
    ];
    const esc = (v: unknown) => {
      const s = String(v ?? "").replace(/"/g, '""');
      return /[",\n]/.test(s) ? `"${s}"` : s;
    };
    const rows = filtered.map((p) => [
      p.builderFirm, p.siteAddress, p.contactName, p.contactNumber, p.city,
      p.stage, format(new Date(p.dateOfRegistration), "yyyy-MM-dd"),
      p.requirement, p.reqMonth, p.reqYear, p.dealerName, p.note,
      p.products.map((pr) => `${pr.size} | ${pr.design} | ${pr.qty}`).join(" ; "),
    ].map(esc).join(","));
    const csv = [headers.join(","), ...rows].join("\n");
    const blob = new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `projects-${format(new Date(), "yyyy-MM-dd-HHmm")}.csv`;
    document.body.appendChild(a); a.click();
    document.body.removeChild(a); URL.revokeObjectURL(url);
    toast.success(`Downloaded ${filtered.length} project${filtered.length > 1 ? "s" : ""}`);
  };

  return (
    <AppLayout title="Project List">
      <div className="max-w-7xl mx-auto space-y-5">
        {/* Top bar — search + add (unchanged) */}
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

        {/* Toolbar — filter + download */}
        <div className="flex flex-wrap items-center gap-2 justify-between">
          <div className="flex items-center gap-2 flex-wrap">
            <Button
              variant="outline"
              onClick={() => setFiltersOpen((o) => !o)}
              className={cn("h-10 gap-2", filtersOpen && "border-primary text-primary")}
            >
              <Filter className="h-4 w-4" />
              Filters
              {activeFilterCount > 0 && (
                <span className="ml-1 inline-flex items-center justify-center h-5 min-w-5 px-1.5 rounded-full bg-primary text-primary-foreground text-[10px] font-bold">
                  {activeFilterCount}
                </span>
              )}
            </Button>
            {activeFilterCount > 0 && (
              <Button variant="ghost" onClick={resetFilters} className="h-10 text-muted-foreground gap-1.5">
                <RotateCcw className="h-3.5 w-3.5" /> Reset
              </Button>
            )}
            {loading && (
              <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                <Loader2 className="h-3.5 w-3.5 animate-spin" /> Loading…
              </span>
            )}
            {!loading && (
              <span className="text-xs text-muted-foreground">
                {filtered.length} result{filtered.length !== 1 && "s"}
              </span>
            )}
          </div>
          <Button
            onClick={downloadCsv}
            variant="outline"
            className="h-10 gap-2 border-primary/30 text-primary hover:bg-primary/5 hover:text-primary"
          >
            <Download className="h-4 w-4" /> Download CSV
          </Button>
        </div>

        {/* Filter panel */}
        {filtersOpen && (
          <div className="bg-card border border-border rounded-2xl shadow-card p-5 animate-slide-up">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
              <FilterField label="Builder Firm">
                <Input
                  value={draft.builderFirm}
                  onChange={(e) => setDraft((d) => ({ ...d, builderFirm: e.target.value }))}
                  placeholder="e.g. Skyline"
                />
              </FilterField>
              <FilterField label="City">
                <Input
                  value={draft.city}
                  onChange={(e) => setDraft((d) => ({ ...d, city: e.target.value }))}
                  placeholder="e.g. Mumbai"
                />
              </FilterField>
              <FilterField label="Stage">
                <Select
                  value={draft.stage || "all"}
                  onValueChange={(v) => setDraft((d) => ({ ...d, stage: v === "all" ? "" : v }))}
                >
                  <SelectTrigger><SelectValue placeholder="All stages" /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All stages</SelectItem>
                    {STAGES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                  </SelectContent>
                </Select>
              </FilterField>
              <FilterField label="Start Date">
                <DateField
                  date={draft.startDate}
                  onChange={(d) => setDraft((p) => ({ ...p, startDate: d }))}
                />
              </FilterField>
              <FilterField label="End Date">
                <DateField
                  date={draft.endDate}
                  onChange={(d) => setDraft((p) => ({ ...p, endDate: d }))}
                />
              </FilterField>
            </div>

            <div className="flex justify-end gap-2 mt-5">
              <Button variant="outline" onClick={() => setDraft(emptyFilters)}>
                <X className="h-4 w-4 mr-1.5" /> Clear
              </Button>
              <Button onClick={applyFilters} className="bg-gradient-primary text-primary-foreground hover:opacity-95">
                Apply Filters
              </Button>
            </div>
          </div>
        )}

        {filtered.length === 0 ? (
          <EmptyState query={query} hasFilters={activeFilterCount > 0} />
        ) : (
          <>
            {/* Card list — mobile / tablet */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 lg:hidden">
              {paged.map((p, i) => (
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
                      <SortableTh label="ID" k="id" sortKey={sortKey} sortDir={sortDir} onSort={toggleSort} />
                      <SortableTh label="Builder Firm" k="builderFirm" sortKey={sortKey} sortDir={sortDir} onSort={toggleSort} />
                      <SortableTh label="Site Address" k="siteAddress" sortKey={sortKey} sortDir={sortDir} onSort={toggleSort} />
                      <SortableTh label="Contact" k="contactName" sortKey={sortKey} sortDir={sortDir} onSort={toggleSort} />
                      <SortableTh label="City" k="city" sortKey={sortKey} sortDir={sortDir} onSort={toggleSort} />
                      <SortableTh label="Stage" k="stage" sortKey={sortKey} sortDir={sortDir} onSort={toggleSort} />
                      <SortableTh label="Date" k="dateOfRegistration" sortKey={sortKey} sortDir={sortDir} onSort={toggleSort} />
                      <Th className="text-right">Action</Th>
                    </tr>
                  </thead>
                  <tbody>
                    {paged.map((p, i) => (
                      <tr key={p.id} className={cn("border-t border-border hover:bg-muted/30 transition", i % 2 === 1 && "bg-muted/10")}>
                        {/* Display actual project_id instead of sequential number */}
                        <td className="px-4 py-3 text-muted-foreground font-mono text-xs">{p.id}</td>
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

            {/* Pagination - only show on desktop (lg breakpoint) */}
            <div className="hidden lg:block">
              <Pagination
                page={safePage}
                totalPages={totalPages}
                total={filtered.length}
                pageSize={PAGE_SIZE}
                onChange={setPage}
              />
            </div>
          </>
        )}
      </div>
    </AppLayout>
  );
}

function FilterField({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1.5">
      <Label className="text-xs font-semibold uppercase tracking-wide text-foreground/80">{label}</Label>
      {children}
    </div>
  );
}

function DateField({ date, onChange }: { date?: Date; onChange: (d?: Date) => void }) {
  return (
    <div className="flex gap-1">
      <Popover>
        <PopoverTrigger asChild>
          <Button type="button" variant="outline" className="flex-1 justify-start font-normal">
            {date ? format(date, "PP") : <span className="text-muted-foreground">Pick date</span>}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0" align="start">
          <Calendar mode="single" selected={date} onSelect={(d) => onChange(d || undefined)} initialFocus className="p-3 pointer-events-auto" />
        </PopoverContent>
      </Popover>
      {date && (
        <Button type="button" variant="ghost" size="icon" onClick={() => onChange(undefined)} aria-label="Clear date">
          <X className="h-4 w-4" />
        </Button>
      )}
    </div>
  );
}

function Pagination({
  page, totalPages, total, pageSize, onChange,
}: { page: number; totalPages: number; total: number; pageSize: number; onChange: (p: number) => void }) {
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(page * pageSize, total);
  const pages = React.useMemo(() => {
    const arr: (number | "…")[] = [];
    for (let i = 1; i <= totalPages; i++) {
      if (i === 1 || i === totalPages || Math.abs(i - page) <= 1) arr.push(i);
      else if (arr[arr.length - 1] !== "…") arr.push("…");
    }
    return arr;
  }, [page, totalPages]);

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1">
      <p className="text-xs text-muted-foreground">
        Showing <span className="font-semibold text-foreground">{from}–{to}</span> of <span className="font-semibold text-foreground">{total}</span>
      </p>
      <div className="flex items-center gap-1">
        <Button variant="outline" size="icon" onClick={() => onChange(page - 1)} disabled={page === 1} aria-label="Previous page">
          <ChevronLeft className="h-4 w-4" />
        </Button>
        {pages.map((p, i) =>
          p === "…" ? (
            <span key={`e${i}`} className="px-2 text-muted-foreground">…</span>
          ) : (
            <Button
              key={p}
              variant={p === page ? "default" : "outline"}
              size="icon"
              onClick={() => onChange(p)}
              className={cn("h-9 w-9", p === page && "bg-gradient-primary text-primary-foreground")}
            >
              {p}
            </Button>
          )
        )}
        <Button variant="outline" size="icon" onClick={() => onChange(page + 1)} disabled={page === totalPages} aria-label="Next page">
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>
    </div>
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

function EmptyState({ query, hasFilters }: { query: string; hasFilters: boolean }) {
  const filtered = !!query || hasFilters;
  return (
    <div className="bg-card border border-dashed border-border rounded-2xl py-16 px-6 text-center">
      <div className="h-16 w-16 rounded-2xl bg-primary/10 grid place-items-center mx-auto">
        <Inbox className="h-7 w-7 text-primary" />
      </div>
      <h3 className="font-display font-semibold text-lg mt-4">
        {filtered ? "No matching projects" : "No projects yet"}
      </h3>
      <p className="text-sm text-muted-foreground mt-1 max-w-sm mx-auto">
        {filtered ? "Try adjusting your search or filters." : "Tap + to add your first one!"}
      </p>
      {!filtered && (
        <Link to="/projects/new" className="inline-flex mt-5">
          <Button className="bg-gradient-primary text-primary-foreground hover:opacity-95">
            <Plus className="h-4 w-4 mr-2" /> Add Project
          </Button>
        </Link>
      )}
    </div>
  );
}
