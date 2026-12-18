import { useEffect, useRef, useState } from 'react'
import { motion, useInView, useReducedMotion, animate } from 'motion/react'
import { useLang } from '../i18n'
import TechLogo, { logoLabel } from './TechLogo'

const SHOT = `${import.meta.env.BASE_URL}brand/aptl-torneios.webp`
const E = [0.16, 1, 0.3, 1]

/* Estudo de caso da APTL: um comparador antes/depois que se arrasta
   (o "antes" é uma ilustração do processo em papel; o "depois" é o site real)
   e o fluxo que o sistema passou a fazer, que acende passo a passo. */
export default function CaseStudy() {
  const { t } = useLang()
  const c = t.caseStudy
  return (
    <section className="case wrap" id="caso-aptl" aria-labelledby="case-h">
      <header className="case-head">
        <p className="eyebrow">{c.eyebrow}</p>
        <h2 id="case-h" className="h-lg">{c.heading}</h2>
        <p className="lede">{c.lede}</p>
      </header>
      <Compare c={c} />
      <Flow c={c} />
      <div className="case-foot">
        <div>
          <h3 className="h-sm">{c.role}</h3>
          <p>{c.roleText}</p>
        </div>
        <ul className="step-tools">{['nextjs', 'typescript', 'supabase', 'tailwind', 'vercel'].map((id) => <li key={id}><span className="tile-logo sm"><TechLogo id={id} size={20} title="" /></span>{logoLabel(id)}</li>)}</ul>
        <a className="btn btn-line" href="https://www.aptluanda.ao" target="_blank" rel="noopener">{c.visit} ↗</a>
      </div>
    </section>
  )
}

function Compare({ c }) {
  const box = useRef(null)
  const [pos, setPos] = useState(88)
  const [touched, setTouched] = useState(false)
  const inView = useInView(box, { once: true, amount: 0.5 })
  const reduce = useReducedMotion()

  // ao aparecer, a divisória varre uma vez para mostrar que se pode arrastar
  useEffect(() => {
    if (!inView || touched || reduce) { if (inView && reduce) setPos(46); return }
    const a = animate(88, 46, { duration: 1.6, ease: E, delay: 0.3, onUpdate: (v) => setPos(v) })
    return () => a.stop()
  }, [inView, touched, reduce])

  const fromPointer = (x) => {
    const r = box.current.getBoundingClientRect()
    setPos(Math.min(100, Math.max(0, ((x - r.left) / r.width) * 100)))
  }
  const onDown = (e) => {
    setTouched(true)
    fromPointer(e.clientX)
    const move = (ev) => fromPointer(ev.clientX)
    const up = () => { removeEventListener('pointermove', move); removeEventListener('pointerup', up) }
    addEventListener('pointermove', move)
    addEventListener('pointerup', up)
  }

  return (
    <div className="compare" ref={box} onPointerDown={onDown} style={{ '--pos': `${pos}%` }}>
      {/* depois: o site em produção, numa janela de browser */}
      <figure className="cmp-after">
        <div className="browser">
          <div className="browser-bar"><i /><i /><i /><span>aptluanda.ao/pt/torneios</span></div>
          <img src={SHOT} alt={c.shot} width="1503" height="456" loading="lazy" decoding="async" draggable="false" />
        </div>
        <figcaption className="cmp-tag after">{c.after}</figcaption>
      </figure>
      {/* antes: papel, mensagens e folha de cálculo */}
      <div className="cmp-before" aria-hidden="false">
        <div className="desk">
          <div className="sheet form">
            <b>FICHA DE INSCRIÇÃO</b>
            {['Nome', 'Clube', 'Escalão', 'Data de nasc.'].map((k) => <p key={k}>{k}: <span /></p>)}
            <em className="stamp">pago?</em>
          </div>
          <div className="cmp-phone">
            <p className="bubble">Bom dia, já enviei o comprovativo</p>
            <p className="bubble">Mandei ontem à noite</p>
            <p className="bubble me">Vou confirmar…</p>
            <p className="bubble">Também queria inscrever o meu filho</p>
          </div>
          <div className="sheet grid">
            {Array.from({ length: 24 }, (_, i) => <span key={i} className={i % 4 === 3 ? 'num' : ''} />)}
            <em className="note">actualizar à mão!</em>
          </div>
        </div>
        <ul className="before-list">{c.beforeItems.map((x) => <li key={x}>{x}</li>)}</ul>
        <p className="cmp-tag before">{c.before}</p>
      </div>
      <div className="cmp-handle" aria-hidden="true"><span>⟷</span></div>
      <input className="cmp-range" type="range" min="0" max="100" step="1" value={Math.round(pos)} aria-label={c.slider}
        onChange={(e) => { setTouched(true); setPos(Number(e.target.value)) }} onPointerDown={(e) => e.stopPropagation()} />
    </div>
  )
}

function Flow({ c }) {
  const ref = useRef(null)
  const inView = useInView(ref, { amount: 0.4 })
  const reduce = useReducedMotion()
  const [cur, setCur] = useState(-1)
  useEffect(() => {
    if (!inView) return
    if (reduce) { setCur(c.steps.length - 1); return }
    let i = -1
    const id = setInterval(() => { i = (i + 1) % (c.steps.length + 2); setCur(Math.min(i, c.steps.length - 1)) }, 1100)
    return () => clearInterval(id)
  }, [inView, reduce, c.steps.length])
  return (
    <div className="flow" ref={ref}>
      <h3 className="h-sm">{c.stepsHeading}</h3>
      <ol className="flow-list">
        {c.steps.map(([title, text], i) => (
          <motion.li key={title} className={`flow-step ${i <= cur ? 'on' : ''} ${i === cur ? 'cur' : ''}`}
            initial={reduce ? false : { opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.6 }}
            transition={{ duration: 0.7, delay: i * 0.08, ease: E }}>
            <span className="flow-n">0{i + 1}</span>
            <h4>{title}</h4>
            <p>{text}</p>
          </motion.li>
        ))}
      </ol>
    </div>
  )
}
