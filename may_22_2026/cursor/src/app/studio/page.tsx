import { StudioShell } from "@/components/StudioShell";
import { StudioProjectsClient } from "@/components/StudioProjectsClient";
import { getProjects } from "@/lib/data";

export default function StudioPage() {
  const projects = getProjects();

  return (
    <StudioShell>
      <StudioProjectsClient initialProjects={projects} />
    </StudioShell>
  );
}
