import { build } from 'esbuild'
import { readFileSync, writeFileSync, readdirSync } from 'node:fs'
const read = file=>readFileSync(file,'utf8')
const media = {}
for(const file of readdirSync('assets')) {
  if(!/\.(webp|mp3)$/.test(file)) continue
  const [key,ext]=file.split('.')
  media[key]='data:'+(ext==='webp'?'image/webp':'audio/mpeg')+';base64,'+readFileSync('assets/'+file).toString('base64')
}
const {outputFiles}=await build({entryPoints:['src/main.mjs'],bundle:true,write:false,
  target:['es2021'],format:'iife',charset:'utf8',legalComments:'inline'})
const sheets=['assets/title','src/style','src/play','src/mail','src/responsive','src/workshop']
const css = '/*\n'+read('assets/MaShanZheng-OFL.txt')+'\n*/\n'+sheets.map(name=>read(name+'.css')).join('\n')
const html=read('src/index.html').replace('/*STYLE*/',()=>css)
  .replace('/*MEDIA*/',()=>JSON.stringify(media))
  .replace('/*CODE*/',()=>outputFiles[0].text.replace(/<\/script/gi,'<\\/script'))
if(!media.cover||!media.midnight||!media.snowfall||!media.card17) throw Error('本地素材缺失')
const path='docs/index.html'
writeFileSync(path,html)
console.log('已打包',path,(Buffer.byteLength(html)/1048576).toFixed(2),'MiB')
