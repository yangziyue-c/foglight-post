// 光路规则独立于页面。格子编号按行递增，镜面的每次旋转只翻转一个二进制位。
export const LIGHTS = '>v<^rdlu'
export const MIRRORS = 'abst'
export const DX = [1, 0, -1, 0]
export const DY = [0, 1, 0, -1]

export function parse(rows, draft = false) {
  if (typeof rows === 'string') rows = rows.trim().split(/\s+/)
  const n = rows.length
  if (n < 3 || n > 8 || rows.some(line => line.length !== n)) throw Error('盘面尺寸错误')
  const cells = Array.from(rows.join(''))
  const bits = new Int32Array(cells.length)
  const mirrors = [], goals = [], emitters = [], gates = []
  let initial = 0
  cells.forEach((kind, pos) => {
    const src = LIGHTS.indexOf(kind)
    if (src !== -1) emitters.push({pos, dir: src % 4, color: src >> 2})
    else if (MIRRORS.includes(kind)) {
      bits[pos] = 1 << mirrors.length
      if (kind === 'b' || kind === 't') initial |= bits[pos]
      mirrors.push(pos)
    } else if ('GB*'.includes(kind)) goals.push(pos)
    else if (kind === 'o') gates.push(pos)
    else if (kind !== '.' && kind !== '#') throw Error('未知的地图符号 ' + kind)
  })
  if (mirrors.length > 16) throw Error('镜面数量超限')
  if (!draft && (!emitters.length || !goals.length || !mirrors.length ||
    (gates.length && gates.length !== 2))) throw Error('缺少灯、目标或镜面，或传送门未成对')
  return {n, cells, bits, mirrors, gates, goals, emitters, initial}
}

// 每束光在同一格、同一方向和同一颜色只需走一次。分束与传送门形成的循环也能收敛。
export function trace(board, mask, draw = true) {
  const {n, cells, bits, emitters, gates, goals} = board
  const rays = emitters.slice()
  const seen = new Uint8Array(n * n)
  const active = new Uint8Array(n * n)
  const misses = draw ? new Set() : null
  const lines = []
  const touched = []
  let count = 0
  for (let i = 0; i < rays.length; i++) {
    let {pos, dir, color} = rays[i]
    const c = 1 << color
    while (true) {
      const direction = 1 << (dir + 4 * color)
      if (seen[pos] & direction) break
      seen[pos] |= direction
      const x = pos % n, y = (pos / n) | 0
      const nx = x + DX[dir], ny = y + DY[dir]
      const outside = nx < 0 || nx >= n || ny < 0 || ny >= n
      if (draw) {
        const dist = outside ? 0.46 : 1
        lines.push({x, y, x2: x + DX[dir] * dist, y2: y + DY[dir] * dist, color})
      }
      if (outside) break
      pos = nx + ny * n
      const tile = cells[pos]
      if (tile === '.') continue
      if (tile === 'G' || tile === 'B' || tile === '*') {
        if (tile === '*' || tile === (color ? 'B' : 'G')) {
          if (!active[pos]) count++
          active[pos] |= c
        } else if (draw) misses.add(pos)
        if (tile !== '*') break
      } else if (bits[pos]) {
        if (draw && !active[pos]) touched.push(pos)
        active[pos] |= c
        if (tile === 's' || tile === 't') rays.push({pos, dir, color})
        dir ^= (bits[pos] & mask) ? 1 : 3
      } else if (tile === 'o' && gates.length === 2) {
        active[pos] |= c
        pos = pos === gates[0] ? gates[1] : gates[0]
        active[pos] |= c
      } else break
    }
  }
  const win = count > 0 && count === goals.length
  return draw ? {win, count, lines, active, touched, misses} : win
}

export function solutions(board) {
  const list = []
  for (let mask = 0; mask < 2 ** board.mirrors.length; mask++) {
    if (trace(board, mask, false)) list.push(mask)
  }
  return list
}

export function popcount(bits) {
  let total = 0
  while (bits) {
    total++
    bits &= bits - 1
  }
  return total
}

// 任意镜面都可直接翻动，两个盘面间的最短步数即朝向不同的镜面数。
export function closest(list, state) {
  let cost = Infinity, diff = 0
  for (const solution of list) {
    const count = popcount(solution ^ state)
    if (count < cost) {
      cost = count
      diff = solution ^ state
    }
  }
  return {cost, diff}
}

export function hint(board, list, mask) {
  const {cost, diff} = closest(list, mask)
  const affected = trace(board, mask).touched
  const pos = affected.find(p => diff & board.bits[p]) ?? board.mirrors.find(p => diff & board.bits[p])
  return {cost, pos}
}

export function prng(seed) {
  return () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return seed / 4294967296
  }
}

export function rotate(rows) {
  const before = LIGHTS + MIRRORS
  const after = 'v<^>dlur' + 'bats'
  return Array.from({length: rows.length}, (_, y) =>
    [...rows].reverse().map(row => {
      const type = row[y]
      return before.includes(type) ? after[before.indexOf(type)] : type
    }).join(''))
}

export function localDay(today = new Date()) {
  return [today.getFullYear(), today.getMonth()+1, today.getDate()].map(x => String(x).padStart(2,'0')).join('-')
}

export function daily(puzzles, day) {
  const d = Math.floor(Date.parse(day+'T00:00:00Z') / 86400000)
  const index = (d % puzzles.length + puzzles.length) % puzzles.length
  const variant = Math.floor(d / puzzles.length) & 3
  let rows = puzzles[index].split(' ')
  for (let i=0; i<variant; i++) rows = rotate(rows)
  return rows
}
