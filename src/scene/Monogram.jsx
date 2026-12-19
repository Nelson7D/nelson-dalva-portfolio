import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { flow, layout, pointer, scroll } from './state'

/* Monograma "ND" em vidro fosco, desenhado a partir do logótipo (public/brand/monogram-512.webp):
   - o N tem a haste esquerda inteira e a diagonal desce até à haste do D;
   - a perna direita do N é curta e funde-se com a base do D (o encaixe das duas letras);
   - a haste do D começa no topo e pára antes da base, deixando uma fenda.
   No topo da página o logótipo ainda não existe: ao descer, os pontos que chegam pelo melhor caminho
   (Flow.jsx) entram pela ponta do N, espalham-se pela forma das letras e o vidro solidifica.
   Depois, ao entrar no "Sobre", sobe, encolhe e desvanece para dar lugar ao avatar. */

// medidas em unidades da cena, tiradas da imagem (1 unidade ≈ 155 px no logótipo de 512 px)
const H = 2.42 // altura das letras
const T = 0.42 // espessura do traço
const SX = 1.29 // aresta esquerda da haste do D (onde a diagonal do N termina)
const S0 = 0.55 // fundo da haste do D (acima da base: é a fenda)
const LX = 0.74 // aresta esquerda da perna curta do N
const TB = 0.36 // espessura da base do D
const A = 1.75 // fim do troço recto do D, início da curva
const RX = 1.0 // raio horizontal da curva do D
const M = 1.53 // inclinação da diagonal do N
const V = 0.74 // altura vertical da diagonal
const DEPTH = 0.5
const WIDTH = A + RX
const JUNCTION = new THREE.Vector2(SX - 0.12, 0.95) // onde o vidro brilha por dentro, como na imagem

const under = (x) => S0 + M * (SX - x) // aresta de baixo da diagonal

function letterShapes() {
  const top = SX - (H - (S0 + V)) / M
  const n = new THREE.Shape()
  n.moveTo(0, 0); n.lineTo(T, 0); n.lineTo(T, under(T)); n.lineTo(SX, S0)
  n.lineTo(SX, S0 + V); n.lineTo(top, H); n.lineTo(0, H); n.closePath()

  const ryIn = (H - T - TB) / 2
  const d = new THREE.Shape()
  d.moveTo(LX, 0); d.lineTo(A, 0)
  d.absellipse(A, H / 2, RX, H / 2, -Math.PI / 2, Math.PI / 2, false)
  d.lineTo(SX, H); d.lineTo(SX, S0); d.lineTo(SX + T, S0); d.lineTo(SX + T, H - T); d.lineTo(A, H - T)
  d.absellipse(A, TB + ryIn, RX - T * 1.05, ryIn, Math.PI / 2, -Math.PI / 2, true)
  d.lineTo(LX + T, TB)
  // o topo da perna fica escondido por baixo da diagonal
  d.lineTo(LX + T, under(LX + T) + 0.06); d.lineTo(LX, under(LX) + 0.06); d.closePath()
  return { n, d }
}

// pontos espalhados pela face das letras: é onde os dados vão assentar
function sampleShapes(shapes, count) {
  const tris = []
  let total = 0
  for (const { shape, z } of shapes) {
    const g = new THREE.ShapeGeometry(shape, 24)
    const p = g.attributes.position
    const idx = g.index.array
    for (let i = 0; i < idx.length; i += 3) {
      const a = new THREE.Vector3().fromBufferAttribute(p, idx[i])
      const b = new THREE.Vector3().fromBufferAttribute(p, idx[i + 1])
      const c = new THREE.Vector3().fromBufferAttribute(p, idx[i + 2])
      const area = new THREE.Triangle(a, b, c).getArea()
      total += area
      tris.push({ a, b, c, z, acc: total })
    }
    g.dispose()
  }
  const out = new Float32Array(count * 3)
  for (let i = 0; i < count; i++) {
    const r = Math.random() * total
    const t = tris.find((q) => q.acc >= r) || tris[tris.length - 1]
    let u = Math.random(), v = Math.random()
    if (u + v > 1) { u = 1 - u; v = 1 - v }
    out[i * 3] = t.a.x + (t.b.x - t.a.x) * u + (t.c.x - t.a.x) * v
    out[i * 3 + 1] = t.a.y + (t.b.y - t.a.y) * u + (t.c.y - t.a.y) * v
    out[i * 3 + 2] = t.z + Math.random() * 0.12
  }
  return out
}

const pointsVertex = /* glsl */ `
  attribute vec3 aStart;
  attribute vec3 aTarget;
  attribute vec4 aSeed;
  uniform float uForm;
  uniform float uTime;
  uniform float uPixel;
  uniform float uSolid;
  uniform vec3 uEntry;
  uniform vec3 uBack;
  varying float vAlpha;
  varying float vSignal;
  void main() {
    // cada ponto parte num momento diferente; os caminhos curvam como faixas de um fluxo
    float t = clamp(uForm * 1.45 - aSeed.x * 0.45, 0.0, 1.0);
    float e = 1.0 - pow(1.0 - t, 3.0);
    // partem do fim do melhor caminho, passam pela entrada e abrem-se pela forma
    vec3 s = mix(uEntry, uBack, aStart.x) + (aStart - 0.5) * 0.18;
    vec3 c = mix(uEntry, aTarget, 0.3) + (aStart.zxy - 0.5) * 0.35;
    vec3 p = mix(mix(s, c, e), mix(c, aTarget, e), e);
    // quando o vidro aparece, os pontos ficam a cintilar só um pouco
    p += vec3(0.0, 0.0, 0.02) * sin(uTime * 3.0 + aSeed.w * 30.0);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    vSignal = step(0.975, aSeed.w);
    vAlpha = smoothstep(0.0, 0.12, t) * (1.0 - uSolid * 0.88);
    gl_PointSize = (34.0 + vSignal * 24.0) * uPixel / -mv.z * mix(1.0, 0.7, e);
  }
`

const pointsFragment = /* glsl */ `
  uniform float uOpacity;
  varying float vAlpha;
  varying float vSignal;
  void main() {
    float r = length(gl_PointCoord - 0.5);
    if (r > 0.5) discard;
    vec3 col = mix(vec3(0.42, 0.72, 1.0), vec3(0.95, 0.7, 0.24), vSignal);
    gl_FragColor = vec4(col, smoothstep(0.5, 0.1, r) * vAlpha * uOpacity);
  }
`

const smooth = (x, a, b) => THREE.MathUtils.smoothstep(x, a, b)
const damp = THREE.MathUtils.damp

export default function Monogram({ mobile = false }) {
  const root = useRef()
  const tilt = useRef()
  const nMesh = useRef()
  const dMesh = useRef()
  const pts = useRef()
  const inner = useRef()
  const st = useRef({ ry: 0, rx: 0, out: 0, form: 0 })

  const { nGeo, dGeo, shapes } = useMemo(() => {
    const { n, d } = letterShapes()
    const opts = { depth: DEPTH, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.04, bevelSegments: mobile ? 2 : 4, curveSegments: mobile ? 40 : 72 }
    return { nGeo: new THREE.ExtrudeGeometry(n, opts), dGeo: new THREE.ExtrudeGeometry(d, opts), shapes: { n, d } }
  }, [mobile])

  // vidro fosco, claro e translúcido: deixa ver o fundo desfocado, com as arestas a acender
  const glass = useMemo(() => {
    const m = new THREE.MeshPhysicalMaterial({
      color: '#a9d2ff',
      roughness: 0.26,
      transmission: 1,
      thickness: 0.85,
      ior: 1.32,
      attenuationColor: new THREE.Color('#4f9dff'),
      attenuationDistance: 1.4,
      clearcoat: 0.5,
      clearcoatRoughness: 0.3,
      envMapIntensity: 1.25,
      specularIntensity: 0.8,
      transparent: true,
      opacity: 0,
    })
    m.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nvarying vec3 vObj;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvObj = position;')
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vObj;\nuniform vec2 uJunction;`)
      sh.uniforms.uJunction = { value: JUNCTION }
      sh.fragmentShader = sh.fragmentShader.replace(
        '#include <emissivemap_fragment>',
        `#include <emissivemap_fragment>
        float ndRim = pow(1.0 - abs(dot(normalize(-vViewPosition), normal)), 2.2);
        float ndG = smoothstep(-0.2, 2.6, vObj.y);
        vec2 ndJ = vObj.xy - uJunction;
        float ndGlow = exp(-dot(ndJ, ndJ) / 0.55);
        totalEmissiveRadiance += vec3(0.62, 0.86, 1.0) * ndRim * 1.1;
        totalEmissiveRadiance += mix(vec3(0.04, 0.14, 0.42), vec3(0.24, 0.5, 0.95), ndG) * 0.17;
        totalEmissiveRadiance += vec3(0.35, 0.86, 1.0) * ndGlow * 0.9;`
      )
    }
    return m
  }, [])

  // os pontos que formam o logótipo: chegam da esquerda, por faixas, como o fluxo de dados
  const pointsGeo = useMemo(() => {
    const count = mobile ? 900 : 1800
    const zFront = DEPTH + 0.05
    const target = sampleShapes([{ shape: shapes.n, z: zFront }, { shape: shapes.d, z: zFront - 0.12 }], count)
    const start = new Float32Array(count * 3)
    const seed = new Float32Array(count * 4)
    for (let i = 0; i < count; i++) {
      // valores aleatórios: o ponto de partida concreto vem do Flow (uEntry/uBack)
      start[i * 3] = Math.random(); start[i * 3 + 1] = Math.random(); start[i * 3 + 2] = Math.random()
      for (let k = 0; k < 4; k++) seed[i * 4 + k] = Math.random()
      // quem fica mais à direita na forma chega depois: o logótipo enche-se da esquerda para a direita
      seed[i * 4] = THREE.MathUtils.clamp(seed[i * 4] * 0.55 + (target[i * 3] / WIDTH) * 0.45, 0, 1)
    }
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(target.slice(), 3))
    g.setAttribute('aTarget', new THREE.BufferAttribute(target, 3))
    g.setAttribute('aStart', new THREE.BufferAttribute(start, 3))
    g.setAttribute('aSeed', new THREE.BufferAttribute(seed, 4))
    return g
  }, [shapes, mobile])

  const uniforms = useMemo(() => ({ uForm: { value: 0 }, uTime: { value: 0 }, uPixel: { value: 1 }, uSolid: { value: 0 }, uOpacity: { value: 1 }, uEntry: { value: new THREE.Vector3() }, uBack: { value: new THREE.Vector3() } }), [])

  useFrame((state, dt) => {
    const s = st.current
    const t = state.clock.elapsedTime
    dt = Math.min(dt, 0.05)
    const idle = !pointer.active || performance.now() / 1000 - pointer.time > 4
    const tx = idle ? Math.sin(t * 0.4) * 0.22 : pointer.x * 0.4
    const ty = idle ? Math.sin(t * 0.55 + 1) * 0.08 : -pointer.y * 0.22
    s.ry = damp(s.ry, tx, 3.2, dt)
    s.rx = damp(s.rx, ty, 3.2, dt)
    s.form = damp(s.form, scroll.form, 6, dt)
    s.out = damp(s.out, smooth(scroll.zoom, 0.02, 0.55), 6, dt)

    const f = s.form
    const solid = smooth(f, 0.55, 0.95) // o vidro aparece quando os pontos já desenharam a forma
    const k = s.out
    const fadeOut = 1 - smooth(k, 0.05, 0.6)

    tilt.current.rotation.set(s.rx + 0.12, s.ry - 0.3 + (1 - f) * 0.5, 0)
    // as duas letras encaixam no fim: o N vem da esquerda, o D chega de trás
    const snap = 1 - smooth(f, 0.5, 0.92)
    nMesh.current.position.set(-snap * 0.5, 0, snap * 0.2)
    dMesh.current.position.set(snap * 0.45, 0, -0.1 - snap * 0.8)

    glass.opacity = solid * fadeOut * 0.86 // nunca opaco: o fundo continua a ver-se através do vidro
    const u = uniforms
    u.uForm.value = f
    u.uTime.value = t
    u.uSolid.value = solid
    u.uOpacity.value = fadeOut
    u.uPixel.value = state.gl.getPixelRatio()

    const scale = (layout.portrait ? 0.86 : 0.72) * (0.92 + 0.08 * solid) * (1 - 0.4 * k)
    root.current.scale.setScalar(scale)
    root.current.position.set(0, 0.42 + Math.sin(t * 0.9) * 0.04 * solid + k * 1.4, -k * 1.2)
    root.current.visible = fadeOut > 0.01 && f > 0.005
    nMesh.current.visible = dMesh.current.visible = glass.opacity > 0.005
    // a entrada dos caminhos, passada para as coordenadas do logótipo
    root.current.updateMatrixWorld()
    inner.current.worldToLocal(u.uEntry.value.copy(flow.entry))
    inner.current.worldToLocal(u.uBack.value.copy(flow.back))
  })

  return (
    <group ref={root}>
      <group ref={tilt}>
        <group ref={inner} position={[-WIDTH / 2, -H / 2, -DEPTH / 2]}>
          <mesh ref={nMesh} geometry={nGeo} material={glass} />
          <mesh ref={dMesh} geometry={dGeo} material={glass} />
          <points ref={pts} geometry={pointsGeo} frustumCulled={false}>
            <shaderMaterial vertexShader={pointsVertex} fragmentShader={pointsFragment} uniforms={uniforms} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
          </points>
        </group>
        {/* brilho interior no encaixe das letras */}
        <pointLight color="#6cc8ff" intensity={2.2} distance={3} position={[JUNCTION.x - WIDTH / 2, JUNCTION.y - H / 2, 0.1]} />
      </group>
    </group>
  )
}
