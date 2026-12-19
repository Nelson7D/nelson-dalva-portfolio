import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { flow, flowToWorld, layout, pointer, scroll } from './state'

/* Folhas de papel soltas, com rabiscos: o processo manual.
   Entram pelo início do fluxo (esquerda; no telemóvel, de cima), a rodar devagar,
   e ao chegar aos caminhos desfazem-se nos seus próprios pontos, que seguem viagem no Flow.
   Ao descer para o "Sobre" desaparecem de vez. */

function paperTexture() {
  const c = document.createElement('canvas')
  c.width = 256; c.height = 340
  const g = c.getContext('2d')
  g.fillStyle = '#e6edf6'
  g.fillRect(0, 0, c.width, c.height)
  // linhas de texto
  g.strokeStyle = 'rgba(60, 80, 115, 0.35)'
  g.lineWidth = 4
  for (let y = 46; y < 300; y += 26) {
    const w = 120 + Math.random() * 90
    g.beginPath(); g.moveTo(26, y); g.lineTo(26 + w, y); g.stroke()
  }
  // rabisco por cima, como num rascunho
  g.strokeStyle = 'rgba(40, 55, 85, 0.6)'
  g.lineWidth = 3
  g.beginPath()
  let x = 70 + Math.random() * 80, y = 150 + Math.random() * 60
  g.moveTo(x, y)
  for (let i = 0; i < 14; i++) {
    const nx = 50 + Math.random() * 160, ny = 110 + Math.random() * 140
    g.quadraticCurveTo((x + nx) / 2 + (Math.random() - 0.5) * 80, (y + ny) / 2 + (Math.random() - 0.5) * 80, nx, ny)
    x = nx; y = ny
  }
  g.stroke()
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  return tex
}

const smooth = (x, a, b) => THREE.MathUtils.smoothstep(x, a, b)
const DIE = 0.5 // segundos que um papel leva a desfazer-se

// u: posição ao longo do fluxo; v: de través; z: profundidade
function spawn(p, first) {
  const along = layout.portrait ? layout.halfH : layout.halfW
  p.z = -1.5 + Math.random() * 1.2
  const persp = (layout.d - p.z) / layout.d // um papel mais ao fundo precisa de mais espaço para sair do ecrã
  const edge = -(along + 0.7) * persp
  p.du = layout.uDissolve + Math.random() * 0.35 // cada papel desfaz-se num ponto ligeiramente diferente
  const end = p.du * persp
  p.u = first ? edge + Math.random() * (end - edge) : edge - Math.random() * 1.6
  p.v = layout.vMin + Math.random() * (layout.vMax - layout.vMin)
  p.vu = 0.2 + Math.random() * 0.2
  p.vv = (Math.random() - 0.5) * 0.08
  p.rx = Math.random() * 6; p.ry = Math.random() * 6; p.rz = Math.random() * 6
  p.sx = (Math.random() - 0.5) * 1.2; p.sy = (Math.random() - 0.5) * 1.2; p.sz = (Math.random() - 0.5) * 0.9
  p.size = 0.38 + Math.random() * 0.26
  p.phase = Math.random() * 6.28
  p.die = -1
}

export default function Papers({ count = 9 }) {
  const textures = useMemo(() => [paperTexture(), paperTexture(), paperTexture()], [])
  const mats = useMemo(() => textures.map((map) => new THREE.MeshStandardMaterial({ map, side: THREE.DoubleSide, roughness: 0.85, metalness: 0, transparent: true })), [textures])
  const groups = useMemo(() => {
    const per = Math.ceil(count / 3)
    return [0, 1, 2].map((g) => Array.from({ length: g < 2 ? per : count - per * 2 }, () => ({})))
  }, [count])
  const refs = useRef([])
  const key = useRef('')
  const m = useMemo(() => new THREE.Matrix4(), [])
  const q = useMemo(() => new THREE.Quaternion(), [])
  const e = useMemo(() => new THREE.Euler(), [])
  const v = useMemo(() => new THREE.Vector3(), [])
  const sc = useMemo(() => new THREE.Vector3(), [])
  const fade = useRef(1)

  useFrame((state, dt) => {
    if (!layout.ready) return
    dt = Math.min(dt, 0.05)
    // o ecrã mudou de formato: volta a espalhar os papéis pelo novo enquadramento
    if (key.current !== layout.key) {
      key.current = layout.key
      groups.forEach((list) => list.forEach((p) => spawn(p, true)))
    }
    const t = state.clock.elapsedTime
    fade.current = THREE.MathUtils.damp(fade.current, 1 - smooth(scroll.zoom, 0.02, 0.4), 6, dt)
    const gone = fade.current < 0.01
    mats.forEach((mt) => (mt.opacity = fade.current))
    // o cursor empurra os papéis de leve
    const px = pointer.active ? pointer.x * 0.3 : 0
    const py = pointer.active ? pointer.y * 0.18 : 0
    const speed = 1 + scroll.form * 1.4 + scroll.zoom * 3
    groups.forEach((list, gi) => {
      const im = refs.current[gi]
      if (!im) return
      im.visible = !gone
      if (gone) return
      list.forEach((p, i) => {
        if (p.die < 0) {
          p.u += p.vu * dt * speed
          p.v += p.vv * dt + Math.sin(t * 0.8 + p.phase) * 0.002
          // chegou aos caminhos (medido no plano dos caminhos, com a perspectiva)
          if (p.u * (layout.d / (layout.d - p.z)) >= p.du) {
            p.die = 0
            flowToWorld(p.u, p.v, p.z, v)
            if (flow.events.length < 24) flow.events.push({ x: v.x, y: v.y, z: v.z, n: 26 })
          }
        } else {
          p.die += dt / DIE
          p.u += p.vu * dt * speed * 0.3
          if (p.die >= 1) { spawn(p, false); return }
        }
        // a desfazer-se: roda mais depressa e encolhe enquanto os pontos saem dela
        const spin = p.die < 0 ? 1 : 1 + p.die * 5
        p.rx += p.sx * dt * spin; p.ry += p.sy * dt * spin; p.rz += p.sz * dt * spin
        const life = p.die < 0 ? 1 : 1 - p.die * p.die
        const s = p.size * life
        flowToWorld(p.u, p.v, p.z, v)
        v.x += px * (p.z + 3) * 0.3
        v.y += py * (p.z + 3) * 0.3
        e.set(p.rx, p.ry, p.rz)
        q.setFromEuler(e)
        sc.set(s * 0.55 * (p.die < 0 ? 1 : 1 + p.die * 0.4), s * 0.72, s)
        im.setMatrixAt(i, m.compose(v, q, sc))
      })
      im.instanceMatrix.needsUpdate = true
    })
  })

  return (
    <group>
      {groups.map((list, gi) => (
        <instancedMesh key={gi} ref={(r) => (refs.current[gi] = r)} args={[null, mats[gi], list.length]} frustumCulled={false} visible={false}>
          <planeGeometry args={[1, 1, 1, 1]} />
        </instancedMesh>
      ))}
    </group>
  )
}
