import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import * as React from "react";
import { ChevronRight, FileText, Home, ListChecks, LogOut, PlusCircle, Shield, Trash2, User } from "lucide-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { useAuth } from "@/lib/store";
import { toast } from "sonner";

export const Route = createFileRoute("/more")({
  component: MorePage,
});

const nav = [
  { to: "/", label: "Home", icon: Home },
  { to: "/projects", label: "Project List", icon: ListChecks },
  { to: "/projects/new", label: "Add Project", icon: PlusCircle },
  { to: "/profile", label: "Profile", icon: User },
];

function MorePage() {
  const navigate = useNavigate();
  const logout = useAuth((s) => s.logout);
  const [logoutOpen, setLogoutOpen] = React.useState(false);
  const [deleteOpen, setDeleteOpen] = React.useState(false);

  return (
    <AppLayout title="More">
      <div className="max-w-2xl mx-auto space-y-5">
        <Section>
          {nav.map((n) => (
            <Row key={n.to} icon={n.icon} label={n.label} to={n.to} />
          ))}
        </Section>

        <Section>
          <Row icon={LogOut} label="Logout" onClick={() => setLogoutOpen(true)} />
          <Row icon={Trash2} label="Delete Account" danger onClick={() => setDeleteOpen(true)} />
        </Section>

        <Section>
          <Row icon={Shield} label="Privacy Policy" to="/privacy" />
          <Row icon={FileText} label="Terms & Conditions" to="/terms" />
        </Section>

        <div className="text-center pt-2 pb-6">
          <p className="text-xs text-muted-foreground">Version 1.0.0</p>
          <p className="text-xs text-muted-foreground mt-0.5">Developed by Bits Infotech</p>
        </div>
      </div>

      <ConfirmDialog
        open={logoutOpen}
        onOpenChange={setLogoutOpen}
        title="Logout?"
        description="Are you sure you want to logout?"
        confirmLabel="Logout"
        onConfirm={() => { logout(); toast.success("Logged out"); navigate({ to: "/login" }); }}
      />
      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete account?"
        description="Are you sure? This action is permanent and cannot be undone."
        confirmLabel="Delete"
        variant="destructive"
        onConfirm={() => { logout(); toast.success("Account deleted"); navigate({ to: "/login" }); }}
      />
    </AppLayout>
  );
}

function Section({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-card border border-border rounded-2xl shadow-card overflow-hidden divide-y divide-border">
      {children}
    </div>
  );
}

function Row({
  icon: Icon, label, to, onClick, danger,
}: { icon: React.ElementType; label: string; to?: string; onClick?: () => void; danger?: boolean }) {
  const cls = `w-full flex items-center gap-3 px-4 py-3.5 text-left transition hover:bg-muted/40 ${danger ? "text-destructive" : "text-foreground"}`;
  const inner = (
    <>
      <div className={`h-9 w-9 rounded-lg grid place-items-center ${danger ? "bg-destructive/10 text-destructive" : "bg-primary/10 text-primary"}`}>
        <Icon className="h-4 w-4" />
      </div>
      <span className="flex-1 text-sm font-medium">{label}</span>
      <ChevronRight className="h-4 w-4 text-muted-foreground" />
    </>
  );
  if (to) return <Link to={to} className={cls}>{inner}</Link>;
  return <button onClick={onClick} className={cls}>{inner}</button>;
}
