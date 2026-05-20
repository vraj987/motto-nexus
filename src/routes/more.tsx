import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import * as React from "react";
import { ChevronRight, FileText, Home, ListChecks, LogOut, Phone, PlusCircle, Shield, Trash2, User } from "lucide-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useAuth } from "@/lib/store";
import { toast } from "sonner";

export const Route = createFileRoute("/more")({
  component: MorePage,
});

const nav = [
  // { to: "/", label: "Home", icon: Home },
  { to: "/projects", label: "Project List", icon: ListChecks },
  { to: "/projects/new", label: "Add Project", icon: PlusCircle },
  // { to: "/profile", label: "Profile", icon: User },
];

// Utility function to clear all storage
const clearAllSessions = () => {
  // Remove specific localStorage items
  localStorage.removeItem("Loginmobilenumber");
  localStorage.removeItem("auth-storage");
  localStorage.removeItem("auth-token");
  localStorage.removeItem("user-data");
  localStorage.removeItem("persist:root");
  
  // Clear all session storage
  sessionStorage.clear();
  
  // Clear all cookies
  document.cookie.split(";").forEach((c) => {
    document.cookie = c
      .replace(/^ +/, "")
      .replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/");
  });
};

function MorePage() {
  const navigate = useNavigate();
  const user = useAuth((s) => s.user);
  const logout = useAuth((s) => s.logout);
  const [logoutOpen, setLogoutOpen] = React.useState(false);
  const [deleteOpen, setDeleteOpen] = React.useState(false);

  const handleLogout = () => {
    clearAllSessions(); // Clear all storage
    logout(); // Clear auth state
    toast.success("Logged out successfully");
    navigate({ to: "/login" });
  };

  const handleDeleteAccount = () => {
    clearAllSessions(); // Clear all storage
    logout(); // Clear auth state
    toast.success("Account deleted successfully");
    navigate({ to: "/login" });
  };

  return (
    <AppLayout title="More">
      <div className="max-w-2xl mx-auto space-y-5">
        {/* Profile card */}
        <Link
          to="/profile"
          className="block bg-card border border-border rounded-2xl shadow-card overflow-hidden hover:border-primary/40 transition group"
        >
          <div className="bg-gradient-primary h-25" />
          <div className="px-5 pb-5 -mt-20 flex items-end gap-4">
            <Avatar className="h-16 w-16 ring-4 ring-card" >
              <AvatarFallback className="bg-primary/20 text-white font-display text-xl font-semibold">
                {user?.fullName?.split(" ").map((n) => n[0]).join("").slice(0, 2) || "U"}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0 pb-1">
              <h2 className="font-display text-base text-white font-semibold truncate">{user?.fullName ?? "User"}</h2>
              <p className="text-xs text-white text-muted-foreground truncate">Code · {user?.code ?? "—"}</p>
            </div>
            <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-primary transition mb-2" />
          </div>
          <div className="px-5 pb-5 grid grid-cols-1 sm:grid-cols-2 gap-2 -mt-1">
            <InfoRow icon={Phone} label="Mobile" value={user?.mobile ? `+91 ${user.mobile}` : "—"} />
            <InfoRow icon={User} label="Code" value={user?.code ?? "—"} />
          </div>
        </Link>

        <Section>
          {nav.map((n) => (
            <Row key={n.to} icon={n.icon} label={n.label} to={n.to} />
          ))}
        </Section>

        <Section>
          <Row icon={LogOut} label="Logout" onClick={() => setLogoutOpen(true)} />
          {/* <Row icon={Trash2} label="Delete Account" danger onClick={() => setDeleteOpen(true)} /> */}
        </Section>
{/* 
        <Section>
          <Row icon={Shield} label="Privacy Policy" to="/privacy" />
          <Row icon={FileText} label="Terms & Conditions" to="/terms" />
        </Section> */}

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
        onConfirm={handleLogout}
      />
      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title="Delete account?"
        description="Are you sure? This action is permanent and cannot be undone."
        confirmLabel="Delete"
        variant="destructive"
        onConfirm={handleDeleteAccount}
      />
    </AppLayout>
  );
}

function InfoRow({ icon: Icon, label, value }: { icon: React.ElementType; label: string; value: string }) {
  return (
    <div className="flex items-center gap-3 px-3 py-2 rounded-lg bg-muted/40">
      <div className="h-8 w-8 rounded-lg bg-primary/10 text-primary grid place-items-center">
        <Icon className="h-3.5 w-3.5" />
      </div>
      <div className="min-w-0">
        <p className="text-[10px] uppercase tracking-wide text-muted-foreground font-semibold">{label}</p>
        <p className="text-sm font-medium truncate">{value}</p>
      </div>
    </div>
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