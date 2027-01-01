import { icon, round, pad } from './icons.mjs'
import { localDay } from './engine.mjs'

const images = new Map()
function picture(src) {
  if(!images.has(src)) {
    const image = new Image()
    image.src=src
    images.set(src, image.decode().then(()=>image))
  }
  return images.get(src)
}

const scriptFont='"STKaiti","KaiTi","Kaiti SC","FangSong","Songti SC",serif'
const serif='"STZhongsong","Songti SC","SimSun",serif'

function wrap(ctx,text,max) {
  let line=''
  const lines=[]
  for(const char of text) {
    if(char==='\n'){ lines.push(line); line=''; continue }
    if(ctx.measureText(line+char).width>max && line) {
      // 避免末尾的短标点单独挤在下一行。
      if('，。！？、：)）”'.includes(char) && ctx.measureText(line+char).width<max+32) {
        lines.push(line+char); line=''; continue
      }
      lines.push(line)
      line=''
    }
    line+=char
  }
  if(line) lines.push(line)
  return lines
}

function seal(ctx, date) {
  ctx.save()
  ctx.translate(741,762)
  ctx.rotate(-.22)
  ctx.strokeStyle=ctx.fillStyle='#aa4332'
  ctx.globalAlpha=.92
  for(const r of [101,92]){
    ctx.lineWidth=r===101?5:2
    ctx.beginPath()
    ctx.arc(0,0,r,0,Math.PI*2)
    ctx.stroke()
  }
  ctx.lineWidth=3
  for(const y of [-25,25]) {
    ctx.beginPath()
    ctx.moveTo(-91,y)
    ctx.lineTo(91,y)
    ctx.stroke()
  }
  ctx.textAlign='center'
  ctx.font='bold 29px '+serif
  ctx.fillText('雾 岬 岛',0,-43)
  ctx.font='bold 26px Georgia'
  ctx.fillText(date.replaceAll('-','.'),0,10)
  ctx.font='bold 20px Georgia'
  ctx.fillText('BY LIGHT',0,61)
  ctx.restore()
}

function drawCard(canvas, image, {from,to,text,date}) {
  canvas.width=1800
  canvas.height=1080
  const ctx=canvas.getContext('2d')
  ctx.fillStyle='#fff4d9'
  ctx.fillRect(0,0,1800,1080)
  const glow=ctx.createLinearGradient(0,0,1800,1080)
  glow.addColorStop(0,'#d09c4925')
  glow.addColorStop(.55,'#ffffff15')
  glow.addColorStop(1,'#d27b1a1d')
  ctx.fillStyle=glow
  ctx.fillRect(0,0,1800,1080)
  ctx.lineWidth=15
  ctx.setLineDash([50,86])
  for(const [color,dash] of [['#275068',0],['#b74e34',68]]){
    ctx.strokeStyle=color
    ctx.lineDashOffset=dash
    ctx.strokeRect(23,23,1754,1034)
  }
  ctx.setLineDash([])
  ctx.lineWidth=2
  ctx.strokeStyle='#73553755'
  ctx.beginPath()
  ctx.moveTo(895,110)
  ctx.lineTo(895,974)
  ctx.stroke()
  ctx.fillStyle='#fffcf3'
  ctx.shadowColor='#593e2750'
  ctx.shadowBlur=14
  ctx.shadowOffsetY=6
  ctx.fillRect(82,99,752,644)
  ctx.shadowColor='transparent'
  const sw=720,sh=610
  const scale=Math.max(sw/image.width,sh/image.height)
  const focus=image.width/image.height>1.6?.78:.5
  ctx.drawImage(image,(image.width-sw/scale)*focus,(image.height-sh/scale)/2,sw/scale,sh/scale,98,115,sw,sh)
  seal(ctx,date)
  ctx.fillStyle='#14425a'
  ctx.font='86px "Ma Shan Zheng", '+scriptFont
  ctx.fillText('雾灯邮局',104,886)
  ctx.font='bold 24px Georgia'
  ctx.fillText('F O G L I G H T     P O S T      /      3 1 ° N',114,951)
  ctx.fillStyle='#a24530'
  ctx.font='bold 27px Georgia'
  ctx.fillText('P O S T C A R D',970,139)
  ctx.fillStyle='#26495a'
  ctx.font='52px '+scriptFont
  ctx.fillText('致  '+to,965,247,733)
  ctx.strokeStyle='#b492684f'
  ctx.lineWidth=2
  for(let y=373; y<=800;y+=84) {
    ctx.beginPath()
    ctx.moveTo(968,y)
    ctx.lineTo(1710,y)
    ctx.stroke()
  }
  ctx.fillStyle='#263e50'
  ctx.font='43px '+scriptFont
  const lines=wrap(ctx,text,719)
  lines.slice(0,6).forEach((line,i)=>ctx.fillText(line,970,356+i*84,746))
  ctx.textAlign='right'
  ctx.font='47px '+scriptFont
  ctx.fillText(from,1702,911,725)
  ctx.font='26px Georgia'
  ctx.fillStyle='#7e6444'
  ctx.fillText(date.replaceAll('-','  .  '),1700,969)
  return lines.length<=6
}

export function download(data, name) {
  const url=URL.createObjectURL(data)
  const a=document.createElement('a')
  a.href=url
  a.download=name
  document.body.append(a)
  a.click()
  a.remove()
  setTimeout(()=>URL.revokeObjectURL(url),30000)
}

export function savePNG(canvas){
  canvas.toBlob(data=>{if(data) download(data,'雾灯邮局-明信片.png')},'image/png')
}

// 只把选中的插画和用户填写的卡片放进新文件，排除存档、输入控件和当前页面状态。
function sendPuzzle(card,media) {
  const {cover,click,bell,snowfall} = media
  const packed={cover,click,bell,snowfall,[card.art]:media[card.art]}
  const message=JSON.stringify(card).replaceAll('<','\\u003c').replaceAll('>','\\u003e').replaceAll('&','\\u0026')
  const doc=document.implementation.createHTMLDocument('')
  doc.documentElement.lang='zh-CN'
  doc.head.replaceChildren(...[...document.head.querySelectorAll('meta[charset],meta[name=viewport],meta[name=theme-color],meta[name=color-scheme],link[rel=icon],#styles')].map(el=>el.cloneNode(true)))
  doc.title='一封灯光来信 · 雾灯邮局'
  doc.body.innerHTML=`<div id="landscape" aria-hidden="true"><img id="scene" alt=""><div id="shade"></div><canvas id="snow"></canvas></div>
    <div id="frame" aria-hidden="true"><i></i><i></i><i></i><i></i></div><header id="bar"></header><main id="app"></main>
    <dialog id="overlay" aria-labelledby="dialog-title"></dialog><div id="toast" role="status"></div>`
  for(const [id,data] of [['assets',JSON.stringify(packed)],['gift',message],['program',document.querySelector('#program').textContent]]){
    const script=doc.createElement('script')
    script.id=id
    script.type=id==='program'?'text/javascript':'application/json'
    script.textContent=data
    doc.body.append(script)
  }
  download(new Blob(['<!doctype html>\n',doc.documentElement.outerHTML],{type:'text/html;charset=utf-8'}),'雾灯邮局-一封灯光来信.html')
}

export async function paintCard(canvas,media,card) {
  const [image]=await Promise.all([picture(media[card.art]),document.fonts.load('86px "Ma Shan Zheng"','雾灯邮局')])
  return drawCard(canvas,image,card)
}

export function writer(el,media,collection,initial,memo,notify) {
  const art=collection.includes(initial)?initial:'cover'
  let index=collection.indexOf(art), revision=0
  const formImages=collection.length>1
  el.innerHTML=`<div class="desk rise">
    <section class="preview-area">
      <canvas aria-label="明信片实时预览" id="preview" width="1800" height="1080"></canvas>
      <div class="picker">${formImages?round('art-back','back','上一张插画'):''}
        <span id="art-label"></span>${formImages?round('art-next','next','下一张插画'):''}</div>
    </section>
    <section class="writing paper">
      <div class="eyebrow">FOGLIGHT POST</div>
      <h1>写一张明信片</h1>
      <div class="names">
        <label>写给<input id="to" maxlength="12" placeholder="收信人" autocomplete="off"></label>
        <label>署名<input id="from" maxlength="12" placeholder="寄信人" autocomplete="off"></label>
      </div>
      <label class="words">想说的话 <small id="count"></small><textarea id="words" maxlength="84" rows="4" placeholder="今晚的雪很漂亮。我想寄给你看看。"></textarea></label>
      <button class="plain wide" id="save-image">${icon('image')}保存图片</button>
      <div class="gift-note">把这段话藏进一道光路题，解开就能读信。</div>
      <div class="gift-row"><select aria-label="谜题难度" id="difficulty">
        <option value="2">轻松 · 2 步</option><option value="8">适中 · 4 步</option><option value="15">挑战 · 6 步</option>
        ${memo.custom?`<option value="custom">自制 · ${memo.custom.cost} 步</option>`:''}
      </select><button class="primary ink" id="save-gift">${icon('mail')}保存谜题</button></div>
      <button class="create" data-do="edit">${icon('compass',18)}${memo.custom?'编辑自制光路':'自己设计光路'}${icon('next',16)}</button>
      <small class="local-only">文件只保存在本机，内容未加密。</small>
    </section>
  </div>`
  const q=id=>el.querySelector('#'+id)
  const canvas=q('preview')
  if(memo.level) q('difficulty').value=memo.level
  q('difficulty').onchange=e=>memo.level=e.target.value
  q('from').value=memo.from??''
  q('to').value=memo.to??''
  q('words').value=memo.text??'海面上起了雾，灯塔还亮着。\n新年快乐。下次下雪，我们一起看吧。'
  function fields(){
    const choice=q('difficulty').value
    return {to:q('to').value.trim()||'远方的朋友',from:q('from').value.trim()||'灯塔值班员',
      text:q('words').value.trim(),date:localDay(),art:collection[index],
      ...(choice==='custom'?{level:choice,grid:memo.custom.rows}:{level:+choice})}
  }
  async function refresh(){
    const current=++revision
    const card=fields()
    Object.assign(memo,{to:q('to').value,from:q('from').value,text:q('words').value,art:card.art})
    const btns=[q('save-image'),q('save-gift')]
    btns.forEach(b=>b.disabled=true)
    q('art-label').textContent=formImages?'插画  '+pad(index+1)+' / '+pad(collection.length):'每送达一封信，就能多用一张插画'
    const image=await picture(media[card.art])
    await document.fonts.load('86px "Ma Shan Zheng"','雾灯邮局')
    if(current!==revision || !canvas.isConnected) return
    const fits=drawCard(canvas,image,card)
    q('count').textContent=!fits?'超过六行，请减少换行':(q('words').value.length+' / 84')
    q('count').classList.toggle('warn',!fits)
    btns.forEach(b=>b.disabled=!fits || !card.text)
  }
  el.querySelectorAll('input,textarea').forEach(input=>input.addEventListener('input',refresh))
  el.querySelectorAll('.picker button').forEach(button=>button.onclick=()=>{
    index=(index+collection.length+(button.dataset.do==='art-next'?1:-1))%collection.length
    refresh()
  })
  q('save-image').onclick=()=>{savePNG(canvas);notify('已请求保存 PNG 图片')}
  q('save-gift').onclick=()=>{sendPuzzle(fields(),media);notify('已请求下载可离线打开的 HTML 谜题')}
  refresh()
}
