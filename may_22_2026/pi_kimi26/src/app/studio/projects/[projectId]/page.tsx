"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import { Plus, ArrowLeft, Image as ImageIcon, Trash2, X } from "lucide-react";
import { getIconComponent } from "@/components/Icons";

interface Project {
  id: number;
  title: string;
  description: string;
  category: string;
  icon: string;
}

interface ImageItem {
  id: number;
  title: string;
  description: string;
  image_path: string;
  status: string;
}

export default function ProjectDetailPage() {
  const params = useParams();
  const projectId = params.projectId as string;

  const [project, setProject] = useState<Project | null>(null);
  const [images, setImages] = useState<ImageItem[]>([]);
  const [showUpload, setShowUpload] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [prompt, setPrompt] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch(`/api/projects/${projectId}`)
      .then((r) => r.json())
      .then((d) => { setProject(d.project); setImages(d.images); });
  }, [projectId]);

  async function uploadImage(e: React.FormEvent) {
    e.preventDefault();
    if (!file) return;
    setLoading(true);
    const formData = new FormData();
    formData.append("title", title);
    formData.append("description", description);
    formData.append("prompt", prompt);
    formData.append("image", file);
    const res = await fetch(`/api/projects/${projectId}/images`, { method: "POST", body: formData });
    if (res.ok) {
      const data = await res.json();
      setImages([data.image, ...images]);
      setShowUpload(false);
      setTitle(""); setDescription(""); setPrompt(""); setFile(null);
    }
    setLoading(false);
  }

  const Icon = project ? getIconComponent(project.icon) : null;

  return (
    <div className="max-w-5xl mx-auto px-6 py-8">
      <div className="flex items-center gap-3 mb-8">
        <Link href="/studio/projects" className="p-2 rounded-lg hover:bg-elevated text-text-secondary transition-colors">
          <ArrowLeft size={18} />
        </Link>
        {project && (
          <div className="flex items-center gap-3">
            {Icon && <div className="w-9 h-9 rounded-lg bg-elevated flex items-center justify-center"><Icon size={18} className="text-cyan" /></div>}
            <div>
              <h1 className="text-xl font-semibold tracking-tight">{project.title}</h1>
              <p className="text-text-tertiary text-xs">{project.category || "No category"}</p>
            </div>
          </div>
        )}
        <button
          onClick={() => setShowUpload(true)}
          className="ml-auto flex items-center gap-2 px-4 py-2 rounded-lg bg-cyan text-void text-sm font-semibold hover:opacity-90 transition-opacity"
        >
          <Plus size={16} />
          Add Image
        </button>
      </div>

      {images.length === 0 ? (
        <div className="text-center py-24 glass rounded-2xl">
          <ImageIcon size={32} className="mx-auto text-text-tertiary mb-3" />
          <p className="text-text-secondary mb-4">No images in this project yet.</p>
          <button onClick={() => setShowUpload(true)} className="text-cyan text-sm font-medium hover:underline">
            Upload your first image
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {images.map((img) => (
            <motion.div
              key={img.id}
              layout
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="group relative glass rounded-xl overflow-hidden hover:border-cyan/30 transition-colors"
            >
              <Link href={`/studio/projects/${projectId}/images/${img.id}`}>
                <div className="aspect-square bg-elevated relative">
                  <img src={img.image_path} alt={img.title} className="w-full h-full object-cover" />
                  {img.status === "generating" && (
                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
                      <div className="w-8 h-8 border-2 border-cyan border-t-transparent rounded-full animate-spin" />
                    </div>
                  )}
                </div>
                <div className="p-3">
                  <h3 className="font-medium text-sm truncate">{img.title}</h3>
                  <p className="text-text-tertiary text-xs mt-0.5 truncate">{img.description || "No description"}</p>
                </div>
              </Link>
              <button
                onClick={async () => {
                  await fetch(`/api/projects/${projectId}/images/${img.id}`, { method: "DELETE" });
                  setImages(images.filter((i) => i.id !== img.id));
                }}
                className="absolute top-2 right-2 p-1.5 rounded-md bg-black/40 text-white/70 hover:text-burnt hover:bg-black/60 opacity-0 group-hover:opacity-100 transition-all"
              >
                <Trash2 size={14} />
              </button>
            </motion.div>
          ))}
        </div>
      )}

      {showUpload && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        >
          <motion.div
            initial={{ scale: 0.95 }}
            animate={{ scale: 1 }}
            className="glass-strong rounded-2xl p-6 w-full max-w-lg"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold">New Image</h2>
              <button onClick={() => setShowUpload(false)} className="p-1 rounded-md hover:bg-elevated text-text-tertiary"><X size={18} /></button>
            </div>
            <form onSubmit={uploadImage} className="flex flex-col gap-4">
              <div>
                <label className="text-xs font-medium text-text-secondary mb-1.5 block">Image *</label>
                <input
                  type="file"
                  accept="image/*"
                  required
                  onChange={(e) => setFile(e.target.files?.[0] || null)}
                  className="w-full text-sm file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-elevated file:text-text-secondary hover:file:bg-border"
                />
              </div>
              <div>
                <label className="text-xs font-medium text-text-secondary mb-1.5 block">Title *</label>
                <input required value={title} onChange={(e) => setTitle(e.target.value)} className="w-full bg-elevated border border-border rounded-lg px-3 py-2.5 text-sm outline-none focus:border-cyan" />
              </div>
              <div>
                <label className="text-xs font-medium text-text-secondary mb-1.5 block">Description <span className="text-text-tertiary">(max 500)</span></label>
                <textarea maxLength={500} value={description} onChange={(e) => setDescription(e.target.value)} rows={2} className="w-full bg-elevated border border-border rounded-lg px-3 py-2.5 text-sm outline-none focus:border-cyan resize-none" />
              </div>
              <div>
                <label className="text-xs font-medium text-text-secondary mb-1.5 block">Generation Prompt</label>
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  rows={3}
                  className="w-full bg-elevated border border-border rounded-lg px-3 py-2.5 text-sm outline-none focus:border-cyan resize-none font-mono text-xs"
                  placeholder="Optional: additional motion direction"
                />
                <details className="mt-1 text-xs">
                  <summary className="text-cyan cursor-pointer">View optimized system prompt</summary>
                  <p className="mt-1 text-text-tertiary bg-elevated p-2 rounded-md">
                    Animate this still image into a cinematic scene. Apply subtle camera movement (slow dolly, gentle pan), atmospheric effects (mist, light rays, water motion if applicable), and natural object animation. Maintain the original art style and color palette. Do not generate new subjects, faces, text, or change the composition dramatically. Output a seamless loop-ready video.
                  </p>
                </details>
              </div>
              <button
                type="submit"
                disabled={loading || !file || !title.trim() || !description.trim()}
                className="mt-2 w-full py-2.5 rounded-lg bg-cyan text-void font-semibold text-sm hover:opacity-90 transition-opacity disabled:opacity-40"
              >
                {loading ? "Uploading..." : "Upload & Generate"}
              </button>
            </form>
          </motion.div>
        </motion.div>
      )}
    </div>
  );
}
