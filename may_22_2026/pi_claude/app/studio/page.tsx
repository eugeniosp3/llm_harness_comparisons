import Link from 'next/link';
import { getDb } from '@/lib/db';
import { ProjectsClient } from '@/components/ProjectsClient';
import { HelpModal } from '@/components/HelpModal';

export const dynamic = 'force-dynamic';

export default function StudioHome() {
  const db = getDb();
  const projects = db
    .prepare(
      `SELECT p.*, (SELECT COUNT(*) FROM images i WHERE i.project_id = p.id) AS image_count
       FROM projects p
       WHERE p.user_id='guest'
       ORDER BY p.updated_at DESC`,
    )
    .all() as any[];

  return (
    <div className="space-y-6">
      <HelpModal />
      <div className="flex items-end justify-between gap-4 flex-wrap">
        <div>
          <div className="telemetry mb-1" style={{ color: 'var(--ink-dim)' }}>STUDIO / PROJECTS</div>
          <h1 className="font-display text-3xl md:text-4xl tracking-tight" style={{ letterSpacing: '-0.02em' }}>
            All projects
          </h1>
          <p className="text-[14px] mt-1" style={{ color: 'var(--ink-dim)' }}>
            Group images you’ll turn into loops. A project is a content calendar, a campaign, or a mood.
          </p>
        </div>
      </div>
      <ProjectsClient initial={projects} />
    </div>
  );
}
