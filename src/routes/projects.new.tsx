// routes/projects.new.tsx
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ProjectFormShell } from "@/components/projects/ProjectFormShell";
import { ProjectForm } from "@/components/projects/ProjectForm";
import { useProjects } from "@/lib/store";
import { toast } from "sonner";

export const Route = createFileRoute("/projects/new")({
  component: NewProjectRoute,
});

function NewProjectRoute() {
  const navigate = useNavigate();
  const addProject = useProjects((s) => s.addProject);
  const loading = useProjects((s) => s.loading);

  return (
    <ProjectFormShell title="Add New Project">
      <ProjectForm
        submitLabel={loading ? "Saving..." : "Save Project"}
        onCancel={() => navigate({ to: "/projects" })}
        onSubmit={async (data) => {
          try {
            await addProject(data);
            toast.success("Project added successfully!");
            navigate({ to: "/projects" });
          } catch (error: any) {
            toast.error(error.message || "Failed to add project");
          }
        }}
      />
    </ProjectFormShell>
  );
}