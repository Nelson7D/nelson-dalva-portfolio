import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { useLang } from '../i18n'
import { waLink, getRef } from '../whatsapp'
import TechLogo from './TechLogo'

/* Botão de WhatsApp sempre à mão depois do topo. A mensagem já vem escrita
   e diz de onde a pessoa chegou (ex.: "via aptl"). */
export default function WaFloat() {
  const { t } = useLang()
  const [show, setShow] = useState(false)
  const [ref] = useState(getRef)
  useEffect(() => {
    const on = () => {
      // aparece depois do topo e esconde-se no contacto, onde o WhatsApp já está à vista
      const c = document.getElementById('contacto')
      setShow(scrollY > innerHeight * 0.8 && (!c || c.getBoundingClientRect().top > innerHeight * 0.6))
    }
    on()
    addEventListener('scroll', on, { passive: true })
    return () => removeEventListener('scroll', on)
  }, [])
  return (
    <AnimatePresence>
      {show && (
        <motion.a className="wa-float" href={waLink(t, ref)} target="_blank" rel="noopener" aria-label={t.wa.button}
          initial={{ opacity: 0, scale: 0.6, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.6, y: 20 }}
          transition={{ type: 'spring', stiffness: 380, damping: 26 }}>
          <span className="wa-ring" aria-hidden="true" />
          <TechLogo id="whatsapp" size={26} title="" />
          <span className="wa-label">{t.wa.button}</span>
        </motion.a>
      )}
    </AnimatePresence>
  )
}
