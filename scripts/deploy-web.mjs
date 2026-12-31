import {execFileSync} from 'node:child_process'
import {mkdtempSync,rmSync,readdirSync} from 'node:fs'
import {resolve,dirname} from 'node:path'
import {buildEdgeOne} from './edgeone.mjs'

const git=(...args)=>execFileSync('git',args,{encoding:'utf8',stdio:['ignore','pipe','inherit']}).trim()
const preview=process.argv.includes('--dry-run')
if(process.argv.slice(2).some(arg=>arg!=='--dry-run'))throw Error('仅支持 --dry-run')
if(git('branch','--show-current')!=='main')throw Error('请从 main 分支发布')
const source=git('rev-parse','HEAD')
function checkSource(){
  if(!preview && (git('status','--porcelain') || git('rev-parse','HEAD')!==source)){
    throw Error('请先提交 main 的修改，再发布网页。仅检查可用 npm run deploy:web -- --dry-run')
  }
}
checkSource()
if(!preview)git('fetch','--no-tags','origin','refs/heads/web:refs/remotes/origin/web')
const base=git('rev-parse','refs/remotes/origin/web')
const root=resolve('.smoke-deploy-')
const tmp=mkdtempSync(root)
try{
  const site=resolve(tmp,'site')
  await buildEdgeOne(site)
  if(readdirSync(site).sort().join(',')!=='assets,index.html')throw Error('网页根目录内容异常，停止发布')
  const env={...process.env,GIT_DIR:git('rev-parse','--absolute-git-dir'),GIT_WORK_TREE:site,GIT_INDEX_FILE:resolve(tmp,'index')}
  const index=(...args)=>execFileSync('git',args,{cwd:site,env,encoding:'utf8'}).trim()
  index('read-tree','--empty')
  index('-c','core.autocrlf=false','add','-f','--','index.html','assets')
  const tree=index('write-tree')
  if(tree===git('rev-parse',`${base}^{tree}`))console.log('网页内容未变化，跳过提交和推送。')
  else {
    console.log(git('diff','--stat',base,tree))
    if(preview)console.log('预览结束，未推送。')
    else {
      checkSource()
      const next=git('commit-tree',tree,'-p',base,'-m',`更新轻量网页：main@${source.slice(0,12)}`)
      git('push','origin',`${next}:refs/heads/web`)
      if(git('branch','--list','web')==='web' && git('rev-parse','refs/heads/web')===base){
        git('update-ref','refs/heads/web',next,base)
      }
      console.log(`已发布 origin/web：${next.slice(0,12)}`)
    }
  }
}finally{
  if(tmp.startsWith(root) && dirname(tmp)===process.cwd())rmSync(tmp,{recursive:true,force:true})
}
