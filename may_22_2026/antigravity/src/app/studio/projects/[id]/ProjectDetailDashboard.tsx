'use client';

import React, { useEffect, useState } from 'react';
import { Project, ImageVideo, createImageVideo, deleteImage, getSettings, createImageDraft } from '@/lib/actions';
import { getIconComponent } from '@/lib/icons';
import { ArrowLeft, Plus, Trash2, Image as ImageIcon, X, Sparkles, AlertCircle, Film, RefreshCw } from 'lucide-react';
import Link from 'next/link';

interface ProjectDetailDashboardProps {
  project: Project;
  initialImages: ImageVideo[];
}

// Preset sources reflecting the style system files
const MOCK_ASSETS = [
  { id: 'watch', name: 'Luxury Watch Casing', path: '/resources/watch.png' },
  { id: 'shirt', name: 'Charcoal Linen Shirt', path: '/resources/shirt.png' },
  { id: 'me', name: 'Studio Director Portrait', path: '/resources/me.png' },
  { id: 'source', name: 'F1 Source Core Pattern', path: '/resources/source_image.jpeg' }
];

export default function ProjectDetailDashboard({ project, initialImages }: ProjectDetailDashboardProps) {
  const [images, setImages] = useState<ImageVideo[]>(initialImages);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [userCredits, setUserCredits] = useState<number>(0);

  // Form states
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [prompt, setPrompt] = useState('');
  const [selectedAssetIdx, setSelectedAssetIdx] = useState(0);
  const [pending, setPending] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Deletion tracker
  const [deletingId, setDeletingId] = useState<number | null>(null);

  // Fetch credits on load to show warnings if balance is low
  const loadCredits = async () => {
    try {
      const s = await getSettings();
      setUserCredits(s.credits);
    } catch (e) {
      console.error(e);
    }
  };

  // Load credits on mount
  useEffect(() => {
    let active = true;
    getSettings().then((s) => {
      if (active) {
        setUserCredits(s.credits);
      }
    }).catch(console.error);
    return () => {
      active = false;
    };
  }, []);

  // Polling for processing status
  useEffect(() => {
    let activeInterval: NodeJS.Timeout;
    const hasProcessing = images.some(img => img.status === 'PROCESSING');
    
    if (hasProcessing) {
      activeInterval = setInterval(async () => {
        const p = await fetch(`/api/projects/${project.id}/images`);
        if (p.ok) {
          const freshImages = await p.json();
          setImages(freshImages);
          
          const stillProcessing = freshImages.some((img: ImageVideo) => img.status === 'PROCESSING');
          if (!stillProcessing) {
            clearInterval(activeInterval);
            loadCredits();
          }
        }
      }, 2000);
    }

    return () => {
      if (activeInterval) clearInterval(activeInterval);
    };
  }, [images, project.id]);

  // Handle Form submit
  const handleAddImage = async (e: React.MouseEvent | React.FormEvent, isDraft: boolean) => {
    e.preventDefault();
    setPending(true);
    setErrorMsg(null);

    if (!isDraft && userCredits < 10) {
      setErrorMsg('Insufficient credits to generate video. Purchase credits in Settings.');
      setPending(false);
      return;
    }

    if (description.length > 500) {
      setErrorMsg('Description exceeds 500 characters limit.');
      setPending(false);
      return;
    }

    const selectedAsset = MOCK_ASSETS[selectedAssetIdx];

    try {
      let res;
      if (isDraft) {
        res = await createImageDraft({
          projectId: project.id,
          title,
          description,
          prompt,
          sourceImageUrl: selectedAsset.path
        });
      } else {
        res = await createImageVideo({
          projectId: project.id,
          title,
          description,
          prompt,
          sourceImageUrl: selectedAsset.path
        });
      }

      if (res.success && res.id) {
        // Optimistically insert image
        const newImg: ImageVideo = {
          id: Number(res.id),
          projectId: project.id,
          title,
          description,
          prompt,
          optimizedPrompt: isDraft ? '' : `System Optimized Prompt: ${prompt}...`,
          sourceImageUrl: selectedAsset.path,
          videoUrl: null,
          status: isDraft ? 'PENDING' : 'PROCESSING',
          createdAt: new Date().toISOString()
        };

        setImages([newImg, ...images]);
        setIsModalOpen(false);
        // Reset form
        setTitle('');
        setDescription('');
        setPrompt('');
        setSelectedAssetIdx(0);
        
        // Decrement credits locally immediately
        if (!isDraft) {
          setUserCredits(prev => Math.max(0, prev - 10));
        }
      } else {
        setErrorMsg(res.error || 'Failed to submit render.');
      }
    } catch {
      setErrorMsg('System error during render queue.');
    } finally {
      setPending(false);
    }
  };

  const handleDeleteImage = async (imgId: number, e: React.MouseEvent) => {
    e.preventDefault(); // Prevent navigating to image editor
    if (!confirm('Are you sure you want to delete this render? All comments and versions will be lost.')) return;

    setDeletingId(imgId);
    try {
      const res = await deleteImage(imgId);
      if (res.success) {
        setImages(images.filter(img => img.id !== imgId));
      } else {
        alert(res.error || 'Failed to delete render.');
      }
    } catch {
      alert('System error deleting render.');
    } finally {
      setDeletingId(null);
    }
  };

  const projectIcon = getIconComponent(project.iconName);

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)] bg-radial-luxury py-10 px-4 sm:px-6 lg:px-8 transition-colors duration-200">
      <div className="mx-auto max-w-7xl space-y-8">
        
        {/* Navigation Breadcrumb */}
        <div>
          <Link
            href="/studio"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to All Campaigns
          </Link>
        </div>

        {/* Project Metadata Banner */}
        <div className="glass-panel rounded-2xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xl">
          <div className="flex items-start gap-4">
            <div className="rounded-xl border border-amber-500/20 bg-amber-500/10 p-3.5 text-amber-500 shrink-0">
              {React.createElement(projectIcon, { className: "h-6 w-6" })}
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="font-outfit text-2xl font-bold text-zinc-900 dark:text-white tracking-tight leading-tight">
                  {project.title}
                </h1>
                <span className="text-[9px] uppercase font-bold text-amber-500 bg-amber-500/10 border border-amber-500/20 px-2.5 py-0.5 rounded-full">
                  {project.category}
                </span>
              </div>
              <p className="text-zinc-500 dark:text-zinc-400 text-xs sm:text-sm max-w-2xl leading-relaxed">
                {project.description || 'No description provided.'}
              </p>
            </div>
          </div>

          <button
            onClick={() => { loadCredits(); setIsModalOpen(true); }}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-amber-600 to-amber-500 px-4 py-2 text-xs font-bold text-white hover:from-amber-500 hover:to-amber-400 transition-all cursor-pointer shadow-md self-start md:self-center shrink-0 active:scale-95"
          >
            <Plus className="h-4.5 w-4.5" />
            Add Image Render
          </button>
        </div>

        {/* Renders Section Grid */}
        <div className="space-y-4">
          <h2 className="font-outfit text-lg font-bold text-zinc-900 dark:text-white tracking-tight">
            Image Renders ({images.length})
          </h2>

          {images.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-zinc-200 dark:border-white/10 bg-zinc-100/10 dark:bg-zinc-900/10 p-12 text-center space-y-4">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-white/10 text-zinc-500 dark:text-zinc-400">
                <ImageIcon className="h-6 w-6" />
              </div>
              <div className="space-y-1">
                <h3 className="text-sm font-semibold text-zinc-900 dark:text-white">No images uploaded yet</h3>
                <p className="text-zinc-500 dark:text-zinc-400 text-xs max-w-sm mx-auto">
                  Add static asset images and construct prompt instructions to initiate OMNI video renders.
                </p>
              </div>
              <button
                onClick={() => setIsModalOpen(true)}
                className="text-xs font-bold text-amber-500 hover:text-amber-400 underline transition-colors"
              >
                Upload your first image
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {images.map((img) => (
                <Link
                  key={img.id}
                  href={`/studio/images/${img.id}`}
                  className="group relative flex flex-col rounded-xl border border-zinc-200 dark:border-white/5 bg-zinc-100/50 dark:bg-zinc-900/30 overflow-hidden shadow-md hover:bg-zinc-200/50 hover:dark:bg-zinc-900/50 hover:border-amber-500/20 transition-all"
                >
                  {/* Visual Preview */}
                  <div className="relative aspect-video w-full bg-zinc-100 dark:bg-zinc-950 overflow-hidden border-b border-zinc-200 dark:border-white/5">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={img.sourceImageUrl}
                      alt={img.title}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />

                    {/* Rendering/Status Overlay Badge */}
                    <div className="absolute top-3 right-3 z-10">
                      {img.status === 'PROCESSING' && (
                        <span className="flex items-center gap-1.5 rounded-full bg-amber-500/20 border border-amber-500/40 px-2.5 py-1 text-[9px] font-bold text-amber-400 backdrop-blur-md">
                          <RefreshCw className="h-3 w-3 animate-spin" />
                          Processing Render
                        </span>
                      )}
                      {img.status === 'COMPLETED' && (
                        <span className="flex items-center gap-1.5 rounded-full bg-emerald-500/20 border border-emerald-500/40 px-2.5 py-1 text-[9px] font-bold text-emerald-400 backdrop-blur-md">
                          <Film className="h-3 w-3" />
                          Cinematic Loop Ready
                        </span>
                      )}
                      {img.status === 'PENDING' && (
                        <span className="flex items-center gap-1.5 rounded-full bg-zinc-500/20 border border-zinc-500/40 px-2.5 py-1 text-[9px] font-bold text-zinc-400 backdrop-blur-md">
                          Pending
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Metadata */}
                  <div className="p-5 flex-1 flex flex-col justify-between">
                    <div className="space-y-1">
                      <h4 className="font-outfit text-base font-bold text-zinc-900 dark:text-white group-hover:text-amber-600 dark:group-hover:text-amber-400 transition-colors line-clamp-1">
                        {img.title}
                      </h4>
                      <p className="text-zinc-500 dark:text-zinc-400 text-xs line-clamp-2 leading-relaxed">
                        {img.description || 'No description provided.'}
                      </p>
                    </div>

                    <div className="flex items-center justify-between border-t border-zinc-200 dark:border-white/5 pt-3 mt-4 text-[10px] text-zinc-500 dark:text-zinc-400">
                      <span>Created {new Date(img.createdAt).toLocaleDateString()}</span>
                      <button
                        onClick={(e) => handleDeleteImage(img.id, e)}
                        disabled={deletingId === img.id}
                        className="text-zinc-400 hover:text-red-500 dark:text-zinc-500 dark:hover:text-red-400 p-1 rounded-md hover:bg-red-500/5 transition-colors disabled:opacity-50 cursor-pointer"
                        title="Delete Render"
                      >
                        <Trash2 className="h-4.5 w-4.5" />
                      </button>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Add Image/Video Modal */}
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
            <div className="relative w-full max-w-xl rounded-xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-zinc-950 p-6 sm:p-8 shadow-2xl space-y-6 animate-scale-in max-h-[90vh] overflow-y-auto text-zinc-900 dark:text-white">
              
              {/* Close button */}
              <button
                onClick={() => setIsModalOpen(false)}
                className="absolute right-4 top-4 text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white p-1 rounded-lg border border-zinc-200 dark:border-white/5 hover:bg-zinc-100 dark:hover:bg-white/5 transition-all"
              >
                <X className="h-5 w-5" />
              </button>

              {/* Header */}
              <div className="space-y-1.5">
                <h3 className="font-outfit text-xl font-bold text-zinc-900 dark:text-white flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-amber-500" />
                  Initiate Video Generation
                </h3>
                <p className="text-zinc-500 dark:text-zinc-400 text-xs">
                  Upload an image model asset and detail instructions to steer cinematic render calculations.
                </p>
              </div>

              {/* Form */}
              <form onSubmit={(e) => e.preventDefault()} className="space-y-4">
                
                {/* Title */}
                <div className="space-y-1.5">
                  <label htmlFor="img-title" className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Image Asset Title</label>
                  <input
                    id="img-title"
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Amber Watch Close-Up"
                    className="w-full rounded-lg border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-zinc-900/60 px-4 py-2.5 text-sm text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 focus:border-amber-500 focus:outline-none transition-colors"
                  />
                </div>

                {/* Description */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-baseline">
                    <label htmlFor="img-desc" className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
                      Asset Description <span className="text-red-500 font-bold">*</span>
                    </label>
                    <span className={`text-[10px] font-bold ${description.length > 500 ? 'text-red-500' : 'text-zinc-400 dark:text-zinc-500'}`}>
                      {description.length}/500
                    </span>
                  </div>
                  <textarea
                    id="img-desc"
                    required
                    maxLength={500}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe context details..."
                    rows={2}
                    className="w-full rounded-lg border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-zinc-900/60 px-4 py-2 text-sm text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 focus:border-amber-500 focus:outline-none transition-colors resize-none"
                  />
                </div>

                {/* Prompt instructions */}
                <div className="space-y-1.5">
                  <label htmlFor="img-prompt" className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">Steering Prompt Instructions</label>
                  <textarea
                    id="img-prompt"
                    required
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder="Describe how the visual camera should pan, reflections animate, lighting evolve..."
                    rows={3}
                    className="w-full rounded-lg border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-zinc-900/60 px-4 py-2 text-sm text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 focus:border-amber-500 focus:outline-none transition-colors resize-none"
                  />
                </div>

                {/* Preset Imagery Select Selector */}
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider block">Source Image Selection</label>
                  <div className="grid grid-cols-4 gap-3">
                    {MOCK_ASSETS.map((asset, idx) => {
                      const isSelected = selectedAssetIdx === idx;
                      return (
                        <button
                          key={asset.id}
                          type="button"
                          onClick={() => setSelectedAssetIdx(idx)}
                          className={`relative aspect-square rounded-lg overflow-hidden border transition-all cursor-pointer ${
                            isSelected
                              ? 'border-amber-500 shadow-md ring-1 ring-amber-500'
                              : 'border-zinc-200 dark:border-white/5 hover:border-zinc-300 dark:hover:border-white/20'
                          }`}
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={asset.path}
                            alt={asset.name}
                            className="h-full w-full object-cover"
                          />
                          <div className={`absolute inset-0 bg-black/45 flex items-center justify-center ${isSelected ? 'opacity-100' : 'opacity-0 hover:opacity-100'} transition-opacity`}>
                            <span className="text-[8px] font-bold text-center text-white leading-tight px-1">{asset.name}</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Cost / Credits breakdown warning */}
                <div className="flex items-center gap-2 rounded-lg border border-amber-500/10 bg-amber-500/5 p-3 text-xs text-amber-600 dark:text-amber-400">
                  <AlertCircle className="h-4.5 w-4.5 shrink-0 text-amber-500" />
                  <div className="leading-snug">
                    Generation costs <span className="font-bold">10 Credits</span>. 
                    Your balance: <span className="font-bold">{userCredits} Credits</span>.
                    {userCredits < 10 && <span className="text-red-500 dark:text-red-400 block font-semibold mt-1">Warning: Insufficient credits!</span>}
                  </div>
                </div>

                {errorMsg && (
                  <p className="text-xs font-semibold text-red-500 dark:text-red-400 bg-red-950/20 border border-red-500/10 rounded-lg p-2.5">
                    {errorMsg}
                  </p>
                )}

                {/* Actions */}
                <div className="flex justify-end gap-3 pt-2 flex-wrap">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="rounded-lg border border-zinc-200 dark:border-white/5 bg-zinc-100 dark:bg-zinc-900/60 hover:bg-zinc-200 dark:hover:bg-zinc-900 px-4 py-2 text-xs font-semibold text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={pending || !title.trim() || !description.trim() || description.length > 500}
                    onClick={(e) => handleAddImage(e, true)}
                    className="rounded-lg border border-zinc-200 dark:border-white/5 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-900/60 dark:hover:bg-zinc-900 px-4 py-2 text-xs font-bold text-zinc-700 dark:text-zinc-300 shadow-md active:scale-95 disabled:opacity-50 transition-all cursor-pointer"
                  >
                    Save as Pending Draft (0 Credits)
                  </button>
                  <button
                    type="button"
                    disabled={pending || userCredits < 10 || !title.trim() || !prompt.trim() || !description.trim() || description.length > 500}
                    onClick={(e) => handleAddImage(e, false)}
                    className="rounded-lg bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 px-4 py-2 text-xs font-bold text-white shadow-md active:scale-95 disabled:opacity-50 transition-all cursor-pointer"
                  >
                    {pending ? 'Enqueueing Render...' : 'Generate Loop (10 Credits)'}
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
