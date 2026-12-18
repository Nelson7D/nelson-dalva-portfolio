import { useEffect, useRef, useState } from 'react'
import { motion, useScroll, useTransform, useReducedMotion } from 'motion/react'
import { useLang } from '../i18n'
import { CONTACT } from '../data/content'

const LINKS = [['sobre', 'about'], ['trabalho', 'work'], ['experiencia', 'experience'], ['projectos', 'projects'], ['contacto', 'contact']]

export function Nav() {
  const { t, lang, setLang } = useLang()
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState('')
  const [solid, setSolid] = useState(false)
  useEffect(() => {
    const on = () => {
      setSolid(scrollY > 40)
      let cur = ''
      for (const [id] of LINKS) {
        const el = document.getElementById(id)
        if (el && el.getBoundingClientRect().top < innerHeight * 0.4) cur = id
      }
      setActive(cur)
    }
    on()
    addEventListener('scroll', on, { passive: true })
    return () => removeEventListener('scroll', on)
  }, [])
  useEffect(() => { document.body.style.overflow = open ? 'hidden' : '' }, [open])

  return (
    <header className={`nav ${solid ? 'is-solid' : ''} ${open ? 'is-open' : ''}`}>
      <a className="skip" href="#conteudo">{t.nav.skip}</a>
      <a className="wordmark" href="#inicio" aria-label="Nelson Dalva">
        <img className="wm-logo" src={`${import.meta.env.BASE_URL}brand/monogram-512.webp`} alt="" width="34" height="34" /> Nelson Dalva
      </a>
      <nav id="menu" className="nav-links" aria-label="Principal">
        {LINKS.map(([id, key]) => (
          <a key={id} href={`#${id}`} className={active === id ? 'active' : ''} aria-current={active === id ? 'true' : undefined} onClick={() => setOpen(false)}>
            {t.nav[key]}
          </a>
        ))}
      </nav>
      <button className="term-btn" onClick={() => { setOpen(false); dispatchEvent(new Event('nd:console')) }} aria-label={t.nav2.console} title={t.nav2.console}>
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m5 8 4 4-4 4M12 17h7" /></svg>
      </button>
      <div className="lang" role="group" aria-label="Idioma / Language">
        {['pt', 'en'].map((l) => (
          <button key={l} aria-pressed={lang === l} onClick={() => setLang(l)}>{l.toUpperCase()}</button>
        ))}
      </div>
      <button className="menu-btn" aria-expanded={open} aria-controls="menu" onClick={() => setOpen((o) => !o)}>
        <span /><span /><span className="sr">Menu</span>
      </button>
    </header>
  )
}

/* Nome gigante: fica numa camada por trás do avatar. Entra uma vez ao carregar
   (as letras abrem de estreitas para largas) e afasta-se para os lados ao descer. */
export function HeroName() {
  const reduce = useReducedMotion()
  const { scrollY } = useScroll()
  const xL = useTransform(scrollY, [0, 700], ['0%', '-18%'])
  const xR = useTransform(scrollY, [0, 700], ['0%', '18%'])
  const op = useTransform(scrollY, [0, 520], [1, 0])
  const letter = (w, i, row) => (
    <motion.span key={i} className="nl"
      initial={reduce ? false : { fontStretch: '62%', opacity: 0, y: '0.35em' }}
      animate={{ fontStretch: '100%', opacity: 1, y: 0 }}
      transition={{ duration: 1.1, delay: 0.25 + row * 0.18 + i * 0.05, ease: [0.16, 1, 0.3, 1] }}>
      {w}
    </motion.span>
  )
  return (
    <div className="hero-name" aria-hidden="true">
      <motion.div className="hn-row hn-1" style={{ x: xL, opacity: op }}>{'NELSON'.split('').map((c, i) => letter(c, i, 0))}</motion.div>
      <motion.div className="hn-row hn-2" style={{ x: xR, opacity: op }}>{'DALVA'.split('').map((c, i) => letter(c, i, 1))}</motion.div>
    </div>
  )
}

export function Hero() {
  const { t } = useLang()
  const reduce = useReducedMotion()
  const { scrollY } = useScroll()
  const op = useTransform(scrollY, [0, 380], [1, 0])
  const y = useTransform(scrollY, [0, 380], [0, 40])
  const enter = (d) => (reduce ? {} : { initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.9, delay: d, ease: [0.16, 1, 0.3, 1] } })
  return (
    <section className="hero" id="inicio">
      <h1 className="sr">Nelson Dalva, {t.hero.role}</h1>
      <motion.div className="hero-foot" style={{ opacity: op, y }}>
        <motion.p className="hero-line" {...enter(0.9)}>{t.hero.line}</motion.p>
        <motion.div className="hero-side" {...enter(1.05)}>
          <ul className="hero-facts">
            <li>{t.hero.role}</li>
            <li>{t.hero.study}</li>
            <li>{t.hero.place}</li>
          </ul>
          <div className="hero-cta">
            <a className="btn btn-solid" href="#projectos">{t.hero.ctaProjects}</a>
            <a className="btn btn-line" href={`mailto:${CONTACT.email}`}>{t.hero.ctaEmail}</a>
          </div>
        </motion.div>
      </motion.div>
    </section>
  )
}

/* Sobre: secção presa ao ecrã; as palavras acendem com o scroll e,
   ao mesmo tempo, o fundo de dados passa de desordenado a arrumado. */
export function About() {
  const { t } = useLang()
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const words = t.about.text.split(' ')
  const factsOp = useTransform(scrollYProgress, [0.62, 0.78], [0, 1])
  const factsY = useTransform(scrollYProgress, [0.62, 0.78], [16, 0])
  return (
    <section className="about" id="sobre" ref={ref}>
      <div className="about-sticky">
        <div className="about-copy">
          <h2 className="h-sm">{t.about.heading}</h2>
          <p className="about-text">
            {words.map((w, i) => <Word key={`${i}-${w}`} progress={scrollYProgress} range={[0.05 + (i / words.length) * 0.55, 0.05 + ((i + 1) / words.length) * 0.55]}>{w}</Word>)}
          </p>
          <motion.dl className="about-facts" style={{ opacity: factsOp, y: factsY }}>
            {t.about.facts.map(([k, v]) => (
              <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
            ))}
          </motion.dl>
        </div>
      </div>
    </section>
  )
}

function Word({ children, progress, range }) {
  const reduce = useReducedMotion()
  const o = useTransform(progress, range, [0.16, 1])
  return <><motion.span className="w" style={{ opacity: reduce ? 1 : o }}>{children}</motion.span>{' '}</>
}
