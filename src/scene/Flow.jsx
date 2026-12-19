import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { flow, frameFor, layout, reduceMotion, scroll } from './state'

/* O fluxo do hero, a ideia do site numa imagem (como no banner):
   1. os papéis desfazem-se nos seus próprios pontos;
   2. os pontos experimentam vários caminhos: dois acabam em nada e os pontos que lá chegam são rejeitados;
      dois dão a volta; um é o melhor. Ao descer a página o fluxo "aprende" e quase tudo passa a ir pelo melhor;
      os pontos âmbar (a informação que importa) vão sempre por ele;
   3. os caminhos entram no ND e, quando o logótipo está formado, sai do outro lado um gráfico a subir
      que termina no ponto âmbar do resultado. */

const smooth = (x, a, b) => THREE.MathUtils.smoothstep(x, a, b)
const lerp = THREE.MathUtils.lerp
const damp = THREE.MathUtils.damp

const DEAD = 0
const DETOUR = 1
const BEST = 2
const SAMPLES = 96

// mais claros do que os pontos do fundo (#5ba8ff), para a corrente se distinguir
const C_DATA = new THREE.Color('#9ccfff')
const C_BEST = new THREE.Color('#d2ebff')
const C_PAPER = new THREE.Color('#e6edf6')
const C_SIGNAL = new THREE.Color('#f2b33d')
const C_REJECT = new THREE.Color('#5d6b82')
const C_FLASH = new THREE.Color('#d8e6ff')

// onde ficam os caminhos e o gráfico, consoante o ecrã
function buildLayout(aspect) {
  const f = frameFor(aspect)
  const V = (x, y, z = -0.3) => new THREE.Vector3(x, y, z)
  let lanes, chart, entry, back, uDissolve, vMin, vMax
  if (!f.portrait) {
    uDissolve = -Math.min(2.95, f.halfW * 0.74)
    const xs = uDissolve + 0.12
    entry = V(-1.05, 0.42, -0.15)
    const L = entry.x - xs
    const at = (a, y) => V(xs + a * L, y)
    lanes = [
      { kind: DEAD, pts: [at(0, 1.5), at(0.3, 1.62), at(0.55, 1.9), at(0.72, 2.25)] },
      { kind: DETOUR, pts: [at(0, 0.95), at(0.3, 1.32), at(0.6, 1.22), at(0.85, 0.72), entry] },
      { kind: BEST, pts: [at(0, 0.35), at(0.4, 0.5), at(0.75, 0.43), entry] },
      { kind: DETOUR, pts: [at(0, -0.3), at(0.3, -0.64), at(0.62, -0.46), at(0.86, 0.1), entry] },
      { kind: DEAD, pts: [at(0, -0.85), at(0.3, -1.0), at(0.55, -1.3), at(0.72, -1.68)] },
    ]
    back = at(0.6, 0.46)
    const x0 = 1.08
    const x1 = Math.min(3.55, f.halfW - 0.55)
    const ys = [0.28, 0.12, 0.55, 0.38, 0.98, 0.82, 1.65]
    chart = ys.map((y, i) => V(lerp(x0, x1, i / (ys.length - 1)), y, -0.15))
    vMin = -1.0; vMax = 1.8
  } else {
    // no telemóvel o fluxo desce do topo e o gráfico fica por baixo do logótipo
    uDissolve = -Math.min(3.55, f.halfH * 0.73)
    const ys = -uDissolve - 0.12
    entry = V(-0.95, 1.55, -0.15)
    const L = entry.y - ys
    const at = (a, x) => V(x, ys + a * L)
    const w = Math.min(1, f.halfW / 2.3)
    lanes = [
      { kind: DEAD, pts: [at(0, -1.7 * w), at(0.4, -1.86 * w), at(0.72, -2.0 * w), at(0.88, -2.08 * w)] },
      { kind: DETOUR, pts: [at(0, -0.95 * w), at(0.3, -1.45 * w), at(0.6, -1.5 * w), at(0.85, -1.2), entry] },
      { kind: BEST, pts: [at(0, -0.3 * w), at(0.4, -0.55), at(0.75, -0.85), entry] },
      { kind: DETOUR, pts: [at(0, 0.5 * w), at(0.3, 0.9 * w), at(0.62, 0.6 * w), at(0.86, -0.4), entry] },
      { kind: DEAD, pts: [at(0, 1.3 * w), at(0.35, 1.6 * w), at(0.68, 1.8 * w), at(0.86, 1.86 * w)] },
    ]
    back = at(0.6, -0.8)
    const pts = [[-1.6, -3.1], [-1.05, -2.8], [-0.55, -3.0], [0.0, -2.35], [0.55, -2.55], [1.1, -1.8], [1.55, -1.35]]
    chart = pts.map(([x, y]) => V(x * w, y, -0.15))
    vMin = -f.halfW * 0.75; vMax = f.halfW * 0.75
  }
  return { f, lanes, chart, entry, back, uDissolve, vMin, vMax }
}

// curva → pontos à mesma distância uns dos outros, mais a normal no plano do ecrã (para dar largura à corrente)
function sample(curve) {
  const pts = curve.getSpacedPoints(SAMPLES - 1)
  const pos = new Float32Array(SAMPLES * 3)
  const nrm = new Float32Array(SAMPLES * 2)
  pts.forEach((p, i) => {
    pos.set([p.x, p.y, p.z], i * 3)
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(SAMPLES - 1, i + 1)]
    const tx = b.x - a.x, ty = b.y - a.y
    const l = Math.hypot(tx, ty) || 1
    nrm[i * 2] = -ty / l; nrm[i * 2 + 1] = tx / l
  })
  return { pos, nrm, len: curve.getLength() }
}

function at(smp, s, out) {
  const f = Math.min(Math.max(s, 0), 1) * (SAMPLES - 1)
  const i = Math.min(Math.floor(f), SAMPLES - 2)
  const k = f - i
  const p = smp.pos
  out.x = p[i * 3] + (p[i * 3 + 3] - p[i * 3]) * k
  out.y = p[i * 3 + 1] + (p[i * 3 + 4] - p[i * 3 + 1]) * k
  out.z = p[i * 3 + 2] + (p[i * 3 + 5] - p[i * 3 + 2]) * k
  out.nx = smp.nrm[i * 2]; out.ny = smp.nrm[i * 2 + 1]
  return out
}

const tubeVertex = /* glsl */ `
  varying float vU;
  void main() {
    vU = uv.x;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`
const tubeFragment = /* glsl */ `
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform float uGrad;
  uniform float uAlpha;
  uniform float uDraw;
  uniform float uTime;
  uniform float uPulse;
  uniform float uEndFade;
  varying float vU;
  void main() {
    float drawn = 1.0 - smoothstep(uDraw - 0.015, uDraw, vU);
    // a ponta brilha enquanto a linha se desenha
    float head = exp(-pow((vU - uDraw) * 30.0, 2.0)) * (1.0 - step(0.999, uDraw));
    // um impulso de luz percorre o melhor caminho
    float d = fract(uTime * 0.45 - vU);
    float band = exp(-d * d * 90.0) * uPulse;
    float endFade = mix(1.0, smoothstep(1.0, 0.7, vU), uEndFade);
    vec3 col = mix(uColorA, uColorB, smoothstep(uGrad, 1.0, vU));
    float a = uAlpha * endFade * (drawn * (1.0 + band * 2.2) + head * 2.0);
    gl_FragColor = vec4(col, a);
  }
`

const pointVertex = /* glsl */ `
  attribute vec3 aColor;
  attribute float aAlpha;
  attribute float aSize;
  uniform float uPixel;
  uniform float uDist;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    vColor = aColor;
    vAlpha = aAlpha;
    gl_PointSize = aSize * uPixel * uDist / -mv.z;
  }
`
const pointFragment = /* glsl */ `
  uniform float uOpacity;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    float r = length(gl_PointCoord - 0.5);
    if (r > 0.5) discard;
    // núcleo nítido com uma pequena auréola: lê-se melhor do que os pontos difusos do fundo
    float a = smoothstep(0.5, 0.32, r) * 0.55 + smoothstep(0.32, 0.12, r) * 0.45;
    gl_FragColor = vec4(vColor, a * vAlpha * uOpacity);
  }
`

function tubeMaterial(colorA, colorB, grad = 2) {
  return new THREE.ShaderMaterial({
    vertexShader: tubeVertex,
    fragmentShader: tubeFragment,
    uniforms: {
      uColorA: { value: new THREE.Color(colorA) },
      uColorB: { value: new THREE.Color(colorB) },
      uGrad: { value: grad },
      uAlpha: { value: 0 },
      uDraw: { value: 1 },
      uTime: { value: 0 },
      uPulse: { value: 0 },
      uEndFade: { value: 0 },
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  })
}

// reservas no início do conjunto de pontos: as duas pontas sem saída e o ponto do resultado (núcleo + halo)
const CAP0 = 0
const CORE = 2
const HALO = 3
const FREE = 4

export default function Flow({ mobile = false }) {
  const { size } = useThree()
  const aspect = size.width / size.height
  const portrait = aspect < 0.9
  // só reconstrói quando o enquadramento muda de facto
  const bucket = Math.round(aspect * 20)
  const L = useMemo(() => buildLayout(bucket / 20), [bucket]) // eslint-disable-line react-hooks/exhaustive-deps
  const pxWorld = (2 * L.f.halfH) / Math.max(1, size.height)

  const lanes = useMemo(() => L.lanes.map((ln) => {
    const curve = new THREE.CatmullRomCurve3(ln.pts, false, 'centripetal')
    const r = (ln.kind === BEST ? 1.7 : 1.3) * pxWorld
    const geo = new THREE.TubeGeometry(curve, 120, r, 5, false)
    const mat = ln.kind === BEST
      ? tubeMaterial('#5ba8ff', '#bfe2ff', 0.2)
      : ln.kind === DETOUR ? tubeMaterial('#4a8ae6', '#6aaeff', 0.3) : tubeMaterial('#4a6fa6', '#7d8ba3', 0.4)
    if (ln.kind === DEAD) mat.uniforms.uEndFade.value = 0.6
    // brilho largo e suave à volta do melhor caminho
    const glow = ln.kind === BEST ? { geo: new THREE.TubeGeometry(curve, 120, r * 4.5, 6, false), mat: tubeMaterial('#2f78ff', '#8fcaff', 0.3) } : null
    return { ...ln, curve, geo, mat, glow, smp: sample(curve) }
  }), [L, pxWorld])

  const chart = useMemo(() => {
    const path = new THREE.CurvePath()
    for (let i = 0; i < L.chart.length - 1; i++) path.add(new THREE.LineCurve3(L.chart[i], L.chart[i + 1]))
    const r = 1.5 * pxWorld
    return {
      path,
      geo: new THREE.TubeGeometry(path, 260, r, 5, false),
      mat: tubeMaterial('#5ba8ff', '#f2b33d', 0.55),
      glowGeo: new THREE.TubeGeometry(path, 260, r * 4, 6, false),
      glowMat: tubeMaterial('#1e5eff', '#f2b33d', 0.55),
      smp: sample(path),
      end: L.chart[L.chart.length - 1],
    }
  }, [L, pxWorld])

  // os pontos que correm pelos caminhos
  const N = mobile ? 420 : 820
  const P = useMemo(() => ({
    st: new Uint8Array(N), // 0 livre · 1 a sair do papel · 2 no caminho · 3 rejeitado · 4 no gráfico · 9 fixo
    ln: new Int8Array(N),
    s: new Float32Array(N),
    t: new Float32Array(N),
    dur: new Float32Array(N),
    spd: new Float32Array(N),
    j: new Float32Array(N),
    sig: new Uint8Array(N),
    from: new Float32Array(N * 3),
    ctrl: new Float32Array(N * 3),
    cursor: FREE,
  }), [N])
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3).setUsage(THREE.DynamicDrawUsage))
    g.setAttribute('aColor', new THREE.BufferAttribute(new Float32Array(N * 3), 3).setUsage(THREE.DynamicDrawUsage))
    g.setAttribute('aAlpha', new THREE.BufferAttribute(new Float32Array(N), 1).setUsage(THREE.DynamicDrawUsage))
    g.setAttribute('aSize', new THREE.BufferAttribute(new Float32Array(N), 1).setUsage(THREE.DynamicDrawUsage))
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 50)
    return g
  }, [N])
  const pUniforms = useMemo(() => ({ uPixel: { value: 1 }, uDist: { value: 9.4 }, uOpacity: { value: 1 } }), [])

  const root = useRef()
  const st = useRef({ out: 0, learn: 0.25, acc: 0, form: 0, caps: [0, 0] })
  const tmp = useMemo(() => ({ x: 0, y: 0, z: 0, nx: 0, ny: 0 }), [])
  const weights = useMemo(() => new Float32Array(5), [])
  const col0 = useMemo(() => new THREE.Color(), [])

  // publica o enquadramento para os papéis e para o ND
  layout.portrait = portrait
  layout.d = L.f.d
  layout.halfW = L.f.halfW
  layout.halfH = L.f.halfH
  layout.pxWorld = pxWorld
  layout.uDissolve = L.uDissolve
  layout.vMin = L.vMin
  layout.vMax = L.vMax
  layout.key = `${bucket}`
  layout.ready = true
  flow.entry.copy(L.entry)
  flow.back.copy(L.back)

  function claim() {
    for (let k = 0; k < N - FREE; k++) {
      const i = P.cursor
      P.cursor = P.cursor + 1 >= N ? FREE : P.cursor + 1
      if (P.st[i] === 0) return i
    }
    return -1
  }

  function pickLane(sig, total) {
    if (sig) return 2
    let r = Math.random() * total
    for (let i = 0; i < 5; i++) { r -= weights[i]; if (r <= 0) return i }
    return 2
  }

  function speedFor(kind) {
    return (kind === BEST ? 0.95 : kind === DETOUR ? 0.72 : 0.78) * (0.85 + Math.random() * 0.3)
  }

  useFrame((state, dt) => {
    dt = Math.min(dt, 0.05)
    const S = st.current
    const t = state.clock.elapsedTime
    S.form = damp(S.form, scroll.form, 6, dt)
    S.out = damp(S.out, smooth(scroll.zoom, 0.02, 0.55), 6, dt)
    const f = S.form
    const gf = 1 - smooth(S.out, 0.05, 0.5)
    root.current.visible = gf > 0.01
    if (gf <= 0.01) return

    // quanto o fluxo já "aprendeu" qual é o melhor caminho
    const learn = 0.25 + 0.75 * smooth(f, 0.04, 0.5)
    S.learn = learn
    let total = 0
    lanes.forEach((ln, i) => {
      weights[i] = ln.kind === BEST ? lerp(1, 6, learn) : ln.kind === DETOUR ? lerp(1, 0.45, learn) : lerp(1, 0.1, learn)
      total += weights[i]
    })
    const chartDraw = smooth(f, 0.72, 0.97)
    const tempo = (reduceMotion ? 0.4 : 1) * (1 + f * 0.9)

    // caminhos
    lanes.forEach((ln) => {
      const u = ln.mat.uniforms
      u.uTime.value = t
      u.uAlpha.value = gf * (ln.kind === BEST ? lerp(0.5, 1, learn) : ln.kind === DETOUR ? lerp(0.5, 0.36, learn) : lerp(0.5, 0.3, learn))
      if (ln.kind === BEST) {
        u.uPulse.value = smooth(learn, 0.5, 0.9)
        const g = ln.glow.mat.uniforms
        g.uTime.value = t
        g.uAlpha.value = gf * 0.16 * smooth(learn, 0.35, 0.9)
        g.uPulse.value = u.uPulse.value
      }
    })
    const cu = chart.mat.uniforms
    cu.uDraw.value = chartDraw
    cu.uAlpha.value = gf * 0.95 * (chartDraw > 0.001 ? 1 : 0)
    cu.uTime.value = t
    cu.uPulse.value = smooth(chartDraw, 0.9, 1) * 0.6
    const cg = chart.glowMat.uniforms
    cg.uDraw.value = chartDraw
    cg.uAlpha.value = gf * 0.14 * (chartDraw > 0.001 ? 1 : 0)

    // novos pontos: os que saem de cada papel + um fio constante vindo de fora do ecrã
    while (flow.events.length) {
      const ev = flow.events.shift()
      for (let k = 0; k < ev.n; k++) {
        const i = claim()
        if (i < 0) break
        const sig = Math.random() < 0.06 ? 1 : 0
        const ln = pickLane(sig, total)
        P.st[i] = 1; P.ln[i] = ln; P.sig[i] = sig; P.t[i] = 0
        P.dur[i] = 0.6 + Math.random() * 0.6
        P.j[i] = (Math.random() - 0.5) * 0.14 * (pxWorld / 0.0056)
        P.spd[i] = speedFor(lanes[ln].kind)
        const fx = ev.x + (Math.random() - 0.5) * 0.25, fy = ev.y + (Math.random() - 0.5) * 0.3
        P.from.set([fx, fy, ev.z], i * 3)
        // espalham-se um pouco antes de procurar o caminho
        const a = Math.random() * Math.PI * 2, r = 0.25 + Math.random() * 0.4
        P.ctrl.set([fx + Math.cos(a) * r, fy + Math.sin(a) * r, ev.z + 0.3], i * 3)
      }
    }
    S.acc += dt * (mobile ? 12 : 24) * tempo
    while (S.acc >= 1) {
      S.acc -= 1
      const i = claim()
      if (i < 0) break
      const sig = Math.random() < 0.06 ? 1 : 0
      const ln = pickLane(sig, total)
      P.st[i] = 2; P.ln[i] = ln; P.sig[i] = sig; P.s[i] = 0; P.t[i] = 0
      P.j[i] = (Math.random() - 0.5) * 0.14 * (pxWorld / 0.0056)
      P.spd[i] = speedFor(lanes[ln].kind)
    }

    const pos = geo.attributes.position.array
    const col = geo.attributes.aColor.array
    const alp = geo.attributes.aAlpha.array
    const siz = geo.attributes.aSize.array
    const put = (i, x, y, z, c, a, sz) => {
      pos[i * 3] = x; pos[i * 3 + 1] = y; pos[i * 3 + 2] = z
      col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b
      alp[i] = a; siz[i] = sz
    }
    const c = col0

    for (let i = FREE; i < N; i++) {
      const s0 = P.st[i]
      if (s0 === 0) { alp[i] = 0; siz[i] = 0; continue }
      const lane = lanes[P.ln[i]]
      const sig = P.sig[i]
      if (s0 === 1) {
        // a sair do papel: curva suave até ao início do caminho, do branco do papel para o azul
        P.t[i] += (dt * tempo) / P.dur[i]
        const k = Math.min(P.t[i], 1)
        const e = 1 - Math.pow(1 - k, 3)
        at(lane.smp, 0, tmp)
        const tx = tmp.x + tmp.nx * P.j[i], ty = tmp.y + tmp.ny * P.j[i], tz = tmp.z
        const o = i * 3
        const ax = P.from[o] + (P.ctrl[o] - P.from[o]) * e, bx = P.ctrl[o] + (tx - P.ctrl[o]) * e
        const ay = P.from[o + 1] + (P.ctrl[o + 1] - P.from[o + 1]) * e, by = P.ctrl[o + 1] + (ty - P.ctrl[o + 1]) * e
        const az = P.from[o + 2] + (P.ctrl[o + 2] - P.from[o + 2]) * e, bz = P.ctrl[o + 2] + (tz - P.ctrl[o + 2]) * e
        c.copy(C_PAPER).lerp(sig ? C_SIGNAL : C_DATA, smooth(k, 0.1, 0.9))
        put(i, ax + (bx - ax) * e, ay + (by - ay) * e, az + (bz - az) * e, c, 0.95, 3.4 + sig * 1.6)
        if (k >= 1) { P.st[i] = 2; P.s[i] = 0; P.t[i] = 1 }
      } else if (s0 === 2) {
        P.t[i] += dt
        P.s[i] += (dt * tempo * P.spd[i]) / lane.smp.len
        const s = P.s[i]
        at(lane.smp, s, tmp)
        // as correntes juntam-se à entrada do ND; nas que não têm saída continuam soltas
        const jj = P.j[i] * (lane.kind === DEAD ? 1 : 1 - smooth(s, 0.55, 1))
        const best = lane.kind === BEST
        c.copy(sig ? C_SIGNAL : best ? C_BEST : C_DATA)
        const a = smooth(P.t[i], 0, 0.35) * (lane.kind === DEAD ? 1 : 1 - smooth(s, 0.93, 1)) 
        put(i, tmp.x + tmp.nx * jj, tmp.y + tmp.ny * jj, tmp.z, c, a, (best ? 5 : 4.6) + sig * 2)
        if (s >= 1) {
          if (lane.kind === DEAD) {
            P.st[i] = 3; P.t[i] = 0
            const cap = P.ln[i] === 0 ? 0 : 1
            S.caps[cap] = 1
          } else if (chartDraw > 0.95 && (sig || Math.random() < 0.3)) {
            P.st[i] = 4; P.s[i] = 0; P.t[i] = 0; P.spd[i] = 0.85 + Math.random() * 0.3
          } else P.st[i] = 0
        }
      } else if (s0 === 3) {
        // rejeitado: acende um instante, perde a cor e apaga-se
        P.t[i] += dt / 0.7
        const k = P.t[i]
        at(lane.smp, 1, tmp)
        const drift = k * 0.25
        c.copy(C_FLASH).lerp(C_REJECT, smooth(k, 0.05, 0.4))
        put(i, tmp.x + tmp.nx * P.j[i] * (1 + k * 3), tmp.y + tmp.ny * P.j[i] * (1 + k * 3) - drift * 0.3, tmp.z - drift, c, (1 - k) * 1.2, 3.4 + k * 3)
        if (k >= 1) P.st[i] = 0
      } else if (s0 === 4) {
        // saiu do ND com o resultado: percorre o gráfico até ao ponto âmbar
        P.t[i] += dt
        P.s[i] += (dt * tempo * P.spd[i]) / chart.smp.len
        const s = P.s[i]
        at(chart.smp, s, tmp)
        c.copy(C_DATA).lerp(C_SIGNAL, sig ? 1 : smooth(s, 0.5, 1))
        put(i, tmp.x, tmp.y, tmp.z + 0.01, c, smooth(P.t[i], 0, 0.25) * (1 - smooth(s, 0.94, 1)), 3 + sig * 1.6)
        if (s >= 1) { P.st[i] = 0; flow.pulse = 1 }
      }
    }

    // pontas sem saída: um ponto discreto que pisca quando rejeita alguém
    ;[0, 4].forEach((li, k) => {
      S.caps[k] = Math.max(0, S.caps[k] - dt * 3)
      at(lanes[li].smp, 1, tmp)
      c.copy(C_REJECT).lerp(C_FLASH, S.caps[k] * 0.7)
      put(CAP0 + k, tmp.x, tmp.y, tmp.z, c, 0.55 + S.caps[k] * 0.6, 7 + S.caps[k] * 4)
    })
    // o resultado: aparece quando o gráfico chega ao fim e pulsa a cada ponto que chega
    flow.pulse = Math.max(0, flow.pulse - dt * 2.5)
    const pop = smooth(chartDraw, 0.94, 1)
    const e = chart.end
    put(CORE, e.x, e.y, e.z + 0.02, C_SIGNAL, pop, 9 * (1 - Math.pow(1 - pop, 3)) * (1 + flow.pulse * 0.25))
    put(HALO, e.x, e.y, e.z + 0.01, C_SIGNAL, pop * (0.22 + flow.pulse * 0.25), 44 * (0.6 + 0.4 * pop) * (1 + flow.pulse * 0.35))

    geo.attributes.position.needsUpdate = true
    geo.attributes.aColor.needsUpdate = true
    geo.attributes.aAlpha.needsUpdate = true
    geo.attributes.aSize.needsUpdate = true
    pUniforms.uPixel.value = state.gl.getPixelRatio()
    pUniforms.uDist.value = L.f.d
    pUniforms.uOpacity.value = gf
  })

  return (
    <group ref={root}>
      {lanes.map((ln, i) => (
        <group key={i}>
          {ln.glow && <mesh geometry={ln.glow.geo} material={ln.glow.mat} renderOrder={0} frustumCulled={false} />}
          <mesh geometry={ln.geo} material={ln.mat} renderOrder={0} frustumCulled={false} />
        </group>
      ))}
      <mesh geometry={chart.glowGeo} material={chart.glowMat} renderOrder={0} frustumCulled={false} />
      <mesh geometry={chart.geo} material={chart.mat} renderOrder={0} frustumCulled={false} />
      <points geometry={geo} frustumCulled={false} renderOrder={1}>
        <shaderMaterial vertexShader={pointVertex} fragmentShader={pointFragment} uniforms={pUniforms} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
      </points>
    </group>
  )
}
