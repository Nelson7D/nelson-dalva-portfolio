// Estado partilhado entre o DOM e a cena 3D, sem passar por React (muda a cada frame).
export const pointer = { x: 0, y: 0, active: false, time: -Infinity }
export const scroll = { zoom: 0, order: 0, fade: 0, avatarX: 0 }
