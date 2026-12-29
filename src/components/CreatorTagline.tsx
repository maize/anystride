"use client";

import { useEffect, useRef } from "react";

export function CreatorTagline() {
  const ref = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const root = ref.current;
    if (!root || window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window) || root.getBoundingClientRect().top < window.innerHeight) return;
    const words = [...root.querySelectorAll<HTMLElement>("[data-word]")];
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const word = entry.target as HTMLElement;
        word.style.opacity = "1";
        observer.unobserve(word);
      }
    }, { rootMargin: "0px 0px -12% 0px" });
    words.forEach((word, index) => {
      word.style.opacity = "0.35";
      word.style.transitionDelay = `${index * 45}ms`;
      observer.observe(word);
    });
    return () => {
      observer.disconnect();
      words.forEach((word) => {
        word.style.removeProperty("opacity");
        word.style.removeProperty("transition-delay");
      });
    };
  }, []);

  const lines = ["One link for your audience.", "A training home for your runners."];
  return <p ref={ref} className="max-w-3xl text-4xl font-semibold tracking-tighter sm:text-5xl lg:text-6xl">
    {lines.map((line) => <span key={line} className="block">{line.split(" ").map((word, index) => <span key={index}><span data-word className="inline-block transition-opacity duration-700 ease-stride">{word}</span>{index < line.split(" ").length - 1 ? " " : ""}</span>)}</span>)}
  </p>;
}
