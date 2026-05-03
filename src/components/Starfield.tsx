import { useEffect, useRef } from "react";

interface Star {
  x: number;
  y: number;
  z: number; // depth, used for parallax
  r: number; // radius
  baseAlpha: number;
  twinkleSpeed: number;
  twinklePhase: number;
}

interface ShootingStar {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
}

/**
 * Animated starfield background with parallax twinkle and occasional
 * shooting stars. Pure canvas, respects prefers-reduced-motion.
 */
export function Starfield(): React.ReactElement {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pointerRef = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const stars: Star[] = [];
    const shooters: ShootingStar[] = [];

    function resize(): void {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      if (!canvas || !ctx) return;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seedStars();
    }

    function seedStars(): void {
      stars.length = 0;
      const density = Math.min(width * height * 0.00018, 420);
      for (let i = 0; i < density; i++) {
        stars.push({
          x: Math.random() * width,
          y: Math.random() * height,
          z: Math.random() * 0.85 + 0.15,
          r: Math.random() * 1.4 + 0.2,
          baseAlpha: Math.random() * 0.5 + 0.3,
          twinkleSpeed: Math.random() * 0.002 + 0.0008,
          twinklePhase: Math.random() * Math.PI * 2,
        });
      }
    }

    function spawnShooter(): void {
      const startX = Math.random() * width * 0.8;
      const startY = Math.random() * height * 0.5;
      const angle = Math.PI * 0.18 + Math.random() * 0.1;
      const speed = 8 + Math.random() * 4;
      shooters.push({
        x: startX,
        y: startY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0,
        maxLife: 60 + Math.random() * 30,
      });
    }

    let last = performance.now();
    let shooterTimer = 0;
    let raf = 0;
    function frame(now: number): void {
      const dt = now - last;
      last = now;
      shooterTimer += dt;
      if (!reduceMotion && shooterTimer > 4500 + Math.random() * 5500) {
        shooterTimer = 0;
        spawnShooter();
      }

      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);

      // Subtle radial vignette aurora.
      const grad = ctx.createRadialGradient(
        width / 2,
        height / 2,
        0,
        width / 2,
        height / 2,
        Math.max(width, height) * 0.7,
      );
      grad.addColorStop(0, "rgba(124, 77, 255, 0.08)");
      grad.addColorStop(0.6, "rgba(25, 245, 255, 0.04)");
      grad.addColorStop(1, "rgba(3, 3, 10, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      const px = pointerRef.current.x - width / 2;
      const py = pointerRef.current.y - height / 2;

      for (const s of stars) {
        s.twinklePhase += s.twinkleSpeed * dt;
        const tw = (Math.sin(s.twinklePhase) + 1) / 2;
        const a = s.baseAlpha * (0.5 + tw * 0.5);
        const offsetX = (px / width) * 12 * (1 - s.z);
        const offsetY = (py / height) * 12 * (1 - s.z);
        const x = s.x + offsetX;
        const y = s.y + offsetY;
        const r = s.r * (0.7 + tw * 0.5);

        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        const hue = 220 + Math.sin(s.twinklePhase * 0.4) * 40;
        ctx.fillStyle = `hsla(${hue}, 90%, 85%, ${a})`;
        ctx.shadowBlur = r * 6;
        ctx.shadowColor = `hsla(${hue}, 90%, 80%, ${a * 0.6})`;
        ctx.fill();
      }
      ctx.shadowBlur = 0;

      // Shooting stars.
      for (let i = shooters.length - 1; i >= 0; i--) {
        const s = shooters[i];
        s.x += s.vx;
        s.y += s.vy;
        s.life += 1;
        const t = s.life / s.maxLife;
        if (t > 1 || s.x > width + 200 || s.y > height + 200) {
          shooters.splice(i, 1);
          continue;
        }
        const tailLen = 110 * (1 - t * 0.5);
        const grad2 = ctx.createLinearGradient(
          s.x,
          s.y,
          s.x - s.vx * tailLen * 0.04,
          s.y - s.vy * tailLen * 0.04,
        );
        grad2.addColorStop(0, `rgba(255,255,255,${0.95 * (1 - t)})`);
        grad2.addColorStop(0.4, `rgba(124,77,255,${0.7 * (1 - t)})`);
        grad2.addColorStop(1, "rgba(124,77,255,0)");
        ctx.strokeStyle = grad2;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(
          s.x - s.vx * tailLen * 0.04,
          s.y - s.vy * tailLen * 0.04,
        );
        ctx.stroke();
      }

      raf = requestAnimationFrame(frame);
    }

    function handlePointer(e: PointerEvent): void {
      pointerRef.current.x = e.clientX;
      pointerRef.current.y = e.clientY;
    }

    resize();
    raf = requestAnimationFrame(frame);
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", handlePointer);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", handlePointer);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 h-full w-full"
    />
  );
}
