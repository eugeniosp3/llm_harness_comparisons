'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Plus, Trash2 } from 'lucide-react';
import { Modal } from './Modal';
import { Icon } from './Icon';
import { PROJECT_ICONS } from '@/lib/icons';

type Project = {
  id: string;
  title: string;
  category: string;
  description: string | null;
  icon: string;
  image_count: number;
  updated_at: number;
};

export function ProjectsClient({ initial }: { initial: Project[] }) {
  const [projects, setProjects] = useState<Project[]>(initial);
  const [open, setOpen] = useState(false);
  const router = useRouter();

  async function refresh() {
    const r = await fetch('/api/projects', { cache: 'no-store' });
    const j = await r.json();
    setProjects(j.projects);
  }

  async function remove(id: string) {
    if (!confirm('Delete this project and all its images? This cannot be undone.')) return;
    await fetch(`/api/projects/${id}`, { method: 'DELETE' });
    await refresh();
  }

  return (
    <>
      <div className="flex gap-2">
        <button className="btn btn-primary" onClick={() => setOpen(true)}>
          <Plus size={15} strokeWidth={2} /> New project
        </button>
      </div>

      {projects.length === 0 ? (
        <div className="card p-10 text-center" style={{ borderStyle: 'dashed' }}>
          <div className="font-display text-2xl mb-2" style={{ letterSpacing: '-0.01em' }}>No projects yet.</div>
          <p className="text-[14px]" style={{ color: 'var(--ink-dim)' }}>
            Make a project to start grouping images. A content calendar of 7 hero loops is a great first project.
          </p>
          <div className="mt-4">
            <button className="btn btn-primary" onClick={() => setOpen(true)}>
              <Plus size={15} /> Create your first project
            </button>
          </div>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {projects.map((p) => (
            <div key={p.id} className="card card-hover p-5 group relative">
              <Link href={`/studio/${p.id}`} className="block">
                <div className="flex items-center gap-3 mb-3">
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center"
                    style={{ background: 'rgba(255,106,26,0.1)', border: '1px solid rgba(255,106,26,0.3)' }}
                  >
                    <Icon name={p.icon} size={18} />
                  </div>
                  <div className="telemetry truncate" style={{ color: 'var(--ink-dim)' }}>
                    {p.category}
                  </div>
                </div>
                <div className="font-display text-xl mb-1 line-clamp-1" style={{ letterSpacing: '-0.005em' }}>
                  {p.title}
                </div>
                <div className="text-[13.5px] line-clamp-2" style={{ color: 'var(--ink-dim)' }}>
                  {p.description || 'No description.'}
                </div>
                <div className="mt-4 telemetry" style={{ color: 'var(--ink-dim)' }}>
                  {p.image_count} {p.image_count === 1 ? 'image' : 'images'}
                </div>
              </Link>
              <button
                className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity btn btn-ghost py-1 px-2 text-[12px]"
                onClick={() => remove(p.id)}
                title="Delete project"
              >
                <Trash2 size={13} />
              </button>
            </div>
          ))}
        </div>
      )}

      <NewProjectModal
        open={open}
        onClose={() => setOpen(false)}
        onCreated={async (p) => {
          setOpen(false);
          await refresh();
          router.push(`/studio/${p.id}`);
        }}
      />
    </>
  );
}

function NewProjectModal({
  open,
  onClose,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  onCreated: (p: any) => void;
}) {
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [icon, setIcon] = useState<string>(PROJECT_ICONS[0]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const titleLen = title.length;
  const catLen = category.length;
  const descLen = description.length;
  const valid =
    title.trim().length > 0 && category.trim().length > 0 && category.length <= 30 && description.length <= 500;

  async function submit() {
    if (!valid || busy) return;
    setBusy(true);
    setErr(null);
    const r = await fetch('/api/projects', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ title, category, description, icon }),
    });
    const j = await r.json();
    setBusy(false);
    if (!r.ok) {
      setErr(j?.error || 'Could not create');
      return;
    }
    setTitle('');
    setCategory('');
    setDescription('');
    setIcon(PROJECT_ICONS[0]);
    onCreated(j.project);
  }

  return (
    <Modal open={open} onClose={onClose} title="New project" size="lg">
      <div className="grid md:grid-cols-2 gap-5">
        <div className="space-y-4">
          <div>
            <label className="label">Title</label>
            <input
              className="input"
              maxLength={120}
              value={title}
              placeholder="Q4 launch reel"
              onChange={(e) => setTitle(e.target.value)}
            />
            <div className="counter mt-1 text-right">{titleLen}/120</div>
          </div>
          <div>
            <label className="label">Category (≤30)</label>
            <input
              className="input"
              maxLength={30}
              value={category}
              placeholder="Content calendar"
              onChange={(e) => setCategory(e.target.value)}
            />
            <div className="counter mt-1 text-right">{catLen}/30</div>
          </div>
          <div>
            <label className="label">Description (≤500)</label>
            <textarea
              className="textarea"
              maxLength={500}
              value={description}
              placeholder="A short note about what this project is for."
              onChange={(e) => setDescription(e.target.value)}
            />
            <div className="counter mt-1 text-right">{descLen}/500</div>
          </div>
        </div>

        <div>
          <label className="label">Icon</label>
          <div className="grid grid-cols-5 gap-2 p-2 rounded-xl hairline" style={{ background: 'var(--graphite)' }}>
            {PROJECT_ICONS.map((name) => {
              const selected = icon === name;
              return (
                <button
                  type="button"
                  key={name}
                  className="aspect-square rounded-lg flex items-center justify-center transition-colors"
                  style={{
                    background: selected ? 'rgba(255,106,26,0.16)' : 'rgba(255,255,255,0.02)',
                    border: selected ? '1px solid rgba(255,106,26,0.55)' : '1px solid var(--line)',
                    color: selected ? '#ffb892' : 'var(--ink-dim)',
                  }}
                  onClick={() => setIcon(name)}
                  title={name}
                  aria-pressed={selected}
                >
                  <Icon name={name} size={18} />
                </button>
              );
            })}
          </div>
          <div className="telemetry mt-2" style={{ color: 'var(--ink-dim)' }}>
            Pick one of the twenty presets.
          </div>
        </div>
      </div>

      {err && <div className="mt-4 text-[13px]" style={{ color: '#ff5b6b' }}>{err}</div>}

      <div className="mt-6 flex justify-end gap-2">
        <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary" onClick={submit} disabled={!valid || busy}>
          {busy ? 'Creating…' : 'Create project'}
        </button>
      </div>
    </Modal>
  );
}
