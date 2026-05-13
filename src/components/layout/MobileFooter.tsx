import { Link, useRouterState } from "@tanstack/react-router";
import { Home, ListChecks, User, MoreHorizontal, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

const items = [
  { to: "/", label: "Home", icon: Home },
  { to: "/projects", label: "Projects", icon: ListChecks },
  { to: "/profile", label: "Profile", icon: User },
  { to: "/more", label: "More", icon: MoreHorizontal },
];

export function MobileFooter() {
  const path = useRouterState({ select: (s) => s.location.pathname });

  return (
    <nav
      aria-label="Primary"
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 bg-card border-t border-border shadow-elevated"
    >
      {/* Notch cutout for FAB */}
      <div className="absolute left-1/2 -top-px -translate-x-1/2 w-20 h-10 overflow-hidden pointer-events-none">
        <div className="absolute -top-10 left-1/2 -translate-x-1/2 w-20 h-20 rounded-full bg-background" />
      </div>

      <div className="relative flex items-center justify-around h-20 px-2 pt-1 pb-3 max-w-xl mx-auto">
        <FooterLink {...items[0]} active={path === "/"} />
        <FooterLink {...items[1]} active={path.startsWith("/projects") && !path.endsWith("/new")} />

        <Link
          to="/projects/new"
          aria-label="Add Project"
          className="absolute left-1/2 -translate-x-1/2 -top-7 h-16 w-16 rounded-full bg-gradient-primary shadow-fab grid place-items-center text-primary-foreground active:scale-95 transition-transform"
        >
          <Plus className="h-7 w-7" strokeWidth={2.5} />
        </Link>

        <div className="w-16" />

        <FooterLink {...items[2]} active={path.startsWith("/profile")} />
        <FooterLink {...items[3]} active={path.startsWith("/more")} />
      </div>
    </nav>
  );
}

function FooterLink({
  to, label, icon: Icon, active,
}: { to: string; label: string; icon: React.ElementType; active: boolean }) {
  return (
    <Link
      to={to}
      className={cn(
        "flex flex-col items-center justify-center gap-0.5 flex-1 py-1 transition-colors",
        active ? "text-primary" : "text-muted-foreground",
      )}
    >
      <Icon className="h-5 w-5" />
      <span className="text-[10px] font-medium">{label}</span>
    </Link>
  );
}
