import { Link, useRouterState, useNavigate } from "@tanstack/react-router";
import { Home, ListChecks, PlusCircle, User, MoreHorizontal, LogOut, Layers } from "lucide-react";
import { useAuth } from "@/lib/store";
import { cn } from "@/lib/utils";

const items = [
  { to: "/", label: "Home", icon: Home },
  { to: "/projects", label: "Project List", icon: ListChecks },
  { to: "/projects/new", label: "Add Project", icon: PlusCircle },
  { to: "/profile", label: "Profile", icon: User },
  { to: "/more", label: "More", icon: MoreHorizontal },
];

export function Sidebar() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const logout = useAuth((s) => s.logout);
  const navigate = useNavigate();

  const handleLogout = () => {
    // Remove all sessions/storage items on logout
    localStorage.removeItem("Loginmobilenumber");
    localStorage.removeItem("auth-storage");
    localStorage.removeItem("auth-token");
    localStorage.removeItem("user-data");
    
    // Clear all session storage
    sessionStorage.clear();
    
    // Optional: Clear all cookies
    document.cookie.split(";").forEach((c) => {
      document.cookie = c
        .replace(/^ +/, "")
        .replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/");
    });
    
    // Call your logout function
    logout();
    
    // Navigate to login
    navigate({ to: "/login" });
  };

  return (
    <aside className="hidden lg:flex fixed inset-y-0 left-0 w-64 bg-sidebar text-sidebar-foreground flex-col z-40">
      <div className="h-16 flex items-center gap-3 px-6 border-b border-sidebar-border">
        <div className="h-9 w-9 rounded-xl bg-gradient-primary grid place-items-center shadow-fab">
          <Layers className="h-4 w-4 text-primary-foreground" />
        </div>
        <div className="leading-tight">
          <p className="font-display font-semibold text-sm">Motto Project</p>
          <p className="text-[11px] text-sidebar-foreground/60">Site & Product Tracker</p>
        </div>
      </div>

      <nav className="flex-1 px-3 py-6 space-y-1">
        {items.map(({ to, label, icon: Icon }) => {
          const active = to === "/" ? path === "/" : path.startsWith(to);
          return (
            <Link
              key={to}
              to={to}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all",
                active
                  ? "bg-primary text-primary-foreground shadow-fab"
                  : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-foreground",
              )}
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="p-3 border-t border-sidebar-border">
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-foreground transition-all"
        >
          <LogOut className="h-4 w-4" /> Logout
        </button>
      </div>
    </aside>
  );
}