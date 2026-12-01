import { LOGOS } from '../data/logos'

// Logótipo oficial de uma tecnologia, em SVG inline (sem pedidos externos)
export default function TechLogo({ id, size = 28, title }) {
  const l = LOGOS[id]
  if (!l) return null
  return (
    <svg width={size} height={size} viewBox={`0 0 ${l.w} ${l.h}`} role="img" aria-label={title ?? l.label} dangerouslySetInnerHTML={{ __html: l.body }} />
  )
}
export const logoLabel = (id) => LOGOS[id]?.label ?? id
