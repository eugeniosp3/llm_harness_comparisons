export type Project = {
  id: string;
  title: string;
  category: string;
  icon: string;
  description: string;
  createdAt: string;
};

export type ImageDraft = {
  id: string;
  projectId: string;
  title: string;
  description: string;
  sourceUrl: string;
  status: "empty" | "generating" | "ready" | "error";
  createdAt: string;
  updatedAt: string;
};

export type Version = {
  id: string;
  imageId: string;
  label: string;
  prompt: string;
  createdAt: string;
  status: "submitted" | "generating" | "ready" | "error";
};
