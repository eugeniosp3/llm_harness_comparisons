'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Plus, Trash2, ImagePlus } from 'lucide-react';
import { Modal } from './Modal';

type Image = {
  id: string;
  title: string;
  description: string | null;
  source_path: string;
  video_path: string | null;
  status: string;
  created_at: number;
};

export function ProjectDetailClient({
  project,
  initialImages,
}: {
  project: { id: string; title: string };
  initialImages: Image[];
}) {
  const [images, setImages] = useState<Image[]>(initialImages);
  const [open, setOpen] = useState(false);
  const router = useRouter();

  async function refresh() {
    const r = await fetch(`/api/projects/${project.id}/images`, { cache: 'no-store' });
    const j = await r.json();
    setImages(j.images);
  }

  async function remove(id: string) {
    if (!confirm('Delete this image and its versions?')) return;
    await fetch(`/api/images/${id}`, { method: 'DELETE' });
    await refresh();
  }

  return (
    <>
      <div className="flex gap-2">
        <button className="btn btn-primary" onClick={() => setOpen(true)}>
          <ImagePlus size={15} /> Add image
        </button>
      </div>

      {images.length === 0 ? (
        <div className="card p-10 text-center" style={{ borderStyle: 'dashed' }}>
          <div className="font-display text-2xl mb-2" style={{ letterSpacing: '-0.01em' }}>No images yet.</div>
          <p className="text-[14px]" style={{ color: 'var(--ink-dim)' }}>
            Add a PNG or JPG to start. You’ll write a prompt next, then receive a looping motion clip.
          </p>
          <div className="mt-4">
            <button className="btn btn-primary" onClick={() => setOpen(true)}>
              <Plus size={15} /> Upload your first image
            </button>
          </div>
        </div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {images.map((img) => (
            <div key={img.id} className="card card-hover overflow-hidden group relative">
              <Link href={`/studio/${project.id}/${img.id}`} className="block">
                <div
                  className="aspect-[4/3] w-full bg-cover bg-center"
                  style={{ backgroundImage: `url('${img.source_path}')`, backgroundColor: '#000' }}
                />
                <div className="p-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="font-display text-lg line-clamp-1" style={{ letterSpacing: '-0.005em' }}>
                      {img.title}
                    </div>
                    <StatusPill status={img.status} />
                  </div>
                  {img.description && (
                    <div className="text-[13px] mt-1 line-clamp-2" style={{ color: 'var(--ink-dim)' }}>
                      {img.description}
                    </div>
                  )}
                </div>
              </Link>
              <button
                className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 btn btn-ghost py-1 px-2 text-[12px]"
                onClick={(e) => {
                  e.preventDefault();
                  remove(img.id);
                }}
                title="Delete image"
              >
                <Trash2 size={13} />
              </button>
            </div>
          ))}
        </div>
      )}

      <UploadModal
        open={open}
        onClose={() => setOpen(false)}
        projectId={project.id}
        onUploaded={async (img) => {
          setOpen(false);
          await refresh();
          router.push(`/studio/${project.id}/${img.id}`);
        }}
      />
    </>
  );
}

function StatusPill({ status }: { status: string }) {
  const map: Record<string, { c: string; b: string; t: string }> = {
    idle: { c: 'var(--ink-dim)', b: 'var(--line)', t: 'idle' },
    queued: { c: '#ffb892', b: 'rgba(255,106,26,0.35)', t: 'queued' },
    processing: { c: '#ffb892', b: 'rgba(255,106,26,0.55)', t: 'rendering…' },
    done: { c: '#7ee787', b: 'rgba(126,231,135,0.35)', t: 'ready' },
    failed: { c: '#ff7a8a', b: 'rgba(255,91,107,0.45)', t: 'failed' },
  };
  const s = map[status] || map.idle;
  return (
    <span
      className="telemetry px-2 py-0.5 rounded-full"
      style={{ color: s.c, border: `1px solid ${s.b}` }}
    >
      ● {s.t}
    </span>
  );
}

function UploadModal({
  open,
  onClose,
  projectId,
  onUploaded,
}: {
  open: boolean;
  onClose: () => void;
  projectId: string;
  onUploaded: (img: Image) => void;
}) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const valid = title.trim().length > 0 && file && file.size <= 10 * 1024 * 1024;

  async function submit() {
    if (!valid || busy) return;
    setBusy(true);
    setErr(null);
    const fd = new FormData();
    fd.set('title', title);
    fd.set('description', description);
    fd.set('file', file!);
    const r = await fetch(`/api/projects/${projectId}/images`, { method: 'POST', body: fd });
    const j = await r.json();
    setBusy(false);
    if (!r.ok) {
      setErr(j?.error || 'Upload failed');
      return;
    }
    setTitle(''); setDescription(''); setFile(null);
    onUploaded(j.image);
  }

  return (
    <Modal open={open} onClose={onClose} title="Add image" size="md">
      <div className="space-y-4">
        <div>
          <label className="label">Title</label>
          <input className="input" maxLength={120} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Mountain sunrise" />
        </div>
        <div>
          <label className="label">Description (≤500)</label>
          <textarea className="textarea" maxLength={500} value={description} onChange={(e) => setDescription(e.target.value)} />
          <div className="counter mt-1 text-right">{description.length}/500</div>
        </div>
        <div>
          <label className="label">Source image — PNG / JPG / WEBP, ≤10MB</label>
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={(e) => setFile(e.target.files?.[0] || null)}
            className="block w-full text-[13.5px] file:btn file:btn-ghost file:mr-3 file:cursor-pointer cursor-pointer"
          />
          {file && (
            <div className="counter mt-2">
              {file.name} · {(file.size / 1024).toFixed(0)} KB
            </div>
          )}
        </div>
        {err && <div className="text-[13px]" style={{ color: '#ff5b6b' }}>{err}</div>}
      </div>
      <div className="mt-6 flex justify-end gap-2">
        <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
        <button className="btn btn-primary" onClick={submit} disabled={!valid || busy}>
          {busy ? 'Uploading…' : 'Add image'}
        </button>
      </div>
    </Modal>
  );
}
