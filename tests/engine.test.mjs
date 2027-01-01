import test from 'node:test'
import assert from 'node:assert/strict'
import { parse,trace,hint,closest,solutions,rotate,localDay,daily,prng,popcount } from '../src/engine.mjs'
import { letters } from '../src/letters.mjs'
import { puzzles } from '../src/daily.mjs'
import { readStory,encodeStory,mergeStory } from '../src/backup.mjs'
import { evaluateDraft,place } from '../src/workshop.mjs'

test('盘面尺寸、未知符号和成对漩涡检查',()=>{
  for (const data of ['... .G. >a','.o. ..G >a.', '... ..G >a?', '..a ... .G.']) {
    assert.throws(()=>parse(data))
  }
})

test('镜面反射、星标透射、颜色匹配与信封截光',()=>{
  assert.ok(trace(parse('..G ..* >.a'),0).win)
  assert.ok(!trace(parse('..G ..* r.a'),0).win)
  assert.ok(!trace(parse('..* ..G >.a'),0).win)
  assert.ok(!trace(parse('..G ..# >.a'),0).win)
  assert.ok(trace(parse('..B ..* r.a'),0).win)
  assert.ok(trace(parse('.G. >sG ...'),0).win)
  assert.ok(!trace(parse('.G. >sG ...'),1).win)
})

test('漩涡保持方向，分光镜回路能结束',()=>{
  const pairs = parse('.... .o.G >.o. .b..')
  assert.equal(trace(pairs,0).win,true)
  const cycle = parse('.... .st. >tsG ....')
  const state=trace(cycle,cycle.initial)
  assert.ok(state.win)
  assert.ok(state.lines.length > 6 && state.lines.length < 40)
})

function verifySteps(board,list,mask) {
  const start = closest(list,mask).cost
  let current = mask
  for(let turns=start;turns>0;turns--) {
    const {pos,cost} = hint(board,list,current)
    assert.equal(cost,turns)
    assert.ok(board.bits[pos])
    assert.ok(trace(board,current).active[pos])
    current ^= board.bits[pos]
  }
  assert.equal(popcount(current^mask),start)
  assert.ok(trace(board,current).win)
  assert.equal(hint(board,list,current).pos,undefined)
}

const par=[1,2,2,3,4,5,1,3,4,5,6,7,2,4,3,6,7,9]
for(const letter of letters) test('第 '+(letter.id+1)+' 封 '+letter.title+' · 穷举检查每种朝向的提示',()=>{
  const b = parse(letter.grid), list=solutions(b)
  assert.equal(closest(list,b.initial).cost,par[letter.id])
  assert.equal(closest(list,b.initial).cost,Math.min(...list.map(m=>(m^b.initial).toString(2).split('1').length-1)))
  for(let mask=0;mask<2**b.mirrors.length;mask++){
    const {pos,cost}=hint(b,list,mask)
    const state=trace(b,mask)
    if(state.win) {
      assert.equal(pos,undefined)
      assert.equal(cost,0)
    } else {
      assert.ok(state.active[pos])
      assert.equal(closest(list,mask^b.bits[pos]).cost, cost-1)
    }
  }
  verifySteps(b,list,b.initial)
})

test('366 张每日谜题，四种朝向与走错后的引导',()=>{
  assert.equal(new Set(puzzles).size,366)
  const rand=prng(56839)
  for(const puzzle of puzzles){
    let rows=puzzle.split(' ')
    let target
    for(let i=0;i<4;i++){
      const b=parse(rows),list=solutions(b)
      assert.ok(list.length>0)
      const {cost}=closest(list,b.initial)
      if(i===0) target=cost
      assert.equal(cost,target)
      assert.ok(cost>=4 && cost<=6)
      verifySteps(b,list,b.initial)
      verifySteps(b,list,Math.floor(rand()*2**b.mirrors.length))
      rows=rotate(rows)
    }
    assert.equal(rows.join(' '),puzzle)
  }
})

test('本地日历按日换题，跨闰日无重复',()=>{
  const days = Array.from({length:366},(_,k)=>localDay(new Date(2028,0,1+k,0,1)))
  assert.equal(days[59],'2028-02-29')
  assert.equal(new Set(days.map(d=>daily(puzzles,d).join(' '))).size,366)
  assert.deepEqual(daily(puzzles,days[0]),daily(puzzles,days[0]))
})

test('错误信封和单个漩涡不会放行',()=>{
  const blocked=trace(parse('..B ..G r.a'),0)
  assert.ok(blocked.misses.has(5))
  assert.equal(blocked.count,0)
  assert.ok(!evaluateDraft(['..G','..o','>.a']).valid)
})

test('编辑器能转灯、转镜并区分已解、无解与可玩状态',()=>{
  const rows=['..G','...','>.b']
  assert.equal(evaluateDraft(rows).cost,1)
  assert.match(evaluateDraft(place(rows,8,'ab')).reason,/已.+点亮/)
  assert.match(evaluateDraft(place(rows,6,'>v<^')).reason,/无解/)
  assert.equal(place(rows,6,'>v<^')[2],'v.b')
  assert.match(evaluateDraft(['..B','...','>.a']).reason,/月亮灯/)
})

test('存档仅包含关卡进度，不带写信和自制关卡数据',()=>{
  const state={best:[{moves:1,gold:true}],current:{id:1,history:[7]},
    custom:['..G','...','>.b'],words:'未发出的信'}
  const data=encodeStory(state)
  assert.ok(!data.includes('未发出的信') && !data.includes('custom'))
  assert.deepEqual(readStory(data),{records:[{moves:1,gold:true}],turns:[7]})
  for(const patch of [{format:'other'},{moves:[0]},{moves:[1,1]}, {turns:[2]}, {turns:[7,17]}])
    assert.throws(()=>readStory(JSON.stringify({...JSON.parse(data),...patch})))
})

test('合并进度保留最优成绩和本机未完成的盘面，可明确选择导入盘面',()=>{
  const blank=Array(18).fill(null)
  const local={best:blank.slice(),current:{id:1,history:[7]}}
  local.best[0]={moves:1,gold:true}
  const remote={records:[{moves:3,gold:false}],turns:[17]}
  assert.deepEqual(mergeStory(local,remote),local)
  assert.deepEqual(mergeStory(local,remote,true).current,{id:1,history:[17]})
  const newer=mergeStory(local,{records:[...remote.records,{moves:2,gold:true}],turns:[6]})
  assert.equal(newer.best[0].moves,1)
  assert.deepEqual(newer.current,{id:2,history:[6]})
})
