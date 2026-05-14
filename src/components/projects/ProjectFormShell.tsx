import { useNavigate } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import * as React from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";

export function ProjectFormShell({ title, children }: { title: string; children: React.ReactNode }) {
  const navigate = useNavigate();

  return (
    <AppLayout title={title}>
      <div className="max-w-3xl mx-auto">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => navigate({ to: "/projects" })}
          className="mb-4 -ml-2 text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4 mr-1.5" /> Back to Projects
        </Button>
        {children}
      </div>
    </AppLayout>
  );
}
