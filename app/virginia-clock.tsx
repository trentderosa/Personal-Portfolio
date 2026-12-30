"use client";

import { useEffect, useState } from "react";

export default function VirginiaClock() {
  const [time, setTime] = useState("");

  useEffect(() => {
    const formatter = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/New_York",
      hour: "numeric",
      minute: "2-digit",
      second: "2-digit",
      hour12: true,
    });
    const tick = () => setTime(formatter.format(new Date()));
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <span className="col-span-2 row-start-2 min-h-4 font-mono text-xs tracking-wide sm:col-span-1 sm:row-auto">
      {time && `VIRGINIA · ${time} ET`}
    </span>
  );
}
