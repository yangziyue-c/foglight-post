import { parse, trace, closest, solutions, hint, localDay, daily } from './engine.mjs'
import { letters } from './letters.mjs'
import { puzzles } from './daily.mjs'
import { makeChart, chartSymbols } from './chart.mjs'
import { startWorkshop, evaluateDraft } from './workshop.mjs'
import { landing, playHTML, albumHTML, helpHTML, endingHTML, letterHTML, nightHTML } from './screens.mjs'
import { icon, round, esc } from './icons.mjs'
import { loadProgress, writeProgress } from './progress.mjs'
import { transfers } from './backup.mjs'
import { writer, paintCard, savePNG } from './postcard.mjs'
import { sky, soundtrack, reduceMotion } from './effects.mjs'

const $=s=>document.querySelector(s)
const app=$('#app'), dialog=$('#overlay'), scene=$('#scene')
const media=JSON.parse($('#assets').textContent)
const gift=JSON.parse($('#gift').textContent)
const state=loadProgress()
const music=soundtrack(media,state.muted)
const weather=sky($('#snow'))
const draft={}
document.body.insertAdjacentHTML('afterbegin',chartSymbols())
if(!gift && state.custom){
  try{
    const model=evaluateDraft(state.custom)
    if(model.valid) draft.custom={rows:state.custom,cost:model.cost}
    else delete state.custom
  } catch {delete state.custom}
}
let view,game,chapter=0,finishTimer,toastTimer,storageWarning=false,catIndex=0
let writerReturn='home'
const sent=()=>state.best.filter(Boolean).length
const firstUnsent=()=>Math.min(17,sent())

function toast(text){
  const box=$('#toast')
  box.textContent=text
  box.classList.add('show')
  clearTimeout(toastTimer)
  toastTimer=setTimeout(()=>box.classList.remove('show'),2800)
}

function store() {
  if(!writeProgress(state) && !storageWarning){
    storageWarning=true
    toast('浏览器禁止本地存储，进度只能保留到关闭页面。')
  }
}

function topbar(){
  const homeButton=view==='home'?'':view==='edit'?round('back','back','返回明信片'):round('home','home','回邮局')
  const bookButton=view==='album'?`<button class="soft bar-book" data-do="backup">${icon('download',18)}存档</button>`:
    !gift && view==='play'?`<button class="soft bar-book" data-do="album">${icon('book',18)}投递簿</button>`:''
  const brand=view==='home'||view==='ending'?'':`<button class="brand" data-do="home">雾灯邮局</button>`
  const canFullscreen=!!document.fullscreenEnabled
  const full=document.fullscreenElement
  $('#bar').innerHTML=`<div class="bar-group">${homeButton}${brand}${bookButton}</div>
    <div class="bar-group">
    ${round('help','help','值班手册')}
    ${round('sound',state.muted?'mute':'sound',state.muted?'打开声音':'关闭声音')}
    ${canFullscreen?round('full',full?'shrink':'full',full?'退出全屏':'进入全屏'):''}
    </div>`
}

function closeDialog(){
  if(dialog.open) dialog.close()
  dialog.replaceChildren()
}
function modal(content){
  clearTimeout(finishTimer)
  dialog.innerHTML=content
  if(!dialog.open) dialog.showModal()
  dialog.scrollTop=0
}

function page(name,body){
  clearTimeout(finishTimer)
  closeDialog()
  $('#toast').classList.remove('show')
  view=name
  const bg=name==='ending'?'midnight':'cover'
  if(scene.dataset.key!==bg){
    scene.dataset.key=bg
    scene.src=media[bg]
  }
  document.body.dataset.view=view
  topbar()
  app.innerHTML=body
  weather.set(view)
  window.scrollTo(0,0)
}
function home(){
  page('home',landing(gift,state,localDay()))
  fitCat()
}
// 封面用了 object-fit: cover，窄屏时猫会随裁切移动。
function fitCat(){
  const cat=$('.cat')
  if(!cat || !scene.naturalWidth) return
  const w=scene.clientWidth,h=scene.clientHeight
  const [px,py]=getComputedStyle(scene).objectPosition.split(' ').map(s=>parseFloat(s)/100)
  const scale=Math.max(w/scene.naturalWidth,h/scene.naturalHeight)
  const iw=scene.naturalWidth*scale,ih=scene.naturalHeight*scale
  Object.assign(cat.style,{left:(w-iw)*px+.709*iw+'px',top:(h-ih)*py+.68*ih+'px',
    width:.095*iw+'px',height:.165*ih+'px'})
}
function album(index=Math.floor(firstUnsent()/6)){
  if(gift) return home()
  chapter=index
  page('album',albumHTML(state,media,chapter))
}
function ending(){
  if(!gift && sent()===18) page('ending',endingHTML())
}
function write(art){
  if(gift) return
  if(view!=='edit') writerReturn=view
  page('writer','')
  const all=['cover',...state.best.flatMap((r,id)=>r?['card'+id]:[])]
  if(sent()===18) all.push('midnight')
  writer(app,media,all,art||draft.art||'cover',draft,toast)
}

function workshop() {
  if(gift) return
  page('edit','')
  startWorkshop(app,draft,custom=>{
    draft.custom=custom
    draft.level='custom'
    state.custom=custom.rows
    store()
    write()
    toast('已选用自制题，最少 '+custom.cost+' 步。')
  },()=>write(),music.play,toast)
}

function delivery(id){
  const mode=gift?'gift':id==='daily'?'daily':'story'
  if(mode==='story'){
    const letter=letters[id]
    return {mode,letter:{...letter,art:'card'+id},key:id,record:state.best[id],saved:state.current}
  }
  if(mode==='gift'){
    const base=gift.level==='custom'?{grid:gift.grid,note:'点一下镜子，让所有信封和星标都亮起来。卡住时可以用提示。'}:letters[gift.level]
    return {mode,key:'gift',letter:{title:'灯光来信',note:base.note,time:'来信',grid:base.grid,art:'cover'}}
  }
  const key=localDay()
  const letter={title:'夜航专递',time:'今日',grid:daily(puzzles,key),art:'cover',
    note:'点亮所有星标和同色信封。遇到陌生的符号，点右上角的问号。'}
  return {mode,key,letter,saved:state.night,record:state.daily?.id===key?state.daily:null}
}

function begin(id,reset=false){
  const options=delivery(id)
  const board=parse(options.letter.grid)
  const list=solutions(board)
  const saved=options.saved
  const history=(!reset && saved?.id===options.key && saved.history.every(p=>board.bits[p]))?saved.history.slice():[]
  let mask=history.reduce((m,p)=>m^board.bits[p],board.initial)
  if(trace(board,mask,false)){ mask=board.initial; history.length=0 }
  game={...options,board,mask,list,history,par:closest(list,board.initial).cost,won:false}
  page('play',playHTML(game,media))
  game.draw=makeChart($('#board'),board)
  update()
  remember()
}

function remember(){
  const {mode,key,history,record}=game
  if(mode==='gift' || (mode==='story' && record)) return
  state[mode==='daily'?'night':'current']={id:key,history:history.slice()}
  store()
}

function update(suggested,notice){
  const g=game
  const route=trace(g.board,g.mask)
  g.won=route.win
  const tutorial=g.mode==='story' && [0,6].includes(g.key) && !g.history.length
  g.draw(g.mask,route,suggested??(tutorial?g.board.mirrors[0]:null))
  $('#lit').textContent=route.count+' / '+g.board.goals.length
  $('#steps').textContent=g.history.length+' 步'
  $('#note').textContent=g.won?'信已送达。你可以查看这条光路，也可以打开信封。':notice||g.letter.note
  $('#note').classList.toggle('emphasis',suggested!=null)
  if(g.won) {
    $('#commands').innerHTML=`<button data-do="again">${icon('redo')}再玩一次</button>
    <button data-do="open">${icon('letter')}${g.mode==='daily'?'查看成绩':'打开来信'}</button>`
    complete()
  } else {
    for(const action of ['undo','reset']) $('#commands [data-do="'+action+'"]').disabled=!g.history.length
  }
}

function complete(){
  const g=game
  const score={moves:g.history.length,gold:g.history.length===g.par}
  if(g.mode==='story'){
    if(!g.record || g.record.moves>score.moves) state.best[g.key]=score
    if(state.current?.id===g.key) state.current=null
  } else if(g.mode==='daily'){
    if(!g.record || g.record.moves>score.moves) state.daily={...score,id:g.key}
    state.night=null
  }
  if(g.mode!=='gift') store()
  $('.board-frame').classList.add('success')
  music.play('bell')
  clearTimeout(finishTimer)
  finishTimer=setTimeout(()=>{
    if(g===game && view==='play' && !dialog.open) openLetter()
  },reduceMotion.matches?80:840)
}

function openLetter(){
  const g=game
  if(!g.won) return
  if(g.mode==='daily') return modal(nightHTML(g))
  if(g.mode==='gift') {
    modal(`<div class="manual paper personal-letter">
      ${round('close','close','关闭来信')}<h2 id="dialog-title">给${esc(gift.to)}的明信片</h2>
      <canvas id="gift-card" role="img" aria-label="${esc(gift.text)}"></canvas>
      <div class="reading-copy"><p>${esc(gift.text)}</p><strong>${esc(gift.from)}</strong></div>
      <div class="row"><button class="plain" data-do="home">回邮局</button>
      <button class="primary ink" data-do="download" disabled>${icon('download')}保存明信片</button></div></div>`)
    const canvas=$('#gift-card'),button=$('[data-do="download"]')
    paintCard(canvas,media,gift).then(()=>button.disabled=false)
    return
  }
  modal(letterHTML(g.letter,media,{moves:g.history.length,gold:g.history.length===g.par},false))
}

function move(action,pos) {
  const g=game
  if(view!=='play' || g.won || dialog.open) return
  if(action==='hint'){
    const best=hint(g.board,g.list,g.mask)
    return update(best.pos,`转动亮圈里的镜子。现在最少还要转 ${best.cost} 次。`)
  }
  if(action==='turn' && g.board.bits[pos]){
    g.history.push(pos)
    g.mask^=g.board.bits[pos]
  } else if(action==='undo' && g.history.length) {
    g.mask^=g.board.bits[g.history.pop()]
  } else if(action==='reset'){
    g.history=[]
    g.mask=g.board.initial
  } else return
  music.play('click')
  update()
  if(!g.won) remember()
}

function goBack(){
  if(dialog.open) return closeDialog()
  if(view==='edit') return write()
  if(view==='writer') {
    if(writerReturn==='album') return album(chapter)
    if(writerReturn==='ending') return ending()
    if(writerReturn==='play' && game?.won) return album(Math.floor(game.key/6))
  }
  if(view!=='home') home()
}
const catLines=[
  '喵。今晚上班的邮差叫年糕。',
  '你的手上有小鱼干的味道。',
  '年糕把爪子按在了你的袖口上。',
  '新年快乐。喵。'
]
function action(button) {
  const {do:cmd,id,pos,art}=button.dataset
  switch(cmd){
    case 'sound':
      state.muted=music.toggle()
      if(!state.muted) music.begin()
      store()
      topbar()
      break
    case 'full': {
      const promise=document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
      promise.catch(()=>toast('浏览器未能进入全屏'))
      break
    }
    case 'help': modal(helpHTML(!!gift)); break
    case 'home': home(); break
    case 'back': goBack(); break
    case 'cat': toast(catLines[catIndex++%catLines.length]); break
    case 'start':
      if(!gift && sent()===18 && !state.current) ending()
      else begin(state.current?.id??firstUnsent())
      break
    case 'resume': begin(firstUnsent()); break
    case 'album': album(view==='play'&&game.mode==='story'?Math.floor(game.key/6):undefined); break
    case 'backup':
      transfers(dialog,state,merged=>{
        Object.assign(state,merged)
        album()
        toast(writeProgress(state)?'主线进度已合并':'进度已合并，但浏览器禁止本地保存。')
      })
      break
    case 'chapter': album(+id); break
    case 'entry':
      if(state.best[id]) modal(letterHTML(letters[id],media,state.best[id],true))
      else if(+id===sent()) begin(+id)
      break
    case 'replay': begin(+id,true); break
    case 'again': begin(game.mode==='daily'?'daily':game.key,true); break
    case 'daily': begin('daily'); break
    case 'daily-reset': begin('daily',true); break
    case 'ending': ending(); break
    case 'turn': case 'undo': case 'reset': case 'hint': move(cmd,+pos); break
    case 'open': openLetter(); break
    case 'next': begin(game.key+1); break
    case 'write': write(art); break
    case 'edit': workshop(); break
    case 'download': savePNG($('#gift-card')); break
    case 'close': closeDialog(); break
  }
}

document.addEventListener('click',e=>{
  const btn=e.target.closest('button')
  if(btn?.dataset.do!=='sound') music.begin()
  if(btn && !btn.disabled) action(btn)
  else if(view==='ending' && !dialog.open) weather.fireworks(e.clientX,e.clientY)
})
dialog.addEventListener('click',e=>{
  if(e.target===dialog){
    const r=dialog.getBoundingClientRect()
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) closeDialog()
  }
})
dialog.addEventListener('cancel',e=>{e.preventDefault();closeDialog()})
document.addEventListener('fullscreenchange',topbar)
scene.addEventListener('load',fitCat)
window.addEventListener('resize',fitCat)
document.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||e.isComposing||e.repeat||dialog.open) return
  if(e.key==='Escape'){ goBack(); return }
  if(e.target.matches('input,textarea,select')) return
  if(view==='play'){
    const k={z:'undo',r:'reset',h:'hint'}[e.key.toLowerCase()]
    if(k){e.preventDefault();music.begin();move(k)}
  }
})
home()
