import { useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { pointer, scroll } from './state'

/* Fundo de dados: milhares de pontos que correm da esquerda para a direita.
   No topo da página são correntes desordenadas que convergem para o avatar;
   à medida que se desce pelo "Sobre", arrumam-se em faixas paralelas e regulares.
   É a ideia do site: pegar num processo confuso e pô-lo a correr em ordem. */

const vertex = /* glsl */ `
  attribute vec4 aSeed;
  uniform float uTime;
  uniform float uOrder;
  uniform vec2 uMouse;
  uniform float uPixel;
  uniform float uSize;
  varying float vSignal;
  varying float vAlpha;

  void main() {
    float W = 9.5;
    // correntes desordenadas que se afunilam no centro
    float speed = 0.035 + aSeed.w * 0.07;
    float fx = fract(aSeed.x + uTime * speed);
    float x = (fx * 2.0 - 1.0) * W;
    float lane = aSeed.y * 2.0 - 1.0;
    float funnel = mix(1.0, 0.22, exp(-x * x / 7.0));
    float y = lane * 3.4 * funnel + sin(x * 0.55 + aSeed.z * 6.2831 + uTime * 0.45) * 0.42 * funnel + 0.45;
    vec3 chaos = vec3(x, y, -1.6 - aSeed.z * 4.5);

    // faixas regulares, todas à mesma velocidade
    float idx = floor(aSeed.y * 18.0);
    float fo = fract(aSeed.x + uTime * 0.055);
    vec3 order = vec3((fo * 2.0 - 1.0) * W, (idx / 17.0 * 2.0 - 1.0) * 3.1 + 0.5, -2.4 - mod(idx, 3.0) * 0.5);

    float k = smoothstep(0.0, 1.0, uOrder);
    vec3 p = mix(chaos, order, k);

    // o cursor afasta os pontos (só no modo desordenado)
    vec2 d = p.xy - uMouse;
    float dist = length(d);
    p.xy += d / max(dist, 0.001) * 0.55 * exp(-dist * dist * 1.4) * (1.0 - k);

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    vSignal = step(0.988, aSeed.w);
    float edge = mix(fx, fo, k);
    vAlpha = smoothstep(0.0, 0.08, edge) * smoothstep(1.0, 0.92, edge);
    gl_PointSize = uSize * (1.0 + vSignal * 0.9) * uPixel / -mv.z;
  }
`

const fragment = /* glsl */ `
  uniform vec3 uData;
  uniform vec3 uSignalColor;
  uniform float uOpacity;
  varying float vSignal;
  varying float vAlpha;
  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float r = length(c);
    if (r > 0.5) discard;
    float a = smoothstep(0.5, 0.1, r);
    vec3 col = mix(uData, uSignalColor, vSignal);
    gl_FragColor = vec4(col, a * vAlpha * uOpacity * mix(0.8, 1.0, vSignal));
  }
`

export default function DataField({ count = 7000 }) {
  const mat = useRef()
  const { viewport, camera } = useThree()
  const geo = useMemo(() => {
    const g = new THREE.BufferGeometry()
    const seeds = new Float32Array(count * 4)
    for (let i = 0; i < seeds.length; i++) seeds[i] = Math.random()
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(count * 3), 3))
    g.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 4))
    g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, -3), 30)
    return g
  }, [count])

  const uniforms = useMemo(() => ({
    uTime: { value: 0 },
    uOrder: { value: 0 },
    uMouse: { value: new THREE.Vector2(99, 99) },
    uPixel: { value: 1 },
    uSize: { value: 60 },
    uData: { value: new THREE.Color('#5ba8ff') },
    uSignalColor: { value: new THREE.Color('#f2b33d') },
    uOpacity: { value: 1 },
  }), [])

  const tmp = useMemo(() => new THREE.Vector3(), [])
  useFrame((state, dt) => {
    const u = mat.current.uniforms
    u.uTime.value += Math.min(dt, 0.05)
    u.uOrder.value = THREE.MathUtils.damp(u.uOrder.value, scroll.order, 5, dt)
    // no hero o fundo recua para o fluxo dos caminhos se ler; volta em pleno no "Sobre"
    const quiet = (0.3 + 0.7 * THREE.MathUtils.smoothstep(scroll.form, 0.05, 0.5)) * (1 - THREE.MathUtils.smoothstep(scroll.zoom, 0.3, 0.9))
    u.uOpacity.value = THREE.MathUtils.damp(u.uOpacity.value, 1 - 0.6 * quiet, 5, dt)
    u.uPixel.value = state.gl.getPixelRatio()
    // cursor projectado no plano onde vivem os pontos (z ≈ -3)
    if (pointer.active) {
      tmp.set(pointer.x, pointer.y, 0.5).unproject(camera).sub(camera.position).normalize()
      const tHit = (-3 - camera.position.z) / tmp.z
      u.uMouse.value.set(camera.position.x + tmp.x * tHit, camera.position.y + tmp.y * tHit)
    }
  })

  return (
    <points geometry={geo} frustumCulled={false} renderOrder={-1}>
      <shaderMaterial ref={mat} vertexShader={vertex} fragmentShader={fragment} uniforms={uniforms} transparent depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  )
}
