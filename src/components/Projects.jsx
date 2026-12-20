import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, LayoutGroup, motion, useInView, useMotionValueEvent, useScroll, useTransform, useReducedMotion } from 'motion/react'
import { useLang } from '../i18n'
import TechLogo, { logoLabel } from './TechLogo'

/* Projectos: em ecrãs largos a secção fica presa e o scroll empurra os
   painéis para o lado; em ecrãs estreitos é um carrossel nativo. */
export default function Projects() {
  const { t } = useLang()
  const ref = useRef(null)
  const track = useRef(null)
  const [idx, setIdx] = useState(0)
  const [max, setMax] = useState(0)
  const items = t.projects.items
  // as ilustrações vivas só correm com a secção à vista
  const seen = useInView(ref, { margin: '200px 0px' })
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const x = useTransform(scrollYProgress, [0.08, 0.92], [0, -max])
  useMotionValueEvent(scrollYProgress, 'change', (p) => setIdx(Math.round(Math.min(1, Math.max(0, (p - 0.08) / 0.84)) * (items.length - 1))))

  useEffect(() => {
    const measure = () => {
      const el = track.current
      if (!el) return
      const vp = el.parentElement
      const pad = parseFloat(getComputedStyle(vp).paddingLeft) || 0
      setMax(Math.max(0, el.scrollWidth + pad * 2 - vp.clientWidth))
    }
    measure()
    addEventListener('resize', measure)
    return () => removeEventListener('resize', measure)
  }, [])

  const wide = () => matchMedia('(min-width: 900px)').matches
  const go = (d) => {
    const n = Math.min(items.length - 1, Math.max(0, idx + d))
    if (wide()) {
      const el = ref.current
      const total = el.offsetHeight - innerHeight
      scrollTo({ top: el.getBoundingClientRect().top + scrollY + total * (0.08 + (n / (items.length - 1)) * 0.84), behavior: 'smooth' })
    } else {
      track.current.children[n]?.scrollIntoView({ behavior: 'smooth', inline: 'start', block: 'nearest' })
    }
  }
  const onTrackScroll = () => {
    if (wide()) return
    const el = track.current
    setIdx(Math.round(el.scrollLeft / Math.max(1, el.scrollWidth - el.clientWidth) * (items.length - 1)))
  }

  return (
    <section className="projects" id="projectos" ref={ref} onKeyDown={(e) => { if (e.key === 'ArrowRight') go(1); if (e.key === 'ArrowLeft') go(-1) }}>
      <div className="projects-sticky">
        <header className="projects-head wrap">
          <h2 className="h-lg">{t.projects.heading}</h2>
          <div className="projects-ctrl">
            <span className="count"><b>{idx + 1}</b> / {items.length}</span>
            <button className="round" onClick={() => go(-1)} disabled={idx === 0} aria-label={t.projects.prev}>
              <svg viewBox="0 0 20 20" width="18" height="18"><path d="M12.5 4 6.5 10l6 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
            <button className="round" onClick={() => go(1)} disabled={idx === items.length - 1} aria-label={t.projects.next}>
              <svg viewBox="0 0 20 20" width="18" height="18"><path d="m7.5 4 6 6-6 6" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" /></svg>
            </button>
          </div>
        </header>
        <div className="projects-viewport">
          <motion.div className="projects-track" ref={track} style={{ x }} onScroll={onTrackScroll}>
            {items.map((p, i) => (
              <article className={`project ${i === idx ? 'cur' : ''}`} key={p.id} aria-roledescription="slide">
                <div className="project-text">
                  <p className="status">{p.status}</p>
                  <h3>{p.name}</h3>
                  <p className="kind">{p.kind}</p>
                  <p className="ptext">{p.text}</p>
                  <ul className="step-tools">{p.tools.map((id) => <li key={id}><span className="tile-logo sm"><TechLogo id={id} size={20} title="" /></span>{logoLabel(id)}</li>)}</ul>
                </div>
                <div className="project-ui">
                  {p.id === 'aptl' && <RankingMock active={seen && i === idx} />}
                  {p.id === 'clinic' && <ChatMock active={seen && i === idx} />}
                  {p.id === 'agro' && <RouteMock active={seen && i === idx} />}
                </div>
              </article>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  )
}

/* ---------- Ilustrações vivas de cada projecto (HTML/SVG, sem imagens) ---------- */

function useTick(ms, active) {
  const reduce = useReducedMotion()
  const [n, setN] = useState(0)
  useEffect(() => {
    if (!active || reduce) return
    const id = setInterval(() => setN((v) => v + 1), ms)
    return () => clearInterval(id)
  }, [ms, active, reduce])
  return n
}

const ATHLETES = [['J. Miguel', 1840], ['A. Neto', 1795], ['S. Lima', 1760], ['P. Quissanga', 1710], ['M. Costa', 1665]]

function RankingMock({ active }) {
  const { lang } = useLang()
  const n = useTick(3000, active)
  // a cada ciclo um atleta ganha pontos e sobe uma posição
  const rows = ATHLETES.map(([name, pts], i) => [name, pts + ((n + i) % 3 === 0 ? (n % 5) * 25 : 0)])
  const order = [...rows].sort((a, b) => b[1] - a[1])
  return (
    <div className="mock mock-aptl">
      <div className="mock-bar"><span className="mock-title">{lang === 'pt' ? 'Ranking provincial, masculino' : 'Provincial ranking, men'}</span><span className={`mock-live ${active ? "" : "is-off"}`}>{lang === 'pt' ? 'actualizado' : 'updated'}</span></div>
      <LayoutGroup>
        <ol className="rank">
          {order.map(([name, pts], i) => (
            <motion.li layout transition={{ type: 'spring', stiffness: 260, damping: 30 }} key={name}>
              <span className="pos">{i + 1}</span>
              <span className="who">{name}</span>
              <span className="bar"><motion.span layout style={{ width: `${(pts / 2000) * 100}%` }} /></span>
              <span className="pts">{pts}</span>
            </motion.li>
          ))}
        </ol>
      </LayoutGroup>
    </div>
  )
}

const CHAT = {
  pt: [
    ['bot', 'Olá Ana. Já passaram 6 meses desde a sua última consulta. Quer marcar a revisão?'],
    ['me', 'Sim, quinta de manhã.'],
    ['bot', 'Tenho vagas às 9h00 e às 10h30.'],
    ['me', 'Tenho também uma dúvida sobre a factura.'],
    ['hand', 'Conversa passada à recepção'],
  ],
  en: [
    ['bot', 'Hi Ana. It has been 6 months since your last appointment. Would you like to book a check-up?'],
    ['me', 'Yes, Thursday morning.'],
    ['bot', 'I have 9:00 and 10:30 free.'],
    ['me', 'I also have a question about my invoice.'],
    ['hand', 'Conversation handed to reception'],
  ],
}

function ChatMock({ active }) {
  const { lang } = useLang()
  const reduce = useReducedMotion()
  const n = useTick(1500, active)
  const msgs = CHAT[lang]
  const shown = reduce ? msgs.length : (n % (msgs.length + 2)) + 1
  return (
    <div className="mock mock-chat">
      <div className="mock-bar"><span className="avatar-dot" /><span className="mock-title">{lang === 'pt' ? 'Clínica, assistente' : 'Clinic assistant'}</span></div>
      <div className="chat">
        <AnimatePresence initial={false}>
          {msgs.slice(0, Math.min(shown, msgs.length)).map(([who, text], i) => (
            <motion.p key={`${lang}-${i}`} className={`msg ${who}`}
              initial={{ opacity: 0, y: 10, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}>
              {text}
            </motion.p>
          ))}
        </AnimatePresence>
      </div>
    </div>
  )
}

function RouteMock({ active }) {
  const { lang } = useLang()
  const reduce = useReducedMotion()
  const n = useTick(3600, active)
  const loads = [[0.9, '#5ba8ff'], [0.6, '#f2b33d'], [0.5, '#c3d0e3']]
  const stage = reduce ? 3 : (n % 4) + 0
  const total = loads.slice(0, stage).reduce((a, [v]) => a + v, 0)
  return (
    <div className="mock mock-route">
      <div className="mock-bar"><span className="mock-title">{lang === 'pt' ? 'Partida de quinta, Malanje para Luanda' : 'Thursday departure, Malanje to Luanda'}</span></div>
      <svg viewBox="0 0 400 210" className="route-map" aria-hidden="true">
        <defs>
          <pattern id="dots" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r="1" fill="#1f3a63" /></pattern>
        </defs>
        <rect width="400" height="210" fill="url(#dots)" />
        <path id="road" d="M30 60 C 90 40, 120 120, 180 110 S 270 60, 300 120 S 360 180, 375 170" fill="none" stroke="#23406b" strokeWidth="10" strokeLinecap="round" />
        <motion.path d="M30 60 C 90 40, 120 120, 180 110 S 270 60, 300 120 S 360 180, 375 170" fill="none" stroke="#f2b33d" strokeWidth="3" strokeLinecap="round"
          initial={false} animate={{ pathLength: reduce ? 1 : Math.max(0.05, stage / 3) }} transition={{ duration: 1.2, ease: [0.16, 1, 0.3, 1] }} />
        {[[30, 60], [180, 110], [300, 120]].map(([cx, cy], i) => (
          <g key={i}>
            <circle cx={cx} cy={cy} r="11" fill="#0a1a33" stroke={loads[i][1]} strokeWidth="3" />
            <circle cx={cx} cy={cy} r="4" fill={i < stage ? loads[i][1] : '#23406b'} />
          </g>
        ))}
        <rect x="362" y="157" width="26" height="26" rx="6" fill="#eaf1fb" />
        <path d="M368 175h14M368 169h14" stroke="#0a1a33" strokeWidth="2" />
      </svg>
      <div className="truck">
        <span className="truck-label">{lang === 'pt' ? 'Carga do camião' : 'Truck load'} <b>{total.toFixed(1).replace('.', lang === 'pt' ? ',' : '.')} / 2{lang === 'pt' ? ',0' : '.0'} t</b></span>
        <div className="truck-bar">
          {loads.map(([v, c], i) => (
            <motion.span key={i} style={{ background: c }} initial={false} animate={{ width: i < stage ? `${(v / 2) * 100}%` : '0%' }} transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }} />
          ))}
        </div>
      </div>
    </div>
  )
}
