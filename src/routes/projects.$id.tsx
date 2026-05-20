// routes/projects.$id.tsx
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import * as React from "react";
import { Trash2 } from "lucide-react";
import { ProjectFormShell } from "@/components/projects/ProjectFormShell";
import { ProjectForm } from "@/components/projects/ProjectForm";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { useProjects } from "@/lib/store";
import { toast } from "sonner";

export const Route = createFileRoute("/projects/$id")({
  component: EditProjectRoute,
});

function EditProjectRoute() {
  const { id } = Route.useParams();
  const navigate = useNavigate();
  const project = useProjects((s) => s.getProject(id));
  const updateProject = useProjects((s) => s.updateProject);
  const deleteProject = useProjects((s) => s.deleteProject);
  const loading = useProjects((s) => s.loading);
  const [confirmOpen, setConfirmOpen] = React.useState(false);

  // Load projects if not loaded
  React.useEffect(() => {
    const loadProjects = useProjects.getState().loadProjects;
    if (!project) {
      loadProjects();
    }
  }, [project]);

  if (!project) {
    return (
      <ProjectFormShell title="Project not found">
        <div className="py-10 text-center">
          <p className="text-muted-foreground">Loading project details...</p>
        </div>
      </ProjectFormShell>
    );
  }

  return (
    <ProjectFormShell title="Update Project">
      <ProjectForm
        project={project}
        submitLabel={loading ? "Updating..." : "Update Project"}
        onCancel={() => navigate({ to: "/projects" })}
        onSubmit={async (data) => {
          try {
            await updateProject(project.id, data);
            toast.success("Project updated successfully!");
            navigate({ to: "/projects" });
          } catch (error: any) {
            toast.error(error.message || "Failed to update project");
          }
        }}
        // extraActions={
        //   <Button
        //     type="button"
        //     variant="outline"
        //     onClick={() => setConfirmOpen(true)}
        //     className="border-destructive/40 text-destructive hover:bg-destructive/10 hover:text-destructive"
        //   >
        //     <Trash2 className="h-4 w-4 mr-2" /> Delete Project
        //   </Button>
        // }
      />
      <ConfirmDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Delete this project?"
        description="Are you sure you want to delete this project? This action cannot be undone."
        confirmLabel="Delete"
        variant="destructive"
        onConfirm={async () => {
          try {
            await deleteProject(project.id);
            toast.success("Project deleted");
            navigate({ to: "/projects" });
          } catch (error: any) {
            toast.error(error.message || "Failed to delete project");
          }
        }}
      />
    </ProjectFormShell>
  );
}