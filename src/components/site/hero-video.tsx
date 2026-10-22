"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import staticImageLoader from "@/lib/static-image-loader";

export function HeroVideo({ poster = "/assets/images/dortnal_venue_16.jpg", src = "/assets/videos/uploaded_9626afe00e48df736d796465.mp4", autoPlay = true }: { poster?: string | null; src?: string; autoPlay?: boolean }) {
  const video = useRef<HTMLVideoElement>(null);
  const manualPlayback = useRef(false);
  const userPaused = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [ready, setReady] = useState(false);
  const t = useTranslations("Interface");

  useEffect(() => {
    if (!autoPlay) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (preference.matches || connection?.saveData) return;
    const frame = window.requestAnimationFrame(() => setReady(true));
    return () => window.cancelAnimationFrame(frame);
  }, [autoPlay]);

  useEffect(() => {
    const media = video.current;
    if (!media || !ready) return;
    media.load();
    // Set the DOM properties before play() for mobile autoplay policies.
    media.defaultMuted = true;
    media.muted = true;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = true;
    const syncPlayback = () => {
      if (userPaused.current || (preference.matches && !manualPlayback.current) || !visible || document.hidden) media.pause();
      else void media.play().catch(() => { /* The visible play control remains available. */ });
    };
    syncPlayback();
    const observer = new IntersectionObserver(entries => { visible = entries[0].isIntersecting; syncPlayback(); });
    observer.observe(media);
    document.addEventListener("visibilitychange", syncPlayback);
    preference.addEventListener("change", syncPlayback);
    return () => { observer.disconnect(); document.removeEventListener("visibilitychange", syncPlayback); preference.removeEventListener("change", syncPlayback); media.pause(); };
  }, [ready]);

  function togglePlayback() {
    const media = video.current;
    if (!media) return;
    manualPlayback.current = true;
    if (!ready) { setReady(true); return; }
    if (media.paused) { userPaused.current = false; void media.play().catch(() => {}); }
    else { userPaused.current = true; media.pause(); }
  }

  return (
    <>
      <video ref={video} className="hero-video" autoPlay={autoPlay && ready} muted loop playsInline poster={poster ? staticImageLoader({ src: poster, width: 1280 }) : undefined} preload={autoPlay ? "auto" : "none"} aria-hidden="true" onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)}>
        <source src={ready ? src : undefined} type="video/mp4" />
      </video>
      <button type="button" className="video-toggle" onClick={togglePlayback} aria-label={playing ? t("pauseVideo") : t("playVideo")} title={playing ? t("pauseVideo") : t("playVideo")}>
        {playing ? <Pause size={16} strokeWidth={1.5} aria-hidden="true" /> : <Play size={16} strokeWidth={1.5} aria-hidden="true" />}
      </button>
    </>
  );
}
