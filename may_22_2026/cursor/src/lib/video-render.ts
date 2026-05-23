import { execFileSync } from "child_process";
import fs from "fs";
import path from "path";
import { SAMPLE_VIDEO, VIDEO_END_SECONDS } from "./constants";

export function resolvePublicPath(webPath: string): string {
  const normalized = webPath.startsWith("/") ? webPath.slice(1) : webPath;
  return path.join(process.cwd(), "public", normalized);
}

export function renderVideoFromImage(
  imageId: number,
  imageWebPath: string,
): string {
  const inputPath = resolvePublicPath(imageWebPath);
  if (!fs.existsSync(inputPath)) {
    return SAMPLE_VIDEO;
  }

  const outDir = path.join(process.cwd(), "public", "uploads", "videos");
  fs.mkdirSync(outDir, { recursive: true });
  const outputWebPath = `/uploads/videos/render-${imageId}-${Date.now()}.mp4`;
  const outputPath = resolvePublicPath(outputWebPath);

  try {
    const fps = 30;
    const frames = Math.ceil(VIDEO_END_SECONDS * fps);
    // Slow Ken Burns zoom from the user's uploaded still
    const vf = [
      "scale=1920:1080:force_original_aspect_ratio=increase",
      "crop=1920:1080",
      `zoompan=z='min(zoom+0.0012,1.35)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${frames}:s=1280x720:fps=${fps}`,
    ].join(",");

    execFileSync(
      "ffmpeg",
      [
        "-y",
        "-loop",
        "1",
        "-i",
        inputPath,
        "-vf",
        vf,
        "-t",
        String(VIDEO_END_SECONDS),
        "-c:v",
        "libx264",
        "-pix_fmt",
        "yuv420p",
        "-an",
        outputPath,
      ],
      { stdio: "pipe" },
    );

    return outputWebPath;
  } catch {
    return SAMPLE_VIDEO;
  }
}
