import { parse, trace, solutions, closest, hint, LIGHTS, MIRRORS, rotate } from './engine.mjs'
import { makeChart, glyph } from './chart.mjs'
import { icon, esc } from './icons.mjs'

const tools=[
  ['ab','反光镜'],['st','分光镜'],['*','星标'],['o','漩涡'],['#','礁石'],
  ['>v<^','太阳灯'],['rdlu','月亮灯'],['G','金信封'],['B','蓝信封'],['.','擦除']
]
const start=['.....','.b.*G','.....','>b...','.....']
const blank=n=>Array(n).fill('.'.repeat(n))

export function evaluateDraft(rows) {
  const board=parse(rows,true)
  const {mirrors,gates,emitters,cells,initial}=board
  const result={board,route:trace(board,initial),valid:false}
  if (mirrors.length>14) result.reason='最多放 14 面镜子。'
  else if (gates.length===1) result.reason='漩涡要成对出现，再放一个吧。'
  else if (gates.length>2) result.reason='一张图里只能放一对漩涡。'
  else if (!emitters.length) result.reason='先放一盏太阳灯或月亮灯。'
  else if (!cells.some(c=>'GB'.includes(c))) result.reason='还需要一个信封。'
  else if (cells.includes('G') && !emitters.some(e=>!e.color)) result.reason='金信封需要太阳灯。'
  else if (cells.includes('B') && !emitters.some(e=>e.color)) result.reason='蓝信封需要月亮灯。'
  else if (!mirrors.length) result.reason='至少留一面可转动的镜子。'
  else if (result.route.win) result.reason='已经全部点亮。先转乱几面镜子。'
  else {
    result.list=solutions(board)
    if(!result.list.length) result.reason='目前无解。试试挪动灯、镜子或信封。'
    else {
      result.valid=true
      result.cost=closest(result.list,initial).cost
    }
  }
  return result
}

export function place(rows, index, selected) {
  const n=rows.length,x=index%n,y=Math.floor(index/n)
  const old=rows[y][x]
  const item=selected[(selected.indexOf(old)+1)%selected.length]
  if(old===item) return rows
  const updated=rows.slice()
  updated[y]=rows[y].slice(0,x)+item+rows[y].slice(x+1)
  return updated
}

export function nameAt(tile) {
  const tool=tools.find(([set])=>set.includes(tile))
  if(tile==='.') return '空格'
  const dir=LIGHTS.indexOf(tile)
  if(dir!==-1) return tool[1]+'朝'+'右下左上'[dir%4]
  return tool[1]
}

export function startWorkshop(root,draft,accept,cancel,fx,notify) {
  let rows=draft.edit||draft.custom?.rows||start
  let choice=0,model,trial=null
  const history=[],future=[]
  root.innerHTML=`<section class="workshop rise">
    <div class="board-frame">
      <i></i><i></i><i></i><i></i>
      <div id="board"></div>
    </div>
    <section class="toolbox paper">
      <div class="tool-title"><h1>自制光路</h1>
        <select aria-label="棋盘大小" id="size"><option value="5">5 × 5</option><option value="6">6 × 6</option><option value="7">7 × 7</option></select>
      </div>
      <div id="edit-panel">
        <p>选工具，再点格子摆放。重复点同一盏灯或镜子可以转向。</p>
        <div id="palette">${tools.map(([set,label],i)=>`<button data-tool="${i}" aria-label="${label}" title="${label}">${set==='.'?icon('close',24):glyph(set[0])}<span>${label}</span></button>`).join('')}</div>
        <div class="edit-line">
          <button id="edit-undo">${icon('undo',17)}撤销</button><button id="edit-redo">恢复</button>
          <button id="edit-rotate">${icon('redo',16)}转图</button><button id="edit-clear">清空</button>
        </div>
      </div>
      <div id="trial-panel" hidden>
        <p>点镜面试解。返回编辑时，所有镜面会回到你刚才摆好的位置。</p>
        <div class="edit-line"><button id="try-reset">${icon('redo',18)}重来</button>
          <button id="try-hint">${icon('hint',18)}提示</button></div>
      </div>
      <div id="verdict" role="status"></div>
      <div class="edit-actions"><button class="plain" id="try"></button>
      <button class="primary ink" id="accept">${icon('mail',18)}用这道题</button></div>
      <button id="cancel">返回明信片</button>
    </section>
  </section>`
  const q=id=>root.querySelector('#'+id)
  const boardEl=q('board')
  const panel=q('verdict')
  const padButtons=[...root.querySelectorAll('[data-tool]')]
  function selectTool(index){
    choice=index
    padButtons.forEach((b,i)=>b.setAttribute('aria-pressed',String(index===i)))
  }
  function render(){
    trial=null
    model=evaluateDraft(rows)
    const {board,valid,reason,cost}=model
    q('size').value=String(board.n)
    q('size').disabled=false
    q('edit-panel').hidden=false
    q('trial-panel').hidden=true
    q('edit-undo').disabled=!history.length
    q('edit-redo').disabled=!future.length
    q('edit-clear').disabled=board.cells.every(c=>c==='.')
    q('try').disabled=q('accept').disabled=!valid
    q('try').textContent='试一试'
    panel.textContent=valid?`有解，最少 ${cost} 步　·　镜子 ${board.mirrors.length} / 14`:reason
    panel.classList.toggle('invalid',!valid)
    const draw=makeChart(boardEl,board,true)
    draw(board.initial,model.route)
    const pad=document.createElement('div')
    pad.className='edit-pad'
    pad.style.setProperty('--count',board.n)
    pad.innerHTML=board.cells.map((c,i)=>`<button data-place="${i}" aria-label="第${Math.floor(i/board.n)+1}行第${i%board.n+1}列，${esc(nameAt(c))}"></button>`).join('')
    boardEl.append(pad)
  }
  function change(updated) {
    if(updated.join()===rows.join()) return
    const all=updated.join('')
    if([...all].filter(c=>MIRRORS.includes(c)).length>14) return notify('最多放 14 面镜子。')
    if(all.split('o').length>3) return notify('只能放一对漩涡。')
    if([...all].filter(c=>LIGHTS.includes(c)).length>4) return notify('最多放 4 盏灯。')
    future.length=0
    history.push(rows)
    if(history.length>160) history.shift()
    rows=draft.edit=updated
    fx('click')
    render()
  }
  function tryDraw(suggested) {
    const {board,cost}=model
    const route=trace(board,trial.mask)
    trial.draw(trial.mask,route,suggested)
    q('try-hint').disabled=route.win
    if(route.win) fx('bell')
    panel.textContent=(route.win?'送达了！':'试投中　')+` 已转 ${trial.moves} 步　·　最少 ${cost} 步`
  }
  function preview(){
    q('size').disabled=true
    q('edit-panel').hidden=true
    q('trial-panel').hidden=false
    q('try').textContent='返回编辑'
    trial={moves:0,mask:model.board.initial,draw:makeChart(boardEl,model.board)}
    tryDraw()
  }
  boardEl.onclick=e=>{
    const button=e.target.closest('button')
    if(!button) return
    if(trial) {
      if(button.disabled) return
      trial.mask^=model.board.bits[+button.dataset.pos]
      trial.moves++
      fx('click')
      tryDraw()
    }else {
      const index=+button.dataset.place
      change(place(rows,index,tools[choice][0]))
      if(!e.detail) boardEl.querySelectorAll('[data-place]')[index].focus()
    }
  }
  q('size').onchange=e=>{
    const n=+e.target.value
    change(blank(n).map((row,i)=>(rows[i]||row).slice(0,n).padEnd(n,'.')))
  }
  q('edit-clear').onclick=()=>change(blank(rows.length))
  q('edit-rotate').onclick=()=>change(rotate(rows))
  q('edit-undo').onclick=()=>{
    if(history.length){future.push(rows);rows=draft.edit=history.pop();render()}
  }
  q('edit-redo').onclick=()=>{
    if(future.length){history.push(rows);rows=draft.edit=future.pop();render()}
  }
  q('try-reset').onclick=preview
  q('try-hint').onclick=()=>tryDraw(hint(model.board,model.list,trial.mask).pos)
  q('try').onclick=()=>trial?render():preview()
  q('accept').onclick=()=>{ if(model.valid) accept({rows,cost:model.cost}) }
  q('cancel').onclick=cancel
  padButtons.forEach((b,i)=>b.onclick=()=>selectTool(i))
  selectTool(0)
  render()
}
