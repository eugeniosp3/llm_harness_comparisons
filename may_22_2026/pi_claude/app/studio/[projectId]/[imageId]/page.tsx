import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getDb } from '@/lib/db';
import { ImageEditor } from '@/components/ImageEditor';
import { HelpModal } from '@/components/HelpModal';

export const dynamic = 'force-dynamic';

export default function ImageEditorPage({
  params,
}: {
  params: { projectId: string; imageId: string };
}) {
  const db = getDb();
  const image: any = db.prepare('SELECT * FROM images WHERE id=?').get(params.imageId);
  if (!image) notFound();
  const project: any = db.prepare('SELECT * FROM projects WHERE id=?').get(params.projectId);
  if (!project) notFound();
  const comments = db
    .prepare('SELECT * FROM comments WHERE image_id=? ORDER BY created_at ASC')
    .all(params.imageId) as any[];

  return (
    <div className="space-y-6">
      <HelpModal />
      <div className="flex items-center gap-2 text-[13px] flex-wrap" style={{ color: 'var(--ink-dim)' }}>
        <Link href="/studio" className="hover:underline">Projects</Link>
        <span>/</span>
        <Link href={`/studio/${project.id}`} className="hover:underline">{project.title}</Link>
        <span>/</span>
        <span style={{ color: 'var(--ink)' }}>{image.title}</span>
      </div>
      <ImageEditor image={image} comments={comments} />
    </div>
  );
}
