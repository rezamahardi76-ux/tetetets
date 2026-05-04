import { CinematicBackground } from './components/CinematicBackground'
import { CinematicFooter } from './components/CinematicFooter'
import { Hero } from './components/Hero'
import { Navbar } from './components/Navbar'
import { Particles } from './components/Particles'
import { ScrollProgressRail } from './components/ScrollProgressRail'
import { StorytellingMoments } from './components/StorytellingMoments'
import { useScrollProgress } from './hooks/useScrollProgress'

function App() {
  const progress = useScrollProgress()

  return (
    <>
      <CinematicBackground progress={progress} />
      <Particles count={32} />
      <StorytellingMoments progress={progress} />
      <ScrollProgressRail progress={progress} />

      <Navbar />

      <main className="relative z-10">
        <Hero progress={progress} />

        {/* Tall scroll runway: gives ~4 viewport heights for the scroll-scrubbed
            video to play smoothly between hero and the closing scene. */}
        <div
          aria-hidden="true"
          className="pointer-events-none h-[400svh] w-full"
        />

        <CinematicFooter />
      </main>
    </>
  )
}

export default App
