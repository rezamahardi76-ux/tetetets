import { useEffect, useRef, useState } from "react";

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  /** Delay in ms before the in-view class is applied. */
  delay?: number;
  /** Use the masked line variant (text rises from below). */
  variant?: "blur" | "mask";
}

/**
 * Lightweight scroll-triggered reveal. Adds an `.in` class to the wrapper when
 * the element first enters the viewport. CSS does the actual transition.
 */
export function Reveal({
  children,
  className = "",
  delay = 0,
  variant = "blur",
}: RevealProps): React.ReactElement {
  const ref = useRef<HTMLDivElement | null>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      const t = window.setTimeout(() => setInView(true), 0);
      return () => window.clearTimeout(t);
    }
    let timer = 0;
    const obs = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            timer = window.setTimeout(() => setInView(true), delay);
            obs.disconnect();
            return;
          }
        }
      },
      { threshold: 0.18, rootMargin: "0px 0px -10% 0px" },
    );
    obs.observe(el);
    return () => {
      obs.disconnect();
      if (timer) window.clearTimeout(timer);
    };
  }, [delay]);

  const baseClass = variant === "mask" ? "mask-up" : "reveal";
  const finalClass = `${baseClass}${inView ? " in" : ""} ${className}`.trim();

  if (variant === "mask") {
    return (
      <span ref={ref as never} className={finalClass}>
        <span>{children}</span>
      </span>
    );
  }

  return (
    <div ref={ref} className={finalClass}>
      {children}
    </div>
  );
}
