import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { pointer, scroll } from './state'

/* Monograma "ND" em vidro azul, feito em código: duas letras extrudidas e
   encaixadas (a haste do D apoia-se na haste direita do N), como no logótipo.
   No topo da página fica ao centro e inclina-se para o cursor; ao descer para
   o "Sobre" sobe, encolhe e dá lugar ao avatar. */

const H = 2.4 // altura das letras
const T = 0.46 // espessura do traço
const W = 1.75 // largura do N
const R = H / 2 // raio da curva do D
const A = 0.5 // troço recto do D antes da curva

function letterShapes() {
  const n = new THREE.Shape()
  n.moveTo(0, 0); n.lineTo(T, 0); n.lineTo(T, H * 0.6); n.lineTo(W - T, 0); n.lineTo(W, 0)
  n.lineTo(W, H); n.lineTo(W - T, H); n.lineTo(W - T, H * 0.4); n.lineTo(T, H); n.lineTo(0, H); n.closePath()

  const d = new THREE.Shape()
  d.moveTo(0, 0); d.lineTo(A, 0); d.absarc(A, R, R, -Math.PI / 2, Math.PI / 2, false); d.lineTo(0, H); d.closePath()
  const hole = new THREE.Path()
  hole.moveTo(T, T); hole.lineTo(A, T); hole.absarc(A, R, R - T, -Math.PI / 2, Math.PI / 2, false); hole.lineTo(T, H - T); hole.closePath()
  d.holes.push(hole)
  return { n, d }
}

const smooth = (x, a, b) => THREE.MathUtils.smoothstep(x, a, b)
const damp = THREE.MathUtils.damp

export default function Monogram({ mobile = false }) {
  const root = useRef()
  const tilt = useRef()
  const st = useRef({ ry: 0, rx: 0, out: 0, intro: 0 })

  const { nGeo, dGeo } = useMemo(() => {
    const { n, d } = letterShapes()
    const opts = { depth: 0.58, bevelEnabled: true, bevelThickness: 0.11, bevelSize: 0.085, bevelSegments: mobile ? 4 : 8, curveSegments: mobile ? 32 : 64 }
    return { nGeo: new THREE.ExtrudeGeometry(n, opts), dGeo: new THREE.ExtrudeGeometry(d, opts) }
  }, [mobile])

  const glass = useMemo(() => {
    const m = new THREE.MeshPhysicalMaterial({
    color: '#d6e7ff',
    roughness: 0.16,
    transmission: 1,
    thickness: 1.6,
    ior: 1.45,
    attenuationColor: new THREE.Color('#4f8bff'),
    attenuationDistance: 2.4,
    clearcoat: 1,
    clearcoatRoughness: 0.05,
    envMapIntensity: 2.2,
    specularIntensity: 1,
    specularColor: new THREE.Color('#ffffff'),
    })
    // aresta luminosa (fresnel): as bordas do vidro acendem em azul-céu, como no logótipo
    m.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vObj;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvObj = position;')
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vObj;')
      sh.fragmentShader = sh.fragmentShader.replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        float ndRim = pow(1.0 - abs(dot(normalize(-vViewPosition), normal)), 2.4);
        float ndG = smoothstep(-0.2, 2.6, vObj.y);
        float ndCore = smoothstep(0.0, 0.58, vObj.z) * (1.0 - smoothstep(0.58, 0.72, vObj.z));
        totalEmissiveRadiance += vec3(0.36, 0.66, 1.0) * ndRim * 1.5;
        totalEmissiveRadiance += mix(vec3(0.02, 0.07, 0.26), vec3(0.16, 0.4, 0.95), ndG) * (0.32 + 0.25 * ndCore);`
      )
    }
    return m
  }, [])

  // largura total: N + D a partir da haste direita do N
  const total = W - T + A + R
  const dy = -0.38

  useFrame((state, dt) => {
    const s = st.current
    const t = state.clock.elapsedTime
    dt = Math.min(dt, 0.05)
    const idle = !pointer.active || performance.now() / 1000 - pointer.time > 4
    const tx = idle ? Math.sin(t * 0.4) * 0.35 : pointer.x * 0.55
    const ty = idle ? Math.sin(t * 0.55 + 1) * 0.12 : -pointer.y * 0.3
    s.ry = damp(s.ry, tx, 3.2, dt)
    s.rx = damp(s.rx, ty, 3.2, dt)
    s.intro = damp(s.intro, 1, 1.6, dt)
    s.out = damp(s.out, smooth(scroll.zoom, 0.04, 0.6), 6, dt)

    tilt.current.rotation.set(s.rx + 0.1, s.ry - 0.38, 0)
    const k = s.out
    const scale = (mobile ? 0.6 : 0.74) * (0.75 + 0.25 * s.intro) * (1 - 0.55 * k)
    root.current.scale.setScalar(scale)
    root.current.position.set(0, 0.62 + Math.sin(t * 0.9) * 0.05 + k * 3.2 + (1 - s.intro) * -0.6, k * -1.5)
    root.current.visible = k < 0.985
  })

  return (
    <group ref={root}>
      <group ref={tilt}>
        <group position={[-total / 2, -H / 2 - dy / 2, -0.21]}>
          <mesh geometry={nGeo} material={glass} />
          <mesh geometry={dGeo} material={glass} position={[W - T, dy, -0.3]} />
        </group>
        {/* brilho interior, entre as duas letras */}
        <pointLight color="#5ba8ff" intensity={3.5} distance={3.5} position={[0.3, -0.1, -0.9]} />
      </group>
    </group>
  )
}
