import {build,normalizePath} from 'vite'
import {createHash} from 'node:crypto'
import {existsSync,mkdirSync,readFileSync,renameSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
import {resolve,parse,dirname} from 'node:path'

// 仅替换网页构建中的 AV1 / WebM；桌面仍使用原文件。
const media=new Map()
const cache='release/web-media'
mkdirSync(cache,{recursive:true})
for(const file of ['prompts/programs/02/rainylove.mp4','src/games/02/body.webm',
  ...Array.from({length:5},(_,i)=>`src/games/05/clip${i+1}.webm`)]){
  const key=createHash('sha256').update(readFileSync(file)).digest('hex').slice(0,16)
  const dest=normalizePath(resolve(cache,`${parse(file).name}-${key}.mp4`))
  if(!existsSync(dest)){
    console.log('H.264 / AAC:',file)
    const temp=dest+'.part.mp4'
    execFileSync('ffmpeg',['-hide_banner','-loglevel','error','-y','-i',file,'-vf',
      'scale=-2:min(720\\,ih)','-c:v','libx264','-pix_fmt','yuv420p','-crf','23','-preset','veryfast',
      '-c:a','aac','-b:a','128k','-movflags','+faststart',temp],{stdio:'inherit'})
    renameSync(temp,dest)
  }
  media.set(resolve(file),dest)
}
await build({mode:'web',build:{outDir:'release/web',emptyOutDir:true},plugins:[{
  name:'mobile-media',enforce:'pre',resolveId(id,importer){
    if(importer && id.startsWith('.'))return media.get(resolve(dirname(importer),id))
  }
}]})
