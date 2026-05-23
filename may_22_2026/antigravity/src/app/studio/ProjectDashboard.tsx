'use client';

import { useState } from 'react';
import { Project, createProject, deleteProject } from '@/lib/actions';
import { ICON_PRESETS, getIconComponent } from '@/lib/icons';
import { Plus, Trash2, FolderOpen, X, Sparkles, FolderKanban } from 'lucide-react';
import Link from 'next/link';

interface ProjectDashboardProps {
  initialProjects: Project[];
}

export default function ProjectDashboard({ initialProjects }: ProjectDashboardProps) {
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Form states
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [selectedIcon, setSelectedIcon] = useState(ICON_PRESETS[0].name);
  const [pending, setPending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Deletion loading states
  const [deletingId, setDeletingId] = useState<number | null>(null);

  // Form submit handler
  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    setPending(true);
    setErrorMsg(null);

    if (category.length > 30) {
      setErrorMsg('Category exceeds 30 characters.');
      setPending(false);
      return;
    }
    if (description.length > 500) {
      setErrorMsg('Description exceeds 500 characters.');
      setPending(false);
      return;
    }

    try {
      const res = await createProject({ title, description, category, iconName: selectedIcon });
      if (res.success && res.id) {
        const newProject: Project = {
          id: Number(res.id),
          title,
          description,
          category,
          iconName: selectedIcon,
          createdAt: new Date().toISOString()
        };
        setProjects([newProject, ...projects]);
        setIsModalOpen(false);
        // Reset form
        setTitle('');
        setCategory('');
        setDescription('');
        setSelectedIcon(ICON_PRESETS[0].name);
      } else {
        setErrorMsg(res.error || 'Failed to create project.');
      }
    } catch {
      setErrorMsg('System error. Please try again.');
    } finally {
      setPending(false);
    }
  };

  const handleDelete = async (id: number, e: React.MouseEvent) => {
    e.preventDefault(); // Stop navigation to project detail
    if (!confirm('Are you sure you want to delete this project? All nested images and videos will be removed permanently.')) return;
    
    setDeletingId(id);
    try {
      const res = await deleteProject(id);
      if (res.success) {
        setProjects(projects.filter(p => p.id !== id));
      } else {
        alert(res.error || 'Failed to delete project.');
      }
    } catch {
      alert('System error deleting project.');
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)] bg-radial-luxury py-10 px-4 sm:px-6 lg:px-8 transition-colors duration-200">
      <div className="mx-auto max-w-7xl space-y-8">
        
        {/* Dashboard Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-zinc-200 dark:border-white/5 pb-6">
          <div className="space-y-1">
            <h1 className="font-outfit text-3xl font-bold tracking-tight text-zinc-900 dark:text-white flex items-center gap-2">
              <FolderKanban className="h-7 w-7 text-amber-500" />
              Creative Studio
            </h1>
            <p className="text-zinc-500 dark:text-zinc-400 text-sm">
              Manage your video campaigns, automated social calendars, and asset libraries.
            </p>
          </div>
          
          <button
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-amber-600 to-amber-500 px-4 py-2.5 text-sm font-semibold text-white shadow-md hover:from-amber-500 hover:to-amber-400 active:scale-95 transition-all cursor-pointer self-start sm:self-center"
          >
            <Plus className="h-4.5 w-4.5" />
            New Project
          </button>
        </div>

        {/* Projects Grid */}
        {projects.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-zinc-200 dark:border-white/10 bg-zinc-100/10 dark:bg-zinc-900/10 p-12 text-center space-y-4">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-white/10 text-zinc-500 dark:text-zinc-400">
              <FolderOpen className="h-6 w-6" />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-semibold text-zinc-900 dark:text-white">No projects found</h3>
              <p className="text-zinc-500 dark:text-zinc-400 text-xs max-w-md mx-auto">
                Get started by creating a new project. You can upload multiple static images and generate cinematic videos inside it.
              </p>
            </div>
            <button
              onClick={() => setIsModalOpen(true)}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-500 hover:text-amber-400 underline transition-colors"
            >
              Create your first project
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project) => {
              const IconComponent = getIconComponent(project.iconName);
              return (
                <Link
                  key={project.id}
                  href={`/studio/projects/${project.id}`}
                  className="group relative flex flex-col justify-between rounded-xl border border-zinc-200 dark:border-white/5 bg-zinc-100/50 dark:bg-zinc-900/30 p-6 hover:bg-zinc-200/50 hover:dark:bg-zinc-900/50 hover:border-amber-500/20 shadow-md transition-all hover:-translate-y-1 overflow-hidden"
                >
                  <div className="space-y-4">
                    {/* Icon and Category Header */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2 rounded-lg border border-amber-500/10 bg-amber-500/5 p-2.5 text-amber-500">
                        <IconComponent className="h-5 w-5" />
                      </div>
                      <span className="text-[10px] uppercase font-bold text-zinc-600 dark:text-zinc-400 tracking-wider bg-zinc-200/80 dark:bg-zinc-950/80 px-2.5 py-1 rounded-full border border-zinc-200 dark:border-white/5">
                        {project.category}
                      </span>
                    </div>

                    {/* Title and Description */}
                    <div className="space-y-1">
                      <h3 className="font-outfit text-lg font-bold text-zinc-900 dark:text-white group-hover:text-amber-500 transition-colors">
                        {project.title}
                      </h3>
                      <p className="text-zinc-600 dark:text-zinc-400 text-xs line-clamp-3 leading-relaxed">
                        {project.description || 'No description provided.'}
                      </p>
                    </div>
                  </div>

                  {/* Card Footer actions */}
                  <div className="flex items-center justify-between border-t border-zinc-200 dark:border-white/5 pt-4 mt-6 text-[10px] text-zinc-500 dark:text-zinc-400">
                    <span>Created {new Date(project.createdAt).toLocaleDateString()}</span>
                    <button
                      onClick={(e) => handleDelete(project.id, e)}
                      disabled={deletingId === project.id}
                      className="text-zinc-400 hover:text-red-500 dark:text-zinc-500 dark:hover:text-red-400 p-1.5 rounded-md hover:bg-red-500/5 transition-colors disabled:opacity-50 cursor-pointer"
                      title="Delete Project"
                    >
                      <Trash2 className="h-4.5 w-4.5" />
                    </button>
                  </div>

                  {/* Glow Hover effect */}
                  <div className="absolute inset-0 -z-10 bg-gradient-to-br from-amber-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                </Link>
              );
            })}
          </div>
        )}

        {/* Create Project Modal */}
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
            <div className="relative w-full max-w-lg rounded-xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-zinc-950 p-6 sm:p-8 shadow-2xl space-y-6 animate-scale-in max-h-[90vh] overflow-y-auto">
              
              {/* Close Button */}
              <button
                onClick={() => setIsModalOpen(false)}
                className="absolute right-4 top-4 text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-white p-1 rounded-lg border border-zinc-200 dark:border-white/5 hover:bg-zinc-100 dark:hover:bg-white/5 transition-all"
              >
                <X className="h-5 w-5" />
              </button>

              {/* Modal header */}
              <div className="space-y-1.5">
                <h3 className="font-outfit text-xl font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-amber-500" />
                  New Campaign Project
                </h3>
                <p className="text-zinc-500 dark:text-zinc-400 text-xs">
                  Fill in details below to structure your image-to-video campaign workspace.
                </p>
              </div>

              {/* Form */}
              <form onSubmit={handleCreateProject} className="space-y-4">
                
                {/* Title */}
                <div className="space-y-1.5">
                  <label htmlFor="p-title" className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Project Title</label>
                  <input
                    id="p-title"
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Autumn Fashion Campaign"
                    className="w-full rounded-lg border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-zinc-900/60 px-4 py-2.5 text-sm text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 focus:border-amber-500 focus:outline-none transition-colors"
                  />
                </div>

                {/* Category (max 30 chars) */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-baseline">
                    <label htmlFor="p-category" className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Category</label>
                    <span className={`text-[10px] font-bold ${category.length > 30 ? 'text-red-500' : 'text-zinc-400 dark:text-zinc-500'}`}>
                      {category.length}/30
                    </span>
                  </div>
                  <input
                    id="p-category"
                    type="text"
                    required
                    maxLength={30}
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    placeholder="e.g. Social Media Ad Layout"
                    className="w-full rounded-lg border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-zinc-900/60 px-4 py-2.5 text-sm text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 focus:border-amber-500 focus:outline-none transition-colors"
                  />
                </div>

                {/* Description (max 500 chars) */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-baseline">
                    <label htmlFor="p-desc" className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Description (Optional)</label>
                    <span className={`text-[10px] font-bold ${description.length > 500 ? 'text-red-500' : 'text-zinc-400 dark:text-zinc-500'}`}>
                      {description.length}/500
                    </span>
                  </div>
                  <textarea
                    id="p-desc"
                    maxLength={500}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Provide description of this automated content channel..."
                    rows={3}
                    className="w-full rounded-lg border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-zinc-900/60 px-4 py-2.5 text-sm text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 focus:border-amber-500 focus:outline-none transition-colors resize-none"
                  />
                </div>

                {/* Icon Grid Preset selection (20 icons) */}
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider block">Project Icon Theme</label>
                  <div className="grid grid-cols-5 gap-2.5 p-3 rounded-lg border border-zinc-200 dark:border-white/5 bg-zinc-100/50 dark:bg-zinc-900/40 max-h-[140px] overflow-y-auto">
                    {ICON_PRESETS.map((p) => {
                      const PresetIcon = p.icon;
                      const isSelected = selectedIcon === p.name;
                      return (
                        <button
                          key={p.name}
                          type="button"
                          onClick={() => setSelectedIcon(p.name)}
                          className={`flex items-center justify-center p-2 rounded-lg border text-sm transition-all hover:bg-zinc-100 hover:dark:bg-zinc-900 cursor-pointer ${
                            isSelected
                              ? 'border-amber-500 bg-amber-500/10 text-amber-500 shadow-md'
                              : 'border-zinc-200 dark:border-white/5 bg-zinc-50 dark:bg-zinc-950/60 text-zinc-500 dark:text-zinc-400 hover:text-zinc-950 hover:dark:text-white hover:border-zinc-300 hover:dark:border-white/10'
                          }`}
                          title={p.label}
                        >
                          <PresetIcon className="h-4.5 w-4.5" />
                        </button>
                      );
                    })}
                  </div>
                </div>

                {errorMsg && (
                  <p className="text-xs font-semibold text-red-400 bg-red-950/20 border border-red-500/10 rounded-lg p-2.5">
                    {errorMsg}
                  </p>
                )}

                {/* Actions */}
                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="rounded-lg border border-zinc-200 dark:border-white/5 bg-zinc-100 dark:bg-zinc-900/60 hover:bg-zinc-200 hover:dark:bg-zinc-900 px-4 py-2 text-xs font-semibold text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={pending}
                    className="rounded-lg bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 px-4 py-2 text-xs font-bold text-white shadow-md active:scale-95 disabled:opacity-50 transition-all cursor-pointer"
                  >
                    {pending ? 'Structuring...' : 'Create Campaign'}
                  </button>
                </div>

              </form>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
