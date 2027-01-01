export function soundtrack(media, muted) {
  const song = new Audio(media.snowfall)
  const click = new Audio(media.click)
  const bell = new Audio(media.bell)
  song.loop=true
  song.volume=.34
  click.volume=.93
  bell.volume=.38
  let started=false
  function sync(){
    if(muted || document.hidden) {
      song.pause()
      click.pause()
      bell.pause()
    } else if(started && song.paused) song.play().catch(()=>{})
  }
  document.addEventListener('visibilitychange',sync)
  return {
    begin(){ started=true; sync() },
    toggle(){ muted=!muted; sync(); return muted },
    play(key){
      if(muted || document.hidden) return
      const fx = key==='bell'?bell:click
      fx.currentTime=0
      fx.play().catch(()=>{})
    }
  }
}

const TAU=2*Math.PI
const random=(a,b)=>a+(b-a)*Math.random()
export const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)')

// 只有天空使用逐帧绘制。棋盘在玩家操作后更新，避免让解题过程一直占用 CPU。
export function sky(canvas){
  const ctx=canvas.getContext('2d')
  let w,h,flakes=[],sparks=[],time=0,last=0,next=0,scene='home',request=0
  function resize(){
    w=innerWidth
    h=innerHeight
    const scale=Math.min(devicePixelRatio,1.5)
    canvas.width=w*scale
    canvas.height=h*scale
    ctx.setTransform(scale,0,0,scale,0,0)
    const count=Math.min(140,Math.round(w*h/9500)+27)
    flakes=Array.from({length:count},()=>{
      const dist=random(.18,1)
      return {x:random(0,w),y:random(0,h),speed:9+dist*29,r:dist*dist*1.85+.45,phase:random(0,TAU)}
    })
    if(!request) launch()
  }
  function fireworks(x,y){
    if(scene!=='ending' || reduceMotion.matches || sparks.length>600) return
    const hue=['#ffd690','#84fff9','#ffa08e','#ffd89b','#ffe6ce'][Math.floor(random(0,5))]
    const magnitude=random(.16,.25)*Math.min(w,h)
    for(let i=0;i<105;i++) {
      const a=i*TAU/105+random(-.029,.029)
      const v=magnitude*random(.5,1.22)
      sparks.push({x,y,vx:v*Math.cos(a),vy:v*Math.sin(a),age:0,life:random(1.2,2.2),color:i%3?hue:'#fffcdb'})
    }
  }
  function draw(t){
    request=0
    if(document.hidden || reduceMotion.matches) return
    if(t-last<(scene==='ending'?24:38)) return launch()
    const dt=Math.min(.08,(t-last)/1000)
    time+=dt
    last=t
    ctx.clearRect(0,0,w,h)
    ctx.fillStyle='#e6faff'
    for(const f of flakes) {
      f.y+=dt*f.speed
      f.x+=dt*(f.speed*.22+Math.sin(f.phase+time*1.2)*12)
      if(f.y>h+4){ f.y=-4; f.x=random(0,w) }
      if(f.x>w+3) f.x=-3
      if(f.x<-3) f.x=w+3
      ctx.globalAlpha=(.39+.19*Math.sin(time+f.phase))*(scene==='play'?.45:1)
      ctx.beginPath()
      ctx.arc(f.x,f.y,f.r,0,TAU)
      ctx.fill()
    }
    if(scene==='ending'){
      if(time>next){
        fireworks(random(w*.13,w*.87),random(h*.08,h*.27))
        next=time+random(.72,1.73)
      }
      ctx.globalCompositeOperation='lighter'
      ctx.lineCap='round'
      for(const p of sparks){
        p.age+=dt
        p.vx*=Math.exp(-dt*1.24)
        p.vy=p.vy*Math.exp(-dt*1.24)+dt*54
        p.x+=p.vx*dt
        p.y+=p.vy*dt
        ctx.globalAlpha=Math.max(0,1-(p.age/p.life)**2)
        ctx.strokeStyle=p.color
        ctx.lineWidth=p.age<.12?3:1.6
        ctx.beginPath()
        ctx.moveTo(p.x,p.y)
        ctx.lineTo(p.x-p.vx*.125,p.y-p.vy*.125)
        ctx.stroke()
        ctx.globalAlpha*=.19
        ctx.lineWidth=5
        ctx.stroke()
      }
      sparks=sparks.filter(p=>p.age<p.life)
      ctx.globalCompositeOperation='source-over'
    }
    ctx.globalAlpha=1
    launch()
  }
  function launch(){
    if(!request && !document.hidden && !reduceMotion.matches)
      request=requestAnimationFrame(draw)
  }
  window.addEventListener('resize',resize)
  document.addEventListener('visibilitychange',launch)
  reduceMotion.addEventListener('change',()=>{ ctx.clearRect(0,0,w,h); launch() })
  resize()
  return {set(view){ scene=view; sparks=[]; next=time+.2 }, fireworks}
}
