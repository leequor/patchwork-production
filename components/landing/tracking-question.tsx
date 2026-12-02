"use client";

import { useEffect, useRef, type MouseEvent, type ReactNode } from "react";

export function TrackingQuestion({ question, children }: { question: string; children: ReactNode }) {
  const animation = useRef<Animation | null>(null);
  const targetOpen = useRef(false);

  useEffect(() => () => animation.current?.cancel(), []);

  function toggle(event: MouseEvent<HTMLElement>) {
    event.preventDefault();
    const summary = event.currentTarget;
    const details = summary.parentElement as HTMLDetailsElement;
    const opening = animation.current ? !targetOpen.current : !details.open;
    const from = details.getBoundingClientRect().height;
    animation.current?.cancel();
    animation.current = null;
    targetOpen.current = opening;
    details.removeAttribute("data-closing");

    if (event.detail === 0 || matchMedia("(prefers-reduced-motion: reduce)").matches) {
      details.open = opening;
      return;
    }

    // Keep native content rendered until its closing animation finishes.
    details.open = true;
    details.toggleAttribute("data-closing", !opening);
    const to = opening ? details.offsetHeight : summary.offsetHeight;
    const style = getComputedStyle(details);
    const duration = style.getPropertyValue("--duration-base").trim();
    const motion = details.animate(
      { height: [`${from}px`, `${to}px`] },
      {
        duration: parseFloat(duration) * (duration.endsWith("ms") ? 1 : 1000),
        easing: style.getPropertyValue("--ease-out").trim(),
      },
    );
    animation.current = motion;
    motion.onfinish = () => {
      if (animation.current !== motion) return;
      details.open = opening;
      details.removeAttribute("data-closing");
      animation.current = null;
    };
  }

  return (
    <details>
      <summary onClick={toggle}>{question}</summary>
      <div className="question-answer"><p>{children}</p></div>
    </details>
  );
}
