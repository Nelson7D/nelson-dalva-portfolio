import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { pointer, scroll } from './state'

/* Personagem 3D feito em código: busto com camisola de capuz, cabelo
   encaracolado e óculos rectangulares escuros. Segue o cursor com a cabeça
   e os olhos, pisca e respira. */

const C = {
  skin: '#6b3e27',
  skinShade: '#58321f',
  hair: '#151110',
  hoodie: '#2c5fd6',
  hoodieShade: '#2249b0',
  string: '#eaf1fb',
  frame: '#101414',
  lens: '#172238',
  eye: '#f3eee6',
  pupil: '#0b0a0c',
  mouth: '#2a1209',
}
const HEAD = { r: 0.85, sx: 1, sy: 1.12, sz: 0.95 }
const damp = THREE.MathUtils.damp
const clamp = THREE.MathUtils.clamp

// profundidade da face em (x, y), para colar olhos, nariz, boca e óculos
const faceZ = (x, y) => {
  const u = x / (HEAD.r * HEAD.sx), v = y / (HEAD.r * HEAD.sy)
  return HEAD.r * HEAD.sz * Math.sqrt(Math.max(0, 1 - u * u - v * v))
}

function roundedRect(w, h, r) {
  const s = new THREE.Shape()
  const x = -w / 2, y = -h / 2
  s.moveTo(x + r, y)
  s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r)
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h)
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r)
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y)
  return s
}

/* Óculos: aros rectangulares extrudidos com lente fumada, ponte e hastes até às orelhas */
function Glasses() {
  const { frameGeo, lensGeo } = useMemo(() => {
    const outer = roundedRect(0.44, 0.27, 0.05)
    const inner = roundedRect(0.36, 0.19, 0.03)
    outer.holes.push(new THREE.Path(inner.getPoints(24)))
    const frameGeo = new THREE.ExtrudeGeometry(outer, { depth: 0.035, bevelEnabled: true, bevelSize: 0.008, bevelThickness: 0.008, bevelSegments: 3, curveSegments: 16 })
    frameGeo.center()
    const lensGeo = new THREE.ShapeGeometry(roundedRect(0.37, 0.2, 0.03), 16)
    return { frameGeo, lensGeo }
  }, [])
  const frameMat = useMemo(() => new THREE.MeshPhysicalMaterial({ color: C.frame, roughness: 0.28, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.15 }), [])
  const lensMat = useMemo(() => new THREE.MeshPhysicalMaterial({ color: C.lens, roughness: 0.05, metalness: 0.4, transparent: true, opacity: 0.62, clearcoat: 1, clearcoatRoughness: 0.02, envMapIntensity: 1.6 }), [])

  const y = 0.1, x = 0.27, z = faceZ(0.27, 0.1) + 0.11
  return (
    <group position={[0, y, 0]}>
      {[-1, 1].map((s) => (
        <group key={s} position={[x * s, 0, z]} rotation={[0, 0.2 * s, 0]}>
          <mesh geometry={frameGeo} material={frameMat} castShadow />
          <mesh geometry={lensGeo} material={lensMat} position={[0, 0, -0.005]} />
        </group>
      ))}
      {/* ponte */}
      <RoundedBox args={[0.13, 0.035, 0.035]} radius={0.012} position={[0, 0.045, z + 0.035]} material={frameMat} />
      {/* hastes */}
      {[-1, 1].map((s) => (
        <RoundedBox key={s} args={[0.035, 0.035, 0.72]} radius={0.012} position={[0.5 * s, 0.05, z - 0.36]} rotation={[0, -0.16 * s, 0]} material={frameMat} />
      ))}
    </group>
  )
}

function Hair() {
  const ref = useRef()
  const count = 1100
  const mat = useMemo(() => new THREE.MeshStandardMaterial({ color: C.hair, roughness: 0.95 }), [])
  const fill = (mesh) => {
    if (!mesh || mesh.userData.done) return
    const m = new THREE.Matrix4(), q = new THREE.Quaternion(), p = new THREE.Vector3(), sc = new THREE.Vector3()
    const tilt = new THREE.Euler(-0.4, 0, 0), scl = new THREE.Vector3(HEAD.sx, HEAD.sy, HEAD.sz)
    const maxTheta = Math.PI * 0.44
    for (let i = 0; i < count; i++) {
      const th = Math.acos(1 - Math.random() * (1 - Math.cos(maxTheta)))
      const ph = Math.random() * Math.PI * 2
      p.set(Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)).multiply(scl).multiplyScalar(HEAD.r * 1.08).applyEuler(tilt)
      const s = 0.75 + Math.random() * 0.55
      sc.set(s, s, s)
      q.setFromEuler(new THREE.Euler(Math.random() * 3, Math.random() * 3, 0))
      mesh.setMatrixAt(i, m.compose(p, q, sc))
    }
    mesh.instanceMatrix.needsUpdate = true
    mesh.userData.done = true
  }
  return (
    <group>
      <mesh material={mat} rotation={[-0.4, 0, 0]} scale={[HEAD.sx, HEAD.sy * 1.02, HEAD.sz * 1.04]}>
        <sphereGeometry args={[HEAD.r * 1.075, 48, 24, 0, Math.PI * 2, 0, Math.PI * 0.47]} />
      </mesh>
      <instancedMesh ref={(m) => { ref.current = m; fill(m) }} args={[null, mat, count]}>
        <icosahedronGeometry args={[0.055, 1]} />
      </instancedMesh>
    </group>
  )
}

function Eye({ side, eyeRefs }) {
  const x = 0.27 * side, y = 0.1
  return (
    <group position={[x, y, faceZ(x, y) - 0.045]} rotation={[0, 0.3 * side, 0]}>
      <mesh scale={[1, 1.1, 0.55]}>
        <sphereGeometry args={[0.12, 32, 24]} />
        <meshPhysicalMaterial color={C.eye} roughness={0.25} clearcoat={0.6} />
      </mesh>
      <group ref={(g) => (eyeRefs.current[side > 0 ? 1 : 0] = g)}>
        <mesh position={[0, 0, 0.04]} scale={[1, 1.08, 0.5]}>
          <sphereGeometry args={[0.066, 24, 16]} />
          <meshStandardMaterial color={C.pupil} roughness={0.15} />
        </mesh>
        <mesh position={[0.022, 0.026, 0.078]}>
          <sphereGeometry args={[0.015, 12, 8]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
      </group>
      {/* pálpebra: casca que roda por cima do olho ao piscar */}
      <mesh ref={(m) => (eyeRefs.current[side > 0 ? 3 : 2] = m)} rotation={[-1.35, 0, 0]} scale={[1.05, 0.74, 1.18]}>
        <sphereGeometry args={[0.13, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color={C.skin} roughness={0.55} />
      </mesh>
    </group>
  )
}

export default function Avatar() {
  const root = useRef(), torso = useRef(), neck = useRef(), head = useRef()
  const eyeRefs = useRef([])
  const browRefs = useRef([])
  const st = useRef({ yaw: 0, pitch: 0, t: { torso: 0, neckX: 0, neckY: 0, headX: 0, headY: 0, roll: 0, ex: 0, ey: 0 }, nextBlink: 1.6, blinkAt: -1, intro: 0 })
  const headWorld = useMemo(() => new THREE.Vector3(), [])

  const skin = useMemo(() => new THREE.MeshPhysicalMaterial({ color: C.skin, roughness: 0.48, sheen: 0.4, sheenColor: new THREE.Color('#c98a62'), sheenRoughness: 0.6, clearcoat: 0.08 }), [])
  const skinShade = useMemo(() => new THREE.MeshPhysicalMaterial({ color: C.skinShade, roughness: 0.55, sheen: 0.3, sheenColor: new THREE.Color('#b77a55') }), [])
  const fabric = useMemo(() => new THREE.MeshPhysicalMaterial({ color: C.hoodie, roughness: 0.92, sheen: 1, sheenColor: new THREE.Color('#9fc2ff'), sheenRoughness: 0.8 }), [])
  const fabricShade = useMemo(() => new THREE.MeshPhysicalMaterial({ color: C.hoodieShade, roughness: 0.95, sheen: 0.8, sheenColor: new THREE.Color('#9fc2ff'), sheenRoughness: 0.85 }), [])

  // silhueta do tronco por revolução: pescoço da camisola → ombros → peito
  const torsoGeo = useMemo(() => {
    const pts = [
      [0.0, 0.0], [0.55, 0.0], [0.95, -0.12], [1.32, -0.42], [1.5, -0.85], [1.56, -1.5], [1.58, -2.6], [0.0, -2.6],
    ].map(([x, y]) => new THREE.Vector2(x, y))
    const g = new THREE.LatheGeometry(new THREE.SplineCurve(pts).getPoints(48), 64)
    g.computeVertexNormals()
    return g
  }, [])

  useFrame((state, dt) => {
    const s = st.current
    const t = state.clock.elapsedTime
    dt = Math.min(dt, 0.05)

    // para onde olhar: cursor relativo à posição da cabeça no ecrã, ou um passeio lento sem cursor
    if (!pointer.active || performance.now() / 1000 - pointer.time > 5) {
      s.yaw = Math.sin(t * 0.33) * 0.28 + Math.sin(t * 0.81) * 0.05
      s.pitch = Math.sin(t * 0.47 + 1) * 0.08 - 0.02
    } else if (head.current) {
      head.current.getWorldPosition(headWorld).project(state.camera)
      s.yaw = clamp((pointer.x - headWorld.x) * 0.9, -1, 1)
      s.pitch = clamp(-(pointer.y - headWorld.y) * 0.6, -0.55, 0.5)
    }
    const k = s.t
    k.torso = damp(k.torso, s.yaw * 0.16, 2.5, dt)
    k.neckY = damp(k.neckY, s.yaw * 0.32, 4, dt)
    k.neckX = damp(k.neckX, s.pitch * 0.32, 4, dt)
    k.headY = damp(k.headY, s.yaw * 0.6, 6, dt)
    k.headX = damp(k.headX, s.pitch * 0.72, 6, dt)
    k.roll = damp(k.roll, -s.yaw * 0.08, 5, dt)
    k.ey = damp(k.ey, s.yaw, 14, dt)
    k.ex = damp(k.ex, s.pitch, 14, dt)

    const breath = Math.sin(t * 1.6)
    torso.current.rotation.y = k.torso
    torso.current.position.y = breath * 0.014
    torso.current.scale.set(1 + breath * 0.004, 1, 1 + breath * 0.006)
    neck.current.rotation.set(k.neckX, k.neckY, 0)
    head.current.rotation.set(k.headX + breath * 0.008, k.headY, k.roll)

    // piscar (às vezes duas vezes seguidas)
    if (s.blinkAt < 0 && t > s.nextBlink) {
      s.blinkAt = t
      s.nextBlink = t + (Math.random() < 0.18 ? 0.32 : 2.2 + Math.random() * 3.4)
    }
    let blink = 0
    if (s.blinkAt >= 0) {
      const p = (t - s.blinkAt) / 0.17
      if (p >= 1) s.blinkAt = -1
      else blink = Math.sin(Math.PI * p)
    }
    const [eyeL, eyeR, lidL, lidR] = eyeRefs.current
    for (const e of [eyeL, eyeR]) if (e) e.position.set(clamp(k.ey, -1, 1) * 0.042, -clamp(k.ex, -1, 1) * 0.036, 0)
    for (const l of [lidL, lidR]) if (l) l.rotation.x = THREE.MathUtils.lerp(-1.35, Math.PI / 2, blink)
    // sobrancelhas sobem quando olha para cima (por cima da armação)
    const lift = clamp(-k.headX, 0, 0.5) * 0.06
    browRefs.current.forEach((b) => { if (b) b.position.y = damp(b.position.y, 0.33 + lift, 6, dt) })

    // entrada: o topo é do monograma; o avatar sobe do fundo quando se chega ao "Sobre"
    s.intro = damp(s.intro, THREE.MathUtils.smoothstep(scroll.zoom, 0.18, 0.7), 4, dt)
    root.current.position.y = (1 - s.intro) * -4.4
    root.current.position.x = scroll.avatarX
    root.current.visible = s.intro > 0.01
  })

  return (
    <group ref={root}>
      <group ref={torso}>
        <mesh geometry={torsoGeo} material={fabric} position={[0, -0.42, 0]} scale={[1, 1, 0.62]} castShadow receiveShadow />
        {/* gola e capuz pousado nas costas */}
        <mesh material={fabricShade} position={[0, -0.4, 0.02]} rotation={[Math.PI / 2, 0, 0]} scale={[1.12, 1, 1]}>
          <torusGeometry args={[0.47, 0.15, 20, 48]} />
        </mesh>
        <mesh material={fabricShade} position={[0, -0.5, -0.46]} rotation={[-0.28, 0, 0]} scale={[1.25, 0.6, 0.7]}>
          <sphereGeometry args={[0.72, 32, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
        </mesh>
        {/* cordões */}
        {[-1, 1].map((s) => (
          <group key={s} position={[0.19 * s, -0.95, 0.73]} rotation={[-0.32, 0, 0.04 * s]}>
            <mesh><cylinderGeometry args={[0.022, 0.022, 0.72, 10]} /><meshStandardMaterial color={C.hoodieShade} roughness={0.8} /></mesh>
            <mesh position={[0, -0.4, 0]}><cylinderGeometry args={[0.036, 0.036, 0.1, 12]} /><meshStandardMaterial color={C.string} roughness={0.4} /></mesh>
          </group>
        ))}

        <group ref={neck} position={[0, -0.15, 0]}>
          <mesh material={skinShade} position={[0, 0.2, 0]}>
            <cylinderGeometry args={[0.29, 0.33, 0.7, 24]} />
          </mesh>
          <group ref={head} position={[0, 1.0, 0]}>
            <mesh material={skin} scale={[HEAD.sx, HEAD.sy, HEAD.sz]} castShadow>
              <sphereGeometry args={[HEAD.r, 64, 48]} />
            </mesh>
            {/* maxilar ligeiramente marcado */}
            <mesh material={skin} position={[0, -0.42, 0.08]} scale={[1, 0.62, 0.86]}>
              <sphereGeometry args={[0.6, 40, 24]} />
            </mesh>
            <Hair />
            {[-1, 1].map((s) => (
              <mesh key={s} material={skin} position={[0.84 * s, -0.02, -0.03]} scale={[0.5, 1, 0.8]}>
                <sphereGeometry args={[0.17, 24, 16]} />
              </mesh>
            ))}
            <Eye side={-1} eyeRefs={eyeRefs} />
            <Eye side={1} eyeRefs={eyeRefs} />
            {[-1, 1].map((s, i) => (
              <mesh key={s} ref={(b) => (browRefs.current[i] = b)} position={[0.28 * s, 0.33, faceZ(0.28, 0.33) + 0.01]} rotation={[0, 0.3 * s, Math.PI / 2 + 0.1 * s]}>
                <capsuleGeometry args={[0.028, 0.17, 4, 8]} />
                <meshStandardMaterial color={C.hair} roughness={0.9} />
              </mesh>
            ))}
            <mesh material={skinShade} position={[0, -0.13, faceZ(0, -0.13) - 0.02]} scale={[1.2, 0.85, 0.85]}>
              <sphereGeometry args={[0.115, 24, 16]} />
            </mesh>
            <mesh position={[0, -0.37, faceZ(0, -0.4) - 0.01]} rotation={[-0.22, 0, Math.PI]}>
              <torusGeometry args={[0.14, 0.026, 10, 32, Math.PI]} />
              <meshStandardMaterial color={C.mouth} roughness={0.5} />
            </mesh>
            <Glasses />
          </group>
        </group>
      </group>
    </group>
  )
}
