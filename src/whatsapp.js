import { CONTACT } from './data/content'

/* Origem da visita, para a mensagem de WhatsApp já dizer de onde a pessoa veio.
   Ordem: ?ref= no endereço (ex.: o rodapé da APTL aponta para ?ref=aptl),
   depois a página de onde veio (referrer). Fica guardada durante a visita. */

const KEY = 'nd_ref'
const clean = (r) => (r || '').toLowerCase().replace(/[^a-z0-9_-]/g, '').slice(0, 32)

export function getRef() {
  try {
    const fromUrl = clean(new URLSearchParams(location.search).get('ref'))
    if (fromUrl) { sessionStorage.setItem(KEY, fromUrl); return fromUrl }
    const saved = sessionStorage.getItem(KEY)
    if (saved) return saved
    const host = document.referrer ? new URL(document.referrer).hostname : ''
    const guess = host.includes('aptluanda') ? 'aptl' : host.includes('linkedin') ? 'linkedin' : ''
    if (guess) sessionStorage.setItem(KEY, guess)
    return guess
  } catch {
    return ''
  }
}

export function waLink(t, ref = getRef()) {
  const base = t.wa[ref] || t.wa.default
  const text = ref ? `${base}\n\n(${t.wa.via} ${ref})` : base
  return `${CONTACT.whatsapp}?text=${encodeURIComponent(text)}`
}
