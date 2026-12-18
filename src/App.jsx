import { lazy, Suspense } from 'react'
import { MotionConfig } from 'motion/react'
import { LangProvider, useLang } from './i18n'
import { Nav, HeroName, Hero, About } from './components/Top'
import { Tools, Work, Learning, Experience } from './components/Middle'
import Projects from './components/Projects'
import { Education, Contact } from './components/End'
import CaseStudy from './components/CaseStudy'
import Terminal from './components/Terminal'
import WaFloat from './components/WaFloat'

// a cena 3D (three.js) carrega à parte para o texto aparecer logo
const Scene = lazy(() => import('./scene/Scene'))

function hasWebGL() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')) } catch { return false }
}

function Page() {
  const { t } = useLang()
  return (
    <>
      <HeroName />
      {hasWebGL() && <Suspense fallback={null}><Scene label={t.scene} /></Suspense>}
      <Nav />
      <main id="conteudo">
        <Hero />
        <About />
        <div className="solid">
          <Tools />
          <Work />
          <Learning />
          <Experience />
          <Projects />
          <CaseStudy />
          <Terminal />
          <Education />
          <Contact />
        </div>
      </main>
      <WaFloat />
    </>
  )
}

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <LangProvider><Page /></LangProvider>
    </MotionConfig>
  )
}
