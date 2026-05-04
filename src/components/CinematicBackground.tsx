import { useEffect, useRef } from 'react'

interface CinematicBackgroundProps {
  /** Scroll progress in [0, 1]. */
  progress: number
}

/**
 * Two synchronized space videos:
 *  - Video 1 (idle): autoplaying ambient loop visible at the very top of the page.
 *  - Video 2 (scrub): scroll-controlled cinematic progression, faded in once the user starts scrolling.
 *
 * The transition between them is seamless because both videos share the same first frame.
 */
export function CinematicBackground({ progress }: CinematicBackgroundProps) {
  const idleRef = useRef<HTMLVideoElement | null>(null)
  const scrubRef = useRef<HTMLVideoElement | null>(null)
  const targetTimeRef = useRef(0)

  // Smoothly drive the scroll-scrubbed video's currentTime toward the target.
  useEffect(() => {
    const video = scrubRef.current
    if (!video) return

    let raf = 0
    let cancelled = false

    const onMeta = () => {
      // initialize at first frame
      try {
        video.currentTime = 0
      } catch {
        // ignore
      }
    }

    if (video.readyState >= 1) {
      onMeta()
    } else {
      video.addEventListener('loadedmetadata', onMeta, { once: true })
    }

    const tick = () => {
      if (cancelled) return
      const duration = video.duration
      if (Number.isFinite(duration) && duration > 0) {
        const target = targetTimeRef.current * duration
        const current = video.currentTime
        // lerp toward target for cinematic smoothness
        const next = current + (target - current) * 0.12
        if (Math.abs(next - current) > 0.001) {
          try {
            video.currentTime = next
          } catch {
            // some browsers throw if seeking before metadata
          }
        }
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)

    return () => {
      cancelled = true
      cancelAnimationFrame(raf)
      video.removeEventListener('loadedmetadata', onMeta)
    }
  }, [])

  // Update target time whenever scroll progress changes.
  useEffect(() => {
    targetTimeRef.current = progress
  }, [progress])

  // Crossfade: idle is fully visible at progress 0 and fades out by progress 0.04.
  // Scrub takes over from there.
  const fade = Math.min(1, progress / 0.04)
  const idleOpacity = 1 - fade
  const scrubOpacity = fade

  // Subtle parallax push on the entire video layer for added depth as user scrolls.
  const parallax = `translate3d(0, ${-progress * 4}vh, 0) scale(${1 + progress * 0.04})`

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#04050b]"
    >
      {/* Video layer */}
      <div
        className="absolute inset-0 will-change-transform"
        style={{ transform: parallax }}
      >
        <video
          ref={idleRef}
          className="absolute inset-0 h-full w-full object-cover"
          src="/videos/hero-idle.mp4"
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          style={{ opacity: idleOpacity, transition: 'opacity 600ms ease-out' }}
        />
        <video
          ref={scrubRef}
          className="absolute inset-0 h-full w-full object-cover"
          src="/videos/hero-scroll.mp4"
          muted
          playsInline
          preload="auto"
          style={{ opacity: scrubOpacity, transition: 'opacity 600ms ease-out' }}
        />
      </div>

      {/* Atmospheric nebula glow layer (cyan/magenta diffusion) */}
      <div className="absolute inset-0">
        <div
          className="absolute -left-[15%] top-[10%] h-[55vh] w-[55vh] rounded-full blur-[120px] opacity-30 pulse-glow"
          style={{
            background:
              'radial-gradient(closest-side, rgba(77,217,255,0.55), rgba(77,217,255,0))',
          }}
        />
        <div
          className="absolute -right-[10%] top-[35%] h-[60vh] w-[60vh] rounded-full blur-[140px] opacity-30 pulse-glow"
          style={{
            background:
              'radial-gradient(closest-side, rgba(255,77,210,0.45), rgba(255,77,210,0))',
            animationDelay: '2.5s',
          }}
        />
        <div
          className="absolute left-[30%] bottom-[-10%] h-[50vh] w-[50vh] rounded-full blur-[140px] opacity-25 pulse-glow"
          style={{
            background:
              'radial-gradient(closest-side, rgba(255,184,107,0.35), rgba(255,184,107,0))',
            animationDelay: '4s',
          }}
        />
      </div>

      {/* Vertical cinematic gradient overlay */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(180deg, rgba(4,5,11,0.35) 0%, rgba(4,5,11,0.15) 50%, rgba(4,5,11,0.55) 100%)',
        }}
      />

      {/* Radial vignette — darker corners (~65% at edges), soft center visibility */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(120% 80% at 50% 50%, rgba(4,5,11,0) 30%, rgba(4,5,11,0.18) 55%, rgba(4,5,11,0.55) 80%, rgba(4,5,11,0.85) 100%)',
        }}
      />

      {/* Subtle film grain via SVG noise */}
      <div
        className="absolute inset-0 opacity-[0.06] mix-blend-overlay"
        style={{
          backgroundImage:
            'url("data:image/svg+xml;utf8,<svg xmlns=\'http://www.w3.org/2000/svg\' width=\'160\' height=\'160\'><filter id=\'n\'><feTurbulence type=\'fractalNoise\' baseFrequency=\'0.9\' numOctaves=\'2\' stitchTiles=\'stitch\'/><feColorMatrix values=\'0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.5 0\'/></filter><rect width=\'100%\' height=\'100%\' filter=\'url(%23n)\'/></svg>")',
        }}
      />
    </div>
  )
}
