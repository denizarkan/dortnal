"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { getImageProps } from "next/image";

export function HeroVideo({
  poster = "/assets/images/dortnal_venue_16.jpg",
  src = "/assets/videos/uploaded_9626afe00e48df736d796465.mp4",
  mobileSrc,
  autoPlay = true,
}: {
  poster?: string | null;
  src?: string;
  mobileSrc?: string;
  autoPlay?: boolean;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const manualPlayback = useRef(false);
  const userPaused = useRef(false);
  const [playing, setPlaying] = useState(false);
  const [activeSource, setActiveSource] = useState<string>();
  const t = useTranslations("Interface");

  useEffect(() => {
    const media = video.current;
    if (!media || !autoPlay || activeSource) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || preference.matches || connection?.saveData) return;
      setActiveSource(mobileSrc && window.matchMedia("(max-width: 640px)").matches ? mobileSrc : src);
    });
    observer.observe(media);
    return () => observer.disconnect();
  }, [autoPlay, activeSource, src, mobileSrc]);

  useEffect(() => {
    const media = video.current;
    if (!media || !activeSource) return;
    // Set the DOM properties before play() for mobile autoplay policies.
    media.defaultMuted = true;
    media.muted = true;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    const syncPlayback = () => {
      if (userPaused.current || (preference.matches && !manualPlayback.current) || !visible || document.hidden) media.pause();
      else void media.play().catch(() => { /* The visible play control remains available. */ });
    };
    const observer = new IntersectionObserver(entries => { visible = entries[0].isIntersecting; syncPlayback(); });
    observer.observe(media);
    document.addEventListener("visibilitychange", syncPlayback);
    preference.addEventListener("change", syncPlayback);
    return () => { observer.disconnect(); document.removeEventListener("visibilitychange", syncPlayback); preference.removeEventListener("change", syncPlayback); media.pause(); };
  }, [activeSource]);

  function togglePlayback() {
    const media = video.current;
    if (!media) return;
    manualPlayback.current = true;
    if (!activeSource) {
      setActiveSource(mobileSrc && window.matchMedia("(max-width: 640px)").matches ? mobileSrc : src);
      return;
    }
    if (media.paused) { userPaused.current = false; void media.play().catch(() => {}); }
    else { userPaused.current = true; media.pause(); }
  }

  return (
    <>
      <video ref={video} className="hero-video" src={activeSource} muted loop playsInline
        poster={poster ? (poster.startsWith("/assets/") ? getImageProps({ src: poster, alt: "", width: 1280, height: 720 }).props.src : poster) : undefined}
        preload="none" aria-hidden="true" onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)} />
      <button type="button" className="video-toggle" onClick={togglePlayback} aria-label={playing ? t("pauseVideo") : t("playVideo")} title={playing ? t("pauseVideo") : t("playVideo")}>
        {playing ? <Pause size={16} strokeWidth={1.5} aria-hidden="true" /> : <Play size={16} strokeWidth={1.5} aria-hidden="true" />}
      </button>
    </>
  );
}
