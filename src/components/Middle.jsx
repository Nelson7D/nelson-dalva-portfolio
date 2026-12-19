import { useRef, useState } from 'react'
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useTransform, useReducedMotion } from 'motion/react'
import { useLang } from '../i18n'
import Marquee from './Marquee'
import TechLogo, { logoLabel } from './TechLogo'
import StepVisual from './StepVisual'

export const ROW_A = ['python', 'pandas', 'numpy', 'sklearn', 'jupyter', 'colab', 'claude', 'n8n', 'whatsapp', 'docker']
export const ROW_B = ['postgresql', 'mysql', 'supabase', 'powerbi', 'd365', 'nextjs', 'react', 'typescript', 'javascript', 'tailwind', 'django', 'flask', 'spring', 'java', 'git', 'github', 'vercel', 'asana']

function Tile({ id }) {
  return (
    <span className="tile">
      <span className="tile-logo"><TechLogo id={id} size={30} title="" /></span>
      <span className="tile-name">{logoLabel(id)}</span>
    </span>
  )
}

export function Tools() {
  const { t } = useLang()
  return (
    <section className="tools" aria-labelledby="tools-h">
      <h2 id="tools-h" className="h-sm wrap">{t.tools.heading}</h2>
      <Marquee label={t.tools.heading} speed={2.2} direction={-1} pauseLabel={t.tools.pause} playLabel={t.tools.play}>
        {ROW_A.map((id) => <Tile key={id} id={id} />)}
      </Marquee>
      <Marquee label={t.tools.heading} speed={1.6} direction={1}>
        {ROW_B.map((id) => <Tile key={id} id={id} />)}
      </Marquee>
    </section>
  )
}

/* Pipeline Dados → Inteligência → Automação.
   Em ecrãs largos a secção fica presa e o scroll faz o sinal percorrer a linha;
   cada etapa abre quando o sinal lá chega. */
export function Work() {
  const { t } = useLang()
  const ref = useRef(null)
  const [step, setStep] = useState(0)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const fill = useTransform(scrollYProgress, [0.05, 0.85], [0, 1])
  useMotionValueEvent(scrollYProgress, 'change', (p) => setStep(Math.min(2, Math.max(0, Math.floor((p - 0.05) / 0.27)))))
  const steps = t.work.steps
  const s = steps[step]

  return (
    <section className="work" id="trabalho">
      <div className="work-track" ref={ref}>
      <div className="work-sticky wrap">
        <div className="work-head">
          <h2 className="h-lg">{t.work.heading}</h2>
          <p className="lede">{t.work.intro}</p>
        </div>

        <div className="pipe" aria-hidden="true">
          <div className="pipe-line"><motion.div className="pipe-fill" style={{ scaleX: fill }} /></div>
          {steps.map((st, i) => (
            <div key={st.title} className={`pipe-node ${i <= step ? 'on' : ''} ${i === step ? 'cur' : ''}`} style={{ left: `${i * 50}%` }}>
              <span className="pipe-dot">{i + 1}</span>
              <span className="pipe-name">{st.title}</span>
            </div>
          ))}
        </div>

        {/* versão larga: uma etapa de cada vez */}
        <div className="pipe-panel" aria-live="polite">
          <AnimatePresence mode="wait">
            <motion.article key={`${step}-${s.title}`} className="step"
              initial={{ opacity: 0, filter: 'blur(6px)', y: 12 }} animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }} exit={{ opacity: 0, filter: 'blur(6px)', y: -8 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}>
              <div><StepBody st={s} i={step} /></div>
              <StepVisual i={step} />
            </motion.article>
          </AnimatePresence>
        </div>

        {/* versão estreita: todas abertas, em coluna */}
        <ol className="steps-all">
          {steps.map((st, i) => <li key={st.title} className="step"><StepBody st={st} i={i} /></li>)}
        </ol>
      </div>
      </div>
      <div className="how wrap">
        <h3 className="h-sm">{t.work.how.heading}</h3>
        <p>{t.work.how.text}</p>
      </div>
    </section>
  )
}

function StepBody({ st, i }) {
  return (
    <>
      <h3 className="step-title"><span className="step-n">{i + 1}</span>{st.title}</h3>
      <p className="step-lead">{st.lead}</p>
      <ul className="step-points">{st.points.map((p) => <li key={p}>{p}</li>)}</ul>
      <ul className="step-tools">{st.tools.map((id) => <li key={id}><span className="tile-logo sm"><TechLogo id={id} size={20} title="" /></span>{logoLabel(id)}</li>)}</ul>
    </>
  )
}

export function Learning() {
  const { t } = useLang()
  return (
    <section className="learning" aria-labelledby="learn-h">
      <h2 id="learn-h" className="h-sm wrap">{t.learningLabel}</h2>
      <Marquee label={t.learningLabel} speed={1.4} direction={-1} className="big">
        {t.learning.map((w) => (
          <span className="big-word" key={w}>{w}<svg className="sep" viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="5" /></svg></span>
        ))}
      </Marquee>
    </section>
  )
}

export function Experience() {
  const { t } = useLang()
  const ref = useRef(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 70%', 'end 60%'] })
  const period = ([a, b]) => {
    const end = b === 'now' ? t.experience.now : b
    return [a, end].filter(Boolean).join(' – ')
  }
  return (
    <section className="experience wrap" id="experiencia">
      <h2 className="h-lg">{t.experience.heading}</h2>
      <div className="jobs" ref={ref}>
        <motion.span className="jobs-line" style={{ scaleY: reduce ? 1 : scrollYProgress }} aria-hidden="true" />
        {t.experience.jobs.map((j) => (
          <article className="job" key={j.role}>
            <p className="job-when">{period(j.period)}</p>
            <div className="job-body">
              <h3>{j.role}</h3>
              <p className="job-org"><strong>{j.org}</strong>, {j.client}</p>
              <ul>{j.points.map((p) => <li key={p}>{p}</li>)}</ul>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
