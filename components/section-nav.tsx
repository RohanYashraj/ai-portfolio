"use client";

import { useEffect, useState } from "react";
import { cx } from "@/lib/utils";

type Item = { id: string; label: string };

// Sticky in-page index for long pages. Highlights the section currently in
// view (IntersectionObserver, no scroll listeners).
export function SectionNav({ items }: { items: Item[] }) {
  const [active, setActive] = useState(items[0]?.id);

  useEffect(() => {
    const els = items
      .map((i) => document.getElementById(i.id))
      .filter((el): el is HTMLElement => Boolean(el));
    // Active = the last section whose top has scrolled past the sticky header.
    // The observer only signals "something crossed"; we then read positions.
    const update = () => {
      let current = els[0]?.id;
      for (const el of els) {
        if (el.getBoundingClientRect().top <= 120) current = el.id;
      }
      if (current) setActive(current);
    };
    const observer = new IntersectionObserver(update, {
      rootMargin: "-100px 0px -40% 0px",
      threshold: [0, 1],
    });
    update();
    // The browser's initial jump to a #hash can land after mount without any
    // heading crossing the band, so re-check once it has settled.
    const settle = window.setTimeout(update, 300);
    window.addEventListener("hashchange", update);
    // Observe each section's heading: it crosses the band edge exactly when
    // its section becomes (or stops being) the current one.
    els.forEach((el) => observer.observe(el.firstElementChild ?? el));
    return () => {
      observer.disconnect();
      window.clearTimeout(settle);
      window.removeEventListener("hashchange", update);
    };
  }, [items]);

  return (
    <nav aria-label="On this page" className="sticky top-28">
      <p className="label mb-3">On this page</p>
      <ul className="space-y-0.5 border-l border-line">
        {items.map((item) => (
          <li key={item.id}>
            <a
              href={`#${item.id}`}
              aria-current={active === item.id ? "true" : undefined}
              className={cx(
                "-ml-px block border-l py-1.5 pl-4 text-sm transition-colors",
                active === item.id
                  ? "border-indigo font-medium text-ink"
                  : "border-transparent text-muted hover:text-ink",
              )}
            >
              {item.label}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
