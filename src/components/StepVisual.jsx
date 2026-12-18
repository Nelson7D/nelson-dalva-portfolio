import { useEffect, useState } from 'react'
import { motion, useReducedMotion } from 'motion/react'
import { useLang } from '../i18n'

/* Pequenas ilustrações vivas para cada etapa do pipeline. */

const E = [0.16, 1, 0.3, 1]

function useCycle(n, ms) {
  const reduce = useReducedMotion()
  const [i, setI] = useState(reduce ? n - 1 : 0)
  useEffect(() => {
    if (reduce) return
    const id = setInterval(() => setI((v) => (v + 1) % n), ms)
    return () => clearInterval(id)
  }, [n, ms, reduce])
  return i
}

// Dados: registos com problemas que ficam limpos linha a linha
function DataViz() {
  const { lang } = useLang()
  const pt = lang === 'pt'
  const rows = pt
    ? [['Posto Talatona', '1 240', 'dup'], ['Posto Viana', '—', 'null'], ['Posto Kilamba', '980', 'ok'], ['Posto Cacuaco', '1 105', 'fmt']]
    : [['Talatona branch', '1,240', 'dup'], ['Viana branch', '—', 'null'], ['Kilamba branch', '980', 'ok'], ['Cacuaco branch', '1,105', 'fmt']]
  const fixed = useCycle(rows.length + 2, 1100)
  const label = { dup: pt ? 'duplicado' : 'duplicate', null: pt ? 'em falta' : 'missing', fmt: pt ? 'formato' : 'format' }
  return (
    <div className="viz viz-data">
      {rows.map(([name, val, issue], i) => {
        const ok = issue === 'ok' || i < fixed
        return (
          <div className="vrow" key={name}>
            <span>{name}</span>
            <span className="num">{ok && issue === 'null' ? (pt ? '1 012' : '1,012') : val}</span>
            <motion.span className={`flag ${ok ? 'ok' : 'bad'}`} layout transition={{ duration: 0.4, ease: E }}>
              {ok ? (pt ? 'validado' : 'checked') : label[issue]}
            </motion.span>
          </div>
        )
      })}
    </div>
  )
}

// Inteligência: pontos e uma recta de regressão que se ajusta
const PTS = [[30, 150], [52, 138], [70, 140], [95, 118], [112, 120], [130, 101], [150, 98], [172, 84], [190, 80], [214, 66], [232, 60], [255, 47], [276, 44]]
function MlViz() {
  const reduce = useReducedMotion()
  const k = useCycle(3, 1600)
  const lines = [[20, 120, 290, 110], [20, 140, 290, 70], [20, 160, 290, 36]]
  const [x1, y1, x2, y2] = lines[k]
  return (
    <div className="viz">
      <svg viewBox="0 0 310 180" className="viz-svg" aria-hidden="true">
        {[40, 80, 120, 160].map((y) => <line key={y} x1="16" x2="300" y1={y} y2={y} stroke="rgba(234,241,251,.08)" />)}
        {PTS.map(([x, y], i) => (
          <motion.circle key={i} cx={x} cy={y} r="5" fill="#5ba8ff" initial={reduce ? false : { opacity: 0, scale: 0 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: i * 0.04, duration: 0.4, ease: E }} />
        ))}
        <motion.line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#f2b33d" strokeWidth="3" strokeLinecap="round" animate={{ x1, y1, x2, y2 }} transition={{ duration: 0.9, ease: E }} />
      </svg>
    </div>
  )
}

// Automação: um pedido percorre o fluxo e acaba numa pessoa quando é preciso
function FlowViz() {
  const { lang } = useLang()
  const pt = lang === 'pt'
  const nodes = pt ? ['Mensagem', 'Agenda', 'Modelo de IA', 'Recepção'] : ['Message', 'Schedule', 'AI model', 'Reception']
  const at = useCycle(nodes.length + 1, 900)
  return (
    <div className="viz viz-flow">
      {nodes.map((n, i) => (
        <div key={n} className={`fnode ${i <= at ? 'on' : ''} ${i === nodes.length - 1 ? 'human' : ''}`}>
          <span className="fdot" />{n}
        </div>
      ))}
    </div>
  )
}

export default function StepVisual({ i }) {
  if (i === 0) return <DataViz />
  if (i === 1) return <MlViz />
  return <FlowViz />
}
