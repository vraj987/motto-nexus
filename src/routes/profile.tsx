import { createFileRoute } from "@tanstack/react-router";
import * as React from "react";
import { Pencil, Save, X, MapPin, Mail, Phone, Building2, User2 } from "lucide-react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/lib/store";
import { toast } from "sonner";

export const Route = createFileRoute("/profile")({
  component: ProfilePage,
});

function ProfilePage() {
  const user = useAuth((s) => s.user);
  const updateUser = useAuth((s) => s.updateUser);
  const [editing, setEditing] = React.useState(false);
  const [form, setForm] = React.useState({
    fullName: user?.fullName ?? "",
    code: user?.code ?? "",
    mobile: user?.mobile ?? "",
    user_email: user?.user_email ?? "",
    user_address: user?.user_address ?? "",
  });

  React.useEffect(() => {
    if (user) {
      setForm({
        fullName: user.fullName,
        code: user.code,
        mobile: user.mobile,
        user_email: user.user_email ?? "",
        user_address: user.user_address ?? "",
      });
    }
  }, [user]);

  const save = () => {
    updateUser(form);
    toast.success("Profile updated");
    setEditing(false);
  };

  const initials = user?.fullName
    ? user.fullName.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()
    : "?";

  return (
    <AppLayout title="Profile">
      <div className="max-w-2xl mx-auto space-y-4">
        {/* ── Card ─────────────────────────────────────────────────────────── */}
        <div className="bg-card border border-border rounded-2xl shadow-card overflow-hidden">
          {/* Banner */}
          <div className="bg-gradient-primary h-28 relative">
            <div className="absolute -bottom-10 left-6" style={{ bottom: 'calc(var(--spacing) * 4)' }}>
              <Avatar className="h-20 w-20 ring-4 ring-card">
                {user?.user_profile_image ? (
                  <img
                    src={user.user_profile_image}
                    alt={user.fullName}
                    className="h-full w-full object-cover rounded-full"
                  />
                ) : (
                  <AvatarFallback className="bg-primary/20 text-card font-display text-2xl font-semibold">
                    {initials}
                  </AvatarFallback>
                )}
              </Avatar>
            </div>
            <div className="absolute -bottom-10 right-6" style={{ bottom: 'calc(var(--spacing) * 4)' }}>
              {!editing ? (
                <Button className="float-right" size="sm" onClick={() => setEditing(true)}>
                  <Pencil className="" /> 
                </Button>
              ) : (
                <></>
              )}
              <h2 className="font-display text-xl text-card font-semibold">{user?.fullName}</h2>
              <p className="text-sm text-card">Code · {user?.code}</p>

               
            </div>
          </div>

          {/* Content */}
          <div className="px-6 pt-0 pb-6">
            {/* Name row + Edit button */}
           

            {/* Editable fields */}
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <Label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Full Name
                </Label>
                <Input
                  value={form.fullName}
                  disabled={!editing}
                  onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Code
                </Label>
                <Input
                  value={form.code}
                  disabled={!editing}
                  onChange={(e) => setForm((f) => ({ ...f, code: e.target.value }))}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Mobile
                </Label>
                <Input
                  value={form.mobile}
                  disabled={!editing}
                  onChange={(e) => setForm((f) => ({ ...f, mobile: e.target.value }))}
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <Label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Email
                </Label>
                <Input
                  value={form.user_email}
                  disabled={!editing}
                  placeholder="—"
                  onChange={(e) => setForm((f) => ({ ...f, user_email: e.target.value }))}
                />
              </div>

              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <Label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Address
                </Label>
                <Input
                  value={form.user_address}
                  disabled={!editing}
                  placeholder="—"
                  onChange={(e) => setForm((f) => ({ ...f, user_address: e.target.value }))}
                />
              </div>
            </div>
             <div className="flex items-start pt-5 pb-5 float-right justify-between">

              {!editing ? (
                <></>
              ) : (
                <div className="flex gap-2">
                  <br/>
                  <Button variant="outline" size="sm" onClick={() => setEditing(false)}>
                    <X className="h-3.5 w-3.5 mr-1.5" /> Cancel
                  </Button>
                  <Button
                    size="sm"
                    className="bg-gradient-primary text-primary-foreground hover:opacity-95"
                    onClick={save}
                  >
                    <Save className="h-3.5 w-3.5 mr-1.5" /> Save
                  </Button>
                </div>
              )}
              
            </div>
          </div>
        </div>

        {/* ── Read-only API info card ───────────────────────────────────────── */}
        <div className="bg-card border border-border rounded-2xl shadow-card p-6">
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wide mb-4">
            Account Details
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
           
            <InfoRow
              icon={<MapPin className="h-4 w-4" />}
              label="City"
              value={user?.city_name}
            />
            <InfoRow
              icon={<MapPin className="h-4 w-4" />}
              label="State"
              value={user?.state_name}
            />
           
          </div>
        </div>
      </div>
    </AppLayout>
  );
}

// ── Small helper row ──────────────────────────────────────────────────────────
function InfoRow({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value?: string;
}) {
  return (
    <div className="flex items-center gap-2.5">
      <span className="text-muted-foreground">{icon}</span>
      <div className="min-w-0">
        <p className="text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">
          {label}
        </p>
        <p className="font-medium text-foreground truncate">{value || "—"}</p>
      </div>
    </div>
  );
}