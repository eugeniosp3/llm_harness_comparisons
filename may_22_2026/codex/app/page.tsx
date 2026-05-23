"use client";

import {
  Activity,
  Aperture,
  Archive,
  BadgeDollarSign,
  Bell,
  Briefcase,
  Camera,
  ChevronRight,
  CircleHelp,
  Clapperboard,
  Cloud,
  Compass,
  CreditCard,
  Crown,
  Dumbbell,
  Eye,
  Film,
  Flame,
  FolderKanban,
  GalleryHorizontalEnd,
  Gem,
  Grid2X2,
  Headphones,
  ImagePlus,
  Images,
  Laptop,
  LayoutDashboard,
  LogOut,
  Moon,
  Plane,
  Plus,
  Rocket,
  Save,
  Settings,
  Sparkles,
  Sun,
  Trash2,
  Trophy,
  Upload,
  WandSparkles,
  Watch,
  X
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { FormEvent, useEffect, useMemo, useRef, useState } from "react";

type View = "projects" | "project" | "image" | "settings";
type VersionStatus = "not_generated" | "processing" | "ready" | "failed" | "deleted";

type Project = {
  id: string;
  title: string;
  description: string;
  category: string;
  icon: string;
};

type ImageItem = {
  id: string;
  projectId: string;
  title: string;
  description: string;
  sourceUrl: string;
  submitted: boolean;
  prompt: string;
  versions: VersionItem[];
};

type VersionItem = {
  id: string;
  version: number;
  instruction: string;
  status: VersionStatus;
  videoUrl?: string;
  creditCost: number;
  createdAt: string;
  isCurrent: boolean;
};

type IconPreset = {
  key: string;
  label: string;
  Icon: LucideIcon;
};

const videoUrl = "/media/videomp_.mp4";
const sourceImage = "/media/source_image.jpeg";
const creditCost = 18;
const redoCost = 12;
const maxUploadBytes = 8 * 1024 * 1024;
const acceptedImageTypes = new Set(["image/png", "image/jpeg", "image/webp"]);

const iconPresets: IconPreset[] = [
  { key: "film", label: "Film", Icon: Film },
  { key: "camera", label: "Camera", Icon: Camera },
  { key: "spark", label: "Launch", Icon: Sparkles },
  { key: "brand", label: "Brand", Icon: Crown },
  { key: "social", label: "Social", Icon: GalleryHorizontalEnd },
  { key: "fitness", label: "Fitness", Icon: Dumbbell },
  { key: "travel", label: "Travel", Icon: Plane },
  { key: "music", label: "Audio", Icon: Headphones },
  { key: "retail", label: "Retail", Icon: BadgeDollarSign },
  { key: "tech", label: "Tech", Icon: Laptop },
  { key: "luxury", label: "Luxury", Icon: Gem },
  { key: "sports", label: "Sport", Icon: Trophy },
  { key: "outdoor", label: "Outdoor", Icon: Compass },
  { key: "food", label: "Heat", Icon: Flame },
  { key: "event", label: "Event", Icon: Bell },
  { key: "cloud", label: "Cloud", Icon: Cloud },
  { key: "archive", label: "Archive", Icon: Archive },
  { key: "health", label: "Pulse", Icon: Activity },
  { key: "product", label: "Product", Icon: Watch },
  { key: "agency", label: "Agency", Icon: Briefcase }
];

const initialProjects: Project[] = [
  {
    id: "p1",
    title: "Alpine Content Set",
    description: "Cinematic vertical backgrounds for launch reels, app motion studies, and paid social.",
    category: "Launch Assets",
    icon: "film"
  },
  {
    id: "p2",
    title: "Product Texture Lab",
    description: "Motion tests for product detail pages and premium brand transitions.",
    category: "Product",
    icon: "luxury"
  }
];

const initialImages: ImageItem[] = [
  {
    id: "i1",
    projectId: "p1",
    title: "Mountain Train",
    description: "A monochrome illustrated mountain pass with a small river accent and steam train.",
    sourceUrl: sourceImage,
    submitted: true,
    prompt:
      "Animate the clouds, river shimmer, and train smoke while preserving the black and white illustration style.",
    versions: [
      {
        id: "v1",
        version: 1,
        instruction:
          "Initial generation: animate the scene with restrained parallax, smoke drift, and water shimmer.",
        status: "ready",
        videoUrl,
        creditCost,
        createdAt: "Today",
        isCurrent: true
      }
    ]
  }
];

function getPreset(key: string) {
  return iconPresets.find((item) => item.key === key) ?? iconPresets[0];
}

export default function HomePage() {
  const heroRef = useRef<HTMLElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [videoReady, setVideoReady] = useState(false);
  const [waitlistState, setWaitlistState] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [waitlistError, setWaitlistError] = useState("");

  const [view, setView] = useState<View>("projects");
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [images, setImages] = useState<ImageItem[]>(initialImages);
  const [selectedProjectId, setSelectedProjectId] = useState("p1");
  const [selectedImageId, setSelectedImageId] = useState("i1");
  const [projectDraft, setProjectDraft] = useState({
    title: "",
    description: "",
    category: "",
    icon: "film"
  });
  const [imageDraft, setImageDraft] = useState({
    title: "",
    description: "",
    sourceUrl: "",
    fileName: ""
  });
  const [editMeta, setEditMeta] = useState(false);
  const [promptDraft, setPromptDraft] = useState("");
  const [revisionDraft, setRevisionDraft] = useState("");
  const [pendingRevision, setPendingRevision] = useState("");
  const [uploadError, setUploadError] = useState("");
  const [generationError, setGenerationError] = useState("");
  const [modal, setModal] = useState<"image" | "video" | "help" | "revision" | null>(null);
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [settingsDraft, setSettingsDraft] = useState({
    email: "demo@codex-cli.local",
    contact: "Creative Operator",
    company: "Invite Preview",
    card: "4242 4242 4242 4242"
  });
  const [studioLoaded, setStudioLoaded] = useState(false);

  const selectedProject = projects.find((project) => project.id === selectedProjectId) ?? projects[0];
  const projectImages = images.filter((image) => image.projectId === selectedProject?.id);
  const selectedImage = images.find((image) => image.id === selectedImageId) ?? projectImages[0];
  const currentVersion = selectedImage?.versions.find((version) => version.isCurrent);
  const selectedImagePrompt = selectedImage?.prompt ?? "";
  const selectedImageSubmitted = selectedImage?.submitted ?? false;
  const isProcessing = currentVersion?.status === "processing";
  const canSubmit =
    Boolean(selectedImage) &&
    Boolean(selectedImage?.title.trim()) &&
    Boolean(selectedImage?.description.trim()) &&
    Boolean(promptDraft.trim()) &&
    !selectedImage?.submitted &&
    !isProcessing;

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const video = videoRef.current;

    if (!video) {
      return;
    }

    video.muted = true;
    video.pause();

    const update = () => {
      if (!heroRef.current || !video.duration) {
        return;
      }

      if (reduceMotion) {
        video.currentTime = Math.min(1.2, video.duration);
        return;
      }

      const rect = heroRef.current.getBoundingClientRect();
      const scrollable = Math.max(heroRef.current.offsetHeight - window.innerHeight, 1);
      const progress = Math.min(Math.max(-rect.top / scrollable, 0), 1);
      video.currentTime = progress * 8.75;
    };

    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    video.addEventListener("loadedmetadata", update);
    update();

    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      video.removeEventListener("loadedmetadata", update);
    };
  }, []);

  useEffect(() => {
    if (selectedImageId) {
      setPromptDraft(selectedImageSubmitted ? "" : selectedImagePrompt);
      setEditMeta(false);
    }
  }, [selectedImageId, selectedImagePrompt, selectedImageSubmitted]);

  useEffect(() => {
    let cancelled = false;

    async function loadStudio() {
      const response = await fetch("/api/studio");
      if (!response.ok) {
        return;
      }

      const payload = await response.json();
      if (cancelled) {
        return;
      }

      setProjects(payload.projects);
      setImages(payload.images);
      setSettingsDraft({
        email: payload.settings.email,
        contact: payload.settings.contact,
        company: payload.settings.company,
        card: payload.settings.card
      });
      setTheme(payload.settings.theme === "light" ? "light" : "dark");
      setSelectedProjectId(payload.projects[0]?.id ?? "");
      setSelectedImageId(payload.images[0]?.id ?? "");
      setStudioLoaded(true);
    }

    loadStudio();

    return () => {
      cancelled = true;
    };
  }, []);

  const creditsUsed = useMemo(
    () => images.reduce((total, image) => total + image.versions.reduce((sum, version) => sum + version.creditCost, 0), 0),
    [images]
  );

  async function submitWaitlist(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setWaitlistState("loading");
    setWaitlistError("");
    const formData = new FormData(event.currentTarget);

    const response = await fetch("/api/waitlist", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: formData.get("email"),
        name: formData.get("name"),
        role: formData.get("role"),
        company: formData.get("company"),
        useCase: formData.get("useCase")
      })
    });

    if (response.ok) {
      setWaitlistState("success");
      event.currentTarget.reset();
    } else {
      const payload = await response.json().catch(() => ({ error: "Unable to join waitlist." }));
      setWaitlistError(payload.error);
      setWaitlistState("error");
    }
  }

  async function createProject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!projectDraft.title.trim() || !projectDraft.category.trim()) {
      return;
    }

    const response = await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(projectDraft)
    });

    if (!response.ok) {
      return;
    }

    const { project } = await response.json();

    setProjects((items) => [project, ...items]);
    setSelectedProjectId(project.id);
    setView("project");
    setProjectDraft({ title: "", description: "", category: "", icon: "film" });
  }

  async function deleteProject(projectId: string) {
    if (!window.confirm("Delete this project and its local demo images?")) {
      return;
    }

    await fetch(`/api/projects/${projectId}`, { method: "DELETE" });
    setProjects((items) => items.filter((project) => project.id !== projectId));
    setImages((items) => items.filter((image) => image.projectId !== projectId));
    const nextProject = projects.find((project) => project.id !== projectId);
    setSelectedProjectId(nextProject?.id ?? "");
    setSelectedImageId("");
    setView("projects");
  }

  async function createImage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!selectedProject || !imageDraft.title.trim() || !imageDraft.sourceUrl) {
      return;
    }

    const response = await fetch("/api/images", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        projectId: selectedProject.id,
        title: imageDraft.title,
        description: imageDraft.description,
        sourceUrl: imageDraft.sourceUrl
      })
    });

    if (!response.ok) {
      return;
    }

    const { image } = await response.json();

    setImages((items) => [image, ...items]);
    setSelectedImageId(image.id);
    setPromptDraft("");
    setImageDraft({ title: "", description: "", sourceUrl: "", fileName: "" });
    setView("image");
  }

  function handleUpload(file: File | undefined) {
    setUploadError("");

    if (!file) {
      return;
    }

    if (!acceptedImageTypes.has(file.type)) {
      setUploadError("Use a PNG, JPG, or WebP image.");
      return;
    }

    if (file.size > maxUploadBytes) {
      setUploadError("Keep uploads under 8 MB for this local prototype.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setImageDraft((draft) => ({
        ...draft,
        sourceUrl: String(reader.result),
        fileName: file.name
      }));
    };
    reader.readAsDataURL(file);
  }

  async function deleteImage(imageId: string) {
    if (!window.confirm("Delete this image and all local version history?")) {
      return;
    }

    await fetch(`/api/images/${imageId}`, { method: "DELETE" });
    setImages((items) => items.filter((image) => image.id !== imageId));
    const nextImage = projectImages.find((image) => image.id !== imageId);
    setSelectedImageId(nextImage?.id ?? "");
    setView("project");
  }

  function updateSelectedImage(patch: Partial<ImageItem>) {
    if (!selectedImage) {
      return;
    }

    const nextImage = { ...selectedImage, ...patch };
    setImages((items) => items.map((image) => (image.id === selectedImage.id ? nextImage : image)));

    if (typeof patch.title === "string" || typeof patch.description === "string") {
      fetch(`/api/images/${selectedImage.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: nextImage.title,
          description: nextImage.description
        })
      });
    }
  }

  async function submitInitialGeneration() {
    if (!selectedImage || !canSubmit) {
      return;
    }

    const prompt = promptDraft.trim();
    setGenerationError("");

    const response = await fetch(`/api/images/${selectedImage.id}/generate`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        prompt
      })
    });

    if (!response.ok) {
      const payload = await response.json().catch(() => ({ error: "Generation request failed." }));
      setGenerationError(payload.error);
      return;
    }

    const { version } = await response.json();

    setImages((items) =>
      items.map((image) =>
        image.id === selectedImage.id
          ? { ...image, submitted: true, prompt, versions: [version] }
          : image
      )
    );

    window.setTimeout(() => {
      fetch(`/api/versions/${version.id}/complete`, { method: "POST" });
      setImages((items) =>
        items.map((image) =>
          image.id === selectedImage.id
            ? {
                ...image,
                versions: image.versions.map((item) =>
                  item.id === version.id ? { ...item, status: "ready", videoUrl } : item
                )
              }
            : image
        )
      );
    }, 1800);
  }

  async function requestRevision() {
    if (!selectedImage || !pendingRevision.trim()) {
      return;
    }

    const instruction = pendingRevision.trim();
    setGenerationError("");

    const response = await fetch(`/api/images/${selectedImage.id}/revisions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        instruction,
        previousInstructions: selectedImage.versions
          .slice()
          .reverse()
          .map((item) => item.instruction)
      })
    });

    if (!response.ok) {
      const payload = await response.json().catch(() => ({ error: "Revision request failed." }));
      setGenerationError(payload.error);
      setModal(null);
      return;
    }

    const { version } = await response.json();

    setImages((items) =>
      items.map((image) =>
        image.id === selectedImage.id
          ? {
              ...image,
              versions: [
                version,
                ...image.versions.map((item) => ({
                  ...item,
                  isCurrent: false
                }))
              ]
            }
          : image
      )
    );

    setModal(null);
    setRevisionDraft("");
    setPendingRevision("");

    window.setTimeout(() => {
      fetch(`/api/versions/${version.id}/complete`, { method: "POST" });
      setImages((items) =>
        items.map((image) =>
          image.id === selectedImage.id
            ? {
                ...image,
                versions: image.versions.map((item) =>
                  item.id === version.id ? { ...item, status: "ready", videoUrl } : item
                )
              }
            : image
        )
      );
    }, 1900);
  }

  const bgTheme = theme === "dark" ? "bg-carbon text-fog" : "bg-[#f4f0e8] text-[#17191d]";

  return (
    <main className={`${bgTheme} min-h-screen overflow-x-hidden`}>
      <section ref={heroRef} className="relative min-h-[172vh]" id="home">
        <div className="sticky top-0 flex min-h-screen items-center overflow-hidden">
          <video
            ref={videoRef}
            className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ${
              videoReady ? "opacity-100" : "opacity-0"
            }`}
            src={videoUrl}
            poster={sourceImage}
            preload="auto"
            muted
            playsInline
            onCanPlay={() => setVideoReady(true)}
            aria-label="Scroll controlled cinematic image-to-video sample"
          />
          <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(0,0,0,0.76),rgba(0,0,0,0.22)_48%,rgba(0,0,0,0.72))]" />
          <div className="absolute inset-0 texture opacity-30" />

          <nav className="absolute left-1/2 top-5 z-20 flex w-[min(1120px,calc(100%-32px))] -translate-x-1/2 items-center justify-between rounded-lg border border-white/15 bg-black/34 px-4 py-3 backdrop-blur-2xl">
            <a href="#home" className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.16em]">
              <Aperture className="h-4 w-4 text-instrument" />
              CODEX_CLI
            </a>
            <div className="flex items-center gap-2 text-sm text-white/78">
              <a className="hidden rounded-md px-3 py-2 hover:bg-white/10 sm:block" href="#pricing">
                Pricing
              </a>
              <a className="hidden rounded-md px-3 py-2 hover:bg-white/10 sm:block" href="#studio">
                Studio
              </a>
              <a className="rounded-md bg-white px-3 py-2 font-semibold text-black" href="#waitlist">
                Waitlist
              </a>
            </div>
          </nav>

          <div className="relative z-10 mx-auto grid w-[min(1120px,calc(100%-32px))] gap-6 pt-20 lg:grid-cols-[1fr_420px] lg:items-end">
            <div className="glass max-w-3xl rounded-lg p-6 md:p-8">
              <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-[0.14em] text-instrument">
                <Sparkles className="h-3.5 w-3.5" />
                Invite-only image motion studio
              </p>
              <h1 className="max-w-3xl text-5xl font-semibold leading-[0.95] md:text-7xl">
                Turn a still into an eight-second cinematic surface.
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-7 text-white/78 md:text-lg">
                Upload artwork, product shots, or editorial frames and preview video backgrounds built for
                apps, launch films, and social calendars. The sample behind this page is scrubbed by scroll
                and stops before the model fade at 8.75 seconds.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <a
                  href="#waitlist"
                  className="inline-flex items-center gap-2 rounded-md bg-ember px-4 py-3 text-sm font-bold text-black"
                >
                  Join waitlist
                  <ChevronRight className="h-4 w-4" />
                </a>
                <a
                  href="#studio"
                  className="inline-flex items-center gap-2 rounded-md border border-white/20 px-4 py-3 text-sm font-semibold text-white hover:bg-white/10"
                >
                  Open demo studio
                  <LayoutDashboard className="h-4 w-4" />
                </a>
              </div>
            </div>

            <div className="panel rounded-lg p-4">
              <div className="mb-4 flex items-center justify-between">
                <span className="text-sm font-semibold text-white/84">Credit Preview</span>
                <span className="rounded-full bg-instrument/18 px-3 py-1 text-xs font-bold text-instrument">
                  Metered
                </span>
              </div>
              {[
                ["Starter", "$19", "120 credits", "6 video generations"],
                ["Studio", "$69", "540 credits", "30 generations or 45 redos"],
                ["Pipeline", "$189", "1,800 credits", "calendar teams and agencies"]
              ].map((tier) => (
                <div key={tier[0]} className="mb-3 rounded-lg border border-white/12 bg-black/28 p-3">
                  <div className="flex items-center justify-between gap-3">
                    <strong>{tier[0]}</strong>
                    <span className="text-ember">{tier[1]}</span>
                  </div>
                  <p className="mt-1 text-sm text-white/68">
                    {tier[2]} - {tier[3]}
                  </p>
                </div>
              ))}
              <p className="text-xs leading-5 text-white/58">
                Preview pricing only. Invited users will spend {creditCost} credits for a first generation
                and {redoCost} credits for a confirmed revision request.
              </p>
            </div>
          </div>

          <a
            href="#pricing"
            className="absolute bottom-0 left-1/2 z-20 grid h-16 w-[min(1120px,calc(100%-32px))] -translate-x-1/2 grid-cols-3 overflow-hidden rounded-t-lg border border-b-0 border-white/14 bg-black/54 text-xs text-white/70 backdrop-blur-2xl"
          >
            {["Credit pricing", "Style system", "Studio workflow"].map((item) => (
              <span key={item} className="flex items-center justify-center border-r border-white/10 last:border-r-0">
                {item}
              </span>
            ))}
          </a>
        </div>
      </section>

      <section id="pricing" className="border-y border-white/10 bg-[#101216] py-14">
        <div className="mx-auto grid w-[min(1120px,calc(100%-32px))] gap-8 lg:grid-cols-[0.85fr_1.15fr]">
          <div>
            <p className="mb-3 text-sm font-bold uppercase tracking-[0.16em] text-ember">Style System</p>
            <h2 className="text-3xl font-semibold md:text-5xl">Carbon fabric, instrument blue, orange hardware.</h2>
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              ["/media/me.png", "Low-key portrait contrast"],
              ["/media/shirt.png", "Black camo texture"],
              ["/media/watch.png", "Blue and orange controls"]
            ].map((item) => (
              <figure key={item[0]} className="panel overflow-hidden rounded-lg">
                <img src={item[0]} alt={item[1]} className="h-44 w-full object-cover" />
                <figcaption className="p-3 text-sm text-white/70">{item[1]}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section id="waitlist" className="bg-carbon py-16">
        <div className="mx-auto grid w-[min(1120px,calc(100%-32px))] gap-6 lg:grid-cols-[0.9fr_1.1fr]">
          <div>
            <p className="mb-3 text-sm font-bold uppercase tracking-[0.16em] text-instrument">Private Access</p>
            <h2 className="text-3xl font-semibold md:text-5xl">No public account creation yet.</h2>
            <p className="mt-4 max-w-xl leading-7 text-white/68">
              The landing page collects waitlist interest only. Studio below is a local prototype shell so the
              workflow, credit model, and revision states can be evaluated before real accounts or payments.
            </p>
          </div>
          <form onSubmit={submitWaitlist} className="glass grid gap-3 rounded-lg p-5">
            <div className="grid gap-3 sm:grid-cols-2">
              <input className="input" name="name" placeholder="Name" />
              <input className="input" name="company" placeholder="Company" />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <input className="input" name="email" type="email" required placeholder="Email" />
              <input className="input" name="role" placeholder="Role" />
            </div>
            <textarea
              className="input min-h-28 resize-none"
              name="useCase"
              maxLength={500}
              placeholder="What image-to-video workflow would you use first?"
            />
            <button
              type="submit"
              disabled={waitlistState === "loading"}
              className="rounded-md bg-white px-4 py-3 text-sm font-bold text-black disabled:opacity-60"
            >
              {waitlistState === "loading" ? "Submitting..." : "Request invite"}
            </button>
            {waitlistState === "success" && (
              <p className="text-sm text-instrument">You are on the waitlist. Entry saved locally in SQLite.</p>
            )}
            {waitlistState === "error" && <p className="text-sm text-ember">{waitlistError}</p>}
          </form>
        </div>
      </section>

      <section id="studio" className="min-h-screen bg-[#0c0d10] py-6">
        <div className="mx-auto flex w-[min(1320px,calc(100%-24px))] flex-col gap-4 lg:flex-row">
          <aside className="panel rounded-lg p-3 lg:sticky lg:top-4 lg:h-[calc(100vh-32px)] lg:w-72">
            <div className="mb-4 flex items-center gap-3 rounded-lg bg-white/8 p-3">
              <div className="grid h-10 w-10 place-items-center rounded-md bg-instrument/18 text-instrument">
                <Aperture className="h-5 w-5" />
              </div>
              <div>
                <p className="font-semibold">CODEX_CLI Studio</p>
                <p className="text-xs text-white/52">Local demo shell</p>
                {!studioLoaded && <p className="text-xs text-ember">Loading SQLite state...</p>}
              </div>
            </div>

            <NavButton active={view === "projects"} Icon={Grid2X2} label="All Projects" onClick={() => setView("projects")} />
            <NavButton
              active={view === "project"}
              Icon={FolderKanban}
              label="Selected Project"
              onClick={() => setView("project")}
              disabled={!selectedProject}
            />
            <NavButton
              active={view === "image"}
              Icon={Images}
              label="Image Editor"
              onClick={() => setView("image")}
              disabled={!selectedImage}
            />
            <NavButton active={view === "settings"} Icon={Settings} label="Settings" onClick={() => setView("settings")} />

            <div className="mt-4 rounded-lg border border-white/10 bg-black/24 p-3 text-sm text-white/64">
              <div className="mb-2 flex items-center justify-between text-white">
                <span>Credits used</span>
                <span>{creditsUsed}</span>
              </div>
              <p>{creditCost} credits for generation. {redoCost} for a confirmed revision.</p>
            </div>
          </aside>

          <div className="min-w-0 flex-1">
            {view === "projects" && (
              <ProjectsView
                projects={projects}
                projectDraft={projectDraft}
                setProjectDraft={setProjectDraft}
                createProject={createProject}
                selectProject={(id) => {
                  setSelectedProjectId(id);
                  setView("project");
                }}
                deleteProject={deleteProject}
              />
            )}

            {view === "project" && selectedProject && (
              <ProjectView
                project={selectedProject}
                images={projectImages}
                imageDraft={imageDraft}
                setImageDraft={setImageDraft}
                handleUpload={handleUpload}
                uploadError={uploadError}
                createImage={createImage}
                selectImage={(id) => {
                  setSelectedImageId(id);
                  setView("image");
                }}
                deleteImage={deleteImage}
              />
            )}

            {view === "image" && selectedImage && (
              <ImageEditorView
                image={selectedImage}
                currentVersion={currentVersion}
                isProcessing={isProcessing}
                canSubmit={canSubmit}
                promptDraft={promptDraft}
                setPromptDraft={setPromptDraft}
                editMeta={editMeta}
                setEditMeta={setEditMeta}
                updateSelectedImage={updateSelectedImage}
                submitInitialGeneration={submitInitialGeneration}
                revisionDraft={revisionDraft}
                setRevisionDraft={setRevisionDraft}
                generationError={generationError}
                openRevision={() => {
                  setPendingRevision(revisionDraft.trim());
                  setModal("revision");
                }}
                openModal={setModal}
                deleteImage={deleteImage}
              />
            )}

            {view === "settings" && (
              <SettingsView
                settingsDraft={settingsDraft}
                setSettingsDraft={(next) => {
                  setSettingsDraft(next);
                  fetch("/api/settings", {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ ...next, theme })
                  });
                }}
                theme={theme}
                setTheme={(next) => {
                  setTheme(next);
                  fetch("/api/settings", {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ ...settingsDraft, theme: next })
                  });
                }}
              />
            )}
          </div>
        </div>
      </section>

      {modal && selectedImage && (
        <Modal onClose={() => setModal(null)}>
          {modal === "image" && (
            <img src={selectedImage.sourceUrl} alt={selectedImage.title} className="max-h-[84vh] w-auto rounded-lg object-contain" />
          )}
          {modal === "video" && currentVersion?.videoUrl && (
            <video src={currentVersion.videoUrl} className="max-h-[84vh] rounded-lg" controls autoPlay muted playsInline />
          )}
          {modal === "help" && <HelpContent />}
          {modal === "revision" && (
            <div className="max-w-xl rounded-lg bg-[#111319] p-5">
              <h3 className="text-xl font-semibold">Confirm revision request</h3>
              <p className="mt-3 leading-7 text-white/68">
                This creates version {(selectedImage.versions.length || 0) + 1}, spends {redoCost} demo credits,
                and preserves the current video in history. Revision instructions include previous versions as
                context in the future server-side generation route.
              </p>
              <div className="mt-4 rounded-lg border border-white/10 bg-black/28 p-3 text-sm text-white/78">
                {pendingRevision}
              </div>
              <div className="mt-5 flex gap-3">
                <button className="rounded-md bg-ember px-4 py-3 font-bold text-black" onClick={requestRevision}>
                  Confirm redo
                </button>
                <button className="rounded-md border border-white/18 px-4 py-3" onClick={() => setModal(null)}>
                  Cancel
                </button>
              </div>
            </div>
          )}
        </Modal>
      )}
    </main>
  );
}

function NavButton({
  active,
  Icon,
  label,
  onClick,
  disabled
}: {
  active: boolean;
  Icon: LucideIcon;
  label: string;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      className={`mb-2 flex w-full items-center gap-3 rounded-md px-3 py-3 text-left text-sm transition ${
        active ? "bg-white text-black" : "text-white/72 hover:bg-white/10"
      } disabled:opacity-35`}
      disabled={disabled}
      onClick={onClick}
    >
      <Icon className="h-4 w-4" />
      {label}
    </button>
  );
}

function ProjectsView({
  projects,
  projectDraft,
  setProjectDraft,
  createProject,
  selectProject,
  deleteProject
}: {
  projects: Project[];
  projectDraft: { title: string; description: string; category: string; icon: string };
  setProjectDraft: (value: { title: string; description: string; category: string; icon: string }) => void;
  createProject: (event: FormEvent<HTMLFormElement>) => void;
  selectProject: (id: string) => void;
  deleteProject: (id: string) => void;
}) {
  return (
    <div className="grid gap-4">
      <HeaderBlock
        eyebrow="All Projects"
        title="Production calendars, campaign drops, and image batches."
        copy="Create a project, choose one of 20 curated icons, and keep title, category, and description limits visible."
      />
      <form onSubmit={createProject} className="panel grid gap-3 rounded-lg p-4">
        <div className="grid gap-3 md:grid-cols-[1fr_180px]">
          <input
            className="input"
            maxLength={80}
            placeholder="Project title"
            value={projectDraft.title}
            onChange={(event) => setProjectDraft({ ...projectDraft, title: event.target.value })}
          />
          <input
            className="input"
            maxLength={30}
            placeholder="Category, 30 max"
            value={projectDraft.category}
            onChange={(event) => setProjectDraft({ ...projectDraft, category: event.target.value })}
          />
        </div>
        <textarea
          className="input min-h-24 resize-none"
          maxLength={500}
          placeholder="Project description, 500 max"
          value={projectDraft.description}
          onChange={(event) => setProjectDraft({ ...projectDraft, description: event.target.value })}
        />
        <div className="grid grid-cols-5 gap-2 sm:grid-cols-10">
          {iconPresets.map(({ key, label, Icon }) => (
            <button
              key={key}
              type="button"
              title={label}
              onClick={() => setProjectDraft({ ...projectDraft, icon: key })}
              className={`grid aspect-square place-items-center rounded-md border ${
                projectDraft.icon === key
                  ? "border-ember bg-ember text-black"
                  : "border-white/12 bg-black/24 text-white/70 hover:bg-white/10"
              }`}
            >
              <Icon className="h-5 w-5" />
            </button>
          ))}
        </div>
        <button className="inline-flex w-fit items-center gap-2 rounded-md bg-white px-4 py-3 text-sm font-bold text-black">
          <Plus className="h-4 w-4" />
          Create project
        </button>
      </form>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {projects.map((project) => {
          const { Icon } = getPreset(project.icon);
          return (
            <article key={project.id} className="panel rounded-lg p-4">
              <div className="mb-4 flex items-start justify-between gap-3">
                <button
                  className="grid h-11 w-11 place-items-center rounded-md bg-instrument/16 text-instrument"
                  onClick={() => selectProject(project.id)}
                  title="Open project"
                >
                  <Icon className="h-5 w-5" />
                </button>
                <button
                  className="rounded-md border border-white/12 p-2 text-white/60 hover:text-ember"
                  onClick={() => deleteProject(project.id)}
                  title="Delete project"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <h3 className="text-xl font-semibold">{project.title}</h3>
              <p className="mt-2 text-sm text-ember">{project.category}</p>
              <p className="mt-3 min-h-20 text-sm leading-6 text-white/62">{project.description}</p>
              <button
                className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-instrument"
                onClick={() => selectProject(project.id)}
              >
                Open project
                <ChevronRight className="h-4 w-4" />
              </button>
            </article>
          );
        })}
      </div>
    </div>
  );
}

function ProjectView({
  project,
  images,
  imageDraft,
  setImageDraft,
  handleUpload,
  uploadError,
  createImage,
  selectImage,
  deleteImage
}: {
  project: Project;
  images: ImageItem[];
  imageDraft: { title: string; description: string; sourceUrl: string; fileName: string };
  setImageDraft: (value: { title: string; description: string; sourceUrl: string; fileName: string }) => void;
  handleUpload: (file: File | undefined) => void;
  uploadError: string;
  createImage: (event: FormEvent<HTMLFormElement>) => void;
  selectImage: (id: string) => void;
  deleteImage: (id: string) => void;
}) {
  return (
    <div className="grid gap-4">
      <HeaderBlock eyebrow={project.category} title={project.title} copy={project.description} />
      <form onSubmit={createImage} className="panel grid gap-3 rounded-lg p-4">
        <div className="grid gap-3 md:grid-cols-[1fr_1fr]">
          <input
            className="input"
            maxLength={80}
            placeholder="Image title"
            value={imageDraft.title}
            onChange={(event) => setImageDraft({ ...imageDraft, title: event.target.value })}
          />
          <label className="input flex items-center justify-between gap-3 text-white/58">
            <span className="truncate">{imageDraft.fileName || "Upload image file"}</span>
            <Upload className="h-4 w-4 text-instrument" />
            <input
              className="hidden"
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={(event) => handleUpload(event.target.files?.[0])}
            />
          </label>
        </div>
        {uploadError && <p className="text-sm text-ember">{uploadError}</p>}
        <textarea
          className="input min-h-24 resize-none"
          maxLength={500}
          placeholder="Image description, 500 max"
          value={imageDraft.description}
          onChange={(event) => setImageDraft({ ...imageDraft, description: event.target.value })}
        />
        <button className="inline-flex w-fit items-center gap-2 rounded-md bg-white px-4 py-3 text-sm font-bold text-black">
          <ImagePlus className="h-4 w-4" />
          Add image
        </button>
      </form>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
        {images.map((image) => (
          <article key={image.id} className="panel overflow-hidden rounded-lg">
            <button className="block w-full" onClick={() => selectImage(image.id)}>
              <img src={image.sourceUrl} alt={image.title} className="aspect-[4/5] w-full object-cover" />
            </button>
            <div className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-lg font-semibold">{image.title}</h3>
                  <p className="mt-1 text-sm text-white/58">
                    {image.submitted ? `${image.versions.length} version entries` : "Awaiting first generation"}
                  </p>
                </div>
                <button className="rounded-md p-2 text-white/58 hover:text-ember" onClick={() => deleteImage(image.id)}>
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-3 min-h-14 text-sm leading-6 text-white/62">{image.description}</p>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}

function ImageEditorView({
  image,
  currentVersion,
  isProcessing,
  canSubmit,
  promptDraft,
  setPromptDraft,
  editMeta,
  setEditMeta,
  updateSelectedImage,
  submitInitialGeneration,
  revisionDraft,
  setRevisionDraft,
  generationError,
  openRevision,
  openModal,
  deleteImage
}: {
  image: ImageItem;
  currentVersion: VersionItem | undefined;
  isProcessing: boolean;
  canSubmit: boolean;
  promptDraft: string;
  setPromptDraft: (value: string) => void;
  editMeta: boolean;
  setEditMeta: (value: boolean) => void;
  updateSelectedImage: (patch: Partial<ImageItem>) => void;
  submitInitialGeneration: () => void;
  revisionDraft: string;
  setRevisionDraft: (value: string) => void;
  generationError: string;
  openRevision: () => void;
  openModal: (value: "image" | "video" | "help" | "revision") => void;
  deleteImage: (id: string) => void;
}) {
  const canEditMeta = !image.submitted || editMeta;

  return (
    <div className="grid gap-4">
      <HeaderBlock
        eyebrow="Image Editor"
        title={image.title}
        copy="Inspect the uploaded still, compare generated video, and create confirmed revision versions."
      />

      <div className="grid gap-4 xl:grid-cols-2">
        <button
          className="panel overflow-hidden rounded-lg text-left"
          onClick={() => openModal("image")}
          title="Open image fullscreen"
        >
          <div className="flex items-center justify-between border-b border-white/10 p-3 text-sm">
            <span className="inline-flex items-center gap-2">
              <Eye className="h-4 w-4 text-instrument" />
              Uploaded image
            </span>
            <span className="text-white/48">Tap to inspect</span>
          </div>
          <img src={image.sourceUrl} alt={image.title} className="aspect-[9/10] w-full object-cover" />
        </button>

        <button
          className={`panel rounded-lg text-left ${isProcessing ? "processing" : ""}`}
          onClick={() => currentVersion?.videoUrl && openModal("video")}
          disabled={!currentVersion?.videoUrl}
          title={currentVersion?.videoUrl ? "Open video fullscreen" : "Video placeholder"}
        >
          <div className="flex items-center justify-between border-b border-white/10 p-3 text-sm">
            <span className="inline-flex items-center gap-2">
              <Clapperboard className="h-4 w-4 text-ember" />
              Generated video
            </span>
            <span className="text-white/48">
              {isProcessing ? "Processing" : currentVersion?.videoUrl ? "Tap to inspect" : "Not generated"}
            </span>
          </div>
          {currentVersion?.videoUrl && currentVersion.status === "ready" ? (
            <video src={currentVersion.videoUrl} muted playsInline loop className="aspect-[9/10] w-full object-cover" />
          ) : (
            <div className="grid aspect-[9/10] place-items-center bg-black/42 p-8 text-center">
              <div>
                <Film className="mx-auto mb-4 h-10 w-10 text-white/36" />
                <p className="font-semibold">{isProcessing ? "Generating a new version" : "Video will appear here"}</p>
                <p className="mt-2 text-sm leading-6 text-white/56">
                  Empty, processing, failed, and deleted states are kept distinct for the generation flow.
                </p>
              </div>
            </div>
          )}
        </button>
      </div>

      <div className="grid gap-4 xl:grid-cols-[0.92fr_1.08fr]">
        <section className="panel rounded-lg p-4">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h3 className="text-xl font-semibold">Generation setup</h3>
            {image.submitted && (
              <button
                className="inline-flex items-center gap-2 rounded-md border border-white/14 px-3 py-2 text-sm"
                onClick={() => setEditMeta(!editMeta)}
              >
                <Save className="h-4 w-4" />
                {editMeta ? "Lock fields" : "Edit title and description"}
              </button>
            )}
          </div>
          <div className="grid gap-3">
            <input
              className="input"
              value={image.title}
              disabled={!canEditMeta}
              maxLength={80}
              onChange={(event) => updateSelectedImage({ title: event.target.value })}
            />
            <textarea
              className="input min-h-24 resize-none"
              value={image.description}
              disabled={!canEditMeta}
              maxLength={500}
              onChange={(event) => updateSelectedImage({ description: event.target.value })}
            />
            <textarea
              className="input min-h-32 resize-none"
              value={image.submitted ? image.prompt : promptDraft}
              disabled={image.submitted}
              onChange={(event) => setPromptDraft(event.target.value)}
              placeholder="Describe the motion, camera behavior, atmosphere, and details to preserve."
            />
            <p className="text-sm leading-6 text-white/56">
              Optimized generation guardrails are applied server-side in the future backend and are not exposed
              in the browser. This demo keeps the user steering prompt visible and locks it after first submit.
            </p>
            <button
              disabled={!canSubmit}
              onClick={submitInitialGeneration}
              className="inline-flex w-fit items-center gap-2 rounded-md bg-ember px-4 py-3 text-sm font-bold text-black disabled:opacity-40"
            >
              <WandSparkles className="h-4 w-4" />
              Generate for {creditCost} credits
            </button>
            {generationError && <p className="text-sm text-ember">{generationError}</p>}
          </div>
        </section>

        <section className="panel rounded-lg p-4">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h3 className="text-xl font-semibold">Version history</h3>
            <button className="rounded-md border border-white/14 p-2 text-white/68" onClick={() => openModal("help")}>
              <CircleHelp className="h-4 w-4" />
            </button>
          </div>
          <div className="grid gap-3">
            {image.versions.map((version) => (
              <article key={version.id} className="rounded-lg border border-white/10 bg-black/24 p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <strong>Version {version.version}</strong>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold ${
                      version.status === "ready"
                        ? "bg-instrument/18 text-instrument"
                        : "bg-ember/18 text-ember"
                    }`}
                  >
                    {version.status.replace("_", " ")}
                  </span>
                </div>
                <p className="mt-2 text-sm leading-6 text-white/62">{version.instruction}</p>
                <p className="mt-2 text-xs text-white/42">
                  {version.creditCost} credits - {version.createdAt} {version.isCurrent ? "- current" : ""}
                </p>
              </article>
            ))}
            {image.versions.length === 0 && (
              <div className="rounded-lg border border-dashed border-white/18 p-4 text-sm text-white/54">
                Initial prompt will become version 1 after generation.
              </div>
            )}
          </div>

          <div className="mt-4 grid gap-3 border-t border-white/10 pt-4">
            <label className="text-sm font-semibold">Request revision</label>
            <textarea
              className="input min-h-28 resize-none"
              value={revisionDraft}
              disabled={!image.submitted || isProcessing}
              onChange={(event) => setRevisionDraft(event.target.value)}
              placeholder="Ask for a specific change. Sending requires confirmation and creates a new version."
            />
            <button
              className="inline-flex w-fit items-center gap-2 rounded-md border border-ember/60 px-4 py-3 text-sm font-bold text-ember disabled:opacity-40"
              disabled={!revisionDraft.trim() || !image.submitted || isProcessing}
              onClick={openRevision}
            >
              <Rocket className="h-4 w-4" />
              Review redo for {redoCost} credits
            </button>
            <button className="inline-flex w-fit items-center gap-2 text-sm text-white/48 hover:text-ember" onClick={() => deleteImage(image.id)}>
              <Trash2 className="h-4 w-4" />
              Delete image
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}

function SettingsView({
  settingsDraft,
  setSettingsDraft,
  theme,
  setTheme
}: {
  settingsDraft: { email: string; contact: string; company: string; card: string };
  setSettingsDraft: (value: { email: string; contact: string; company: string; card: string }) => void;
  theme: "dark" | "light";
  setTheme: (value: "dark" | "light") => void;
}) {
  return (
    <div className="grid gap-4">
      <HeaderBlock
        eyebrow="Settings"
        title="Prototype account controls."
        copy="These controls are intentionally local and non-billing while account creation remains invite-only."
      />
      <section className="panel grid gap-3 rounded-lg p-4 md:grid-cols-2">
        <label className="grid gap-2 text-sm text-white/64">
          Email
          <input
            className="input"
            value={settingsDraft.email}
            onChange={(event) => setSettingsDraft({ ...settingsDraft, email: event.target.value })}
          />
        </label>
        <label className="grid gap-2 text-sm text-white/64">
          Contact name
          <input
            className="input"
            value={settingsDraft.contact}
            onChange={(event) => setSettingsDraft({ ...settingsDraft, contact: event.target.value })}
          />
        </label>
        <label className="grid gap-2 text-sm text-white/64">
          Company
          <input
            className="input"
            value={settingsDraft.company}
            onChange={(event) => setSettingsDraft({ ...settingsDraft, company: event.target.value })}
          />
        </label>
        <label className="grid gap-2 text-sm text-white/64">
          Demo card
          <span className="input flex items-center gap-3">
            <CreditCard className="h-4 w-4 text-instrument" />
            <input
              className="w-full bg-transparent outline-none"
              value={settingsDraft.card}
              onChange={(event) => setSettingsDraft({ ...settingsDraft, card: event.target.value })}
            />
          </span>
        </label>
      </section>
      <section className="panel flex flex-wrap items-center justify-between gap-3 rounded-lg p-4">
        <div>
          <h3 className="text-xl font-semibold">Theme</h3>
          <p className="mt-1 text-sm text-white/58">Brand tokens stay fixed; theme changes the surrounding surface.</p>
        </div>
        <div className="flex rounded-lg border border-white/12 p-1">
          <button
            className={`inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm ${theme === "dark" ? "bg-white text-black" : ""}`}
            onClick={() => setTheme("dark")}
          >
            <Moon className="h-4 w-4" />
            Dark
          </button>
          <button
            className={`inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm ${theme === "light" ? "bg-white text-black" : ""}`}
            onClick={() => setTheme("light")}
          >
            <Sun className="h-4 w-4" />
            Light
          </button>
        </div>
      </section>
      <button className="inline-flex w-fit items-center gap-2 rounded-md border border-white/16 px-4 py-3 text-white/72">
        <LogOut className="h-4 w-4" />
        Log out of demo shell
      </button>
    </div>
  );
}

function HeaderBlock({ eyebrow, title, copy }: { eyebrow: string; title: string; copy: string }) {
  return (
    <header className="panel rounded-lg p-4">
      <p className="mb-2 text-sm font-bold uppercase tracking-[0.16em] text-instrument">{eyebrow}</p>
      <h2 className="max-w-4xl text-3xl font-semibold md:text-4xl">{title}</h2>
      <p className="mt-3 max-w-3xl leading-7 text-white/62">{copy}</p>
    </header>
  );
}

function Modal({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/82 p-4 backdrop-blur-xl">
      <button className="absolute right-5 top-5 rounded-md bg-white p-2 text-black" onClick={onClose}>
        <X className="h-5 w-5" />
      </button>
      {children}
    </div>
  );
}

function HelpContent() {
  return (
    <div className="max-w-2xl rounded-lg bg-[#111319] p-5">
      <h3 className="text-2xl font-semibold">How revision history works</h3>
      <div className="mt-4 grid gap-3 text-sm leading-6 text-white/68">
        <p>
          The first generation stores your original prompt as version 1. After that, the prompt itself stays
          locked so the starting point remains auditable.
        </p>
        <p>
          A revision request is not a casual comment. It asks the generator to make a new video using the
          original prompt plus every previous version instruction as context.
        </p>
        <p>
          Every revision requires confirmation, shows the credit cost, creates a new version, and keeps the
          previous video available in history.
        </p>
      </div>
    </div>
  );
}
