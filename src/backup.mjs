import { parse, trace, solutions, closest, localDay } from './engine.mjs'
import { letters } from './letters.mjs'
import { icon, round } from './icons.mjs'
import { download } from './postcard.mjs'

const format='foglight-story-1'

export function encodeStory(state){
  const moves=state.best.filter(Boolean).map(record=>record.moves)
  const turns=state.current?.id===moves.length?state.current.history:[]
  return JSON.stringify({format,moves,turns})
}

// 文件里只存步数和操作。用当前的关卡重新验算，不信任外部文件提供的分数和完成标记。
export function readStory(raw){
  const {format:id,moves,turns}=JSON.parse(raw)
  if(id!==format || !Array.isArray(moves) || moves.length>letters.length || !Array.isArray(turns) ||
     turns.length>0 && moves.length===letters.length) throw Error('存档格式错误')
  const records=moves.map((n,i)=>{
    const board=parse(letters[i].grid)
    const {cost}=closest(solutions(board),board.initial)
    if(!Number.isSafeInteger(n) || n<cost) throw Error('步数不合法')
    return {moves:n,gold:n===cost}
  })
  if(turns.length){
    const b=parse(letters[moves.length].grid)
    let mask=b.initial
    for(const p of turns){
      if(!Number.isInteger(p) || !b.bits[p]) throw Error('镜子位置无效')
      mask^=b.bits[p]
      if(trace(b,mask,false)) throw Error('关卡已完成')
    }
  }
  return {records,turns}
}

export function mergeStory(state,{records,turns},useImported=false){
  const previous=state.best.filter(Boolean).length
  const best=state.best.map((r,i)=>records[i] && (!r || records[i].moves<r.moves)?records[i]:r)
  const ahead=records.length>previous
  const atSameLevel=previous===records.length && (!state.current?.history.length || useImported)
  const current= ahead||atSameLevel ? (turns.length?{id:records.length,history:turns.slice()}:null):state.current
  return {best,current}
}

export function transfers(dialog,state,apply){
  const count=state.best.filter(Boolean).length
  dialog.innerHTML=`<section class="manual paper backup">
    ${round('close','close','关闭存档')}
    <div class="eyebrow">FOGLIGHT POST</div>
    <h2 id="dialog-title">主线存档</h2>
    <p>已送达 ${count} / 18 封信，收集了 ${state.best.filter(r=>r?.gold).length} 枚金邮戳。</p>
    <p>换浏览器或移动游戏文件前，可以先保存进度。存档包含主线成绩和正在解的主线盘面。每日题、自制题与明信片内容留在原处。</p>
    <div class="row">
      <button class="primary ink" id="backup-save">${icon('download',18)}保存存档</button>
      <button class="plain" id="backup-load">${icon('book',18)}读取存档</button>
      <input id="backup-file" type="file" accept="application/json,.json" hidden>
    </div>
    <div id="backup-result" role="status"></div>
  </section>`
  if(!dialog.open) dialog.showModal()
  const result=dialog.querySelector('#backup-result')
  const input=dialog.querySelector('#backup-file')
  dialog.querySelector('#backup-save').onclick=()=>{
    download(new Blob([encodeStory(state)],{type:'application/json'}),'雾灯邮局-主线存档-'+localDay()+'.json')
    result.textContent='已请求下载主线存档。'
  }
  dialog.querySelector('#backup-load').onclick=()=>input.click()
  input.onchange=async()=>{
    const file=input.files[0]
    if(!file) return
    input.value=''
    result.textContent=''
    if(file.size>1024*1024){result.textContent='请选择小于 1 MB 的主线存档。';return}
    let data
    try { data=readStory(await file.text()) }
    catch { result.textContent='无法读取这份存档。原进度已保留。'; return }
    const merged=mergeStory(state,data)
    const conflict=data.records.length===count && state.current?.history.length && data.turns.length
    const nextCount=merged.best.filter(Boolean).length
    result.innerHTML=`<div>这份存档已送达 ${data.records.length} 封。合并后将保留 ${nextCount} 封，每一关都取较好的成绩。</div>
      ${conflict?`<label><input type="checkbox" id="use-file">用存档中的第 ${count+1} 关盘面替换本机这一关的操作</label>`:''}
      <button id="merge" class="primary ink wide">确定合并</button>`
    result.querySelector('#merge').onclick=()=>apply(mergeStory(state,data,!!result.querySelector('#use-file')?.checked))
  }
}
