import { getImage, getComments } from '@/lib/actions';
import ImageEditorDashboard from './ImageEditorDashboard';
import { notFound } from 'next/navigation';

export const dynamic = 'force-dynamic';

interface PageProps {
  params: Promise<{ id: string }>;
}

export default async function ImageDetailPage({ params }: PageProps) {
  const resolvedParams = await params;
  const imageId = Number(resolvedParams.id);

  if (isNaN(imageId)) {
    notFound();
  }

  const image = await getImage(imageId);
  if (!image) {
    notFound();
  }

  const comments = await getComments(imageId);

  return <ImageEditorDashboard initialImage={image} initialComments={comments} />;
}
