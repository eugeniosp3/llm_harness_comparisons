import { notFound } from "next/navigation";
import { ImageEditorClient } from "@/components/ImageEditorClient";
import { StudioShell } from "@/components/StudioShell";
import { getImage, getImageComments, getProject, getSettings } from "@/lib/data";

type Props = { params: Promise<{ projectId: string; imageId: string }> };

export default async function ImageEditorPage({ params }: Props) {
  const { projectId, imageId } = await params;
  const project = getProject(Number(projectId));
  const image = getImage(Number(imageId));
  const settings = getSettings();

  if (!project || !image || image.project_id !== project.id) notFound();

  const comments = getImageComments(image.id);

  return (
    <StudioShell
      projectId={projectId}
      projectTitle={project.title}
      imageId={imageId}
      imageTitle={image.title || "Image editor"}
    >
      <ImageEditorClient
        project={project}
        initialImage={image}
        initialComments={comments}
        initialCredits={settings.credits_balance}
      />
    </StudioShell>
  );
}
