"use client";

import { useEffect, useState } from "react";

const fmt = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Kolkata",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

// Live clock for India Standard Time. Renders a neutral placeholder on the
// server so the first client render matches, then ticks every 15 seconds.
export function LocalTime({ className = "" }: { className?: string }) {
  const [now, setNow] = useState<string | null>(null);

  useEffect(() => {
    const tick = () => setNow(fmt.format(new Date()));
    tick();
    const id = window.setInterval(tick, 15_000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <span className={`tnum ${className}`}>
      <time aria-label={now ? `Local time ${now} IST` : undefined}>{now ?? "--:--"}</time> IST
    </span>
  );
}
