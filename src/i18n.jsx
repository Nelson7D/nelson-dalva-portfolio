import { createContext, useContext, useEffect, useState } from 'react'
import { CONTENT } from './data/content'

const Ctx = createContext(null)
const read = () => { try { return localStorage.getItem('lang') } catch { return null } }

export function LangProvider({ children }) {
  const [lang, setLang] = useState(() => read() || (navigator.language?.startsWith('pt') ? 'pt' : 'pt'))
  useEffect(() => {
    const t = CONTENT[lang]
    document.documentElement.lang = t.meta.lang
    document.title = t.meta.title
    try { localStorage.setItem('lang', lang) } catch {}
  }, [lang])
  return <Ctx.Provider value={{ lang, setLang, t: CONTENT[lang] }}>{children}</Ctx.Provider>
}
export const useLang = () => useContext(Ctx)
