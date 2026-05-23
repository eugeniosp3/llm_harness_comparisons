'use client';

import { useState, useEffect } from 'react';
import { ImageVideo, Comment, updateImageDetails, rePromptImageVideo, getComments, getSettings, generatePendingRender } from '@/lib/actions';
import { ArrowLeft, HelpCircle, Edit2, Check, Send, Maximize2, X, RefreshCw, Film, Clock } from 'lucide-react';
import Link from 'next/link';

interface ImageEditorDashboardProps {
  initialImage: ImageVideo;
  initialComments: Comment[];
}

export default function ImageEditorDashboard({ initialImage, initialComments }: ImageEditorDashboardProps) {
  const [image, setImage] = useState<ImageVideo>(initialImage);
  const [comments, setComments] = useState<Comment[]>(initialComments);
  const [credits, setCredits] = useState<number>(0);

  // Fullscreen view triggers
  const [isFullscreenImage, setIsFullscreenImage] = useState(false);
  const [isFullscreenVideo, setIsFullscreenVideo] = useState(false);

  // Edit details form states
  const [isEditingDetails, setIsEditingDetails] = useState(false);
  const [title, setTitle] = useState(image.title);
  const [description, setDescription] = useState(image.description || '');
  const [editPending, setEditPending] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  // Pending draft details states
  const [pendingPrompt, setPendingPrompt] = useState(image.prompt || '');
  const [renderSubmitPending, setRenderSubmitPending] = useState(false);
  const [renderSubmitError, setRenderSubmitError] = useState<string | null>(null);
  const [renderSubmitSuccess, setRenderSubmitSuccess] = useState<string | null>(null);

  // Re-prompt comment states
  const [commentText, setCommentText] = useState('');
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [commentPending, setCommentPending] = useState(false);
  const [commentError, setCommentError] = useState<string | null>(null);

  // Help modal toggle
  const [showHelpModal, setShowHelpModal] = useState(false);

  // Fetch credits
  const loadCredits = async () => {
    try {
      const s = await getSettings();
      setCredits(s.credits);
    } catch (e) {
      console.error(e);
    }
  };

  // Load credits on mount
  useEffect(() => {
    let active = true;
    getSettings().then((s) => {
      if (active) {
        setCredits(s.credits);
      }
    }).catch(console.error);
    return () => {
      active = false;
    };
  }, []);

  // Polling for processing status
  useEffect(() => {
    let activeInterval: NodeJS.Timeout;

    if (image.status === 'PROCESSING') {
      activeInterval = setInterval(async () => {
        try {
          const res = await fetch(`/api/images/${image.id}`);
          if (res.ok) {
            const freshImg = await res.json();
            if (freshImg.status !== 'PROCESSING') {
              setImage(freshImg);
              // Fetch updated comments for version list
              const freshComments = await getComments(image.id);
              setComments(freshComments);
              loadCredits();
              clearInterval(activeInterval);
            }
          }
        } catch (err) {
          console.error('Polling error:', err);
        }
      }, 2000);
    }

    return () => {
      if (activeInterval) clearInterval(activeInterval);
    };
  }, [image.status, image.id]);

  // Save Title/Description
  const handleSaveDetails = async () => {
    if (!title) {
      setEditError('Title is required.');
      return;
    }
    if (description.length > 500) {
      setEditError('Description exceeds 500 characters.');
      return;
    }

    setEditPending(true);
    setEditError(null);

    try {
      const res = await updateImageDetails(image.id, { title, description });
      if (res.success) {
        setIsEditingDetails(false);
        setImage(prev => ({ ...prev, title, description }));
      } else {
        setEditError(res.error || 'Failed to update details.');
      }
    } catch {
      setEditError('System error updating details.');
    } finally {
      setEditPending(false);
    }
  };

  // Generate video render for pending draft
  const handleGenerateRender = async () => {
    if (!title.trim() || !pendingPrompt.trim() || !description.trim()) {
      setRenderSubmitError('Title, description, and prompt are required.');
      return;
    }
    if (description.length > 500) {
      setRenderSubmitError('Description cannot exceed 500 characters.');
      return;
    }
    if (credits < 10) {
      setRenderSubmitError('Insufficient credits to generate video.');
      return;
    }

    setRenderSubmitPending(true);
    setRenderSubmitError(null);

    try {
      const res = await generatePendingRender(image.id, {
        title,
        description,
        prompt: pendingPrompt
      });

      if (res.success) {
        setImage(prev => ({
          ...prev,
          title,
          description,
          prompt: pendingPrompt,
          status: 'PROCESSING',
          videoUrl: null
        }));
        setCredits(prev => Math.max(0, prev - 10));
      } else {
        setRenderSubmitError(res.error || 'Failed to start video rendering.');
      }
    } catch {
      setRenderSubmitError('System error starting render.');
    } finally {
      setRenderSubmitPending(false);
    }
  };

  // Save Pending Draft Details
  const handleSaveDraftDetails = async () => {
    if (!title.trim()) {
      setRenderSubmitError('Title is required.');
      return;
    }
    if (description.length > 500) {
      setRenderSubmitError('Description exceeds 500 characters.');
      return;
    }

    setRenderSubmitPending(true);
    setRenderSubmitError(null);
    setRenderSubmitSuccess(null);

    try {
      const res = await updateImageDetails(image.id, {
        title,
        description,
        prompt: pendingPrompt
      });
      if (res.success) {
        setImage(prev => ({
          ...prev,
          title,
          description,
          prompt: pendingPrompt
        }));
        setRenderSubmitSuccess('Draft details saved successfully.');
        setTimeout(() => setRenderSubmitSuccess(null), 3000);
      } else {
        setRenderSubmitError(res.error || 'Failed to save draft details.');
      }
    } catch {
      setRenderSubmitError('System error saving draft details.');
    } finally {
      setRenderSubmitPending(false);
    }
  };

  // Submit re-prompt comment
  const handleConfirmRePrompt = async () => {
    if (!commentText.trim()) return;
    
    setCommentPending(true);
    setCommentError(null);
    setShowConfirmModal(false);

    try {
      const res = await rePromptImageVideo(image.id, commentText);
      if (res.success) {
        // Reset comment box
        setCommentText('');
        // Transition state to processing
        setImage(prev => ({ ...prev, status: 'PROCESSING', videoUrl: null }));
        // Reload comments
        const freshComments = await getComments(image.id);
        setComments(freshComments);
      } else {
        setCommentError(res.error || 'Failed to submit comment.');
      }
    } catch {
      setCommentError('System error during re-prompt queue.');
    } finally {
      setCommentPending(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--background)] text-[var(--foreground)] bg-radial-luxury py-10 px-4 sm:px-6 lg:px-8 transition-colors duration-200">
      <div className="mx-auto max-w-7xl space-y-8">
        
        {/* Navigation & Help bar */}
        <div className="flex items-center justify-between">
          <Link
            href={`/studio/projects/${image.projectId}`}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Project Workspace
          </Link>

          <button
            onClick={() => setShowHelpModal(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-amber-500/20 bg-amber-500/5 px-3 py-1.5 text-xs font-bold text-amber-500 hover:bg-amber-500/10 transition-all cursor-pointer"
          >
            <HelpCircle className="h-4 w-4" />
            [HELP] Prompting Guide
          </button>
        </div>

        {/* Top side-by-side section: Source Image & Video */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch">
          
          {/* Left panel: Source Image */}
          <div className="flex flex-col rounded-xl border border-zinc-200 dark:border-white/5 bg-zinc-100/50 dark:bg-zinc-900/30 overflow-hidden shadow-lg">
            <div className="border-b border-zinc-200 dark:border-white/5 px-4 py-3 bg-zinc-200/50 dark:bg-zinc-950/60 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">Source Image Asset</span>
              <span className="text-[10px] text-zinc-500">Click to expand</span>
            </div>
            <div 
              onClick={() => setIsFullscreenImage(true)}
              className="relative flex-1 min-h-[300px] bg-zinc-50 dark:bg-zinc-950 flex items-center justify-center cursor-zoom-in group"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={image.sourceImageUrl}
                alt={image.title}
                className="max-h-[450px] w-full object-contain transition-opacity duration-300 group-hover:opacity-90"
              />
              <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                <div className="rounded-full bg-white/90 dark:bg-zinc-900/80 p-3 border border-zinc-200 dark:border-white/10 text-zinc-900 dark:text-white shadow-lg">
                  <Maximize2 className="h-5 w-5" />
                </div>
              </div>
            </div>
          </div>

          {/* Right panel: Video Output / Loader / Inactive Placeholder */}
          <div className="flex flex-col rounded-xl border border-zinc-200 dark:border-white/5 bg-zinc-100/50 dark:bg-zinc-900/30 overflow-hidden shadow-lg">
            <div className="border-b border-zinc-200 dark:border-white/5 px-4 py-3 bg-zinc-200/50 dark:bg-zinc-950/60 flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">Video Render Output</span>
              {image.status === 'COMPLETED' && <span className="text-[10px] text-zinc-500">Click to make fullscreen</span>}
            </div>
            
            <div className="relative flex-1 min-h-[300px] bg-zinc-50 dark:bg-zinc-950 flex items-center justify-center">
              
              {/* Case 1: Processing */}
              {image.status === 'PROCESSING' && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/95 dark:bg-zinc-950/90 space-y-4">
                  {/* Flashing shimmer loading ring */}
                  <div className="relative flex h-16 w-16 items-center justify-center">
                    <div className="absolute inset-0 rounded-full border-4 border-amber-500/10 border-t-amber-500 animate-spin" />
                    <RefreshCw className="h-6 w-6 text-amber-500 animate-pulse" />
                  </div>
                  <div className="text-center space-y-1">
                    <p className="text-sm font-bold text-zinc-900 dark:text-white tracking-wide animate-pulse">Omni Engine Rendering...</p>
                    <p className="text-[10px] text-zinc-500 dark:text-zinc-400 max-w-xs px-4 leading-normal">
                      Synthesizing material textures, raytracing depth shadows, and looping camera keyframes. Takes ~4 seconds.
                    </p>
                  </div>
                </div>
              )}

              {/* Case 2: Inactive / Pending Placeholder */}
              {image.status === 'PENDING' && (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 space-y-3">
                  <div className="rounded-full bg-zinc-100 dark:bg-zinc-900 border border-zinc-200 dark:border-white/15 p-4 text-zinc-400 dark:text-zinc-500">
                    <Film className="h-7 w-7" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-bold text-zinc-900 dark:text-white">Video Render Inactive</p>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 max-w-xs leading-normal">
                      No video has been synthesized yet. Enter prompt instructions below and click submit to queue rendering.
                    </p>
                  </div>
                </div>
              )}

              {/* Case 3: Completed Video Player */}
              {image.status === 'COMPLETED' && image.videoUrl && (
                <div 
                  onClick={() => setIsFullscreenVideo(true)}
                  className="relative h-full w-full flex items-center justify-center cursor-zoom-in group overflow-hidden"
                >
                  <video
                    src={image.videoUrl}
                    autoPlay
                    loop
                    muted
                    playsInline
                    controls={false}
                    className="max-h-[450px] w-full object-contain"
                  />
                  <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
                    <div className="rounded-full bg-white/90 dark:bg-zinc-900/80 p-3 border border-zinc-200 dark:border-white/10 text-zinc-900 dark:text-white shadow-lg pointer-events-auto">
                      <Maximize2 className="h-5 w-5" />
                    </div>
                  </div>
                </div>
              )}

            </div>
          </div>

        </div>

        {/* Bottom Section: Details and Comments Re-Prompting */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          
          {/* Details Card (Left 5 Cols) */}
          <div className="lg:col-span-5 glass-panel rounded-2xl p-6 sm:p-8 space-y-6 shadow-xl text-zinc-900 dark:text-white">
            <div className="flex items-center justify-between border-b border-zinc-200 dark:border-white/5 pb-4">
              <h3 className="font-outfit text-lg font-bold text-zinc-900 dark:text-white tracking-tight">
                Asset Metadata Settings
              </h3>
              {image.status !== 'PENDING' && (
                !isEditingDetails ? (
                  <button
                    onClick={() => setIsEditingDetails(true)}
                    className="inline-flex items-center gap-1 text-[10px] uppercase font-bold text-amber-600 dark:text-amber-500 hover:text-amber-500 transition-colors cursor-pointer"
                  >
                    <Edit2 className="h-3 w-3" />
                    Edit Details
                  </button>
                ) : (
                  <div className="flex gap-2.5">
                    <button
                      onClick={() => {
                        setTitle(image.title);
                        setDescription(image.description || '');
                        setIsEditingDetails(false);
                        setEditError(null);
                      }}
                      className="text-[10px] uppercase font-bold text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-300 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleSaveDetails}
                      disabled={editPending}
                      className="inline-flex items-center gap-1 text-[10px] uppercase font-bold text-emerald-600 dark:text-emerald-500 hover:text-emerald-500 transition-colors disabled:opacity-50"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Save
                    </button>
                  </div>
                )
              )}
            </div>

            <div className="space-y-4">
              {/* Title input */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest block">Title</label>
                {image.status === 'PENDING' ? (
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Enter image asset title..."
                    className="w-full rounded-lg border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-zinc-900/60 px-3.5 py-2 text-sm text-zinc-900 dark:text-white focus:border-amber-500 focus:outline-none transition-colors"
                  />
                ) : isEditingDetails ? (
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full rounded-lg border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-zinc-900/60 px-3.5 py-2 text-sm text-zinc-900 dark:text-white focus:border-amber-500 focus:outline-none transition-colors"
                  />
                ) : (
                  <p className="text-sm font-bold text-zinc-900 dark:text-white">{image.title}</p>
                )}
              </div>

              {/* Description input */}
              <div className="space-y-1.5">
                <div className="flex justify-between items-baseline">
                  <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest block">Description</label>
                  {(image.status === 'PENDING' || isEditingDetails) && (
                    <span className={`text-[9px] font-mono ${description.length > 500 ? 'text-red-500' : 'text-zinc-500'}`}>
                      {description.length}/500
                    </span>
                  )}
                </div>
                {image.status === 'PENDING' ? (
                  <textarea
                    maxLength={500}
                    required
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Enter image asset description..."
                    rows={3}
                    className="w-full rounded-lg border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-zinc-900/60 px-3.5 py-2 text-sm text-zinc-900 dark:text-white focus:border-amber-500 focus:outline-none transition-colors resize-none"
                  />
                ) : isEditingDetails ? (
                  <textarea
                    maxLength={500}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={4}
                    className="w-full rounded-lg border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-zinc-900/60 px-3.5 py-2 text-sm text-zinc-900 dark:text-white focus:border-amber-500 focus:outline-none transition-colors resize-none"
                  />
                ) : (
                  <p className="text-xs text-zinc-600 dark:text-zinc-400 leading-relaxed bg-zinc-100/50 dark:bg-zinc-900/10 p-3 rounded-lg border border-zinc-200 dark:border-white/5">
                    {image.description || 'No description provided.'}
                  </p>
                )}
              </div>

              {/* Optimized system parameters */}
              <div className="space-y-1.5 pt-4 border-t border-zinc-200 dark:border-white/5">
                <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest block">Active Steering Prompt</label>
                {image.status === 'PENDING' ? (
                  <textarea
                    value={pendingPrompt}
                    onChange={(e) => setPendingPrompt(e.target.value)}
                    placeholder="Describe how the visual camera should pan, reflections animate, lighting evolve..."
                    rows={3}
                    className="w-full rounded-lg border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-zinc-900/60 px-3.5 py-2 text-sm text-zinc-900 dark:text-white focus:border-amber-500 focus:outline-none transition-colors resize-none"
                  />
                ) : (
                  <p className="text-[11px] font-mono text-zinc-700 dark:text-zinc-400 bg-zinc-100 dark:bg-zinc-950 border border-zinc-200 dark:border-white/5 p-3 rounded-lg leading-relaxed select-all">
                    {image.prompt}
                  </p>
                )}
              </div>

              {image.status !== 'PENDING' && (
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest block">System Enhanced Suffixes</label>
                  <p className="text-[11px] font-mono text-amber-600 dark:text-amber-500/80 bg-zinc-100 dark:bg-zinc-950 border border-amber-500/10 p-3 rounded-lg leading-relaxed select-all">
                    {image.optimizedPrompt || 'None'}
                  </p>
                </div>
              )}

              {editError && (
                <p className="text-xs text-red-400 bg-red-950/20 border border-red-500/10 rounded-lg p-2.5">
                  {editError}
                </p>
              )}

              {image.status === 'PENDING' && (
                <div className="space-y-4 pt-4 border-t border-zinc-200 dark:border-white/5">
                  <div className="flex items-center gap-2 rounded-lg border border-amber-500/10 bg-amber-500/5 p-3 text-xs text-amber-600 dark:text-amber-400">
                    <span className="font-semibold">Cost: 10 Credits.</span> Your Balance: {credits} Credits.
                  </div>
                  {renderSubmitError && (
                    <p className="text-xs text-red-400 bg-red-950/20 border border-red-500/10 rounded-lg p-2.5">
                      {renderSubmitError}
                    </p>
                  )}
                  {renderSubmitSuccess && (
                    <p className="text-xs text-emerald-400 bg-emerald-950/20 border border-emerald-500/10 rounded-lg p-2.5">
                      {renderSubmitSuccess}
                    </p>
                  )}
                  <div className="flex flex-col sm:flex-row gap-3">
                    <button
                      type="button"
                      disabled={renderSubmitPending || !title.trim() || !description.trim() || description.length > 500}
                      onClick={handleSaveDraftDetails}
                      className="flex-1 inline-flex items-center justify-center rounded-lg border border-zinc-200 dark:border-white/5 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-900/60 dark:hover:bg-zinc-900 py-2.5 text-xs font-bold text-zinc-700 dark:text-zinc-300 shadow-md active:scale-95 disabled:opacity-50 transition-all cursor-pointer"
                    >
                      Save Draft (0 Credits)
                    </button>
                    <button
                      type="button"
                      disabled={renderSubmitPending || credits < 10 || !title.trim() || !description.trim() || !pendingPrompt.trim() || description.length > 500}
                      onClick={handleGenerateRender}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 py-2.5 text-xs font-bold text-white shadow-md active:scale-95 disabled:opacity-50 transition-all cursor-pointer"
                    >
                      {renderSubmitPending ? 'Initializing...' : 'Generate Render (10 Credits)'}
                    </button>
                  </div>
                </div>
              )}
            </div>

          </div>

          {/* Comment & Version History (Right 7 Cols) */}
          <div className="lg:col-span-7 space-y-6 text-zinc-900 dark:text-white">
            
            {/* New Comment Re-Prompt card */}
            <div className="glass-panel rounded-2xl p-6 shadow-xl space-y-4">
              <h3 className="font-outfit text-base font-bold text-zinc-900 dark:text-white tracking-tight flex items-center gap-1.5">
                <Send className="h-4.5 w-4.5 text-amber-500" />
                Submit Comment Re-Prompt
              </h3>
              <p className="text-zinc-500 dark:text-zinc-400 text-xs leading-normal">
                Want to make changes to the visual loop? Send a comment outlining camera motions or material adjustments.
              </p>

              <div className="space-y-3">
                <textarea
                  value={commentText}
                  onChange={(e) => setCommentText(e.target.value)}
                  placeholder="e.g. Make the reflections on the gold bezel more slow and increase the light glow on the left..."
                  rows={2}
                  disabled={commentPending || image.status === 'PROCESSING'}
                  className="w-full rounded-lg border border-zinc-200 dark:border-white/10 bg-zinc-50 dark:bg-zinc-900/60 px-3.5 py-2.5 text-sm text-zinc-900 dark:text-white placeholder-zinc-400 dark:placeholder-zinc-500 focus:border-amber-500 focus:outline-none transition-colors resize-none disabled:opacity-50"
                />

                <div className="flex items-center justify-between">
                  <div className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    Costs <span className="font-bold text-amber-500">10 credits</span>
                  </div>
                  
                  <button
                    type="button"
                    disabled={!commentText.trim() || commentPending || image.status === 'PROCESSING' || credits < 10}
                    onClick={() => setShowConfirmModal(true)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 px-4 py-2 text-xs font-bold text-white shadow-md active:scale-95 disabled:opacity-50 transition-all cursor-pointer"
                  >
                    Queue Re-Do Render
                  </button>
                </div>

                {credits < 10 && commentText.trim() && (
                  <p className="text-[10px] text-red-400 font-semibold">
                    Warning: Insufficient credits. Add credits in settings.
                  </p>
                )}

                {commentError && (
                  <p className="text-xs text-red-400 bg-red-950/20 border border-red-500/10 rounded-lg p-2.5">
                    {commentError}
                  </p>
                )}
              </div>
            </div>

            {/* Version History / Timeline cards */}
            <div className="space-y-4">
              <h3 className="font-outfit text-base font-bold text-zinc-900 dark:text-white tracking-tight flex items-center gap-2">
                <Clock className="h-4.5 w-4.5 text-zinc-500 dark:text-zinc-400" />
                Render Version History ({comments.length})
              </h3>

              <div className="relative border-l border-zinc-200 dark:border-white/5 pl-5 ml-2.5 space-y-4">
                {comments.map((c, index) => {
                  const isLatest = index === 0;
                  return (
                    <div key={c.id} className="relative space-y-1">
                      {/* Timeline dot */}
                      <div className={`absolute -left-[26px] top-1.5 h-3 w-3 rounded-full border-2 ${
                        isLatest
                          ? 'border-amber-500 bg-[var(--background)] shadow-md ring-2 ring-amber-500/20'
                          : 'border-zinc-300 dark:border-zinc-500 bg-[var(--background)]'
                      }`} />

                      <div className={`rounded-xl border p-4 space-y-2 ${
                        isLatest
                          ? 'border-amber-500/30 bg-amber-500/[0.02] dark:bg-amber-500/[0.01]'
                          : 'border-zinc-200 dark:border-white/5 bg-zinc-100/50 dark:bg-zinc-900/10'
                      }`}>
                        <div className="flex items-center justify-between flex-wrap gap-2 text-[10px]">
                          <span className={`font-mono font-bold uppercase px-2.5 py-0.5 rounded-full ${
                            isLatest
                              ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20'
                              : 'bg-zinc-800 text-zinc-400 border border-white/5'
                          }`}>
                            Version {c.versionNumber} {isLatest && '(Active Video)'}
                          </span>
                          <span className="text-zinc-500">{new Date(c.createdAt).toLocaleString()}</span>
                        </div>
                        <p className="text-xs text-zinc-700 dark:text-zinc-300 leading-relaxed font-sans select-text">
                          {c.content}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>

        </div>

      </div>

      {/* 1. Fullscreen Image Modal */}
      {isFullscreenImage && (
        <div 
          onClick={() => setIsFullscreenImage(false)}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 p-4 cursor-zoom-out animate-fade-in"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={image.sourceImageUrl}
            alt={image.title}
            className="max-h-[90vh] max-w-[90vw] object-contain"
          />
          <button
            onClick={() => setIsFullscreenImage(false)}
            className="absolute top-4 right-4 text-zinc-400 hover:text-white dark:hover:text-zinc-100 p-2 rounded-full bg-zinc-900/60 border border-white/10"
          >
            <X className="h-6 w-6" />
          </button>
        </div>
      )}

      {/* 2. Fullscreen Video Modal */}
      {isFullscreenVideo && image.status === 'COMPLETED' && image.videoUrl && (
        <div 
          onClick={() => setIsFullscreenVideo(false)}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 p-4 cursor-zoom-out animate-fade-in"
        >
          <video
            src={image.videoUrl}
            autoPlay
            loop
            muted
            playsInline
            controls
            className="max-h-[90vh] max-w-[90vw] object-contain"
            onClick={(e) => e.stopPropagation()} // Stop closing if clicking control bars
          />
          <button
            onClick={() => setIsFullscreenVideo(false)}
            className="absolute top-4 right-4 text-zinc-400 hover:text-white dark:hover:text-zinc-100 p-2 rounded-full bg-zinc-900/60 border border-white/10"
          >
            <X className="h-6 w-6" />
          </button>
        </div>
      )}

      {/* 3. Deduct Credit Confirmation Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="w-full max-w-sm rounded-xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-zinc-950 p-6 shadow-2xl space-y-4 animate-scale-in text-center text-zinc-900 dark:text-white">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/30">
              <Film className="h-6 w-6 animate-pulse" />
            </div>
            <div className="space-y-1.5">
              <h4 className="font-outfit text-base font-bold text-zinc-900 dark:text-white">Authorize Re-prompt Video Render</h4>
              <p className="text-zinc-500 dark:text-zinc-400 text-xs leading-relaxed">
                Re-prompting uses our server nodes to re-synthesize this video. This action will deduct <span className="font-bold text-amber-500">10 Credits</span> from your balance.
              </p>
            </div>
            
            <div className="rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-white/5 p-2.5 font-mono text-[10px] text-zinc-500 dark:text-zinc-400 flex justify-between">
              <span>Current balance: {credits}</span>
              <span className="text-amber-600 dark:text-amber-500 font-bold">New balance: {credits - 10}</span>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                className="flex-1 rounded-lg border border-zinc-200 dark:border-white/5 bg-zinc-50 dark:bg-zinc-900/60 px-4 py-2 text-xs font-semibold text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-white transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmRePrompt}
                className="flex-1 rounded-lg bg-gradient-to-r from-amber-600 to-amber-500 hover:from-amber-500 hover:to-amber-400 px-4 py-2 text-xs font-bold text-white shadow-md active:scale-95 transition-all cursor-pointer"
              >
                Confirm & Render
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4. [HELP] Modal */}
      {showHelpModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="relative w-full max-w-md rounded-xl border border-zinc-200 dark:border-white/10 bg-white dark:bg-zinc-950 p-6 sm:p-8 shadow-2xl space-y-5 animate-scale-in max-h-[85vh] overflow-y-auto text-zinc-900 dark:text-white">
            
            <button
              onClick={() => setShowHelpModal(false)}
              className="absolute right-4 top-4 text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white p-1 rounded-lg border border-zinc-200 dark:border-white/5 hover:bg-zinc-100 dark:hover:bg-white/5 transition-all"
            >
              <X className="h-5 w-5" />
            </button>

            <div className="space-y-1 border-b border-zinc-200 dark:border-white/5 pb-3">
              <h3 className="font-outfit text-lg font-bold text-zinc-900 dark:text-white flex items-center gap-1.5">
                <HelpCircle className="h-5 w-5 text-amber-500" />
                Prompt & Comment Guide
              </h3>
              <p className="text-zinc-500 text-[10px] uppercase font-bold tracking-wider">How OMNI versioning works</p>
            </div>

            <div className="space-y-4 text-xs text-zinc-600 dark:text-zinc-300 leading-relaxed">
              <div className="space-y-1">
                <h4 className="font-bold text-zinc-900 dark:text-white text-sm">1. Initial Prompt Steering</h4>
                <p>
                  When you upload your image asset, you enter an initial prompt. The engine automatically expands this using our **System Steering Template**, adding visual suffixes to enforce luxury shadows, gold sheen, cloth textures, and cinematic pan variables.
                </p>
              </div>
              <div className="space-y-1">
                <h4 className="font-bold text-zinc-900 dark:text-white text-sm">2. Iterating via Comments</h4>
                <p>
                  Instead of editing prompts directly, you send feedback via comments. Each comment registers a new **Version (e.g. v2, v3)**. Our video synthesis engine retains full context of your original image, past versions, and all comment threads to compute adjustments.
                </p>
              </div>
              <div className="space-y-1">
                <h4 className="font-bold text-zinc-900 dark:text-white text-sm">3. Metered Token Deductions</h4>
                <p>
                  Computing high-end frames is resource-intensive. The initial render and subsequent re-prompts cost **10 Credits** each. Your balance is updated dynamically in the workspace header.
                </p>
              </div>
              <div className="space-y-1">
                <h4 className="font-bold text-zinc-900 dark:text-white text-sm">4. Metadata Edits</h4>
                <p>
                  You can modify the Title and Description by clicking **Edit Details** at any time. Saving these updates does *not* deduct credits, nor does it override previous video iterations.
                </p>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => setShowHelpModal(false)}
                className="w-full rounded-lg bg-zinc-50 dark:bg-zinc-900 border border-zinc-200 dark:border-white/10 hover:bg-zinc-100 hover:dark:bg-zinc-800 py-2.5 text-xs font-bold text-zinc-900 dark:text-white transition-all cursor-pointer"
              >
                Acknowledge & Close
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
