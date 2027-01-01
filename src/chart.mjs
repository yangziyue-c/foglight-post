import { LIGHTS, prng } from './engine.mjs'

const svgDefs = `<defs>
  <radialGradient id="coin" fx=".32" fy=".18"><stop stop-color="#32627a"/><stop offset="1" stop-color="#09243b"/></radialGradient>
  <radialGradient id="amethyst"><stop stop-color="#574777"/><stop offset="1" stop-color="#241e46"/></radialGradient>
  <linearGradient id="metal" x2=".4" y2="1"><stop stop-color="#fff4c5"/><stop offset=".37" stop-color="#d8a867"/><stop offset=".7" stop-color="#a36634"/><stop offset="1" stop-color="#f4d598"/></linearGradient>
  <linearGradient id="glass" x2="0" y2="1"><stop stop-color="#f7fcff"/><stop offset=".36" stop-color="#a2efff"/><stop offset=".44" stop-color="#53b6cb"/><stop offset=".7" stop-color="#257a95"/><stop offset="1" stop-color="#9ae1ea"/></linearGradient>
  <linearGradient id="prism" x2="0" y2="1"><stop stop-color="white"/><stop offset=".5" stop-color="#efbcff"/><stop offset="1" stop-color="#a38aff"/></linearGradient>
  <linearGradient id="paper" x2=".2" y2="1"><stop stop-color="#fff9df"/><stop offset="1" stop-color="#efc686"/></linearGradient>
  <radialGradient id="warm"><stop stop-color="#fffcbd" stop-opacity=".96"/><stop offset=".36" stop-color="#ffb441" stop-opacity=".45"/><stop offset="1" stop-color="#ffad32" stop-opacity="0"/></radialGradient>
  <radialGradient id="cool"><stop stop-color="#e4ffff"/><stop offset=".36" stop-color="#00eff9" stop-opacity=".5"/><stop offset="1" stop-color="#03eeff" stop-opacity="0"/></radialGradient>
  <path id="shine" d="M0-23 5-6 21 0 5 5 0 23-5 5-21 0-5-6Z"/>
  <path id="moon" d="M4-17A17 17 0 1 0 16 7A15 15 0 0 1 4-17Z"/>
  <path id="sun" d="M0-25 5-15 15-20 13-9 25-8 17 0 25 8 13 9 15 20 5 15 0 25-5 15-15 20-13 9-25 8-17 0-25-8-13-9-15-20-5-15Z"/>
  <path id="tick" d="M-7 0-2 5 7-6" stroke="white" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
</defs>`

const palette = [
  {glow:'warm', edge:'#ffc15f', core:'#fff6b6', beam:'#ffae32', ink:'#bb482b'},
  {glow:'cool', edge:'#61e5fb', core:'#dcffff', beam:'#15daff', ink:'#087298'}
]
const cx = x=>x*100+50

function cartography(n) {
  const m=n*100
  const rand=prng(60*n+6)
  let svg=''
  for(let i=1; i<n; i++)
    svg+=`<path d="M${i*100} 1V${m-1} M1 ${i*100}H${m-1}" stroke="#96d8e7" stroke-opacity=".16" stroke-width="1" stroke-dasharray="4 6"/>`
  for(let i=1; i<n;i++) for(let j=1;j<n;j++)
    svg+=`<path d="M-4 0h8M0-4v8" transform="translate(${i*100},${j*100})" stroke="#82c3d2" opacity=".37" stroke-width="1.4"/>`
  for(let i=0;i<n*n*3;i++) {
    svg+=`<circle cx="${Math.floor(rand()*m)}" cy="${Math.floor(rand()*m)}" r="${rand()<.1?1.6:.8}" fill="#cbebf5" opacity="${.1+rand()*.32}"/>`
  }
  const quarter = `<path d="M0-159 17-17 125-125 20 0H0z" fill="#77c5d0" fill-opacity=".22" stroke="#9ac8c9"/><path d="M0-159-17-17-125-125-20 0H0z" fill="none" stroke="#9ac8c9"/>`
  svg+=`<g transform="translate(${m/2} ${m/2}) scale(${n/5})" opacity=".11">
    <circle r="132" fill="none" stroke="#bde2dc"/><circle r="114" fill="none" stroke="#bde2dc" stroke-dasharray="1 6" stroke-width="7"/>
    ${[0,90,180,270].map(a=>'<g transform="rotate('+a+')">'+quarter+'</g>').join('')}
  </g>`
  return svg
}

export function lens(split) {
  return `<circle cy="4" r="40" fill="#041322" opacity=".83"/>
    <circle r="40" fill="url(#${split?'amethyst':'coin'})" stroke="${split?'#dcbbfd':'url(#metal)'}" stroke-width="2"/>
    <circle r="34.5" fill="none" stroke="${split?'#deacff':'#a4d8e0'}" stroke-opacity=".44" stroke-dasharray="1.6 7.4" stroke-width="3"/>
    <g class="moving-glass">
      <rect x="-37" y="-5" rx="5" width="74" height="15" fill="#031626" opacity=".78"/>
      <rect x="-38" y="-7" rx="6" width="76" height="14" fill="url(#${split?'prism':'glass'})" stroke="${split?'#f8dfff':'#bcf1ff'}" stroke-width="1.4"/>
      <path d="M-21-5h15L-17 5h-14zm23 0h7L-1 5h-7z" fill="white" opacity=".37"/>
      <path d="M-38-8h8V8h-8q-5-8 0-16 M38-8h-8V8h8q5-8 0-16" stroke="#654524" stroke-width="1" fill="url(#metal)"/>
      ${split?'<path d="M0-16 14 0 0 16-14 0Z" fill="#9862db" stroke="#ffe9fd" stroke-width="2.6"/><path d="M0-9 7 0 0 9-7 0Z" fill="#ffeaff"/>':''}
    </g>`
}

function emitter(src){
  const blue=src>3
  const p=palette[+blue]
  return `<circle r="63" fill="url(#${p.glow})"/>
    <circle cy="3" r="33" fill="#071d2c"/><circle r="32" stroke="url(#metal)" stroke-width="3" fill="#162f43"/>
    <circle r="28" fill="url(#${p.glow})" stroke="${p.edge}" stroke-width=".8"/>
    <use href="#${blue?'moon':'sun'}" fill="${p.core}"/>
    ${blue?'<use href="#shine" transform="translate(11 -9) scale(.31)" fill="#a3f8ff"/>':'<circle r="12" stroke="#ed973d" fill="none" stroke-width="1.8"/>'}
    <path transform="rotate(${(src%4)*90})" d="M28-10 45 0 28 10Z" stroke="${p.edge}" stroke-width="2" fill="${p.core}"/>`
}
function envelope(blue){
  const p=palette[+blue]
  return `<circle class="lit" r="56" fill="url(#${p.glow})"/>
    <rect x="-33" y="-20" width="66" height="46" rx="5" fill="#001528" fill-opacity=".74"/>
    <rect x="-32" y="-23" width="64" height="46" rx="4" fill="${blue?'#c1f2ff':'url(#paper)'}" stroke="${p.edge}" stroke-width="2"/>
    <path d="M-31 21-7 0M31 21 7 0" stroke="${p.ink}" opacity=".55" stroke-width="1.4"/>
    <path d="M-31-20 0 3 31-20" fill="${blue?'#ddfaff':'#fff4d8'}" stroke="${p.ink}" stroke-linejoin="round" stroke-width="1.7"/>
    <circle cy="3" r="12" fill="${p.ink}" stroke="${p.core}" stroke-width="1.4"/>
    <use class="unlit" href="#${blue?'moon':'sun'}" transform="translate(0 3) scale(${blue?.47:.34})" fill="${p.core}"/>
    <use class="lit" href="#tick" y="3"/>
    <g class="wrong-color" transform="translate(28 -19)">
      <circle r="12" fill="#af3328" stroke="#ffdbc7" stroke-width="1.5"/>
      <path d="M-5-5 5 5M5-5-5 5" stroke="#fff1d3" stroke-width="3" stroke-linecap="round"/>
    </g>`
}

function token(tile){
  const src=LIGHTS.indexOf(tile)
  if(src>=0) return emitter(src)
  if(tile==='G'||tile==='B') return envelope(tile==='B')
  if(tile==='*') return `<circle class="lit" r="55" fill="url(#warm)"/>
    <circle r="29" fill="#0a2c44" fill-opacity=".74" stroke="#f4d594" stroke-width="1.8" stroke-dasharray="2 6"/>
    <use href="#shine" fill="#304c5d" stroke="#ffe1a5" stroke-width="2.3"/>
    <use class="lit" href="#shine" fill="#fff7b4"/>`
  if(tile==='#') return `<g stroke-width="2" stroke-linejoin="round"><path d="M-35 21-21-10-9-25 13-23 32 3 36 22 7 27Z" fill="#36546c" stroke="#799eb3"/>
    <path d="M-35 21-3 8-9-25 13-23 32 3 36 22 7 27Z" fill="#577995"/>
    <path d="M-3 8 32 3 36 22 7 27Z" fill="#1e3b56"/>
    <path d="M-21-10-9-25 13-23 21-11 4-15-4-8-10-14Z" fill="#c3ddea"/>
    <path d="M-36 28q16 6 29 2m12 4q22 2 31-3" stroke="#8cb3ca" fill="none"/></g>`
  if(tile==='o') return `<circle r="31" fill="#332153" stroke="#c3a4f3" stroke-width="2.4"/>
    <circle class="lit" r="42" fill="url(#cool)"/>
    <g class="swirl" fill="none" stroke="#e5ccff" stroke-width="3">
    <circle r="36" stroke-dasharray="6 10" stroke-width="2"/>
    <path d="M0 1c-16-5-9-22 7-21 21 2 23 34 2 41-18 6-35-8-30-28 5-19 32-17 32 2 0 7-7 10-11 6Z"/></g>`
  return ''
}

export function beamSVG(lines){
  let html=''
  // 同一条边上的两色光束分开画，避免后画的光盖住先画的光。
  const lanes=new Map()
  const key=l=>[Math.min(l.x,l.x2),Math.min(l.y,l.y2),l.x===l.x2].join(',')
  for(const line of lines) {
    const k=key(line)
    lanes.set(k,(lanes.get(k)||0)|(1<<line.color))
  }
  palette.forEach((p,color)=>{
    const path=lines.filter(l=>l.color===color).map(l=>{
      const shift=lanes.get(key(l))===3?(color?3.8:-3.8):0
      const dx=l.x===l.x2?shift:0,dy=l.y===l.y2?shift:0
      return `M${cx(l.x)+dx} ${cx(l.y)+dy}L${cx(l.x2)+dx} ${cx(l.y2)+dy}`
    }).join('')
    if(!path) return
    html+=`<g stroke-linecap="round" fill="none">
      <path d="${path}" stroke="${p.beam}" stroke-width="20" opacity=".10"/>
      <path d="${path}" stroke="${p.beam}" stroke-width="11" opacity=".30"/>
      <path d="${path}" stroke="${p.edge}" stroke-width="5.8"/>
      <path d="${path}" stroke="${p.core}" stroke-width="2.8"/>
      <path class="stream" d="${path}" stroke="#fff" stroke-width="4" stroke-dasharray="4 46"/>
    </g>`
  })
  return html
}

export function chartSymbols(){
  return '<svg width="0" height="0" aria-hidden="true" style="position:absolute">'+svgDefs+'</svg>'
}

export function glyph(tile){
  const art=tile==='a'||tile==='s'?lens(tile==='s'):token(tile)
  return '<svg width="40" height="40" viewBox="-51 -51 102 102" aria-hidden="true">'+art+'</svg>'
}

export function makeChart(el,board,editing=false){
  const {n,cells,bits,mirrors}=board
  const percent=100/n
  const pieces=cells.map((tile,i)=>{
    if(tile==='.') return ''
    const content=bits[i]?lens('st'.includes(tile)):token(tile)
    return `<g data-cell="${i}" transform="translate(${cx(i%n)} ${cx(Math.floor(i/n))})">${content}</g>`
  })
  el.innerHTML=`<svg class="chart" viewBox="0 0 ${n*100} ${n*100}" aria-hidden="true">${cartography(n)}<g id="rays"></g>${pieces.join('')}</svg>
    ${editing?'':mirrors.map(i=> `<button data-do="turn" data-pos="${i}" class="mirror" style="left:${(i%n)*percent}%;top:${Math.floor(i/n)*percent}%;width:${percent}%;height:${percent}%"></button>`).join('')}`
  const controls = [...el.querySelectorAll('.mirror')]
  const hardware = [...el.querySelectorAll('[data-cell]')]
  const rays = el.querySelector('#rays')
  return (mask, route, suggested) => {
    rays.innerHTML=beamSVG(route.lines)
    hardware.forEach(piece=>{
      const p=+piece.dataset.cell
      piece.classList.toggle('active',!!route.active[p])
      piece.classList.toggle('miss',!route.active[p] && route.misses.has(p))
      piece.classList.toggle('tilted',!!(mask & bits[p]))
    })
    controls.forEach(btn=>{
      const p=+btn.dataset.pos
      const name='st'.includes(cells[p])?'分光镜':'反光镜'
      btn.disabled=route.win
      btn.classList.toggle('point',suggested===p)
      btn.setAttribute('aria-label',`第${1+Math.floor(p/n)}行第${p%n+1}列，${name}，${mask&bits[p]?'左上至右下':'左下至右上'}${suggested===p?'，建议转动':''}`)
    })
  }
}
