"use client";

import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";

export function HeroVideo() {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const t = useTranslations("Interface");

  useEffect(() => {
    const media = video.current;
    if (!media) return;
    // Set the DOM properties before play() for mobile autoplay policies.
    media.defaultMuted = true;
    media.muted = true;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncPlayback = () => {
      if (preference.matches) media.pause();
      else void media.play().catch(() => { /* The visible play control remains available. */ });
    };
    syncPlayback();
    preference.addEventListener("change", syncPlayback);
    return () => { preference.removeEventListener("change", syncPlayback); media.pause(); };
  }, []);

  function togglePlayback() {
    const media = video.current;
    if (!media) return;
    if (media.paused) void media.play().catch(() => {});
    else media.pause();
  }

  return (
    <>
      <video ref={video} className="hero-video" muted loop playsInline poster="/assets/videos/hero-poster.jpg" preload="auto" aria-hidden="true" onPlaying={() => setPlaying(true)} onPause={() => setPlaying(false)}>
        <source src="/assets/videos/hero.mp4" type="video/mp4" />
        <source src="/assets/videos/hero_temp.webm" type="video/webm" />
      </video>
      <button type="button" className="video-toggle" onClick={togglePlayback} aria-label={playing ? t("pauseVideo") : t("playVideo")} title={playing ? t("pauseVideo") : t("playVideo")}>
        {playing ? <Pause size={16} strokeWidth={1.5} aria-hidden="true" /> : <Play size={16} strokeWidth={1.5} aria-hidden="true" />}
      </button>
    </>
  );
}
