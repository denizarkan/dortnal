"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import styles from "./site-shell.module.css";

export function OpeningHoursPopover({ label, children }: { label: string; children: ReactNode }) {
  const id = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);

  function positionPanel() {
    if (!trigger.current || !panel.current) return;
    const { left, top, bottom } = trigger.current.getBoundingClientRect();
    if (panel.current.matches(":popover-open") && (bottom < 64 || top >= window.innerHeight)) {
      panel.current.hidePopover();
      return;
    }
    panel.current.style.setProperty("--hours-anchor-left", `${left}px`);
    panel.current.style.setProperty("--hours-anchor-bottom", `${window.innerHeight - top}px`);
    panel.current.style.setProperty("--hours-available-height", `${Math.max(0, top - 80)}px`);
  }

  function prepareToOpen() {
    const button = trigger.current;
    if (!button || panel.current?.matches(":popover-open")) return;
    if (button.getBoundingClientRect().top < Math.min(380, window.innerHeight - 64)) {
      button.scrollIntoView({ block: "end", behavior: "instant" });
    }
    positionPanel();
  }

  useEffect(() => {
    if (!open) return;
    window.addEventListener("resize", positionPanel);
    window.addEventListener("scroll", positionPanel, { passive: true });
    return () => {
      window.removeEventListener("resize", positionPanel);
      window.removeEventListener("scroll", positionPanel);
    };
  }, [open]);

  return (
    <>
      <button id={`${id}-trigger`} ref={trigger} className={styles.footerHoursTrigger} type="button"
        popoverTarget={id} onClick={prepareToOpen}>{label}</button>
      <div id={id} ref={panel} className={styles.footerHoursPopover} popover="auto"
        role="region" aria-labelledby={`${id}-trigger`} onToggle={event => setOpen(event.newState === "open")}>
        <div className={styles.footerHours}>{children}</div>
      </div>
    </>
  );
}
