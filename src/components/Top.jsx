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

// altura do ecrã, actualizada no resize, para medir o scroll em "ecrãs"
function useVh() {
  const [vh, setVh] = useState(() => (typeof innerHeight === 'number' ? innerHeight : 900))
  useEffect(() => {
    const on = () => setVh(innerHeight)
    addEventListener('resize', on)
    return () => removeEventListener('resize', on)
  }, [])
  return vh
}

/* Nome gigante, numa camada fixa por trás da cena. Entra uma vez ao carregar
   (as letras abrem de estreitas para largas). Ao descer, enquanto o hero está preso,
   as duas linhas abrem-se para os lados e apagam-se: o espaço do meio fica para o ND se formar. */
export function HeroName() {
  const reduce = useReducedMotion()
  const vh = useVh()
  const { scrollY } = useScroll()
  const xL = useTransform(scrollY, [0, vh * 0.75], ['0%', '-34%'])
  const xR = useTransform(scrollY, [0, vh * 0.75], ['0%', '34%'])
  const y = useTransform(scrollY, [0, vh * 0.75], ['0vh', '-6vh'])
  const op = useTransform(scrollY, [0, vh * 0.25, vh * 0.7], [1, 0.55, 0])
  const vis = useTransform(op, (o) => (o < 0.01 ? 'hidden' : 'visible'))
  const letter = (w, i, row) => (
    <motion.span key={i} className="nl"
      initial={reduce ? false : { fontStretch: '62%', opacity: 0, y: '0.35em' }}
      animate={{ fontStretch: '100%', opacity: 1, y: 0 }}
      transition={{ duration: 1.1, delay: 0.25 + row * 0.18 + i * 0.05, ease: [0.16, 1, 0.3, 1] }}>
      {w}
    </motion.span>
  )
  return (
    <motion.div className="hero-name" aria-hidden="true" style={{ y, visibility: vis }}>
      <motion.div className="hn-row hn-1" style={{ x: xL, opacity: op }}>{'NELSON'.split('').map((c, i) => letter(c, i, 0))}</motion.div>
      <motion.div className="hn-row hn-2" style={{ x: xR, opacity: op }}>{'DALVA'.split('').map((c, i) => letter(c, i, 1))}</motion.div>
    </motion.div>
  )
}

/* Hero preso ao ecrã durante ~1 ecrã de scroll: é o tempo de o logótipo ND se formar
   (os pontos de dados assentam na forma e o vidro solidifica, ver scene/Monogram.jsx). */
export function Hero() {
  const { t } = useLang()
  const reduce = useReducedMotion()
  const vh = useVh()
  const { scrollY } = useScroll()
  const op = useTransform(scrollY, [0, vh * 0.3], [1, 0])
  const y = useTransform(scrollY, [0, vh * 0.3], [0, 30])
  const cue = useTransform(scrollY, [0, vh * 0.12], [1, 0])
  const enter = (d) => (reduce ? {} : { initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.9, delay: d, ease: [0.16, 1, 0.3, 1] } })
  // a frase é o maior texto da página: fica visível desde o primeiro frame e só sobe um pouco.
  // Com fade, o browser só dava a página por carregada (LCP) quando a frase ficava opaca.
  const rise = reduce ? {} : { initial: { y: 14 }, animate: { y: 0 }, transition: { duration: 0.9, ease: [0.16, 1, 0.3, 1] } }
  return (
    <section className="hero" id="inicio">
      <div className="hero-stage">
        <h1 className="sr">Nelson Dalva, {t.hero.role}</h1>
        <motion.div className="hero-foot" style={{ opacity: op, y }}>
          <motion.p className="hero-line" {...rise}>{t.hero.line}</motion.p>
          <motion.div className="hero-side" {...enter(0.3)}>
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
        <motion.div className="hero-cue" aria-hidden="true" style={{ opacity: cue }} {...(reduce ? {} : { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { delay: 1.2, duration: 0.8 } })}>
          <span>{t.hero.scroll}</span><i />
        </motion.div>
      </div>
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
