import Link from 'next/link';
import { notFound } from 'next/navigation';
import { getDb } from '@/lib/db';
import { ProjectDetailClient } from '@/components/ProjectDetailClient';
import { HelpModal } from '@/components/HelpModal';

export const dynamic = 'force-dynamic';

export default function ProjectPage({ params }: { params: { projectId: string } }) {
  const db = getDb();
  const project: any = db.prepare('SELECT * FROM projects WHERE id=?').get(params.projectId);
  if (!project) notFound();
  const images = db
    .prepare('SELECT * FROM images WHERE project_id=? ORDER BY created_at DESC')
    .all(params.projectId) as any[];

  return (
    <div className="space-y-6">
      <HelpModal />
      <div className="flex items-center gap-2 text-[13px]" style={{ color: 'var(--ink-dim)' }}>
        <Link href="/studio" className="hover:underline">Projects</Link>
        <span>/</span>
        <span style={{ color: 'var(--ink)' }}>{project.title}</span>
      </div>
      <div className="flex items-end justify-between gap-4 flex-wrap">
        <div>
          <div className="telemetry mb-1" style={{ color: 'var(--ink-dim)' }}>{project.category}</div>
          <h1 className="font-display text-3xl md:text-4xl tracking-tight" style={{ letterSpacing: '-0.02em' }}>
            {project.title}
          </h1>
          {project.description && (
            <p className="text-[14px] mt-1 max-w-prose" style={{ color: 'var(--ink-dim)' }}>
              {project.description}
            </p>
          )}
        </div>
      </div>
      <ProjectDetailClient project={project} initialImages={images} />
    </div>
  );
}
