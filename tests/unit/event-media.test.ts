import { describe, expect, it } from "vitest";
import { detectMedia, inspectMedia, isVideoPoster, mediaRange, videoPosterImageUrl, IMAGE_LIMIT, VIDEO_LIMIT } from "../../src/lib/events/media";
import { posterCandidateTimes, scorePosterPixels } from "../../src/lib/events/video-poster";
import { isPosterUrl } from "../../src/lib/events/model";

const mp4 = Uint8Array.from([0, 0, 0, 24, ...Buffer.from("ftypisom"), 0, 0, 0, 0, ...Buffer.from("isommp42")]);
const webm = Uint8Array.from([0x1a, 0x45, 0xdf, 0xa3, 0x42, 0x82, 0x84, ...Buffer.from("webm"), 0]);
describe("event media", () => {
  it("detects MP4/WebM by their headers and rejects image containers and spoofed HTML", async () => {
    expect(detectMedia(mp4)).toBe("mp4"); expect(detectMedia(webm)).toBe("webm");
    expect(detectMedia(Uint8Array.from(Buffer.from("<svg onload='alert(1)'></svg>")))).toBeNull();
    const avif = mp4.slice(); avif.set(Buffer.from("avif"), 8);
    expect(detectMedia(avif)).toBeNull();
    const inspected = await inspectMedia(new File([mp4], "fake.png", { type: "image/png" }));
    expect(inspected).toMatchObject({ extension: "mp4", contentType: "video/mp4", video: true });
  });
  it("allows larger videos while enforcing the image and video limits", async () => {
    const video = new File([mp4], "poster.mp4");
    Object.defineProperty(video, "size", { value: VIDEO_LIMIT });
    expect(await inspectMedia(video)).not.toBeNull();
    const tooLarge = new File([mp4], "large.mp4");
    Object.defineProperty(tooLarge, "size", { value: VIDEO_LIMIT + 1 });
    expect(await inspectMedia(tooLarge)).toBeNull();
    const image = new File([Uint8Array.from([137, 80, 78, 71, 13, 10, 26, 10, 0, 0, 0, 0])], "poster.png");
    Object.defineProperty(image, "size", { value: IMAGE_LIMIT + 1 });
    expect(await inspectMedia(image)).toBeNull();
  });
  it("accepts local and R2 video poster URLs and identifies videos with query strings", () => {
    expect(isPosterUrl("/api/local-posters/8a5a16c2-8798-4f98-8642-6e6aa0064271.mp4")).toBe(true);
    expect(isPosterUrl("/api/event-media/8a5a16c2-8798-4f98-8642-6e6aa0064271.mp4")).toBe(true);
    expect(isPosterUrl("/assets/videos/hero_temp.webm")).toBe(true);
    expect(isPosterUrl("/api/local-posters/../../passwords.mp4")).toBe(false);
    expect(isPosterUrl("/api/event-media/../../passwords.mp4")).toBe(false);
    expect(isVideoPoster("/api/event-media/8a5a16c2-8798-4f98-8642-6e6aa0064271.mp4?download=1")).toBe(true);
    expect(isVideoPoster("/assets/images/poster.png")).toBe(false);
  });
  it("derives companion JPEG poster URLs only for uploaded video endpoints", () => {
    expect(videoPosterImageUrl("/api/event-media/8a5a16c2-8798-4f98-8642-6e6aa0064271.mp4")).toBe("/api/event-media/8a5a16c2-8798-4f98-8642-6e6aa0064271.jpg");
    expect(videoPosterImageUrl("/api/event-media/8a5a16c2-8798-4f98-8642-6e6aa0064271.webm?v=1")).toBe("/api/event-media/8a5a16c2-8798-4f98-8642-6e6aa0064271.jpg");
    expect(videoPosterImageUrl("/api/local-posters/8a5a16c2-8798-4f98-8642-6e6aa0064271.mp4")).toBe("/api/local-posters/8a5a16c2-8798-4f98-8642-6e6aa0064271.jpg");
    expect(videoPosterImageUrl("/api/event-media/8a5a16c2-8798-4f98-8642-6e6aa0064271.png")).toBeNull();
    expect(videoPosterImageUrl("/assets/videos/hero_temp.webm")).toBeNull();
    expect(videoPosterImageUrl("/api/event-media/../../passwords.mp4")).toBeNull();
  });
  it("chooses safe video seek timestamps and prefers visible frames over black or empty frames", () => {
    expect(posterCandidateTimes(12)).toEqual([1, 3, 0.25, 0]);
    expect(posterCandidateTimes(0.5)).toEqual([0.1, 0.225, 0.05, 0]);
    expect(posterCandidateTimes(NaN)).toEqual([0]);

    const transparent = new Uint8ClampedArray(16 * 4);
    const black = new Uint8ClampedArray(16 * 4);
    const brightScene = new Uint8ClampedArray(16 * 4);
    for (let i = 0; i < 16; i++) {
      black[i * 4 + 3] = 255;
      const shade = i % 2 === 0 ? 40 : 200;
      brightScene[i * 4] = shade;
      brightScene[i * 4 + 1] = shade;
      brightScene[i * 4 + 2] = shade;
      brightScene[i * 4 + 3] = 255;
    }
    expect(scorePosterPixels(transparent).score).toBe(0);
    expect(scorePosterPixels(brightScene).score).toBeGreaterThan(scorePosterPixels(black).score);
  });
});
describe("video byte ranges", () => {
  it("supports bounded, open-ended, and suffix ranges for seeking", () => {
    expect(mediaRange("bytes=0-9", 100)).toEqual({ start: 0, end: 9 });
    expect(mediaRange("bytes=90-", 100)).toEqual({ start: 90, end: 99 });
    expect(mediaRange("bytes=-10", 100)).toEqual({ start: 90, end: 99 });
    expect(mediaRange("bytes=90-999", 100)).toEqual({ start: 90, end: 99 });
  });
  it("rejects unsatisfiable, malformed, and multipart requests", () => {
    for (const range of ["bytes=100-", "bytes=20-10", "bytes=-0", "bytes=-", "bytes=0-1,4-5", "invalid", "bytes=999999999999999999999-"]) expect(mediaRange(range, 100)).toBeNull();
  });
});
