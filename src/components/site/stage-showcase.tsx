"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { TextReveal, RevealWords } from "./text-reveal";

type StageEvent = { name: string; description: string; host?: string; imageSrc: string };
type Props = { eyebrow: string; heading: string; events: StageEvent[]; genres: string[]; genresHeading: string; genresLabel: string };

export function StageShowcase({ eyebrow, heading, events, genres, genresHeading, genresLabel }: Props) {
  const [activeEvent, setActiveEvent] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  useEffect(() => {
    if (events.length < 2 || isHovered || isFocused) return;
    const timer = window.setTimeout(() => {
      setActiveEvent((current) => (current + 1) % events.length);
    }, 5000);
    return () => window.clearTimeout(timer);
  }, [activeEvent, events.length, isHovered, isFocused]);

  return (
    <section className="stage-section" aria-labelledby="stage-heading">
      <div className="stage-backgrounds" aria-hidden="true">
        {events.map((event, index) => (
          <div className="stage-background" data-active={activeEvent === index} key={event.imageSrc}>
            <Image src={event.imageSrc} alt="" fill sizes="100vw" />
          </div>
        ))}
      </div>
      <div className="stage-container">
        <TextReveal as="header" className="stage-intro">
          <p className="stage-eyebrow"><RevealWords text={eyebrow} stagger={45} /></p>
          <h2 id="stage-heading"><RevealWords text={heading} delay={110} stagger={45} /></h2>
        </TextReveal>
        <ol
          className="stage-programme"
          onFocusCapture={() => setIsFocused(true)}
          onBlurCapture={(event) => {
            if (!event.currentTarget.contains(event.relatedTarget)) setIsFocused(false);
          }}
        >
          {events.map((event, index) => (
            <TextReveal as="li" className="stage-event" key={event.imageSrc}>
              <p className="stage-event-description"><RevealWords text={event.description} stagger={18} /></p>
              <h3>
                <button
                  type="button"
                  className="stage-event-trigger"
                  aria-pressed={activeEvent === index}
                  onMouseEnter={() => {
                    setIsHovered(true);
                    setActiveEvent(index);
                  }}
                  onMouseLeave={() => setIsHovered(false)}
                  onFocus={() => setActiveEvent(index)}
                  onClick={() => setActiveEvent(index)}
                >
                  {event.host && <span className="stage-event-host"><RevealWords text={event.host} delay={100} stagger={25} /> </span>}
                  <span className="stage-event-name"><RevealWords text={event.name} delay={110} stagger={45} /></span>
                </button>
              </h3>
            </TextReveal>
          ))}
        </ol>
        <div className="stage-extras">
          <TextReveal>
            <h3 className="stage-genres-heading"><RevealWords text={genresHeading} /></h3>
          </TextReveal>
          <TextReveal as="ul" className="stage-genres" aria-label={genresLabel}>
            {genres.map((genre, index) => <li key={genre}><RevealWords text={genre} delay={index * 100} /></li>)}
          </TextReveal>
        </div>
      </div>
    </section>
  );
}
