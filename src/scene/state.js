import * as THREE from 'three'

// Estado partilhado entre o DOM e a cena 3D, sem passar por React (muda a cada frame).
export const pointer = { x: 0, y: 0, active: false, time: -Infinity }
// form: 0 → 1 enquanto o logótipo ND se forma no topo; zoom: 0 → 1 da formação até ao "Sobre"
export const scroll = { form: 0, zoom: 0, order: 0, fade: 0, avatarX: 0 }

export const reduceMotion = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

/* Enquadramento da câmara no topo da página, para um dado formato de ecrã.
   d = distância da câmara; halfW/halfH = meia largura/altura visível no plano z = 0. */
export function frameFor(aspect) {
  const portrait = aspect < 0.9
  const d = portrait ? 13 + (0.9 - aspect) * 12 : 9.4
  const halfH = d * Math.tan((15 * Math.PI) / 180)
  return { portrait, d, halfH, halfW: halfH * aspect }
}

/* O fluxo do hero: papéis → pontos → caminhos → ND → resultado.
   layout: onde as coisas ficam (calculado pelo Flow consoante o ecrã; lido pelos papéis e pelo ND).
   flow.events: cada papel que se desfaz deixa aqui um pedido para o Flow soltar os seus pontos. */
export const layout = {
  ready: false,
  key: '',
  portrait: false,
  d: 9.4,
  halfW: 4,
  halfH: 2.5,
  pxWorld: 0.0056, // tamanho de um píxel CSS no plano z = 0
  uDissolve: -2.7, // onde os papéis se desfazem, medido ao longo do fluxo
  vMin: -0.9, // faixa, de través, por onde os papéis passam
  vMax: 1.7,
}

export const flow = {
  events: [],
  entry: new THREE.Vector3(-1.05, 0.42, -0.15), // onde os caminhos entram no ND
  back: new THREE.Vector3(-1.6, 0.42, -0.2), // um pouco antes, no caminho escolhido
  pulse: 0,
}

// ao longo do fluxo (u) e de través (v) → coordenadas da cena. No telemóvel o fluxo desce do topo.
export function flowToWorld(u, v, z, out) {
  if (layout.portrait) return out.set(v, -u, z)
  return out.set(u, v, z)
}
