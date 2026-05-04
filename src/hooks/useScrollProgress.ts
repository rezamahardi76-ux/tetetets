import { useEffect, useState } from 'react'

/**
 * Returns the current scroll progress through the document as a value in [0, 1].
 * Updates on scroll and resize via rAF for smoothness.
 */
export function useScrollProgress(): number {
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    let raf = 0
    let target = 0

    const compute = () => {
      const doc = document.documentElement
      const max = doc.scrollHeight - window.innerHeight
      if (max <= 0) {
        target = 0
      } else {
        target = Math.min(1, Math.max(0, window.scrollY / max))
      }
    }

    const tick = () => {
      setProgress((prev) => {
        // small lerp toward target for smoother UI updates
        const next = prev + (target - prev) * 0.18
        return Math.abs(next - target) < 0.0005 ? target : next
      })
      raf = requestAnimationFrame(tick)
    }

    compute()
    window.addEventListener('scroll', compute, { passive: true })
    window.addEventListener('resize', compute)
    raf = requestAnimationFrame(tick)

    return () => {
      window.removeEventListener('scroll', compute)
      window.removeEventListener('resize', compute)
      cancelAnimationFrame(raf)
    }
  }, [])

  return progress
}
