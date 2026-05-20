import * as React from "react";
import { format } from "date-fns";
import { CalendarIcon, Plus, Trash2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { StageSelect } from "./StageSelect";
import { cn } from "@/lib/utils";
import type { Project, Product, Stage } from "@/lib/types";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

interface FormState {
  builderFirm: string;
  siteAddress: string;
  contactName: string;
  contactNumber: string;
  dateOfRegistration: Date;
  requirement: string;
  stage: Stage | "";
  reqMonth: string;
  reqYear: string;
  note: string;
  dealerName: string;
  city: string;
  products: Product[];
}

// Add this helper function at the top of your file
const generateUUID = (): string => {
  // Try to use crypto.randomUUID() if available
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }

  // Fallback method for older browsers/unsafe contexts
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function (c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
};

// Replace the emptyProduct function
const emptyProduct = (): Product => ({
  id: generateUUID(),
  size: "",
  design: "",
  qty: ""
});

const fromProject = (p?: Project): FormState => ({
  builderFirm: p?.builderFirm ?? "",
  siteAddress: p?.siteAddress ?? "",
  contactName: p?.contactName ?? "",
  contactNumber: p?.contactNumber ?? "",
  dateOfRegistration: p ? new Date(p.dateOfRegistration) : new Date(),
  requirement: p?.requirement ?? "",
  stage: p?.stage ?? "",
  reqMonth: p?.reqMonth ?? MONTHS[new Date().getMonth()],
  reqYear: p?.reqYear ?? String(new Date().getFullYear()),
  note: p?.note ?? "",
  dealerName: p?.dealerName ?? "",
  city: p?.city ?? "",
  products: p?.products?.length ? p.products.map((x) => ({ ...x })) : [emptyProduct()],
});

interface Props {
  project?: Project;
  onSubmit: (data: Omit<Project, "id">) => void;
  onCancel: () => void;
  submitLabel?: string;
  extraActions?: React.ReactNode;
  loading?: boolean;
}

export function ProjectForm({ project, onSubmit, onCancel, submitLabel = "Save Project", extraActions, loading = false }: Props) {
  const [s, setS] = React.useState<FormState>(() => fromProject(project));
  const [errors, setErrors] = React.useState<Record<string, string>>({});

  const set = <K extends keyof FormState>(k: K, v: FormState[K]) =>
    setS((p) => ({ ...p, [k]: v }));

  const setProduct = (id: string, patch: Partial<Product>) =>
    setS((p) => ({ ...p, products: p.products.map((x) => (x.id === id ? { ...x, ...patch } : x)) }));
  const addProduct = () =>
    setS((p) => ({ ...p, products: [...p.products, emptyProduct()] }));
  const removeProduct = (id: string) =>
    setS((p) => ({ ...p, products: p.products.filter((x) => x.id !== id) }));

  const validate = () => {
    const e: Record<string, string> = {};
    if (!s.builderFirm.trim()) e.builderFirm = "Required";
    if (!s.siteAddress.trim()) e.siteAddress = "Required";
    if (!s.contactName.trim()) e.contactName = "Required";
    if (!s.contactNumber.trim()) e.contactNumber = "Required";
    if (!s.stage) e.stage = "Required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!validate()) return;
    onSubmit({
      builderFirm: s.builderFirm.trim(),
      siteAddress: s.siteAddress.trim(),
      contactName: s.contactName.trim(),
      contactNumber: s.contactNumber.trim(),
      dateOfRegistration: s.dateOfRegistration.toISOString(),
      requirement: s.requirement.trim(),
      stage: s.stage as Stage,
      reqMonth: s.reqMonth,
      reqYear: s.reqYear,
      note: s.note.trim(),
      dealerName: s.dealerName.trim(),
      city: s.city.trim(),
      products: s.products.filter((p) => p.size || p.design || p.qty),
    });
  };

  const yr = new Date().getFullYear();
  const years = Array.from({ length: 11 }, (_, i) => String(yr - 5 + i));

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6">
      {/* Section 1 */}
      <section className="bg-card border border-border rounded-2xl p-5 sm:p-6 shadow-card">
        <div className="flex items-center gap-2 mb-5">
          <div className="h-8 w-8 rounded-lg bg-primary/10 grid place-items-center text-primary text-sm font-semibold">1</div>
          <h3 className="font-display font-semibold text-base">Project Details</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Builder Firm Name" required error={errors.builderFirm}>
            <Input value={s.builderFirm} onChange={(e) => set("builderFirm", e.target.value)} placeholder="e.g. Skyline Constructions" className={cn(errors.builderFirm && "border-destructive")} />
          </Field>

          <Field label="City">
            <Input value={s.city} onChange={(e) => set("city", e.target.value)} placeholder="e.g. Hyderabad" />
          </Field>

          <Field label="Site Address" required error={errors.siteAddress} className="sm:col-span-2">
            <Textarea rows={3} value={s.siteAddress} onChange={(e) => set("siteAddress", e.target.value)} placeholder="Full project site address" className={cn(errors.siteAddress && "border-destructive")} />
          </Field>

          <Field label="Contact Person Name" required error={errors.contactName}>
            <Input value={s.contactName} onChange={(e) => set("contactName", e.target.value)} placeholder="Full name" className={cn(errors.contactName && "border-destructive")} />
          </Field>

          <Field label="Contact Person Number" required error={errors.contactNumber}>
            <Input type="tel" inputMode="numeric" value={s.contactNumber} onChange={(e) => set("contactNumber", e.target.value)} placeholder="10-digit mobile" className={cn(errors.contactNumber && "border-destructive")} />
          </Field>

          <Field label="Date of Registration">
            <Popover>
              <PopoverTrigger asChild>
                <Button type="button" variant="outline" className="w-full justify-start font-normal">
                  <CalendarIcon className="mr-2 h-4 w-4 opacity-60" />
                  {format(s.dateOfRegistration, "PPP")}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar mode="single" selected={s.dateOfRegistration} onSelect={(d) => d && set("dateOfRegistration", d)} initialFocus className="p-3 pointer-events-auto" />
              </PopoverContent>
            </Popover>
          </Field>

          <Field label="Stage" required error={errors.stage}>
            <StageSelect value={s.stage} onChange={(v) => set("stage", v)} />
          </Field>

          <Field label="Requirement" className="sm:col-span-2">
            <Textarea rows={3} value={s.requirement} onChange={(e) => set("requirement", e.target.value)} placeholder="Describe the project requirement" />
          </Field>

          <Field label="Requirement in Which Month" className="sm:col-span-2">
            <div className="grid grid-cols-2 gap-3">
              <Select value={s.reqMonth} onValueChange={(v) => set("reqMonth", v)}>
                <SelectTrigger><SelectValue placeholder="Month" /></SelectTrigger>
                <SelectContent>
                  {MONTHS.map((m) => <SelectItem key={m} value={m}>{m}</SelectItem>)}
                </SelectContent>
              </Select>
              <Select value={s.reqYear} onValueChange={(v) => set("reqYear", v)}>
                <SelectTrigger><SelectValue placeholder="Year" /></SelectTrigger>
                <SelectContent>
                  {years.map((y) => <SelectItem key={y} value={y}>{y}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </Field>

          <Field label="Dealer Name Involved">
            <Input value={s.dealerName} onChange={(e) => set("dealerName", e.target.value)} placeholder="Dealer / partner" />
          </Field>

          <Field label="Note" className="sm:col-span-2">
            <Textarea rows={2} value={s.note} onChange={(e) => set("note", e.target.value)} placeholder="Any internal notes" />
          </Field>
        </div>
      </section>

      {/* Section 2 — Products */}
      <section className="bg-card border border-border rounded-2xl p-5 sm:p-6 shadow-card">
        <div className="flex items-center justify-between mb-1">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-primary/10 grid place-items-center text-primary text-sm font-semibold">2</div>
            <h3 className="font-display font-semibold text-base">Requirement</h3>
          </div>
          <span className="text-xs text-muted-foreground">{s.products.length} item{s.products.length !== 1 && "s"}</span>
        </div>
        <div className="h-px bg-border my-4" />

        <div className="space-y-3">
          {s.products.map((p, i) => (
            <div key={p.id} className="grid grid-cols-12 gap-2 sm:gap-3 items-end animate-slide-up">
              <div className="col-span-12 sm:col-span-4">
                <Label className="text-xs text-muted-foreground">Size</Label>
                <Input value={p.size} onChange={(e) => setProduct(p.id, { size: e.target.value })} placeholder="e.g. 800x1600" />
              </div>
              <div className="col-span-7 sm:col-span-4">
                <Label className="text-xs text-muted-foreground">Design</Label>
                <Input value={p.design} onChange={(e) => setProduct(p.id, { design: e.target.value })} placeholder="Design name/code" />
              </div>
              <div className="col-span-3 sm:col-span-3">
                <Label className="text-xs text-muted-foreground">QTY APPROX SQFT</Label>
                <Input type="number" inputMode="numeric" value={p.qty} onChange={(e) => setProduct(p.id, { qty: e.target.value })} placeholder="500" />
              </div>
              <div className="col-span-2 sm:col-span-1">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => removeProduct(p.id)}
                  disabled={s.products.length === 1 && i === 0}
                  className="text-destructive hover:text-destructive hover:bg-destructive/10 disabled:opacity-30"
                  aria-label="Remove product"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>

        <Button
          type="button"
          variant="outline"
          onClick={addProduct}
          disabled={loading}
          className="mt-4 w-full border-dashed border-primary/40 text-primary hover:bg-primary/5"
        >
          <Plus className="h-4 w-4 mr-2" /> Add Product
        </Button>
      </section>

      {extraActions}

      {/* Sticky actions on mobile */}
      <div className="sticky bottom-0 -mx-5 sm:-mx-6 px-5 sm:px-6 py-3 bg-card/95 backdrop-blur border-t border-border flex flex-col-reverse sm:flex-row gap-2 sm:justify-end">
        <Button type="button" variant="outline" onClick={onCancel} disabled={loading} className="sm:w-32">Cancel</Button>
        <Button type="submit" disabled={loading} className="sm:w-44 bg-gradient-primary text-primary-foreground hover:opacity-95">
          {loading && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}

function Field({
  label, required, error, children, className,
}: { label: string; required?: boolean; error?: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <Label className="text-xs font-semibold uppercase tracking-wide text-foreground/80">
        {label} {required && <span className="text-destructive">*</span>}
      </Label>
      {children}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}