import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { pointer, scroll } from './state'

/* Folhas de papel soltas, com rabiscos, que entram pela esquerda a rodar e se
   desfazem ao chegar ao fluxo de dados: o processo manual a virar sistema.
   Ao descer a página desaparecem de vez. */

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

function spawn(p, first) {
  p.x = first ? -8 + Math.random() * 6.5 : -8.5 - Math.random() * 2
  p.y = -0.6 + Math.random() * 2.8
  p.z = -3.2 + Math.random() * 2.6
  p.vx = 0.28 + Math.random() * 0.32
  p.vy = (Math.random() - 0.5) * 0.12
  p.rx = Math.random() * 6; p.ry = Math.random() * 6; p.rz = Math.random() * 6
  p.sx = (Math.random() - 0.5) * 1.4; p.sy = (Math.random() - 0.5) * 1.4; p.sz = (Math.random() - 0.5) * 1.1
  p.size = 0.42 + Math.random() * 0.3
  p.phase = Math.random() * 6.28
}

export default function Papers({ count = 22 }) {
  const mesh = useRef()
  const textures = useMemo(() => [paperTexture(), paperTexture(), paperTexture()], [])
  const mats = useMemo(() => textures.map((map) => new THREE.MeshStandardMaterial({ map, side: THREE.DoubleSide, roughness: 0.85, metalness: 0 })), [textures])
  const groups = useMemo(() => {
    const per = Math.ceil(count / 3)
    return [0, 1, 2].map((g) => Array.from({ length: g < 2 ? per : count - per * 2 }, () => { const p = {}; spawn(p, true); return p }))
  }, [count])
  const refs = useRef([])
  const m = useMemo(() => new THREE.Matrix4(), [])
  const q = useMemo(() => new THREE.Quaternion(), [])
  const e = useMemo(() => new THREE.Euler(), [])
  const v = useMemo(() => new THREE.Vector3(), [])
  const sc = useMemo(() => new THREE.Vector3(), [])
  const fade = useRef(1)

  useFrame((state, dt) => {
    dt = Math.min(dt, 0.05)
    const t = state.clock.elapsedTime
    fade.current = THREE.MathUtils.damp(fade.current, 1 - smooth(scroll.zoom, 0.02, 0.4), 6, dt)
    const gone = fade.current < 0.01
    // o cursor empurra o enxame de leve
    const px = pointer.active ? pointer.x * 0.35 : 0
    const py = pointer.active ? pointer.y * 0.2 : 0
    groups.forEach((list, gi) => {
      const im = refs.current[gi]
      if (!im) return
      im.visible = !gone
      if (gone) return
      list.forEach((p, i) => {
        p.x += p.vx * dt * (1 + scroll.zoom * 3)
        p.y += p.vy * dt + Math.sin(t * 0.8 + p.phase) * 0.0025
        p.rx += p.sx * dt; p.ry += p.sy * dt; p.rz += p.sz * dt
        if (p.x > -0.4) spawn(p, false)
        // desfaz-se ao entrar no fluxo
        const life = 1 - smooth(p.x, -2.6, -0.5)
        const enter = smooth(p.x, -8.6, -7.4)
        const s = p.size * life * enter * fade.current
        v.set(p.x + px * (p.z + 3) * 0.3, p.y + py * (p.z + 3) * 0.3 + p.x * -0.06, p.z)
        e.set(p.rx, p.ry, p.rz)
        q.setFromEuler(e)
        sc.set(s * 0.55, s * 0.72, s)
        im.setMatrixAt(i, m.compose(v, q, sc))
      })
      im.instanceMatrix.needsUpdate = true
    })
  })

  return (
    <group>
      {groups.map((list, gi) => (
        <instancedMesh key={gi} ref={(r) => (refs.current[gi] = r)} args={[null, mats[gi], list.length]} frustumCulled={false}>
          <planeGeometry args={[1, 1, 1, 1]} />
        </instancedMesh>
      ))}
    </group>
  )
}
