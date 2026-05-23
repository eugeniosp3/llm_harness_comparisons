"use client";

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { OPTIMIZED_SYSTEM_PROMPT } from '@/lib/prompt';
import { PRESET_ICONS } from '@/lib/icons';

type Project = { id: number; title: string; description: string; category: string; icon: string };
type Asset = { id: number; project_id: number; title: string; description: string; image_url: string; video_url: string | null; initial_prompt: string; status: string };
type Comment = { id: number; body: string; version: number; is_initial: number; created_at: string };

type DraftAsset = Asset & { id: -1 };

const blankProject = { title: '', description: '', category: '', icon: '🎬' };
const blankAsset = { title: '', description: '', initial_prompt: '', image_url: '/resources/source_image.jpeg' };

export default function Studio() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [selected, setSelected] = useState<Project | null>(null);
  const [assets, setAssets] = useState<Asset[]>([]);
  const [asset, setAsset] = useState<Asset | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);
  const [projectForm, setProjectForm] = useState(blankProject);
  const [assetForm, setAssetForm] = useState(blankAsset);
  const [editing, setEditing] = useState(false);
  const [help, setHelp] = useState(false);
  const [modal, setModal] = useState<string | null>(null);
  const [newComment, setNewComment] = useState('');
  const [msg, setMsg] = useState('');
  const [creatingAsset, setCreatingAsset] = useState(false);
  const [renderingVersion, setRenderingVersion] = useState(false);

  const breadcrumb = useMemo(() => ['All Projects', selected?.title, asset?.title].filter(Boolean).join(' / '), [selected, asset]);
  const visibleAssets: Array<Asset | DraftAsset> = creatingAsset
    ? [{ id: -1, project_id: selected?.id || 0, title: assetForm.title || 'Rendering new image', description: assetForm.description, image_url: assetForm.image_url, video_url: null, initial_prompt: assetForm.initial_prompt, status: 'processing' }, ...assets]
    : assets;

  async function loadProjects() {
    const r = await fetch('/api/projects');
    setProjects(await r.json());
  }

  async function loadAssets(p = selected) {
    if (!p) return;
    const r = await fetch(`/api/projects/${p.id}/assets`);
    const data = await r.json();
    setAssets(data);
    if (asset) setAsset(data.find((a: Asset) => a.id === asset.id) || null);
  }

  async function loadComments(a = asset) {
    if (!a) return;
    const r = await fetch(`/api/assets/${a.id}/comments`);
    setComments(await r.json());
  }

  useEffect(() => { loadProjects(); }, []);
  useEffect(() => { if (selected) loadAssets(selected); }, [selected?.id]);
  useEffect(() => { if (asset) loadComments(asset); }, [asset?.id]);

  async function createProject(e: React.FormEvent) {
    e.preventDefault();
    setMsg('');
    const r = await fetch('/api/projects', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(projectForm) });
    if (r.ok) {
      setProjectForm(blankProject);
      loadProjects();
    } else {
      setMsg((await r.json()).error);
    }
  }

  async function delProject(id: number) {
    if (confirm('Delete this project and all images?')) {
      await fetch(`/api/projects/${id}`, { method: 'DELETE' });
      setSelected(null);
      setAsset(null);
      loadProjects();
    }
  }

  async function createAsset(e: React.FormEvent) {
    e.preventDefault();
    if (!selected) return;
    setMsg('');
    setCreatingAsset(true);
    try {
      const r = await fetch(`/api/projects/${selected.id}/assets`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(assetForm) });
      if (r.ok) {
        setAssetForm(blankAsset);
        await loadAssets();
      } else {
        setMsg((await r.json()).error);
      }
    } finally {
      setCreatingAsset(false);
    }
  }

  async function saveAsset() {
    if (!asset) return;
    await fetch(`/api/assets/${asset.id}`, { method: 'PATCH', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(asset) });
    setEditing(false);
    loadAssets();
  }

  async function delAsset(id: number) {
    if (confirm('Delete this image and its versions?')) {
      await fetch(`/api/assets/${id}`, { method: 'DELETE' });
      setAsset(null);
      loadAssets();
    }
  }

  async function addComment() {
    if (!asset || !newComment.trim()) return;
    if (!confirm('This comment will spend credits and generate a new video version. Continue?')) return;
    setRenderingVersion(true);
    try {
      await fetch(`/api/assets/${asset.id}/comments`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ body: newComment }) });
      setNewComment('');
      await loadComments();
      await loadAssets();
    } finally {
      setRenderingVersion(false);
    }
  }

  function fileToDataUrl(file: File) {
    const reader = new FileReader();
    reader.onload = () => setAssetForm({ ...assetForm, image_url: String(reader.result) });
    reader.readAsDataURL(file);
  }

  function renderVideoPanel(current: Asset | DraftAsset, compact = false) {
    if (!current.video_url || current.status === 'processing') {
      return <div className={`${compact ? 'h-48' : 'h-[420px]'} grid place-items-center rounded-2xl border border-[#29b6ff]/30 bg-[radial-gradient(circle_at_50%_40%,rgba(41,182,255,.22),rgba(0,0,0,.72)_58%)] text-center`}>
        <div className="px-6">
          <div className="mx-auto mb-4 h-12 w-12 animate-pulse rounded-full border border-[#ff9f1c]/70 bg-[#ff9f1c]/20 shadow-[0_0_40px_rgba(255,159,28,.35)]" />
          <p className="text-sm uppercase tracking-[.24em] text-[#29b6ff]">Render in progress</p>
          <p className="mt-2 text-xs text-white/55">Placeholder remains inactive until the generated video is ready.</p>
        </div>
      </div>;
    }
    return <video src={current.video_url} muted playsInline loop autoPlay className={`${compact ? 'h-48' : 'h-[420px]'} w-full rounded-2xl object-cover`} />;
  }

  return <main className="min-h-screen fabric bg-black text-white">
    <nav className="sticky top-0 z-20 flex items-center justify-between px-5 py-4 glass-dark">
      <Link href="/" className="font-semibold">HERMES</Link>
      <div className="text-sm text-white/55">{breadcrumb}</div>
      <div className="flex gap-3 text-sm"><Link href="/settings">Settings</Link><button onClick={() => setHelp(true)} className="text-[#ff9f1c]">HELP</button></div>
    </nav>

    <div className="grid min-h-[calc(100vh-64px)] lg:grid-cols-[260px_1fr]">
      <aside className="border-r border-white/10 bg-black/45 p-5">
        <p className="text-xs uppercase tracking-[.28em] text-white/35">Studio nav</p>
        {['All Projects', 'Selected Project', 'Image Editor', 'Settings'].map((n, i) => <button key={n} onClick={() => { if (i === 0) { setSelected(null); setAsset(null); } if (i === 1) setAsset(null); }} className={`mt-4 block w-full rounded-2xl border p-4 text-left ${i === 0 && !selected || i === 1 && selected && !asset || i === 2 && asset ? 'border-[#ff9f1c]/50 bg-[#ff9f1c]/10' : 'border-white/10 bg-white/5'}`}>{n}</button>)}
        <div className="mt-8 rounded-2xl border border-white/10 p-4 text-sm text-white/55"><b className="text-white">Credits</b><br />284 available<br /><span className="text-[#29b6ff]">Metered beta account</span></div>
      </aside>

      <section className="p-5 md:p-8">
        <div className="mb-8"><p className="text-[#29b6ff]">Luxury cockpit for image-to-video work</p><h1 className="text-4xl font-semibold tracking-[-.05em] md:text-6xl">{asset ? 'Image editor' : selected ? 'Project gallery' : 'All projects'}</h1></div>

        {!selected && <div className="grid gap-6 xl:grid-cols-[380px_1fr]">
          <form onSubmit={createProject} className="rounded-[30px] p-6 glass">
            <h2 className="text-2xl font-semibold">Create project</h2>
            <input required placeholder="Project title" className="mt-5 w-full rounded-2xl bg-black/50 p-3" value={projectForm.title} onChange={e => setProjectForm({ ...projectForm, title: e.target.value })} />
            <div className="mt-3 grid grid-cols-[1fr_95px] gap-3"><input required maxLength={30} placeholder="Category" className="rounded-2xl bg-black/50 p-3" value={projectForm.category} onChange={e => setProjectForm({ ...projectForm, category: e.target.value })} /><span className="pt-3 text-xs text-white/45">{projectForm.category.length}/30</span></div>
            <textarea maxLength={500} placeholder="Description" className="mt-3 min-h-28 w-full rounded-2xl bg-black/50 p-3" value={projectForm.description} onChange={e => setProjectForm({ ...projectForm, description: e.target.value })} />
            <p className="text-right text-xs text-white/45">{projectForm.description.length}/500</p>
            <div className="mt-3 grid grid-cols-10 gap-2">{PRESET_ICONS.map(i => <button type="button" key={i} onClick={() => setProjectForm({ ...projectForm, icon: i })} className={`rounded-xl p-2 ${projectForm.icon === i ? 'bg-[#ff9f1c]' : 'bg-white/10'}`}>{i}</button>)}</div>
            <button className="mt-5 rounded-full bg-white px-5 py-3 text-black">Create</button>{msg && <p className="mt-3 text-[#ff9f1c]">{msg}</p>}
          </form>
          <div className="grid gap-4 md:grid-cols-2">{projects.map(p => <article key={p.id} className="rounded-[28px] p-5 glass-dark"><button onClick={() => setSelected(p)} className="text-left"><span className="text-4xl">{p.icon}</span><h3 className="mt-4 text-2xl font-semibold">{p.title}</h3><p className="text-[#29b6ff]">{p.category}</p><p className="mt-3 text-sm text-white/58">{p.description || 'No description yet.'}</p></button><button onClick={() => delProject(p.id)} className="mt-5 text-sm text-red-300">Delete</button></article>)}</div>
        </div>}

        {selected && !asset && <div className="grid gap-6 xl:grid-cols-[380px_1fr]">
          <form onSubmit={createAsset} className="rounded-[30px] p-6 glass">
            <button type="button" onClick={() => setSelected(null)} className="mb-4 text-white/60">← Back</button>
            <h2 className="text-2xl font-semibold">Add image</h2>
            <input required placeholder="Image title" className="mt-5 w-full rounded-2xl bg-black/50 p-3" value={assetForm.title} onChange={e => setAssetForm({ ...assetForm, title: e.target.value })} />
            <textarea maxLength={500} placeholder="Image description" className="mt-3 min-h-24 w-full rounded-2xl bg-black/50 p-3" value={assetForm.description} onChange={e => setAssetForm({ ...assetForm, description: e.target.value })} />
            <p className="text-right text-xs text-white/45">{assetForm.description.length}/500</p>
            <input type="file" accept="image/*" className="mt-3 w-full text-sm" onChange={e => e.target.files?.[0] && fileToDataUrl(e.target.files[0])} />
            <textarea required maxLength={1200} placeholder="Describe the motion you want" className="mt-3 min-h-32 w-full rounded-2xl bg-black/50 p-3" value={assetForm.initial_prompt} onChange={e => setAssetForm({ ...assetForm, initial_prompt: e.target.value })} />
            <details className="mt-3 text-xs text-white/50"><summary>Optimized system prompt</summary><p className="mt-2 leading-5">{OPTIMIZED_SYSTEM_PROMPT}</p></details>
            <button disabled={!assetForm.title || !assetForm.initial_prompt || creatingAsset} className="mt-5 rounded-full bg-[#ff9f1c] px-5 py-3 text-black disabled:opacity-40">{creatingAsset ? 'Rendering…' : 'Submit & render'}</button>
          </form>
          <div className="grid gap-4 md:grid-cols-2">{visibleAssets.map(a => <article key={a.id} className="rounded-[28px] p-4 glass-dark"><img src={a.image_url} alt={`${a.title} source image`} className="h-48 w-full rounded-2xl object-cover" />{renderVideoPanel(a, true)}<h3 className="mt-4 text-xl font-semibold">{a.title}</h3><p className="text-sm text-white/55">{a.description}</p>{a.id !== -1 && <><button onClick={() => setAsset(a)} className="mt-4 rounded-full bg-white px-4 py-2 text-black">Open editor</button><button onClick={() => delAsset(a.id)} className="ml-3 text-sm text-red-300">Delete</button></>}</article>)}</div>
        </div>}

        {asset && <div>
          <button onClick={() => setAsset(null)} className="mb-5 text-white/60">← Back to {selected?.title}</button>
          <div className="grid gap-5 xl:grid-cols-2">
            <button onClick={() => setModal(asset.image_url)} className="rounded-[30px] p-4 text-left glass-dark"><img src={asset.image_url} alt={`${asset.title} uploaded source`} className="h-[420px] w-full rounded-2xl object-cover" /><p className="mt-3 text-sm text-white/50">Tap to inspect uploaded image fullscreen</p></button>
            <button onClick={() => asset.video_url && setModal(asset.video_url)} className="relative rounded-[30px] p-4 text-left glass-dark">{renderVideoPanel(renderingVersion ? { ...asset, status: 'processing', video_url: null } : asset)}<p className="mt-3 text-sm text-white/50">Tap to inspect generated video fullscreen</p></button>
          </div>
          <div className="mt-6 grid gap-5 lg:grid-cols-[.8fr_1fr]">
            <section className="rounded-[28px] p-5 glass"><div className="flex justify-between"><h2 className="text-2xl font-semibold">Metadata</h2><button onClick={() => setEditing(!editing)} className="text-[#ff9f1c]">{editing ? 'Cancel' : 'Edit'}</button></div><input disabled={!editing} className="mt-4 w-full rounded-2xl bg-black/50 p-3 disabled:opacity-60" value={asset.title} onChange={e => setAsset({ ...asset, title: e.target.value })} /><textarea disabled={!editing} maxLength={500} className="mt-3 min-h-24 w-full rounded-2xl bg-black/50 p-3 disabled:opacity-60" value={asset.description} onChange={e => setAsset({ ...asset, description: e.target.value })} />{editing && <button onClick={saveAsset} className="mt-3 rounded-full bg-white px-4 py-2 text-black">Save title/description</button>}<p className="mt-5 text-xs uppercase tracking-[.2em] text-white/35">Original prompt locked</p><p className="mt-2 rounded-2xl bg-black/45 p-3 text-sm text-white/62">{asset.initial_prompt}</p></section>
            <section className="rounded-[28px] p-5 glass-dark"><div className="flex justify-between"><h2 className="text-2xl font-semibold">Version comments</h2><button onClick={() => setHelp(true)} className="text-[#29b6ff]">HELP</button></div><div className="mt-4 space-y-3">{comments.map(c => <div key={c.id} className="rounded-2xl border border-white/10 bg-black/35 p-3"><p className="text-xs text-[#ff9f1c]">Version {c.version}{c.is_initial ? ' · initial prompt' : ' · redo request'}</p><p className="mt-2 text-sm text-white/70">{c.body}</p></div>)}</div><textarea maxLength={1200} placeholder="Comment with a motion change. This creates a new version after confirmation." className="mt-4 min-h-28 w-full rounded-2xl bg-black/50 p-3" value={newComment} onChange={e => setNewComment(e.target.value)} /><button onClick={addComment} disabled={renderingVersion || !newComment.trim()} className="mt-3 rounded-full bg-[#ff9f1c] px-4 py-2 text-black disabled:opacity-40">{renderingVersion ? 'Rendering version…' : 'Send comment / redo video'}</button></section>
          </div>
        </div>}
      </section>
    </div>

    {help && <div className="fixed inset-0 z-40 grid place-items-center bg-black/80 p-5"><div className="max-w-2xl rounded-[30px] p-7 glass"><h2 className="text-3xl font-semibold">How comments and prompting work</h2><p className="mt-4 text-white/70">Your first prompt is locked as Version 1 and becomes provenance for the video. Later comments are not casual chat: each confirmed comment creates a new version using the full history as context, so describe changes to motion, light, camera, pacing, and material behavior. Good prompts preserve the uploaded image and ask for subtle cinematic motion; this studio rejects unrelated use-cases.</p><button onClick={() => setHelp(false)} className="mt-6 rounded-full bg-white px-5 py-3 text-black">Close</button></div></div>}
    {modal && <div className="fixed inset-0 z-50 grid place-items-center bg-black/90 p-5" onClick={() => setModal(null)}>{modal.endsWith('.mp4') ? <video src={modal} controls autoPlay muted className="max-h-[90vh] max-w-[90vw] rounded-3xl" /> : <img src={modal} alt="Fullscreen asset preview" className="max-h-[90vh] max-w-[90vw] rounded-3xl object-contain" />}</div>}
  </main>;
}
