// 构建时找出一批难度合适、能通关的盘面。玩家打开离线文件时只需查当天的题。
import { parse, trace, solutions, closest, prng, DX, DY, LIGHTS } from '../src/engine.mjs'
import { writeFileSync } from 'node:fs'

const random = prng(12272027)
const int = n => Math.floor(random() * n)
const pick = list => list[int(list.length)]
function shuffle(list) {
  for (let k = list.length - 1; k > 0; k--) {
    const other = int(k+1)
    ;[list[k], list[other]] = [list[other], list[k]]
  }
  return list
}

function makeRoute({n, mirrors, split, stars, blue, gate, cost, mail, rocks=1}) {
  const area = n*n
  const cells = Array(area).fill('.')
  const lines = () => cells.join('').match(new RegExp('.{' + n + '}', 'g'))
  const dist = (a,b) => Math.abs(a%n - b%n) + Math.abs(Math.floor(a/n) - Math.floor(b/n))
  const next = (pos,dir) => {
    const x = pos%n + DX[dir], y = Math.floor(pos/n) + DY[dir]
    return x < 0 || y < 0 || x>=n || y>=n ? -1 : y*n+x
  }
  for(let c=0; c<(blue ? 2 : 1); c++){
    const d = int(4), side = 1+int(n-2)
    const p = [side*n,side,side*n+n-1,(n-1)*n+side][d]
    if(cells[p]!=='.') return
    cells[p] = LIGHTS[d+4*c]
  }
  const free = shuffle(Array.from({length:area},(_,k)=>k).filter(k=>cells[k]==='.'))
  if(gate) {
    const a = free.pop(), b = free.pop()
    if(dist(a,b)<4) return
    cells[a] = cells[b] = 'o'
  }
  for(let k=0; k<rocks; k++) cells[free.pop()] = '#'
  for(let k=0; k<mirrors; k++) cells[free.pop()] = pick(k<split ? 'st' : 'ab')
  // 暂借一颗可穿过的星标来试射。
  const dummy = free.at(-1)
  cells[dummy] = '*'
  const trial = parse(lines())
  cells[dummy] = '.'
  const demo = trace(trial, trial.initial)
  if(demo.touched.length < Math.max(cost,mirrors-4)) return
  if(gate && !demo.active[trial.gates[0]]) return
  const paths = demo.lines.map(({x,y,x2,y2,color})=>{
    if(!Number.isInteger(x2) || !Number.isInteger(y2)) return null
    const pos = x2+y2*n
    if(cells[pos]!=='.') return null
    const dir = x2>x ? 0 : x2<x ? 2 : y2>y ? 1 : 3
    return {pos, dir, color, end: next(pos,dir)}
  }).filter(Boolean)
  const unique = paths.filter(p=> paths.filter(q=>p.pos===q.pos).length===1)
  const ends = unique.filter(p => p.end === -1 || '#'.includes(cells[p.end]))
  const letters = []
  for (let k=0; k<mail; k++) {
    const options = ends.filter(({pos,color})=> cells[pos]==='.' && letters.every(l=>dist(l,pos)>1)
      && (!blue || k>1 || color===k) && trial.emitters.every(e=>dist(e.pos,pos)>1))
    if(!options.length) return
    const {pos,color} = pick(options)
    letters.push(pos)
    cells[pos] = color ? 'B' : 'G'
  }
  for(let k=0; k<stars; k++) {
    const options = paths.filter(p=> cells[p.pos]==='.' && letters.every(l=>dist(l,p.pos)>1) &&
      trial.emitters.every(e=>dist(e.pos,p.pos)>1))
    if(!options.length) return
    const {pos} = pick(options)
    letters.push(pos)
    cells[pos] = '*'
  }
  const board = parse(lines())
  const solved = trace(board, board.initial)
  if(!solved.win || solved.lines.length < cost*2+mail+stars) return
  if(blue && [1,2].some(c=>solved.touched.filter(p=> (solved.active[p] & c) !== 0).length<2)) return
  if(gate && !solved.active[board.gates[0]]) return
  const needed = solved.touched.filter(p => !trace(board,board.initial ^ board.bits[p],false))
  if(needed.length < Math.max(cost,mirrors-5)) return
  if(split && !needed.some(p=>'st'.includes(cells[p]))) return
  if(gate) {
    const blocked = parse(lines().map(r=>r.replaceAll('o','#')))
    if(trace(blocked,board.initial,false)) return
  }
  const valid = solutions(board)
  for(let tries=0; tries<18; tries++){
    const wrong = shuffle(needed.slice()).slice(0,cost)
    let initial = board.initial
    for(const pos of wrong) initial ^= board.bits[pos]
    const unfinished = trace(board, initial)
    if(unfinished.lines.length < 4 || unfinished.count>=mail+stars || closest(valid,initial).cost!==cost) continue
    if(!unfinished.touched.some(p=>wrong.includes(p))) continue
    for(const pos of wrong) cells[pos] = 'bats'['abst'.indexOf(cells[pos])]
    return lines().join(' ')
  }
}

function create(opts) {
  for(let i=0;i<350000;i++) {
    const data = makeRoute(opts)
    if(data) return data
  }
  throw Error('请调整筛选条件 ' + JSON.stringify(opts))
}
const bank = new Set()
const styles = [
  {n:6,mirrors:8,split:0,stars:2,mail:1,cost:4},
  {n:6,mirrors:9,split:2,stars:1,mail:2,cost:5},
  {n:7,mirrors:10,split:2,stars:2,mail:2,cost:5,gate:true},
  {n:6,mirrors:9,split:1,stars:1,mail:2,cost:5,blue:true},
  {n:7,mirrors:11,split:3,stars:1,mail:3,cost:6,blue:true},
  {n:7,mirrors:11,split:3,stars:2,mail:2,cost:6,blue:true,gate:true}
]
if (process.argv[2]==='sample') {
  for(const opts of JSON.parse(process.argv[3])) {
    console.log(opts)
    for(let k=0;k<6;k++) console.log(create(opts))
  }
} else {
  while(bank.size<366) {
    bank.add(create(styles[bank.size%styles.length]))
    if(bank.size%30===0) console.log('已生成',bank.size)
  }
  writeFileSync('src/daily.mjs','export const puzzles = '+JSON.stringify([...bank],null,2)+'\n')
}
