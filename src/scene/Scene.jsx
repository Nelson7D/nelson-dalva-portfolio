import { Suspense, useEffect, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer, ContactShadows } from '@react-three/drei'
import * as THREE from 'three'
import Avatar from './Avatar'
import DataField from './DataField'
import Monogram from './Monogram'
import Papers from './Papers'
import Flow from './Flow'
import { frameFor, pointer, reduceMotion, scroll } from './state'

const ease = (x) => x * x * (3 - 2 * x)
const clamp = THREE.MathUtils.clamp

/* Lê a posição da página e decide o enquadramento:
   topo = o hero fica preso enquanto o logótipo ND se forma (scroll.form);
   depois = grande plano do avatar no "Sobre", desviado para a esquerda (ou para cima no telemóvel).
   As medidas das secções ficam em cache (measureGeo) e só se refazem quando a página muda de tamanho:
   lê-las a cada frame obrigava o browser a recalcular o layout da página inteira. */
const geo = { ok: false, vh: 1, pin: 1, aboutTop: 1, aboutH: 1 }
function measureGeo() {
  const about = document.getElementById('sobre')
  const hero = document.getElementById('inicio')
  if (!about || !hero) return (geo.ok = false)
  geo.vh = innerHeight
  geo.pin = Math.max(1, hero.offsetHeight - geo.vh) // distância em que o hero fica preso
  geo.aboutTop = about.getBoundingClientRect().top + scrollY
  geo.aboutH = about.offsetHeight
  geo.ok = true
}
function readScroll() {
  if (!geo.ok) measureGeo()
  if (!geo.ok) return
  const { vh, pin, aboutTop, aboutH } = geo
  const y = scrollY
  const top = aboutTop - y
  // com movimento reduzido não há formação gradual: o logótipo aparece de uma vez, depois de o nome sair
  scroll.form = reduceMotion ? (y > pin * 0.6 ? 1 : 0) : clamp(y / (pin * 0.85), 0, 1)
  scroll.zoom = ease(clamp((y - pin) / Math.max(1, aboutTop - pin), 0, 1))
  scroll.order = clamp(-top / Math.max(1, aboutH - vh), 0, 1)
  scroll.fade = clamp((vh - (top + aboutH)) / (vh * 0.6), 0, 1)
}

function CameraRig() {
  const { camera, size, gl } = useThree()
  const look = useRef(new THREE.Vector3())
  const z = useRef(0)
  const lastOp = useRef('')
  useFrame((_, dt) => {
    readScroll()
    z.current = THREE.MathUtils.damp(z.current, scroll.zoom, 7, Math.min(dt, 0.05))
    const k = z.current
    const aspect = size.width / size.height
    const portrait = aspect < 0.9
    const far = portrait ? { y: 0.6, ly: 0.1, d: frameFor(aspect).d } : { y: 0.75, ly: 0.5, d: frameFor(aspect).d }
    const near = portrait ? { y: 0.9, ly: -1.1, d: 12 } : { y: 1.3, ly: 1.05, d: 5.6 }
    const L = THREE.MathUtils.lerp
    camera.position.set(0, L(far.y, near.y, k), L(far.d, near.d, k))
    look.current.set(0, L(far.ly, near.ly, k), 0)
    camera.lookAt(look.current)
    const shift = portrait ? 0 : size.width * 0.24 * k
    if (shift > 0.5) camera.setViewOffset(size.width, size.height, shift, 0, size.width, size.height)
    else camera.clearViewOffset()
    const op = (1 - scroll.fade).toFixed(3)
    if (op !== lastOp.current) gl.domElement.style.opacity = lastOp.current = op
  })
  return null
}

/* Prepara de antemão os shaders de tudo o que ainda está escondido (o vidro do ND, o avatar):
   sem isto, o browser parava ~0,4 s a compilar no momento em que cada peça aparecia a meio do scroll.
   1) compila em paralelo as variantes normais; 2) uns frames depois desenha a cena inteira num só
   pixel, o que obriga a criar também as variantes da passagem de transmissão do vidro. */
function Warmup({ ready }) {
  const { gl, scene, camera } = useThree()
  const st = useRef({ step: 0, frames: 0 })
  useFrame(() => {
    const s = st.current
    if (s.step > 1 || !ready) return
    s.frames++
    // espera pelo mapa de ambiente (muda os shaders do vidro); desiste de esperar ao fim de ~1 s
    if (s.step === 0 && (s.frames < 3 || (!scene.environment && s.frames < 60))) return
    if (s.step === 1 && s.frames < 12) return
    const hidden = []
    scene.traverse((o) => { if (!o.visible) { hidden.push(o); o.visible = true } })
    if (s.step === 0) {
      // em paralelo quando o browser o permite; senão compila já, com a página ainda parada
      if (gl.compileAsync && gl.extensions.has('KHR_parallel_shader_compile')) gl.compileAsync(scene, camera).catch(() => {})
      else gl.compile(scene, camera)
      s.frames = 0
    } else {
      gl.setScissorTest(true)
      gl.setScissor(0, 0, 1, 1)
      gl.render(scene, camera)
      gl.setScissorTest(false)
    }
    for (const o of hidden) o.visible = false
    s.step++
  })
  return null
}

export default function Scene({ label }) {
  const [visible, setVisible] = useState(true)
  const [ok, setOk] = useState(true)
  const mobile = typeof matchMedia !== 'undefined' && matchMedia('(max-width: 860px), (pointer: coarse)').matches
  // monta a cena por etapas, uma por frame: montar tudo de uma vez bloqueava o telemóvel ~0,7 s
  const [stage, setStage] = useState(0)
  useEffect(() => {
    if (stage >= 3) return
    let t
    const r = requestAnimationFrame(() => { t = setTimeout(() => setStage((s) => s + 1), 0) })
    return () => { cancelAnimationFrame(r); clearTimeout(t) }
  }, [stage])

  useEffect(() => {
    const move = (x, y) => {
      pointer.x = (x / innerWidth) * 2 - 1
      pointer.y = -(y / innerHeight) * 2 + 1
      pointer.active = true
      pointer.time = performance.now() / 1000
    }
    const onMove = (e) => move(e.clientX, e.clientY)
    const onTouch = (e) => e.touches[0] && move(e.touches[0].clientX, e.touches[0].clientY)
    const onLeave = () => (pointer.active = false)
    // pára de desenhar quando a cena já não se vê
    const onScroll = () => { readScroll(); setVisible(scroll.fade < 1) }
    addEventListener('pointermove', onMove)
    addEventListener('touchmove', onTouch, { passive: true })
    document.documentElement.addEventListener('pointerleave', onLeave)
    addEventListener('scroll', onScroll, { passive: true })
    // volta a medir as secções quando a página muda de tamanho (janela, fontes, idioma)
    const ro = new ResizeObserver(() => { measureGeo(); onScroll() })
    ro.observe(document.body)
    addEventListener('resize', measureGeo)
    onScroll()
    return () => {
      removeEventListener('pointermove', onMove)
      removeEventListener('touchmove', onTouch)
      document.documentElement.removeEventListener('pointerleave', onLeave)
      removeEventListener('scroll', onScroll)
      removeEventListener('resize', measureGeo)
      ro.disconnect()
    }
  }, [])

  if (!ok) return null
  return (
    <div className="scene" aria-hidden="true" style={{ visibility: visible ? 'visible' : 'hidden' }}>
      <Canvas
        role="img"
        aria-label={label}
        frameloop={visible ? 'always' : 'never'}
        dpr={mobile ? [1, 1.4] : [1, 1.8]}
        gl={{ antialias: !mobile, alpha: true, powerPreference: 'high-performance' }}
        camera={{ fov: 30, near: 0.1, far: 100, position: [0, 0.75, 9.4] }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping
          gl.toneMappingExposure = 1.05
          gl.domElement.addEventListener('webglcontextlost', () => setOk(false))
        }}
      >
        <CameraRig />
        <Warmup ready={stage >= 3} />
        <DataField count={mobile ? 3200 : 7000} />
        <directionalLight position={[3, 4, 6]} intensity={1.6} color="#fff1e4" />
        <directionalLight position={[-4, 3, -4]} intensity={2.4} color="#5ba8ff" />
        <directionalLight position={[4, 3, -3]} intensity={1.2} color="#f2b33d" />
        <ambientLight intensity={0.25} />
        {stage >= 1 && (
          <Suspense fallback={null}>
            <Flow mobile={mobile} />
            <Papers count={mobile ? 6 : 9} />
          </Suspense>
        )}
        {stage >= 2 && (
          <Suspense fallback={null}>
            <Monogram mobile={mobile} />
            <Environment resolution={128}>
              <Lightformer intensity={2.2} position={[3, 3, 5]} scale={[4, 4, 1]} color="#fff4e6" />
              <Lightformer intensity={1.4} position={[-5, 1, 2]} scale={[3, 5, 1]} color="#c7dcff" />
              <Lightformer intensity={3} position={[-3, 3, -4]} scale={[2, 6, 1]} color="#5ba8ff" />
              <Lightformer form="ring" intensity={2.4} position={[0, 0.5, -6]} scale={5} color="#1e5eff" />
              <Lightformer intensity={1.8} position={[0, 6, 0]} rotation-x={-Math.PI / 2} scale={[8, 2, 1]} color="#eaf1fb" />
              <Lightformer intensity={1.6} position={[4, 2, -4]} scale={[2, 5, 1]} color="#f2b33d" />
              <Lightformer intensity={0.6} position={[0, -4, 2]} rotation-x={Math.PI / 2} scale={[10, 10, 1]} color="#0a1a33" />
            </Environment>
          </Suspense>
        )}
        {stage >= 3 && (
          <Suspense fallback={null}>
            <Avatar />
            <ContactShadows position={[0, -3.05, 0]} opacity={0.35} scale={8} blur={2.6} far={3} />
          </Suspense>
        )}
      </Canvas>
    </div>
  )
}
