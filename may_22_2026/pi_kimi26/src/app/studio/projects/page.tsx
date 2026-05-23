"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Trash2, X } from "lucide-react";
import { PROJECT_ICONS, getIconComponent, type IconKey } from "@/components/Icons";

interface Project {
  id: number;
  title: string;
  description: string;
  category: string;
  icon: string;
  created_at: string;
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [showCreate, setShowCreate] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [selectedIcon, setSelectedIcon] = useState<IconKey>("sparkles");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetch("/api/projects").then((r) => r.json()).then((d) => setProjects(d.projects));
  }, []);

  async function createProject(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    const res = await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, description, category, icon: selectedIcon }),
    });
    if (res.ok) {
      const data = await res.json();
      setProjects([data.project, ...projects]);
      setShowCreate(false);
      setTitle(""); setDescription(""); setCategory(""); setSelectedIcon("sparkles");
    }
    setLoading(false);
  }

  async function deleteProject(id: number) {
    await fetch(`/api/projects?id=${id}`, { method: "DELETE" });
    setProjects(projects.filter((p) => p.id !== id));
  }

  return (
    <div className="max-w-5xl mx-auto px-6 py-8">
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-2xl font-semibold tracking-tight">All Projects</h1>
        <button
          onClick={() => setShowCreate(true)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-cyan text-void text-sm font-semibold hover:opacity-90 transition-opacity"
        >
          <Plus size={16} />
          New Project
        </button>
      </div>

      {projects.length === 0 ? (
        <div className="text-center py-24 glass rounded-2xl">
          <p className="text-text-secondary mb-4">No projects yet.</p>
          <button onClick={() => setShowCreate(true)} className="text-cyan text-sm font-medium hover:underline">
            Create your first project
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {projects.map((project) => {
            const Icon = getIconComponent(project.icon);
            return (
              <motion.div
                key={project.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="glass rounded-xl p-5 hover:border-cyan/30 transition-colors group relative"
              >
                <Link href={`/studio/projects/${project.id}`} className="block">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 rounded-lg bg-elevated flex items-center justify-center group-hover:ring-1 group-hover:ring-cyan/40 transition-all">
                      <Icon size={20} className="text-cyan" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="font-medium text-sm truncate">{project.title}</h3>
                      <p className="text-text-tertiary text-xs">{project.category || "Uncategorized"}</p>
                    </div>
                  </div>
                  <p className="text-text-secondary text-xs line-clamp-2">{project.description}</p>
                </Link>
                <button
                  onClick={() => deleteProject(project.id)}
                  className="absolute top-3 right-3 p-1.5 rounded-md text-text-tertiary hover:text-burnt hover:bg-burnt/10 opacity-0 group-hover:opacity-100 transition-all"
                  title="Delete"
                >
                  <Trash2 size={14} />
                </button>
              </motion.div>
            );
          })}
        </div>
      )}

      <AnimatePresence>
        {showCreate && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="glass-strong rounded-2xl p-6 w-full max-w-lg"
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-lg font-semibold">New Project</h2>
                <button onClick={() => setShowCreate(false)} className="p-1 rounded-md hover:bg-elevated text-text-tertiary">
                  <X size={18} />
                </button>
              </div>
              <form onSubmit={createProject} className="flex flex-col gap-4">
                <div>
                  <label className="text-xs font-medium text-text-secondary mb-1.5 block">Title *</label>
                  <input
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full bg-elevated border border-border rounded-lg px-3 py-2.5 text-sm outline-none focus:border-cyan transition-colors"
                    placeholder="Summer Campaign"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-text-secondary mb-1.5 block">Category <span className="text-text-tertiary">(max 30 chars)</span></label>
                  <input
                    maxLength={30}
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full bg-elevated border border-border rounded-lg px-3 py-2.5 text-sm outline-none focus:border-cyan transition-colors"
                    placeholder="Social Media"
                  />
                </div>
                <div>
                  <label className="text-xs font-medium text-text-secondary mb-1.5 block">Description <span className="text-text-tertiary">(max 500 chars)</span></label>
                  <textarea
                    maxLength={500}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={3}
                    className="w-full bg-elevated border border-border rounded-lg px-3 py-2.5 text-sm outline-none focus:border-cyan transition-colors resize-none"
                    placeholder="What is this project about?"
                  />
                  <p className="text-right text-xs text-text-tertiary mt-1">{description.length}/500</p>
                </div>
                <div>
                  <label className="text-xs font-medium text-text-secondary mb-2 block">Icon</label>
                  <div className="grid grid-cols-5 gap-2">
                    {PROJECT_ICONS.map((icon) => {
                      const I = icon.component;
                      return (
                        <button
                          key={icon.key}
                          type="button"
                          onClick={() => setSelectedIcon(icon.key)}
                          className={`flex items-center justify-center h-10 rounded-lg border transition-all ${
                            selectedIcon === icon.key
                              ? "border-cyan bg-cyan/10 text-cyan"
                              : "border-border text-text-tertiary hover:border-text-secondary"
                          }`}
                        >
                          <I size={18} />
                        </button>
                      );
                    })}
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={loading || !title.trim()}
                  className="mt-2 w-full py-2.5 rounded-lg bg-cyan text-void font-semibold text-sm hover:opacity-90 transition-opacity disabled:opacity-40"
                >
                  {loading ? "Creating..." : "Create Project"}
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
