import { getProjects } from '@/lib/actions';
import ProjectDashboard from './ProjectDashboard';

// Force dynamic rendering to ensure DB updates are always loaded
export const dynamic = 'force-dynamic';

export default async function StudioPage() {
  const projects = await getProjects();
  return <ProjectDashboard initialProjects={projects} />;
}
