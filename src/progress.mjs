const KEY='foglight.post.v1'
const blank=()=>({best:Array(18).fill(null),current:null,night:null,daily:null,muted:false})
const record=r=>r && Number.isSafeInteger(r.moves) && r.moves>=1?{moves:r.moves,gold:r.gold===true}:null

function progress(value) {
  if(!value || !Array.isArray(value.history) || !value.history.every(p=>Number.isInteger(p)&&p>=0&&p<64)) return null
  return {id:value.id,history:value.history}
}
export function loadProgress(){
  const state=blank()
  try {
    const data=JSON.parse(localStorage.getItem(KEY))
    if(!data || !Array.isArray(data.best)) return state
    for(let i=0;i<18;i++) {
      if(!record(data.best[i])) break
      state.best[i]=record(data.best[i])
    }
    state.current=progress(data.current)
    if(!Number.isInteger(state.current?.id) || state.current.id<0 || state.current.id>=18 ||
      state.current.id>state.best.filter(Boolean).length) state.current=null
    state.night=progress(data.night)
    if(record(data.daily)) state.daily={...record(data.daily),id:data.daily.id}
    if(Array.isArray(data.custom) && [5,6,7].includes(data.custom.length) &&
      data.custom.every(row=>typeof row==='string' && row.length===data.custom.length)) state.custom=data.custom
    state.muted=!!data.muted
  } catch {}
  return state
}

export function writeProgress(state){
  try {
    localStorage.setItem(KEY,JSON.stringify(state))
    return true
  } catch {return false}
}
