"use client";

import { useCallback, useEffect, useRef, type PointerEvent, type ReactNode } from "react";
import type { EventType } from "@/i18n/event-catalog";
import styles from "./upcoming-events.module.css";

const lightProperties = [
  "--ticket-light-x", "--ticket-light-y", "--ticket-shift-x",
  "--ticket-shift-y", "--ticket-sheen-angle", "--ticket-glare",
  "--foil-x", "--foil-y", "--foil-counter-x", "--foil-counter-y",
  "--foil-grain-x", "--foil-grain-y", "--foil-spectrum-angle",
  "--foil-prism-angle", "--foil-beam-angle", "--foil-glint",
  "--foil-tilt-x", "--foil-tilt-y",
];

export function EventTicket({ eventType, children }: { eventType: EventType; children: ReactNode }) {
  const hasLayeredFoil = eventType === "filmTherapy" || eventType === "special"
    || eventType === "karaoke" || eventType === "longTable" || eventType === "longNights"
    || eventType === "liveMusic";
  const ticket = useRef<HTMLDivElement>(null);
  const frame = useRef<number | null>(null);
  const canTrack = useRef(false);
  const pointer = useRef({ x: 50, y: 50 });

  const resetLight = useCallback(() => {
    if (frame.current !== null) window.cancelAnimationFrame(frame.current);
    frame.current = null;
    for (const property of lightProperties) ticket.current?.style.removeProperty(property);
  }, []);

  useEffect(() => {
    const preference = window.matchMedia("(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)");
    const updatePreference = () => {
      canTrack.current = preference.matches;
      if (!preference.matches) resetLight();
    };
    updatePreference();
    preference.addEventListener("change", updatePreference);
    return () => {
      preference.removeEventListener("change", updatePreference);
      resetLight();
    };
  }, [resetLight]);

  function trackLight(event: PointerEvent<HTMLDivElement>) {
    if (!canTrack.current || event.pointerType === "touch") return;
    const element = event.currentTarget;
    const bounds = element.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    pointer.current = {
      x: Math.min(100, Math.max(0, (event.clientX - bounds.left) / bounds.width * 100)),
      y: Math.min(100, Math.max(0, (event.clientY - bounds.top) / bounds.height * 100)),
    };
    if (frame.current !== null) return;
    frame.current = window.requestAnimationFrame(() => {
      frame.current = null;
      const { x, y } = pointer.current;
      element.style.setProperty("--ticket-light-x", `${x}%`);
      element.style.setProperty("--ticket-light-y", `${y}%`);
      element.style.setProperty("--ticket-shift-x", `${100 - x}%`);
      element.style.setProperty("--ticket-shift-y", `${100 - y}%`);
      element.style.setProperty("--ticket-sheen-angle", `${115 + (x - 50) * .35 + (y - 50) * .2}deg`);
      element.style.setProperty("--ticket-glare", ".65");
      if (hasLayeredFoil) {
        // Different directions and scales give the foil depth as the light moves.
        element.style.setProperty("--foil-x", `${80 - x * .6}%`);
        element.style.setProperty("--foil-y", `${80 - y * .6}%`);
        element.style.setProperty("--foil-counter-x", `${20 + x * .6}%`);
        element.style.setProperty("--foil-counter-y", `${20 + y * .6}%`);
        element.style.setProperty("--foil-grain-x", `${x * .18}px`);
        element.style.setProperty("--foil-grain-y", `${y * .12}px`);
        element.style.setProperty("--foil-spectrum-angle", `${125 + (x - 50) * .55 - (y - 50) * .3}deg`);
        element.style.setProperty("--foil-prism-angle", `${180 + (x - 50) * 1.4 + (y - 50) * .7}deg`);
        element.style.setProperty("--foil-beam-angle", `${105 + (x - 50) * .2 + (y - 50) * .4}deg`);
        element.style.setProperty("--foil-glint", ".7");
        element.style.setProperty("--foil-tilt-x", `${(50 - y) * .045}deg`);
        element.style.setProperty("--foil-tilt-y", `${(x - 50) * .055}deg`);
      }
    });
  }

  return <div
    ref={ticket}
    className={styles.schedule}
    data-event-type={eventType}
    data-foil={hasLayeredFoil ? "layered" : undefined}
    onPointerEnter={trackLight}
    onPointerMove={trackLight}
    onPointerLeave={resetLight}
    onPointerCancel={resetLight}
  >{children}</div>;
}
