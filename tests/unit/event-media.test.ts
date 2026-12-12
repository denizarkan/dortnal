import { describe, expect, it } from "vitest";
import { detectMedia, inspectMedia, isVideoPoster, mediaRange, IMAGE_LIMIT, VIDEO_LIMIT } from "../../src/lib/events/media";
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
