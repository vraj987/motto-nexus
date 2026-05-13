import { createFileRoute } from "@tanstack/react-router";
import * as React from "react";
import { Pencil, Save, X } from "lucide-react";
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
  });

  React.useEffect(() => {
    if (user) setForm({ fullName: user.fullName, code: user.code, mobile: user.mobile });
  }, [user]);

  const save = () => {
    updateUser(form);
    toast.success("Profile updated");
    setEditing(false);
  };

  return (
    <AppLayout title="Profile">
      <div className="max-w-2xl mx-auto">
        <div className="bg-card border border-border rounded-2xl shadow-card overflow-hidden">
          <div className="bg-gradient-primary h-28 relative">
            <div className="absolute -bottom-10 left-6">
              <Avatar className="h-20 w-20 ring-4 ring-card">
                <AvatarFallback className="bg-primary/20 text-primary font-display text-2xl font-semibold">
                  {user?.fullName.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                </AvatarFallback>
              </Avatar>
            </div>
          </div>

          <div className="px-6 pt-14 pb-6">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="font-display text-xl font-semibold">{user?.fullName}</h2>
                <p className="text-sm text-muted-foreground">Code · {user?.code}</p>
              </div>
              {!editing ? (
                <Button variant="outline" size="sm" onClick={() => setEditing(true)}>
                  <Pencil className="h-3.5 w-3.5 mr-1.5" /> Edit
                </Button>
              ) : (
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => setEditing(false)}>
                    <X className="h-3.5 w-3.5 mr-1.5" /> Cancel
                  </Button>
                  <Button size="sm" className="bg-gradient-primary text-primary-foreground hover:opacity-95" onClick={save}>
                    <Save className="h-3.5 w-3.5 mr-1.5" /> Save
                  </Button>
                </div>
              )}
            </div>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <Label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Full Name</Label>
                <Input value={form.fullName} disabled={!editing} onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))} />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Code</Label>
                <Input value={form.code} disabled={!editing} onChange={(e) => setForm((f) => ({ ...f, code: e.target.value }))} />
              </div>
              <div className="flex flex-col gap-1.5 sm:col-span-2">
                <Label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Mobile</Label>
                <Input value={form.mobile} disabled={!editing} onChange={(e) => setForm((f) => ({ ...f, mobile: e.target.value }))} />
              </div>
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
