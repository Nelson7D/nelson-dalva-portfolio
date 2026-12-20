import { useRef, useState } from 'react'
import { motion, useAnimationFrame, useInView, useMotionValue, useScroll, useSpring, useTransform, useVelocity, useReducedMotion } from 'motion/react'

/* Faixa infinita que anda sozinha e acelera (ou inverte) com a velocidade do scroll.
   O conteúdo é repetido 4 vezes e a posição volta ao início em cada ciclo de 25%. */
const wrap = (min, max, v) => { const r = max - min; return ((((v - min) % r) + r) % r) + min }

export default function Marquee({ children, speed = 3, direction = 1, className = '', label, pauseLabel, playLabel }) {
  const reduce = useReducedMotion()
  const [paused, setPaused] = useState(false)
  const hover = useRef(false)
  // fora do ecrã a faixa pára: mexer-lhe a cada frame obrigava o browser a recalcular estilos sem ninguém ver
  const box = useRef(null)
  const inView = useInView(box, { margin: '120px 0px' })
  const base = useMotionValue(0)
  const { scrollY } = useScroll()
  const vel = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 })
  const factor = useTransform(vel, [-1500, 0, 1500], [-4, 0, 4], { clamp: false })
  const x = useTransform(base, (v) => `${wrap(-25, 0, v)}%`)
  const dir = useRef(direction)

  useAnimationFrame((_, delta) => {
    if (reduce || paused || !inView) return
    let move = dir.current * speed * (delta / 1000) * (hover.current ? 0.25 : 1)
    const f = factor.get()
    if (f < 0) dir.current = -direction
    else if (f > 0) dir.current = direction
    move += dir.current * move * Math.abs(f)
    base.set(base.get() + move)
  })

  return (
    <div ref={box} className={`marquee ${className}`} role="region" aria-label={label}
      onPointerEnter={() => (hover.current = true)} onPointerLeave={() => (hover.current = false)}>
      <motion.div className="marquee-track" style={{ x: reduce ? 0 : x }}>
        {[0, 1, 2, 3].map((i) => (
          <div className="marquee-group" key={i} aria-hidden={i > 0 ? 'true' : undefined}>{children}</div>
        ))}
      </motion.div>
      {pauseLabel && !reduce && (
        <button className="marquee-pause" onClick={() => setPaused((p) => !p)} aria-pressed={paused} aria-label={paused ? playLabel : pauseLabel}>
          {paused
            ? <svg viewBox="0 0 16 16" width="14" height="14"><path d="M4 2.5v11l9-5.5z" fill="currentColor" /></svg>
            : <svg viewBox="0 0 16 16" width="14" height="14"><path d="M4 2.5h3v11H4zM9 2.5h3v11H9z" fill="currentColor" /></svg>}
        </button>
      )}
    </div>
  )
}
