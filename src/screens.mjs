import { icon, round, esc, postmark, pad } from './icons.mjs'
import { chapters, letters } from './letters.mjs'
import { reduceMotion } from './effects.mjs'
import { glyph } from './chart.mjs'

const trimTitle = `<div class="title-kicker" aria-hidden="true"><i></i>${icon('star',11)}<strong>FOGLIGHT POST</strong>${icon('star',11)}<i></i></div>`

export function landing(gift,state,day) {
  const sent = state.best.filter(Boolean).length
  const done=sent===18
  const current=state.current?.id??sent
  const today=state.daily?.id===day
  const call=gift?'点灯收信':state.current?'继续投递':done?'再看一次烟花':sent?'继续投递':'开始投递'
  const footer=gift?'收件人　'+esc(gift.to):done?'十八封信都送到了。':sent||state.current?'第 '+pad(current+1)+' 封　·　'+letters[current]?.title:'大雪封了海峡，今晚的信要搭着灯光过去。'
  return `<section class="cover rise">
    <div class="identity">
      ${trimTitle}
      <h1>雾灯邮局<span class="chop" aria-hidden="true">夜<br>航</span></h1>
    </div>
    <p class="intro">${footer}</p>
    <button class="primary start" data-do="start">${icon('mail',24)}<strong>${call}</strong>${icon('next',21)}</button>
    ${gift?`<p class="from-line">${icon('feather',17)} 来自 ${esc(gift.from)} 的一封信</p>`:`
    <nav class="home-links" aria-label="邮局服务">
      <button data-do="album">${icon('book',20)}投递簿</button><i></i>
      <button data-do="daily">${icon('night',20)}每日一题${today?icon('check',14):''}</button><i></i>
      <button data-do="write">${icon('feather',20)}写明信片</button>
    </nav>`}
  </section>
  <div class="pin">${icon('pin',17)} 雾岬岛 <b>·</b> ${gift?esc(gift.date.replaceAll('-','.')):'十二月三十一日'}</div>
  ${gift?'':`<button class="cat" data-do="cat" aria-label="摸摸年糕"></button>`}`
}

export function albumHTML(state,media,chapter) {
  const sent=state.best.filter(Boolean).length
  const gold=state.best.filter(v=>v?.gold).length
  return `<section class="album rise">
    <div class="section-head">
      <h1>投递簿</h1><div class="archive-meta">
      <span>${icon('mail',19)} ${sent} / 18</span><span>${icon('seal',19)} 金邮戳 ${gold}</span></div>
    </div>
    <nav class="tabs" aria-label="故事章节">
      ${chapters.map((x,i)=>`<button data-do="chapter" data-id="${i}" aria-pressed="${i===chapter}"><b>0${i+1}</b>${x}</button>`).join('')}
    </nav>
    <div class="album-grid">${letters.slice(6*chapter,chapter*6+6).map(l=>{
      const rec=state.best[l.id], locked=l.id>sent
      return `<button class="entry ${locked?'locked':rec?'delivered':'available'}" data-do="entry" data-id="${l.id}" ${locked?'disabled':''}>
        <div class="thumb">${locked?icon('lock',25):`<img alt="" src="${media['card'+l.id]}">`}
          <span class="index">${pad(l.id+1)}</span>
          ${rec?`<span class="badge ${rec.gold?'gold':''}">${icon(rec.gold?'seal':'check',22)}</span>`:''}
        </div>
        <div class="entry-text"><strong>${locked?'尚未送达':l.title}</strong><span>${locked?'':rec?rec.moves+' 步 · 重读':state.current?.id===l.id?'继续':'去投递'}</span></div>
      </button>`
    }).join('')}</div>
    <div class="album-foot">${sent===18?`<button class="soft" data-do="ending">${icon('star',19)}再看一次烟花</button>`:
      `<span>按顺序送信，点开已送达的信可以重读或重玩。</span><button class="soft" data-do="resume">前往第 ${pad(sent+1)} 封 ${icon('next',17)}</button>`}</div>
  </section>`
}

export function playHTML(g,media){
  const {letter,mode,par,board,record}=g
  const special=mode!=='story'
  const label=mode==='daily'?'每日一题':mode==='gift'?'雾岬岛':chapters[letter.chapter]
  const num=mode==='daily'?g.key.replaceAll('-','.'):mode==='gift'?'PRIVATE POST':'第 '+pad(letter.id+1)+' / 18 封'
  return `<div class="workspace rise">
    <div class="board-frame">
      <i></i><i></i><i></i><i></i>
      <div id="board" role="group" aria-label="${board.n} 行 ${board.n} 列光路，点镜子或用 Tab 和回车转动"></div>
    </div>
    <section class="ticket paper">
      <div class="route"><span>${label}</span><b>${num}</b></div>
      <div class="destination">
        <div class="address"><h1>${esc(letter.title)}</h1>
        <div class="names-line">${special?icon('compass',17)+' '+(mode==='gift'?'一封写给你的信':'今日特别航线'):esc(letter.from)+icon('next',19)+esc(letter.to)}</div></div>
        <div class="stamp"><img src="${media[letter.art]}" alt=""><span>${letter.time}</span></div>
      </div>
      <div class="metrics" aria-live="polite">
        <span>点亮<strong id="lit">0 / ${board.goals.length}</strong></span>
        <span>已转动<strong id="steps">0 步</strong></span>
        <span>金邮戳<strong>${par} 步</strong></span>
      </div>
      <div class="tip"><span>${icon('paw',18)} 年糕的便签</span><p id="note" role="status">${esc(letter.note)}</p></div>
      ${record?`<div class="personal">${icon('seal',16)} 最佳纪录　${record.moves} 步</div>`:''}
    </section>
    <nav class="commands" aria-label="棋盘操作" id="commands">
      <button data-do="undo" title="撤销上一步 (Z)">${icon('undo')}撤销</button>
      <button data-do="reset" title="重置关卡 (R)">${icon('redo')}重来</button>
      <button data-do="hint" title="提示下一步 (H)">${icon('hint')}提示</button>
    </nav>
  </div>`
}

export function helpHTML(isGift){
  return `<div class="manual paper">
    ${round('close','close','关闭说明')}
    <div class="eyebrow">FIELD NOTES</div><h2 id="dialog-title">值班手册</h2>
    <p>点镜子转动 90°，让所有信封和星标同时亮起。</p>
    <ul class="legend">
      <li>${glyph('a')}<b>反光镜</b><span>让光转弯。可以先转动还没被照到的镜子。</span></li>
      <li>${glyph('s')}<b>分光镜</b><span>一束光直行，另一束光转弯。</span></li>
      <li>${glyph('G')}<b>信封</b><span>金光找太阳，蓝光找月亮。光到信封就停，颜色不对会出现红叉。</span></li>
      <li>${glyph('*')}<b>星标</b><span>两种光都能点亮。光可以穿过星标和其他光束。</span></li>
      <li>${glyph('o')}<b>漩涡</b><span>从一个漩涡进入，从另一个出来，方向不变。</span></li>
      <li>${glyph('#')}<b>礁石</b><span>会挡住光，得绕开。</span></li>
    </ul>
    <p>用最少步数送达就能获得金邮戳。撤销会退回一步，提示不计步。${isGift?'':'进度保存在当前浏览器里。'}</p>
    <div class="key-row"><kbd>Z</kbd>撤销　<kbd>R</kbd>重来　<kbd>H</kbd>提示　<kbd>Esc</kbd>返回</div>
    <button class="primary ink" data-do="close">知道了</button>
  </div>`
}

export function letterHTML(letter,media,record,archive) {
  const last=letter.id===17
  const action=archive?'close':last?'ending':'next'
  const caption=archive?'放回投递簿':last?'去看烟花':'下一封'
  return `<div class="delivery paper">
    ${round('close','close',archive?'关闭':'查看完成的光路')}
    <div class="letter-photo"><img src="${media['card'+letter.id]}" alt="${letter.title}">${postmark(letter.time,record.gold?'金邮戳':'已送达')}</div>
    <div class="letter-body">
      <div class="receipt"><span>${icon(record.gold?'seal':'mail',19)} ${record.gold?'金邮戳':'已送达'}</span>第 ${pad(letter.id+1)} 封　·　${record.moves} 步</div>
      <h2 id="dialog-title">致${letter.to}</h2>
      <p>${letter.text}</p>
      <div class="signature">${letter.from}　<small>${letter.time}</small></div>
    </div>
    <div class="letter-actions">
      <button data-do="replay" data-id="${letter.id}" class="plain">${icon('redo',17)}重玩</button>
      <button data-do="write" data-art="card${letter.id}" class="plain">${icon('feather',17)}写卡片</button>
      <button data-do="${action}" class="primary ink">${caption}${icon('next',20)}</button>
    </div>
  </div>`
}

export function nightHTML(g) {
  return `<div class="manual paper daily-done">
    ${round('close','close','查看完成的光路')}
    ${icon('seal',56)}<div class="eyebrow">${g.key.replaceAll('-',' · ')}</div>
    <h2 id="dialog-title">${g.par===g.history.length?'拿到金邮戳了':'今日投递完成'}</h2>
    <p>本次用了 ${g.history.length} 步，最少可以用 ${g.par} 步。<br>本地时间零点后，再来取一封新信。</p>
    <div class="row"><button class="plain" data-do="daily-reset">再玩一次</button><button class="primary ink" data-do="home">回邮局</button></div>
  </div>`
}

export function endingHTML() {
  return `<section class="farewell rise">
    <h1>新年快乐</h1><p>十八封信都送到了。年糕还在等你一起看烟花。</p>
    <div class="row"><button class="soft" data-do="album">${icon('book',18)}重读来信</button>
    <button class="primary" data-do="write" data-art="midnight">${icon('feather',19)}写一张明信片</button></div>
  </section>${reduceMotion.matches?'':'<div class="ending-note">轻点夜空，放一朵烟花</div>'}`
}
