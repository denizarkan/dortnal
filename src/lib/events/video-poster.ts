import { IMAGE_LIMIT } from "./media";

const MAX_POSTER_DIMENSION = 1200;
const PROBE_SIZE = 32;
const LOAD_TIMEOUT_MS = 10_000;
const SEEK_TIMEOUT_MS = 4_000;

export function posterCandidateTimes(duration: number): number[] {
  if (!Number.isFinite(duration) || duration <= 0) return [0];
  const maxTime = Math.max(0, duration - 0.05);
  const clamp = (value: number) => Math.max(0, Math.min(maxTime, Number(value.toFixed(3))));
  const candidates = [
    clamp(Math.min(1, duration * 0.2)),
    clamp(Math.min(3, duration * 0.45)),
    clamp(Math.min(0.25, duration * 0.1)),
    0,
  ];
  return [...new Set(candidates)];
}

export function scorePosterPixels(pixels: Uint8ClampedArray) {
  let visible = 0;
  let sum = 0;
  let sumSquares = 0;
  const total = Math.floor(pixels.length / 4);
  if (total <= 0) return { alphaRatio: 0, meanLuma: 0, stdLuma: 0, score: 0 };

  for (let index = 0; index < pixels.length; index += 4) {
    if (pixels[index + 3] === 0) continue;
    visible++;
    const luma = pixels[index] * 0.2126 + pixels[index + 1] * 0.7152 + pixels[index + 2] * 0.0722;
    sum += luma;
    sumSquares += luma * luma;
  }

  if (visible === 0) return { alphaRatio: 0, meanLuma: 0, stdLuma: 0, score: 0 };
  const alphaRatio = visible / total;
  const meanLuma = sum / visible;
  const variance = Math.max(0, sumSquares / visible - meanLuma * meanLuma);
  const stdLuma = Math.sqrt(variance);
  const exposure = Math.min(meanLuma, 255 - meanLuma);
  return { alphaRatio, meanLuma, stdLuma, score: alphaRatio * (stdLuma + exposure * 0.35) };
}

function isClearlyVisibleFrame(metrics: ReturnType<typeof scorePosterPixels>) {
  return metrics.alphaRatio > 0.5 && metrics.meanLuma >= 20 && metrics.meanLuma <= 240 && metrics.stdLuma >= 12;
}

function waitForEvent(target: EventTarget, events: string[], timeoutMs: number): Promise<string> {
  return new Promise((resolve, reject) => {
    let settled = false;
    const finish = (callback: () => void) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      for (const name of events) target.removeEventListener(name, onSuccess);
      target.removeEventListener("error", onError);
      callback();
    };
    const onSuccess = (event: Event) => finish(() => resolve(event.type));
    const onError = () => finish(() => reject(new Error("video-error")));
    const timer = window.setTimeout(() => finish(() => reject(new Error("video-timeout"))), timeoutMs);
    for (const name of events) target.addEventListener(name, onSuccess, { once: true });
    target.addEventListener("error", onError, { once: true });
  });
}

async function seekVideo(video: HTMLVideoElement, targetTime: number) {
  if (Math.abs(video.currentTime - targetTime) < 0.001) {
    if (video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) {
      await waitForEvent(video, ["loadeddata", "canplay"], SEEK_TIMEOUT_MS);
    }
    return;
  }
  const sought = waitForEvent(video, ["seeked"], SEEK_TIMEOUT_MS);
  video.currentTime = targetTime;
  await sought;
  if (video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) {
    await waitForEvent(video, ["loadeddata", "canplay"], SEEK_TIMEOUT_MS);
  }
}

function canvasToJpeg(canvas: HTMLCanvasElement, quality: number): Promise<Blob | null> {
  return new Promise(resolve => canvas.toBlob(blob => resolve(blob), "image/jpeg", quality));
}

export async function captureVideoPoster(file: File): Promise<File | null> {
  if (typeof document === "undefined" || typeof URL === "undefined") return null;

  const objectUrl = URL.createObjectURL(file);
  const video = document.createElement("video");
  video.muted = true;
  video.playsInline = true;
  video.preload = "auto";
  video.setAttribute("muted", "");
  video.setAttribute("playsinline", "");

  try {
    const ready = waitForEvent(video, ["loadedmetadata", "loadeddata", "canplay"], LOAD_TIMEOUT_MS);
    video.src = objectUrl;
    video.load();
    await ready;

    const sourceWidth = video.videoWidth;
    const sourceHeight = video.videoHeight;
    if (!sourceWidth || !sourceHeight) return null;

    const scale = Math.min(1, MAX_POSTER_DIMENSION / Math.max(sourceWidth, sourceHeight));
    const width = Math.max(1, Math.round(sourceWidth * scale));
    const height = Math.max(1, Math.round(sourceHeight * scale));

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext("2d");
    if (!context) return null;

    const bestCanvas = document.createElement("canvas");
    bestCanvas.width = width;
    bestCanvas.height = height;
    const bestContext = bestCanvas.getContext("2d");

    const probeCanvas = document.createElement("canvas");
    probeCanvas.width = PROBE_SIZE;
    probeCanvas.height = PROBE_SIZE;
    const probeContext = probeCanvas.getContext("2d", { willReadFrequently: true });

    let bestScore = -1;
    let hasFrame = false;

    for (const time of posterCandidateTimes(video.duration)) {
      try {
        await seekVideo(video, time);
      } catch {
        continue;
      }

      context.fillStyle = "#000";
      context.fillRect(0, 0, width, height);
      context.drawImage(video, 0, 0, width, height);

      if (!probeContext || !bestContext) {
        hasFrame = true;
        break;
      }

      probeContext.clearRect(0, 0, PROBE_SIZE, PROBE_SIZE);
      probeContext.drawImage(video, 0, 0, PROBE_SIZE, PROBE_SIZE);
      const metrics = scorePosterPixels(probeContext.getImageData(0, 0, PROBE_SIZE, PROBE_SIZE).data);

      if (metrics.alphaRatio === 0) continue;

      if (isClearlyVisibleFrame(metrics)) {
        bestContext.clearRect(0, 0, width, height);
        bestContext.drawImage(canvas, 0, 0);
        hasFrame = true;
        break;
      }

      if (metrics.score > bestScore) {
        bestScore = metrics.score;
        bestContext.clearRect(0, 0, width, height);
        bestContext.drawImage(canvas, 0, 0);
        hasFrame = true;
      }
    }

    if (!hasFrame) return null;

    const output = bestContext ? bestCanvas : canvas;
    let blob = await canvasToJpeg(output, 0.86);
    if (blob && blob.size > IMAGE_LIMIT) blob = await canvasToJpeg(output, 0.72);
    if (!blob || blob.size === 0 || blob.size > IMAGE_LIMIT) return null;

    return new File([blob], "poster.jpg", { type: "image/jpeg" });
  } catch {
    return null;
  } finally {
    video.pause();
    video.removeAttribute("src");
    video.load();
    URL.revokeObjectURL(objectUrl);
  }
}
