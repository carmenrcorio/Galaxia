"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { HOMEPAGE_FAQ_ITEMS } from "../../lib/faq-copy";

function faqAnswerNode(index: number, answer: string): ReactNode {
  if (index === 0) {
    const parts = answer.split("often just a year.");
    if (parts.length === 2) {
      return (
        <>
          {parts[0]}
          often just a <em>year</em>.{parts[1]}
        </>
      );
    }
  }
  return answer;
}

const FAQS = HOMEPAGE_FAQ_ITEMS.map((item, index) => ({
  q: item.question,
  a: faqAnswerNode(index, item.answer),
}));

export function FaqSection() {
  const [openSet, setOpenSet] = useState<Set<number>>(new Set());
  // The scroll-reveal `in` class is normally added imperatively by the
  // page-wide RevealObserver (`classList.add("in")`). That works for static
  // sections, but these FAQ rows re-render on every open/close: React rebuilds
  // each row's `className` from the values below and, because it doesn't know
  // about the imperatively-added `in`, wipes it: reverting the row to
  // `.reveal`'s `opacity:0; translateY(26px)` and making the whole item vanish
  // on click. Owning reveal state in React keeps `in` on re-render.
  const [revealedSet, setRevealedSet] = useState<Set<number>>(new Set());
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) {
      setRevealedSet(new Set(FAQS.map((_, i) => i)));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idx = Number((entry.target as HTMLElement).dataset.index);
            setRevealedSet((prev) => {
              if (prev.has(idx)) return prev;
              const next = new Set(prev);
              next.add(idx);
              return next;
            });
            io.unobserve(entry.target);
          }
        }
      },
      // Matches reveal-observer.tsx: fire well before the row enters the
      // viewport so the fast fade is done by the time it's readable.
      { threshold: 0, rootMargin: "0px 0px 25% 0px" },
    );
    itemRefs.current.forEach((el) => el && io.observe(el));
    return () => io.disconnect();
  }, []);

  function toggle(i: number) {
    setOpenSet((prev) => {
      const next = new Set(prev);
      if (next.has(i)) next.delete(i);
      else next.add(i);
      return next;
    });
  }

  return (
    <section className="container" id="faq">
      <div className="faq-wrap">
        <div className="faq-head reveal">
          <span className="eyebrow" style={{ justifyContent: "center" }}>
            Questions
          </span>
          <h2 style={{ marginTop: 16 }}>Good to know.</h2>
        </div>
        <div>
          {FAQS.map((item, i) => {
            const open = openSet.has(i);
            const inView = revealedSet.has(i);
            return (
              <div
                key={item.q}
                ref={(el) => {
                  itemRefs.current[i] = el;
                }}
                data-index={i}
                className={`faq-item reveal${inView ? " in" : ""}${open ? " open" : ""}`}
              >
                <button type="button" className="faq-q" onClick={() => toggle(i)} aria-expanded={open}>
                  {item.q}
                  <span className="pm">+</span>
                </button>
                <div className="faq-a">
                  <p>{item.a}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}