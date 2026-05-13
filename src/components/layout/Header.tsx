import { Link } from "@tanstack/react-router";
import { LogOut, Layers } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useAuth } from "@/lib/store";
import { useNavigate } from "@tanstack/react-router";

export function Header({ title }: { title: string }) {
  const user = useAuth((s) => s.user);
  const logout = useAuth((s) => s.logout);
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate({ to: "/login" });
  };

  return (
    <header className="fixed top-0 right-0 left-0 lg:left-64 h-16 z-30 bg-card/80 backdrop-blur-xl border-b border-border flex items-center justify-between px-4 sm:px-6 lg:px-10">
      <div className="flex items-center gap-3 lg:hidden">
        <div className="h-9 w-9 rounded-xl bg-gradient-primary grid place-items-center shadow-fab">
          <Layers className="h-4 w-4 text-primary-foreground" />
        </div>
      </div>

      <h1 className="font-display text-base sm:text-lg lg:text-xl font-semibold tracking-tight text-foreground truncate">
        {title}
      </h1>

      <div className="flex items-center gap-2">
        <div className="hidden lg:flex items-center gap-3 mr-2">
          <Avatar className="h-9 w-9 border border-border">
            <AvatarFallback className="bg-primary/10 text-primary font-medium text-sm">
              {user?.fullName.split(" ").map((n) => n[0]).join("").slice(0, 2)}
            </AvatarFallback>
          </Avatar>
          <div className="text-sm leading-tight">
            <p className="font-medium text-foreground">{user?.fullName}</p>
            <p className="text-xs text-muted-foreground">{user?.code}</p>
          </div>
        </div>
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" onClick={handleLogout} aria-label="Logout">
                <LogOut className="h-4 w-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent>Logout</TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
    </header>
  );
}
