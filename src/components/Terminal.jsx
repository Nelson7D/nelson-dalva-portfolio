import { useEffect, useRef, useState } from 'react'
import { useLang } from '../i18n'
import { CONTACT } from '../data/content'
import { ROW_A, ROW_B } from './Middle'
import { logoLabel } from './TechLogo'
import { waLink } from '../whatsapp'

/* Consola navegável: escreve-se um comando e o site responde (e às vezes
   desloca-se até à secção certa). Comandos em português e em inglês. */

const go = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })

function commands(t, lang, setLang) {
  const pt = lang === 'pt'
  const L = (a, b) => (pt ? a : b)
  const list = {
    help: {
      names: ['ajuda', 'help', '?'],
      run: () => [
        L('Comandos disponíveis:', 'Available commands:'),
        ...[
          ['sobre', 'about', L('quem sou', 'who I am')],
          ['stack', 'stack', L('ferramentas com que trabalho', 'tools I use')],
          ['projectos', 'projects', L('o que construí', 'what I built')],
          ['aptl', 'aptl', L('o estudo de caso da APTL', 'the APTL case study')],
          ['experiencia', 'experience', L('onde trabalho', 'where I work')],
          ['contacto', 'contact', L('como falar comigo', 'how to reach me')],
          ['whatsapp', 'whatsapp', L('abre uma conversa', 'opens a chat')],
          ['ir <secção>', 'goto <section>', L('desloca a página', 'scrolls the page')],
          ['lang pt|en', 'lang pt|en', L('muda a língua', 'switches language')],
          ['limpar', 'clear', L('limpa o ecrã', 'clears the screen')],
        ].map(([a, b, d]) => `  ${(pt ? a : b).padEnd(16)} ${d}`),
      ],
    },
    about: { names: ['sobre', 'about', 'whoami'], run: () => { go('sobre'); return [t.about.text] } },
    stack: {
      names: ['stack', 'ferramentas', 'tools'],
      run: () => [L('Dados e IA: ', 'Data and AI: ') + ROW_A.map(logoLabel).join(', '), L('Web e bases de dados: ', 'Web and databases: ') + ROW_B.map(logoLabel).join(', ')],
    },
    projects: {
      names: ['projectos', 'projetos', 'projects', 'ls'],
      run: () => { go('projectos'); return t.projects.items.map((p, i) => `  ${i + 1}. ${p.name.padEnd(30)} [${p.status}]`) },
    },
    aptl: { names: ['aptl'], run: () => { go('caso-aptl'); return [t.caseStudy.lede, L('→ a abrir o estudo de caso…', '→ opening the case study…')] } },
    experience: {
      names: ['experiencia', 'experiência', 'experience', 'cv'],
      run: () => { go('experiencia'); return t.experience.jobs.map((j) => `  • ${j.role} (${j.org})`) },
    },
    contact: {
      names: ['contacto', 'contato', 'contact'],
      run: () => { go('contacto'); return [`  email     ${CONTACT.email}`, `  whatsapp  ${CONTACT.phone}`, `  linkedin  ${CONTACT.linkedin.replace('https://www.', '')}`, `  github    ${CONTACT.github.replace('https://', '')}`] },
    },
    whatsapp: { names: ['whatsapp', 'wa'], run: () => { open(waLink(t), '_blank', 'noopener'); return [L('A abrir o WhatsApp…', 'Opening WhatsApp…')] } },
    email: { names: ['email', 'mail'], run: () => { location.href = `mailto:${CONTACT.email}`; return [L('A abrir o email…', 'Opening your email app…')] } },
    goto: {
      names: ['ir', 'goto', 'cd'],
      run: (arg) => {
        const map = { sobre: 'sobre', about: 'sobre', trabalho: 'trabalho', work: 'trabalho', experiencia: 'experiencia', experience: 'experiencia', projectos: 'projectos', projects: 'projectos', aptl: 'caso-aptl', contacto: 'contacto', contact: 'contacto', topo: 'inicio', top: 'inicio', '~': 'inicio' }
        const id = map[(arg || '').toLowerCase()]
        if (!id) return [L(`Secção desconhecida: ${arg || '(vazio)'}`, `Unknown section: ${arg || '(empty)'}`)]
        go(id)
        return [`→ #${id}`]
      },
    },
    lang: {
      names: ['lang', 'idioma', 'lingua'],
      run: (arg) => {
        if (arg === 'pt' || arg === 'en') { setLang(arg); return [arg === 'pt' ? 'Língua: português' : 'Language: English'] }
        return [L('Use: lang pt  ou  lang en', 'Use: lang pt  or  lang en')]
      },
    },
    date: { names: ['data', 'date'], run: () => [new Date().toLocaleString(pt ? 'pt-AO' : 'en-GB')] },
    sudo: {
      names: ['sudo'],
      run: (arg) => (/(contratar|hire)/i.test(arg || '')
        ? [L('Permissão concedida. A abrir o email…', 'Permission granted. Opening email…'), (setTimeout(() => (location.href = `mailto:${CONTACT.email}`), 600), '')]
        : [L('Nada de sudo por aqui. Experimente "sudo contratar nelson".', 'No sudo here. Try "sudo hire nelson".')]),
    },
  }
  return list
}

export default function Terminal() {
  const { t, lang, setLang } = useLang()
  const T = t.terminal
  const [lines, setLines] = useState(() => [{ k: 'sys', text: lang === 'pt' ? 'nelson@luanda — escreva "ajuda" para começar.' : 'nelson@luanda — type "help" to start.' }])
  const [value, setValue] = useState('')
  const [hist, setHist] = useState([])
  const [hi, setHi] = useState(-1)
  const input = useRef(null)
  const screen = useRef(null)

  useEffect(() => { screen.current?.scrollTo({ top: screen.current.scrollHeight, behavior: 'smooth' }) }, [lines])
  useEffect(() => {
    const open = () => { go('consola'); setTimeout(() => input.current?.focus({ preventScroll: true }), 500) }
    addEventListener('nd:console', open)
    return () => removeEventListener('nd:console', open)
  }, [])

  const cmds = commands(t, lang, setLang)
  const all = Object.values(cmds).flatMap((c) => c.names).filter((n) => n.length > 1)

  const run = (raw) => {
    const text = raw.trim()
    if (!text) return
    setHist((h) => [text, ...h].slice(0, 30))
    setHi(-1)
    const [name, ...rest] = text.split(/\s+/)
    const arg = rest.join(' ')
    if (['limpar', 'clear', 'cls'].includes(name.toLowerCase())) { setLines([]); return }
    const cmd = Object.values(cmds).find((c) => c.names.includes(name.toLowerCase()))
    const out = cmd ? cmd.run(arg) : [lang === 'pt' ? `comando não encontrado: ${name}. Escreva "ajuda".` : `command not found: ${name}. Type "help".`]
    setLines((l) => [...l, { k: 'in', text }, ...out.filter((x) => x !== '').map((o) => ({ k: cmd ? 'out' : 'err', text: o }))])
  }

  const onKey = (e) => {
    if (e.key === 'Enter') { run(value); setValue('') }
    else if (e.key === 'ArrowUp') { e.preventDefault(); const n = Math.min(hist.length - 1, hi + 1); if (hist[n] != null) { setHi(n); setValue(hist[n]) } }
    else if (e.key === 'ArrowDown') { e.preventDefault(); const n = hi - 1; setHi(Math.max(-1, n)); setValue(n < 0 ? '' : hist[n]) }
    else if (e.key === 'Tab') {
      const m = all.filter((n) => n.startsWith(value.toLowerCase()))
      if (value && m.length) { e.preventDefault(); setValue(m[0] + ' ') }
    }
  }

  return (
    <section className="term-sec wrap" id="consola" aria-labelledby="term-h">
      <div className="term-head">
        <p className="eyebrow">{T.eyebrow}</p>
        <h2 id="term-h" className="h-lg">{T.heading}</h2>
        <p className="lede">{T.lede}</p>
      </div>
      <div className="term" onClick={() => input.current?.focus({ preventScroll: true })}>
        <div className="term-bar"><i /><i /><i /><span>nelson@luanda: ~</span></div>
        <div className="term-screen" ref={screen} role="log" aria-live="polite">
          {lines.map((l, i) => (
            <p key={i} className={`tl ${l.k}`}>{l.k === 'in' ? <><b>❯</b> {l.text}</> : l.text}</p>
          ))}
          <label className="tl in prompt">
            <b>❯</b>
            <span className="sr">{T.label}</span>
            <input ref={input} value={value} onChange={(e) => setValue(e.target.value)} onKeyDown={onKey} placeholder={T.placeholder}
              spellCheck="false" autoCapitalize="off" autoComplete="off" autoCorrect="off" enterKeyHint="send" />
          </label>
        </div>
        <div className="term-chips">
          {T.chips.map((c) => <button key={c} onClick={(e) => { e.stopPropagation(); run(c) }}>{c}</button>)}
          <span className="term-hint">{T.hint}</span>
        </div>
      </div>
    </section>
  )
}
