const strokes = {
  mail:'<rect x="2.5" y="4.5" width="19" height="15" rx="2"/><path d="m3 6 9 7 9-7M3.5 18l6-6m11 6-6-6"/>',
  letter:'<path d="M2 10l10-8 10 8v10a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1zm0 0 10 7 10-7M2 21l7-6m13 6-7-6"/><path d="M7 12V7h10v5"/>',
  map:'<path d="M3 4h6l6 3 6-3v15l-6 2-6-3-6 2zM9 4v14m6-11v14"/>',
  book:'<path d="M6 2.8h13v18H6a2.5 2.5 0 0 1-2.5-2.5v-13A2.5 2.5 0 0 1 6 2.8ZM4 18c0-1.5.8-2.4 2-2.4h13M8 3v12.5m4-9h4m-4 3h3"/>',
  feather:'<path d="M3 21 16 8m-9 9v-6l7-7a4.6 4.6 0 0 1 6.4 6.5L19 12h-4l1.5 2.5-3 2.5zM12 21h9"/>',
  night:'<path d="M20.4 14.3a9 9 0 0 1-10.7-11A9.1 9.1 0 1 0 20.4 14.3ZM17 2v7m3.5-3.5h-7M21 9v3m-1.5-1.5h3"/>',
  home:'<path d="m2 11 10-8.5L22 11M5 9v12h5v-7h4v7h5V9"/>',
  back:'<path d="M20 12H4m6-6-6 6 6 6"/>',
  next:'<path d="M3 12h17m-6-6 6 6-6 6"/>',
  check:'<path d="m4 12 5 5L20 6"/>',
  close:'<path d="m5 5 14 14M5 19 19 5"/>',
  sound:'<path d="M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q7 7 0 14"/>',
  mute:'<path d="M3 9h4l5-5v16l-5-5H3zm13 .4 5 5m-5 0 5-5"/>',
  full:'<path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/>',
  shrink:'<path d="M9 3v6H3m18 0h-6V3m0 18v-6h6M3 15h6v6"/>',
  help:'<circle cx="12" cy="12" r="9.5"/><path d="M8.8 9a3.2 3.2 0 1 1 5.1 2.6Q12 12.7 12 14m0 3.1v.1"/>',
  undo:'<path d="M4 10h10a6 6 0 0 1 0 12H9M10 4l-6 6 6 6" transform="translate(0 -1)"/>',
  redo:'<path d="M4 11a8.5 8.5 0 1 1 2.1 7.1M4 5v6h6"/>',
  hint:'<path d="M9 17h6c0-3.3 4-3.8 4-8a7 7 0 1 0-14 0c0 4.2 4 4.7 4 8Zm.5 3H15m-4 2h2m-1-9V9m-2 0 2 1 2-1"/>',
  seal:'<circle cx="12" cy="9.5" r="7.4"/><path d="M8 16 6 22l6-3 6 3-2-6M12 5.5l1.1 2.8L16 9l-2.3 2 .3 2.5-2-1.2-2.5 1.3.6-2.8L8 9l2.9-.7z"/>',
  lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 9V7a4 4 0 1 1 8 0v2m-4 6v2"/>',
  compass:'<circle cx="12" cy="12" r="9.5"/><path d="m16.5 7.5-2.6 6.4-6.4 2.6 2.6-6.4zM12 1v2m0 18v2M1 12h2m18 0h2"/>',
  star:'<path d="M12 1q1 10 11 11-10 1-11 11Q11 13 1 12 11 11 12 1Z" fill="currentColor" stroke="none"/>',
  clock:'<circle cx="12" cy="12" r="9.3"/><path d="M12 6v6l4 2.5"/>',
  download:'<path d="M12 2v13m-5-5 5 5 5-5M3 15v4q0 2 2 2h14q2 0 2-2v-4"/>',
  pin:'<path d="M12 22S4 14 4 9a8 8 0 1 1 16 0c0 5-8 13-8 13Z"/><circle cx="12" cy="9" r="3"/>',
  image:'<rect x="2.5" y="4" width="19" height="16" rx="2"/><circle cx="8" cy="9" r="2"/><path d="m3 18 6-5 3 3 4-5 5 5"/>',
  paw:'<g fill="currentColor" stroke="none"><ellipse cx="4" cy="10" rx="2.4" ry="3.2"/><ellipse cx="9" cy="6" rx="2.5" ry="3.5"/><ellipse cx="15" cy="6" rx="2.5" ry="3.5"/><ellipse cx="20" cy="10" rx="2.4" ry="3.2"/><path d="M6 15Q12 6 18 15c4 5-1 7-4 6q-2-1-4 0c-3 1-8-1-4-6"/></g>',
  plane:'<path d="m2 10 20-7-6 18-5-7-4 3 .8-5zm6 2L22 3 11 14"/>'
}

export function icon(name, size=20) {
  return `<svg class="icon" width="${size}" height="${size}" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${strokes[name]}</svg>`
}

export const pad = n=>String(n).padStart(2,'0')
export const esc = text=>String(text).replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[ch])

export function round(action,name,label){
  return `<button class="round" data-do="${action}" title="${label}" aria-label="${label}">${icon(name)}</button>`
}

export function postmark(text,caption='雾岬岛') {
  return `<div class="postmark" aria-hidden="true"><b>${caption}</b><span>${text}</span><small>FOGLIGHT</small></div>`
}
