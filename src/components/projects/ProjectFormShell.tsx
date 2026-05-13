import { useNavigate } from "@tanstack/react-router";
import { X } from "lucide-react";
import * as React from "react";

export function ProjectFormShell({ title, children }: { title: string; children: React.ReactNode }) {
  const navigate = useNavigate();
  const close = () => navigate({ to: "/projects" });

  return (
    <div className="fixed inset-0 z-50 bg-background lg:bg-navy/60 lg:backdrop-blur-sm overflow-y-auto animate-fade-in">
      <div className="min-h-full lg:py-10 lg:px-4 lg:flex lg:items-start lg:justify-center">
        <div className="w-full lg:max-w-3xl lg:bg-background lg:rounded-2xl lg:shadow-elevated lg:overflow-hidden lg:my-auto animate-slide-up">
          <div className="sticky top-0 z-10 bg-card/95 backdrop-blur border-b border-border px-5 sm:px-6 py-4 flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold">{title}</h2>
            <button
              onClick={close}
              className="h-9 w-9 rounded-full grid place-items-center text-muted-foreground hover:bg-muted hover:text-foreground transition"
              aria-label="Close"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
          <div className="p-5 sm:p-6">{children}</div>
        </div>
      </div>
    </div>
  );
}
