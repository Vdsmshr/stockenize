import { useState } from 'react'
import { motion, useReducedMotion } from 'framer-motion'
import { Link, Navigate, useNavigate } from 'react-router-dom'
import { screenBrandImages } from '../data/brandLogo'
import { DemoPage } from '../components/layout/DemoPage'
import { Button } from '../components/ui'
import { useAuth } from '../hooks/useAuth'
import { complete, hasCompleted, introKey } from '../utils/onboarding'

const slides = [
  { title: 'Discover Indonesian stocks', body: 'Explore listed companies, compare prices, and find opportunities that interest you.', image: 'investment' },
  { title: 'Invest in fractions', body: 'Choose an amount that fits your budget and practice investing in part of a share.', image: 'fractions' },
  { title: 'Secure and transparent records', body: 'Track your portfolio and verify eligible token allocations on a test blockchain.', image: 'security' },
]

export function WelcomeScreen() {
  const [index, setIndex] = useState(0)
  const reduced = useReducedMotion()
  const navigate = useNavigate()
  const { session } = useAuth()
  const slide = slides[index]
  const last = index === slides.length - 1
  if (session) return <Navigate to="/" replace />
  if (hasCompleted(introKey)) return <Navigate to="/login" replace />

  function move(delta: number) {
    setIndex(value => Math.max(0, Math.min(slides.length - 1, value + delta)))
  }

  function finish(path: string) {
    complete(introKey)
    navigate(path, { replace: true })
  }

  return <DemoPage title="Welcome" centered>
    <section className="flex flex-col items-center gap-space-md text-center" aria-label="Stockenize introduction"
      onKeyDown={event => {
        if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
          event.preventDefault()
          move(event.key === 'ArrowLeft' ? -1 : 1)
        }
      }}>
      <div className="flex w-full items-center justify-between gap-space-sm">
        <img {...screenBrandImages.login} width={1608} height={520} className="h-auto w-32" />
        <Button variant="ghost" onClick={() => finish('/login')}>Skip</Button>
      </div>
      <motion.div key={index} initial={reduced ? false : { opacity: 0, x: 8 }} animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.16 }} drag="x" dragConstraints={{ left: 0, right: 0 }}
        dragElastic={reduced ? 0 : 0.1} onDragEnd={(_, info) => { if (Math.abs(info.offset.x) > 45) move(info.offset.x < 0 ? 1 : -1) }}
        className="w-full touch-pan-y" aria-live="polite">
        <img src={`/onboarding/${slide.image}.svg`} width={320} height={220} alt="" draggable={false}
          className="mx-auto aspect-[16/11] w-full max-w-72 object-contain" />
        <h1 className="mt-space-lg text-headline-lg-mobile font-bold">{slide.title}</h1>
        <p className="mx-auto mt-space-sm min-h-[3lh] max-w-80 text-body-md text-on-surface-variant">{slide.body}</p>
      </motion.div>
      <div className="flex" aria-label="Introduction slides">
        {slides.map(item => <button key={item.image} type="button" aria-label={item.title} aria-current={item === slide ? 'step' : undefined}
          onClick={() => setIndex(slides.indexOf(item))} className="grid size-11 place-items-center rounded-full hover:bg-surface-container-low">
          <span className={`h-2 rounded-full ${item === slide ? 'w-5 bg-primary' : 'w-2 bg-outline'}`} />
        </button>)}
      </div>
      <div className="grid w-full grid-cols-2 gap-space-sm">
        <Button variant="secondary" disabled={index === 0} onClick={() => move(-1)}>Previous</Button>
        <Button onClick={() => last ? finish('/login?mode=register') : move(1)}>{last ? 'Get started' : 'Next'}</Button>
      </div>
      <Link to="/login" onClick={() => complete(introKey)} className="rounded p-2 font-semibold text-primary hover:underline">
        Already have an account? Sign in
      </Link>
    </section>
  </DemoPage>
}
