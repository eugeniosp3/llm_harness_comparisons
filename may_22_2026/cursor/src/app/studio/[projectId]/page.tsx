import { notFound } from "next/navigation";
import { ProjectViewClient } from "@/components/ProjectViewClient";
import { StudioShell } from "@/components/StudioShell";
import { getProject, getProjectImages } from "@/lib/data";

type Props = { params: Promise<{ projectId: string }> };

export default async function ProjectPage({ params }: Props) {
  const { projectId } = await params;
  const project = getProject(Number(projectId));
  if (!project) notFound();

  const images = getProjectImages(project.id);

  return (
    <StudioShell projectId={projectId} projectTitle={project.title}>
      <ProjectViewClient project={project} initialImages={images} />
    </StudioShell>
  );
}
