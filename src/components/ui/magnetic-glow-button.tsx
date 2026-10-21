"use client";

import { Slot } from "@radix-ui/react-slot";
import { useEffect, useRef, type ComponentProps, type CSSProperties, type PointerEvent } from "react";
import { cn } from "@/lib/utils";
import styles from "./magnetic-glow-button.module.css";

export type MagneticGlowButtonProps = ComponentProps<"button"> & {
  asChild?: boolean;
  glowColor?: string;
  glowSize?: number;
};

export function MagneticGlowButton({
  asChild = false, glowColor = "var(--button-glow)", glowSize = 180, className, style,
  disabled, type = "button", onPointerEnter, onPointerMove, onPointerLeave,
  onPointerCancel, onClick, ...props
}: MagneticGlowButtonProps) {
  const frame = useRef<number | null>(null);
  const position = useRef({ x: 0, y: 0 });
  const Component = asChild ? Slot : "button";

  function cancelFrame() {
    if (frame.current !== null) window.cancelAnimationFrame(frame.current);
    frame.current = null;
  }

  useEffect(() => () => {
    if (frame.current !== null) window.cancelAnimationFrame(frame.current);
  }, []);

  function trackPointer(event: PointerEvent<HTMLButtonElement>) {
    if (disabled || event.defaultPrevented || event.pointerType === "touch"
      || !window.matchMedia("(hover: hover) and (pointer: fine)").matches
      || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const element = event.currentTarget;
    const bounds = element.getBoundingClientRect();
    position.current = { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
    if (frame.current !== null) return;
    frame.current = window.requestAnimationFrame(() => {
      element.style.setProperty("--magnetic-glow-x", `${position.current.x}px`);
      element.style.setProperty("--magnetic-glow-y", `${position.current.y}px`);
      frame.current = null;
    });
  }

  return (
    <Component
      {...props}
      data-slot="magnetic-glow-button"
      type={asChild ? undefined : type}
      disabled={asChild ? undefined : disabled}
      aria-disabled={disabled || props["aria-disabled"]}
      tabIndex={asChild && disabled ? -1 : props.tabIndex}
      className={cn(styles.button, className)}
      style={{
        "--magnetic-glow-color": glowColor,
        "--magnetic-glow-size": `${glowSize}px`,
        ...style,
      } as CSSProperties}
      onPointerEnter={(event) => { onPointerEnter?.(event); trackPointer(event); }}
      onPointerMove={(event) => { onPointerMove?.(event); trackPointer(event); }}
      onPointerLeave={(event) => { cancelFrame(); onPointerLeave?.(event); }}
      onPointerCancel={(event) => { cancelFrame(); onPointerCancel?.(event); }}
      onClick={(event) => {
        if (disabled) { event.preventDefault(); return; }
        onClick?.(event);
      }}
    />
  );
}
