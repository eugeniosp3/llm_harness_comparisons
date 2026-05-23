import { getProject, getImages } from '@/lib/actions';
import ProjectDetailDashboard from './ProjectDetailDashboard';
import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function ProjectDetailPage({ params }: PageProps) {
  const resolvedParams = await params;
  const projectId = Number(resolvedParams.id);
  
  if (isNaN(projectId)) {
    notFound();
  }

  const project = await getProject(projectId);
  if (!project) {
    notFound();
  }

  const images = await getImages(projectId);

  return <ProjectDetailDashboard project={project} initialImages={images} />;
}
