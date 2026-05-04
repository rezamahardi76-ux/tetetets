interface ParticleSpec {
  id: number
  left: number
  size: number
  duration: number
  delay: number
  opacity: number
  driftX: number
  color: string
}

function generateParticles(count: number): ParticleSpec[] {
  return Array.from({ length: count }).map((_, i) => {
    const left = Math.random() * 100
    const size = 1 + Math.random() * 2.5
    const duration = 18 + Math.random() * 22
    const delay = -Math.random() * duration
    const opacity = 0.25 + Math.random() * 0.5
    const driftX = (Math.random() - 0.5) * 80
    const tint = Math.random()
    const color =
      tint < 0.4
        ? 'rgba(255,255,255,0.9)'
        : tint < 0.75
          ? 'rgba(200,184,255,0.85)'
          : 'rgba(255,209,244,0.85)'
    return { id: i, left, size, duration, delay, opacity, driftX, color }
  })
}

// Generate once at module load so component renders are pure.
const DEFAULT_PARTICLES = generateParticles(36)

interface ParticlesProps {
  count?: number
}

/**
 * Floating cosmic dust particles that drift slowly upward.
 * Pure CSS-driven for cheap, smooth motion.
 */
export function Particles({ count }: ParticlesProps) {
  const particles =
    count == null || count === DEFAULT_PARTICLES.length
      ? DEFAULT_PARTICLES
      : DEFAULT_PARTICLES.slice(0, Math.max(0, count))

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[5] overflow-hidden"
    >
      {particles.map((p) => (
        <span
          key={p.id}
          className="absolute bottom-[-10vh] block rounded-full"
          style={{
            left: `${p.left}%`,
            width: `${p.size}px`,
            height: `${p.size}px`,
            background: p.color,
            boxShadow: `0 0 ${p.size * 4}px ${p.color}`,
            animation: `drift ${p.duration}s linear infinite`,
            animationDelay: `${p.delay}s`,
            // CSS custom properties consumed by the `drift` keyframes
            ['--drift-opacity' as string]: String(p.opacity),
            ['--drift-x' as string]: `${p.driftX}px`,
            ['--drift-y' as string]: `-120vh`,
          }}
        />
      ))}
    </div>
  )
}
