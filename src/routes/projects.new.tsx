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

  return (
    <ProjectFormShell title="Add New Project">
      <ProjectForm
        submitLabel="Save Project"
        onCancel={() => navigate({ to: "/projects" })}
        onSubmit={(data) => {
          addProject(data);
          toast.success("Project added successfully!");
          navigate({ to: "/projects" });
        }}
      />
    </ProjectFormShell>
  );
}
