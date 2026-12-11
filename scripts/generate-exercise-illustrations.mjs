/**
 * Genera las ilustraciones de los ejercicios (SVG) en public/images/exercises/.
 *
 *   node scripts/generate-exercise-illustrations.mjs
 *
 * Cada ejercicio se describe como datos: la cabeza, el torso y las extremidades son
 * polilíneas sobre un lienzo de 120 × 120 (suelo en y = 104), y el material
 * (discos, mancuernas, bancos, barras) son primitivas. Así todas las imágenes
 * comparten estilo y paleta, y añadir un ejercicio es añadir una entrada.
 * Para usar una foto real, basta con apuntar `image` del ejercicio a otro archivo.
 */
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const OUT_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'images', 'exercises')

// Paleta del diseño "Pulso".
const C = {
  bgFrom: '#F4EEFF',
  bgTo: '#E5EEFF',
  floor: '#CCC3D8',
  skin: '#2B2140',
  shirt: '#7C3AED',
  shorts: '#3F465C',
  metal: '#565E74',
  plate: '#3F465C',
  plateHub: '#D2BBFF',
  pad: '#9A92A8',
}

const FLOOR_Y = 104

/* ---------- Primitivas SVG ---------- */
const pts = (points) => points.map(([x, y]) => `${x},${y}`).join(' ')
const polyline = (points, color, width, opacity = 1) =>
  `<polyline points="${pts(points)}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"${opacity < 1 ? ` opacity="${opacity}"` : ''}/>`

const PROPS = {
  plate: ({ at: [x, y], r = 12 }) =>
    `<circle cx="${x}" cy="${y}" r="${r}" fill="${C.plate}"/><circle cx="${x}" cy="${y}" r="${r * 0.62}" fill="none" stroke="${C.plateHub}" stroke-width="1.5" opacity=".6"/><circle cx="${x}" cy="${y}" r="${r * 0.22}" fill="${C.plateHub}"/>`,
  dumbbell: ({ at: [x, y], angle = 0 }) =>
    `<g transform="translate(${x} ${y}) rotate(${angle})"><rect x="-7" y="-1.5" width="14" height="3" rx="1.5" fill="${C.metal}"/><rect x="-9" y="-5" width="5" height="10" rx="2" fill="${C.plate}"/><rect x="4" y="-5" width="5" height="10" rx="2" fill="${C.plate}"/></g>`,
  bar: ({ from, to, width = 3, color = C.metal }) => polyline([from, to], color, width),
  pad: ({ from, to, width = 6 }) => polyline([from, to], C.pad, width),
  path: ({ points, width = 3, color = C.metal }) => polyline(points, color, width),
}

/* ---------- Figura ---------- */
function figure({ head, torso, hips = torso.at(-1), limbsBack = [], limbsFront = [] }) {
  const back = limbsBack.map((limb) => polyline(limb, C.skin, 6.5, 0.4)).join('')
  const front = limbsFront.map((limb) => polyline(limb, C.skin, 6.5)).join('')
  const shorts = `<circle cx="${hips[0]}" cy="${hips[1]}" r="5.5" fill="${C.shorts}"/>`
  const body = polyline(torso, C.shirt, 10)
  const headSvg = `<circle cx="${head[0]}" cy="${head[1]}" r="7" fill="${C.skin}"/>`
  return back + shorts + body + headSvg + front
}

function svg(name, { propsBack = [], pose, propsFront = [] }) {
  const renderProps = (list) => list.map((p) => PROPS[p.kind](p)).join('')
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" role="img" aria-label="${name}">
<defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${C.bgFrom}"/><stop offset="1" stop-color="${C.bgTo}"/></linearGradient></defs>
<rect width="120" height="120" fill="url(#bg)"/>
<circle cx="96" cy="20" r="34" fill="#FFFFFF" opacity=".55"/>
<line x1="6" y1="${FLOOR_Y + 1.5}" x2="114" y2="${FLOOR_Y + 1.5}" stroke="${C.floor}" stroke-width="2" stroke-linecap="round"/>
${renderProps(propsBack)}${figure(pose)}${renderProps(propsFront)}
</svg>
`
}

/* ---------- Ejercicios ---------- */
const bench = (x1, x2, y) => [
  { kind: 'pad', from: [x1, y], to: [x2, y] },
  { kind: 'bar', from: [x1 + 4, y + 3], to: [x1 + 4, FLOOR_Y] },
  { kind: 'bar', from: [x2 - 4, y + 3], to: [x2 - 4, FLOOR_Y] },
]
const pullUpFrame = (y) => [
  { kind: 'bar', from: [26, y], to: [94, y], width: 3.5 },
  { kind: 'bar', from: [28, y], to: [28, FLOOR_Y], width: 3 },
  { kind: 'bar', from: [92, y], to: [92, FLOOR_Y], width: 3 },
]

const EXERCISES = {
  'bench-press': {
    name: 'Press de banca',
    propsBack: bench(18, 84, 80),
    pose: {
      head: [24, 70],
      torso: [[32, 74], [66, 75]],
      limbsBack: [[[34, 74], [30, 58], [36, 44]]],
      limbsFront: [[[66, 75], [84, 66], [92, 103]], [[34, 74], [32, 58], [37, 44]]],
    },
    propsFront: [{ kind: 'plate', at: [37, 42], r: 12 }],
  },
  'incline-dumbbell-press': {
    name: 'Press inclinado',
    propsBack: [
      { kind: 'pad', from: [64, 86], to: [36, 50], width: 7 },
      { kind: 'pad', from: [58, 88], to: [84, 88] },
      { kind: 'bar', from: [70, 90], to: [70, FLOOR_Y] },
    ],
    pose: {
      head: [38, 40],
      torso: [[44, 49], [64, 80]],
      limbsBack: [[[46, 50], [40, 38], [50, 24]]],
      limbsFront: [[[64, 80], [84, 76], [90, 103]], [[46, 50], [42, 38], [52, 24]]],
    },
    propsFront: [{ kind: 'dumbbell', at: [52, 22], angle: -40 }],
  },
  'push-up': {
    name: 'Flexiones',
    pose: {
      head: [92, 58],
      torso: [[84, 64], [48, 80]],
      limbsBack: [[[82, 66], [80, 84], [82, 103]]],
      limbsFront: [[[48, 80], [32, 91], [14, 102]], [[84, 66], [84, 84], [86, 103]]],
    },
  },
  'pull-up': {
    name: 'Dominadas',
    propsBack: pullUpFrame(16),
    pose: {
      head: [62, 11],
      torso: [[60, 24], [58, 58]],
      limbsBack: [[[58, 26], [48, 34], [50, 16]], [[58, 58], [60, 78], [48, 90]]],
      limbsFront: [[[58, 58], [62, 78], [52, 92]], [[60, 26], [72, 34], [68, 16]]],
    },
  },
  'barbell-row': {
    name: 'Remo con barra',
    pose: {
      head: [88, 40],
      torso: [[80, 47], [46, 68]],
      limbsBack: [[[46, 68], [58, 84], [54, 103]], [[78, 49], [66, 62], [72, 72]]],
      limbsFront: [[[46, 68], [60, 85], [58, 103]], [[78, 49], [68, 64], [74, 74]]],
    },
    propsFront: [{ kind: 'plate', at: [74, 76], r: 12 }],
  },
  'back-squat': {
    name: 'Sentadilla trasera',
    // La barra va detrás de la figura: descansa sobre la espalda.
    propsBack: [{ kind: 'plate', at: [58, 46], r: 12 }],
    pose: {
      head: [72, 36],
      torso: [[66, 45], [50, 80]],
      limbsBack: [[[50, 80], [74, 84], [62, 103]], [[64, 46], [54, 54], [60, 44]]],
      limbsFront: [[[50, 80], [78, 84], [66, 103]], [[64, 46], [56, 56], [62, 44]]],
    },
  },
  'romanian-deadlift': {
    name: 'Peso muerto rumano',
    pose: {
      head: [92, 44],
      torso: [[84, 50], [54, 62]],
      limbsBack: [[[54, 62], [62, 82], [58, 103]], [[82, 52], [80, 68], [78, 82]]],
      limbsFront: [[[54, 62], [66, 83], [64, 103]], [[82, 52], [82, 68], [80, 83]]],
    },
    propsFront: [{ kind: 'plate', at: [80, 85], r: 12 }],
  },
  'bulgarian-split-squat': {
    name: 'Zancadas búlgaras',
    propsBack: bench(10, 38, 74),
    pose: {
      head: [60, 30],
      torso: [[59, 39], [56, 74]],
      limbsBack: [[[56, 74], [48, 96], [30, 72]], [[58, 41], [56, 56], [56, 72]]],
      limbsFront: [[[56, 74], [80, 80], [82, 103]], [[60, 41], [62, 56], [62, 72]]],
    },
    propsFront: [{ kind: 'dumbbell', at: [62, 76], angle: 0 }],
  },
  'incline-leg-press': {
    name: 'Prensa inclinada',
    propsBack: [
      { kind: 'path', points: [[14, FLOOR_Y], [108, FLOOR_Y], [108, 30]], width: 3 },
      { kind: 'bar', from: [52, FLOOR_Y], to: [106, 34], width: 4 },
      { kind: 'pad', from: [18, 62], to: [50, 96], width: 8 },
      { kind: 'pad', from: [80, 44], to: [96, 70], width: 5 },
    ],
    pose: {
      head: [22, 52],
      torso: [[28, 62], [48, 86]],
      limbsBack: [[[48, 86], [64, 56], [84, 58]], [[30, 64], [40, 80], [52, 92]]],
      limbsFront: [[[48, 86], [68, 60], [88, 62]], [[30, 64], [42, 82], [54, 94]]],
    },
  },
  'hip-thrust': {
    name: 'Hip thrust con barra',
    propsBack: bench(10, 40, 68),
    pose: {
      head: [32, 60],
      torso: [[40, 66], [66, 66]],
      limbsBack: [[[66, 66], [84, 70], [84, 103]], [[44, 66], [54, 60], [64, 54]]],
      limbsFront: [[[66, 66], [88, 72], [88, 103]], [[44, 66], [56, 62], [66, 55]]],
    },
    propsFront: [{ kind: 'plate', at: [66, 54], r: 12 }],
  },
  'lying-leg-curl': {
    name: 'Curl femoral tumbado',
    propsBack: [
      ...bench(18, 92, 80),
      { kind: 'bar', from: [96, 80], to: [96, 50], width: 3 },
    ],
    pose: {
      head: [26, 67],
      torso: [[34, 73], [66, 74]],
      limbsBack: [[[66, 74], [88, 74], [80, 52]], [[34, 74], [26, 84], [18, 80]]],
      limbsFront: [[[66, 74], [90, 75], [84, 52]], [[34, 75], [28, 86], [20, 82]]],
    },
    propsFront: [{ kind: 'pad', from: [76, 50], to: [92, 54], width: 6 }],
  },
  'calf-raise': {
    name: 'Elevación de talones',
    propsBack: [{ kind: 'pad', from: [42, 99], to: [78, 99], width: 9 }],
    pose: {
      head: [60, 16],
      torso: [[60, 26], [60, 58]],
      limbsBack: [[[60, 58], [58, 76], [57, 91], [64, 94]], [[59, 28], [56, 44], [56, 58]]],
      limbsFront: [[[60, 58], [62, 76], [61, 91], [68, 94]], [[61, 28], [64, 44], [64, 58]]],
    },
    propsFront: [{ kind: 'dumbbell', at: [64, 61], angle: 0 }],
  },
  'overhead-press': {
    name: 'Press militar',
    pose: {
      head: [62, 30],
      torso: [[60, 40], [60, 68]],
      limbsBack: [[[60, 68], [56, 86], [56, 103]], [[58, 42], [50, 28], [58, 13]]],
      limbsFront: [[[60, 68], [64, 86], [64, 103]], [[62, 42], [68, 28], [60, 13]]],
    },
    propsFront: [{ kind: 'plate', at: [59, 12], r: 10 }],
  },
  'lateral-raise': {
    name: 'Elevaciones laterales',
    pose: {
      head: [60, 22],
      torso: [[60, 32], [60, 64]],
      limbsBack: [],
      limbsFront: [
        [[60, 64], [53, 84], [51, 103]],
        [[60, 64], [67, 84], [69, 103]],
        [[56, 35], [40, 37], [24, 36]],
        [[64, 35], [80, 37], [96, 36]],
      ],
    },
    propsFront: [
      { kind: 'dumbbell', at: [21, 36], angle: 90 },
      { kind: 'dumbbell', at: [99, 36], angle: 90 },
    ],
  },
  'biceps-curl': {
    name: 'Curl de bíceps',
    pose: {
      head: [60, 20],
      torso: [[60, 30], [60, 62]],
      limbsBack: [[[60, 62], [57, 82], [57, 103]], [[58, 32], [56, 48], [56, 64]]],
      limbsFront: [[[60, 62], [63, 82], [63, 103]], [[62, 32], [62, 50], [76, 40]]],
    },
    propsFront: [{ kind: 'dumbbell', at: [78, 38], angle: -60 }],
  },
  'triceps-dip': {
    name: 'Fondos de tríceps',
    propsBack: [
      { kind: 'bar', from: [34, 62], to: [90, 62], width: 4 },
      { kind: 'bar', from: [38, 62], to: [38, FLOOR_Y], width: 3 },
      { kind: 'bar', from: [86, 62], to: [86, FLOOR_Y], width: 3 },
    ],
    pose: {
      head: [64, 28],
      torso: [[62, 38], [58, 68]],
      limbsBack: [[[58, 68], [58, 88], [42, 92]], [[60, 40], [48, 50], [60, 62]]],
      limbsFront: [[[58, 68], [62, 88], [46, 94]], [[62, 40], [50, 52], [64, 62]]],
    },
  },
  plank: {
    name: 'Plancha abdominal',
    pose: {
      head: [92, 74],
      torso: [[84, 80], [50, 89]],
      limbsBack: [[[82, 82], [80, 102], [94, 102]]],
      limbsFront: [[[50, 89], [34, 95], [16, 102]], [[84, 82], [84, 102], [98, 102]]],
    },
  },
  'hanging-leg-raise': {
    name: 'Elevación de piernas colgado',
    propsBack: pullUpFrame(14),
    pose: {
      head: [64, 28],
      torso: [[60, 36], [58, 66]],
      limbsBack: [[[58, 66], [80, 64], [100, 62]], [[58, 36], [56, 24], [58, 14]]],
      limbsFront: [[[58, 66], [80, 68], [102, 67]], [[61, 36], [62, 24], [60, 14]]],
    },
  },
}

mkdirSync(OUT_DIR, { recursive: true })
for (const [id, spec] of Object.entries(EXERCISES)) {
  writeFileSync(join(OUT_DIR, `${id}.svg`), svg(spec.name, spec))
}
console.log(`Generadas ${Object.keys(EXERCISES).length} ilustraciones en ${OUT_DIR}`)
