import { Link } from "@tanstack/react-router";
import { LogOut, Layers } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { useAuth } from "@/lib/store";
import { useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";

export function Header({ title }: { title: string }) {
  const user = useAuth((s) => s.user);
  const logout = useAuth((s) => s.logout);
  const navigate = useNavigate();

  // Check login session on mount
  useEffect(() => {
    const all_customer = localStorage.getItem("Loginmobilenumber");
    if (!all_customer || all_customer.trim() === "") {
      navigate({ to: "/login" });
    }
  }, [navigate]);

  const handleLogout = () => {
    // Remove all sessions/storage items on logout
    localStorage.removeItem("Loginmobilenumber");
    localStorage.removeItem("auth-storage"); // if using persisted auth
    sessionStorage.clear(); // Clear all session storage
    localStorage.clear(); // OPTIONAL: Clear all localStorage (use carefully)

    // Call your logout function
    logout();

    // Navigate to login
    navigate({ to: "/login" });
  };

  // Safely build initials from fullName
  const initials = user?.fullName
    ? user.fullName
      .split(" ")
      .map((n) => n[0])
      .join("")
      .slice(0, 2)
      .toUpperCase()
    : "?";

  return (
    <header className="fixed top-0 right-0 left-0 lg:left-64 h-16 z-30 bg-card/80 backdrop-blur-xl border-b border-border flex items-center justify-between px-4 sm:px-6 lg:px-10">
      {/* Mobile logo */}
      <div className="flex items-center gap-3 lg:hidden">
        <div className="h-9 w-9 rounded-xl bg-gradient-primary grid place-items-center shadow-fab">
          <Layers className="h-4 w-4 text-primary-foreground" />
        </div>
      </div>

      {/* Page title */}
      <h1 className="font-display text-base sm:text-lg lg:text-xl font-semibold tracking-tight text-foreground truncate">
        {title}
      </h1>

      <div className="flex items-center gap-2">
        {/* Desktop user info */}
        <div className="hidden lg:flex items-center gap-3 mr-2">
          <Avatar className="h-9 w-9 border border-border">
            {user?.user_profile_image ? (
              <img
                src={user.user_profile_image}
                alt={user.fullName}
                className="h-full w-full object-cover rounded-full"
              />
            ) : (
              <AvatarFallback className="bg-primary/10 text-primary font-medium text-sm">
                {initials}
              </AvatarFallback>
            )}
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