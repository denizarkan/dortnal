"use client";

import { useEffect, useRef, type CSSProperties, type HTMLAttributes, type ReactNode } from "react";

type TextRevealProps = HTMLAttributes<HTMLElement> & {
  children: ReactNode;
  as?: "div" | "header" | "section" | "li" | "ul";
};

export function TextReveal({ children, as: Element = "div", className, ...props }: TextRevealProps) {
  const content = useRef<HTMLElement>(null);

  useEffect(() => {
    const element = content.current;
    if (!element) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    let observer: IntersectionObserver | undefined;
    let revealed = false;

    function showContent() {
      if (!element) return;
      revealed = true;
      element.dataset.reveal = "visible";
      observer?.disconnect();
    }

    function configureReveal() {
      observer?.disconnect();
      if (preference.matches || revealed || !("IntersectionObserver" in window)) {
        showContent();
        return;
      }
      if (!element) return;
      element.dataset.reveal = "pending";
      observer = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting)) showContent();
      }, { threshold: .15, rootMargin: "0px 0px -10% 0px" });
      observer.observe(element);
    }

    configureReveal();
    preference.addEventListener("change", configureReveal);
    return () => {
      observer?.disconnect();
      preference.removeEventListener("change", configureReveal);
      delete element.dataset.reveal;
    };
  }, []);

  return (
    <Element
      {...props}
      ref={(element: HTMLElement | null) => { content.current = element; }}
      className={["text-reveal", className].filter(Boolean).join(" ")}
    >
      {children}
    </Element>
  );
}

export function RevealWords({ text, delay = 0, stagger = 35 }: { text: string; delay?: number; stagger?: number }) {
  let wordIndex = 0;
  return text.split(/(\s+)/u).map((part, index) => {
    if (/^\s+$/u.test(part)) return part;
    const style = { "--reveal-delay": (delay + wordIndex++ * stagger) + "ms" } as CSSProperties;
    return (
      <span key={index} className="reveal-word-mask">
        <span className="reveal-word" style={style}>{part}</span>
      </span>
    );
  });
}
