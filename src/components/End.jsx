import { useState } from 'react'
import { useLang } from '../i18n'
import { CONTACT } from '../data/content'
import TechLogo from './TechLogo'
import { waLink } from '../whatsapp'

export function Education() {
  const { t } = useLang()
  const e = t.education
  return (
    <section className="education wrap" aria-labelledby="edu-h">
      <div>
        <h2 id="edu-h" className="h-lg">{e.heading}</h2>
        <ul className="edu-list">
          {e.items.map((it) => (
            <li key={it.title}>
              <h3>{it.title}</h3>
              <p>{it.org}</p>
              <p className="when">{it.period}</p>
            </li>
          ))}
        </ul>
      </div>
      <div>
        <h2 className="h-sm">{e.langHeading}</h2>
        <dl className="langs">
          {e.langs.map(([l, lvl]) => <div key={l}><dt>{l}</dt><dd>{lvl}</dd></div>)}
        </dl>
      </div>
    </section>
  )
}

export function Contact() {
  const { t } = useLang()
  const c = t.contact
  const [copied, setCopied] = useState(false)
  const copy = async () => {
    try { await navigator.clipboard.writeText(CONTACT.email); setCopied(true); setTimeout(() => setCopied(false), 2200) } catch { setCopied(false) }
  }
  return (
    <section className="contact" id="contacto">
      <div className="contact-banner" aria-hidden="true">
        <img src={`${import.meta.env.BASE_URL}brand/banner-1493.webp`} srcSet={`${import.meta.env.BASE_URL}brand/banner-800.webp 800w, ${import.meta.env.BASE_URL}brand/banner-1493.webp 1493w`} sizes="100vw" alt="" width="1493" height="640" loading="lazy" decoding="async" />
      </div>
      <div className="wrap">
        <h2 className="h-lg">{c.heading}</h2>
        <p className="lede">{c.text}</p>
        <a className="big-mail" href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
        <div className="contact-row">
          <button className="btn btn-line" onClick={copy}>{copied ? c.copied : c.copy}</button>
          <span className="sr" aria-live="polite">{copied ? c.copied : ''}</span>
        </div>
        <ul className="links">
          <li><a href={waLink(t)} target="_blank" rel="noopener"><span className="tile-logo sm"><TechLogo id="whatsapp" size={20} title="" /></span>WhatsApp<span className="sub">{CONTACT.phone}</span></a></li>
          <li><a href={CONTACT.linkedin} target="_blank" rel="noopener"><span className="tile-logo sm"><TechLogo id="linkedin" size={20} title="" /></span>LinkedIn<span className="sub">in/nelsondalva</span></a></li>
          <li><a href={CONTACT.github} target="_blank" rel="noopener"><span className="tile-logo sm"><TechLogo id="github" size={20} title="" /></span>GitHub<span className="sub">Nelson7D</span></a></li>
          <li><a href={CONTACT.phoneHref}><span className="tile-logo sm phone"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="#0a1a33" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M5 4h3l2 5-2.5 1.5a11 11 0 0 0 6 6L15 14l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" /></svg></span>{c.phone}<span className="sub">{CONTACT.phone}</span></a></li>
        </ul>
      </div>
      <footer className="foot wrap"><p>{c.footer}</p><p>© 2026</p></footer>
    </section>
  )
}
