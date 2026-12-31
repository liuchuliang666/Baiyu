import {build,normalizePath} from 'vite'
import {createHash} from 'node:crypto'
import {readFileSync,readdirSync,statSync} from 'node:fs'
import {dirname,parse,resolve} from 'node:path'
import {pathToFileURL} from 'node:url'

if(import.meta.url===pathToFileURL(process.argv[1]).href)await buildEdgeOne('dist')

export async function buildEdgeOne(outDir){

// EdgeOne 只需要 Node；预处理过的资源随仓库一起检出。
const sources=JSON.parse(readFileSync('edge-media/sources.json','utf8'))
const media=new Map()
for(const [file,hash] of Object.entries(sources)){
  const dest=normalizePath(resolve('edge-media',parse(file).name+'.mp4'))
  if(createHash('sha256').update(readFileSync(file)).digest('hex')!==hash){
    throw Error(`原视频已变动，请同步更新 ${dest} 和 edge-media/sources.json：${file}`)
  }
  media.set(resolve(file),dest)
}
const used=new Set()
await build({mode:'edgeone',build:{outDir,emptyOutDir:true},plugins:[{
  name:'edgeone-media',enforce:'pre',resolveId(id,importer){
    if(!importer || !id.startsWith('.'))return
    const source=resolve(dirname(importer),id)
    if(media.has(source)){
      used.add(source)
      return media.get(source)
    }
  }
}]})
for(const file of media.keys())if(!used.has(file))throw Error(`未命中轻量资源映射：${file}`)
const files=readdirSync(outDir,{recursive:true}).map(name=>({name,stat:statSync(resolve(outDir,name))})).filter(f=>f.stat.isFile())
if(files.length>20000)throw Error('超出 EdgeOne 文件数量限制')
for(const {name,stat} of files)if(stat.size>24000000)throw Error(`文件超过 24 MB：${name}`)
console.log(`EdgeOne: ${files.length} files, ${used.size} video replacements, max ${Math.max(...files.map(f=>f.stat.size))} bytes`)
}
