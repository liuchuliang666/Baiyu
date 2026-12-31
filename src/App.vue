<script setup>
import {computed,shallowRef,ref,onMounted,onUnmounted,nextTick,provide,watchEffect} from 'vue'
import Title from './visual/Title.vue'
import Scene from './visual/Scene.vue'
import Credits from './visual/Credits.vue'
import {roster,notes,greeting} from './visual/credits.mjs'
import {closing} from './story/flow.mjs'
import Stage from './stage/Stage.vue'
import Party from './Party.vue'
import Corner from './Corner.vue'
import Score from './story/Score.vue'
import {script,choices} from './story/script.js'
import {backdropFor} from './story/scenes.mjs'
import {programs,menu,labels,endings,loopEndings,library,newSlot,restore,goto,route,finishShow,label} from './story/flow.mjs'
import {prizes} from './party.mjs'

const web=!window.party
const store=window.party??{
  read:()=>JSON.parse(localStorage.getItem('class15')),
  write:value=>localStorage.setItem('class15',JSON.stringify(value))
}
const db=shallowRef(null),home=ref(true),auto=ref(false),busy=ref(false)
const volume=ref(.35)
const fontScale=ref(1.6)
watchEffect(()=>document.documentElement.style.setProperty('--reading',fontScale.value))
provide('volume',volume)
let volumePending=false
function saveVolume(){
  volumePending=busy.value
  if(!volumePending && (volume.value!==db.value.settings.volume || fontScale.value!==db.value.settings.fontScale)){
    return write({...db.value,settings:{...db.value.settings,volume:volume.value,fontScale:fontScale.value}})
  }
}
const modal=ref(null),panel=ref(''),notice=ref(''),error=ref('')
const slot=computed(()=>db.value?.slots[db.value.active])
const story=computed(()=>slot.value?.story)
// 首页小游戏只切换视图，不把剧情位置或返回路径写进存档。
const standalone=ref(false)
const mode=computed(()=>home.value?'title':standalone.value?'games':story.value.mode)
const node=computed(()=>story.value?.node)
const lines=computed(()=>script[node.value]??[])
const outro=computed(()=>mode.value==='scene' && closing[node.value])
const dark=computed(()=>mode.value==='scene' && ((!!outro.value && story.value.line>=outro.value[0]) || backdrop.value==='black'))
const rolling=ref(false), scare=ref('')
async function finishCredits(){
  if(loopEndings.includes(node.value)){
    if(!await update({...route(slot.value),trail:[]}))return
  }else title()
  rolling.value=false
}
const last=computed(()=>story.value.line===lines.value.length-1)
const programme=computed(()=>menu(slot.value))
const options=computed(()=>{
  if(!last.value) return []
  if(node.value==='group1'||node.value==='group2') return programme.value.items.length?[...programme.value.items.map(p=>p.name),'提前离场']:['节目已结束 · 继续剧情']
  return choices[node.value]??[]
})
const backdrop=computed(()=>backdropFor(story.value))
const interlude=computed(()=>!standalone.value && mode.value==='games' && ['back1','back2','back3'].includes(node.value))
const score=computed(()=>{
  if(rolling.value)return 'off'
  if(mode.value==='title')return 'title'
  if(interlude.value){
    const {music,current,deck,stage}=slot.value.party
    if(music===false || (stage==='play' && [2,5,6].includes(deck[current-1])))return 'off'
    return node.value==='back1'?'rag':'bells'
  }
  if(mode.value!=='scene')return 'off'
  const n=node.value
  if(n==='bad'){
    if(scare.value==='black')return 'off'
    if(scare.value==='bad')return 'horror'
    if(scare.value==='good')return 'story'
    if(story.value.line===9)return 'bad'
    if(story.value.line>=7 && !scare.value)return 'horror'
    return story.value.line>9?'prelude':'story'
  }
  if(n==='normal')return story.value.line>=9?'prelude':'quiet'
  if(endings.includes(n))return n
  if(n.startsWith('after'))return 'waltz'
  if(n==='intro'||n.startsWith('group')||n.startsWith('before'))return 'prelude'
  return 'story'
})
let timer
function toast(text){notice.value=text; clearTimeout(timer); timer=setTimeout(()=>notice.value='',2300)}
async function write(value){
  if(busy.value) return false
  busy.value=true
  try{await store.write(value); db.value=value; error.value=''; return true}
  catch{auto.value=false;error.value='存档失败，进度未更改。请检查目录权限和磁盘空间后重试。';return false}
  finally{
    busy.value=false
    if(volumePending)saveVolume()
  }
}
async function update(value,index=db.value.active,record=false){
  const slots=db.value.slots.slice()
  if(record){
    const {log,...page}=slot.value.story
    const next=value.story.log
    const retained=log.length?next.lastIndexOf(log.at(-1))+1:0
    const dropped=log.slice(0,log.length-retained)
    value={...value,trail:[...(slot.value.trail??[]),{page,retained,dropped}].slice(-150)}
  }
  slots[index]={...value,updated:Date.now()}
  return write({...db.value,active:index,slots})
}
const navigate=value=>update(value,db.value.active,true)
const changeStory=s=>update({...slot.value,story:s},db.value.active,s.node!==node.value||s.line!==story.value.line||s.mode!==story.value.mode)
const canUndo=computed(()=>!home.value && !standalone.value && !!(slot.value?.trail?.length || (mode.value==='scene' && story.value.line>0) || (mode.value==='stage' && (story.value.step>0 || story.value.caption>0))))
function previous(){
  if(!canUndo.value || busy.value || document.querySelector('dialog[open],.curtain'))return
  auto.value=false;notice.value=''
  const s=story.value
  if(s.mode==='stage' && s.id==='03' && s.caption>0)return changeStory({...s,caption:s.caption-1})
  if(s.mode==='stage' && s.step>0)return changeStory({...s,step:s.step-1,time:0,caption:0})
  const trail=[...(slot.value.trail??[])]
  const {page,retained,dropped}=trail.pop()??{page:{...s,line:s.line-1},retained:s.log.length-1,dropped:[]}
  const log=[...dropped,...s.log.slice(0,retained)]
  return update(restore({...slot.value,trail},{...page,log}))
}
const persist=party=>update({...slot.value,party})
function close(){modal.value?.close();panel.value=''}
function title(){if(!busy.value){close();auto.value=false;home.value=true;standalone.value=false;notice.value=''}}
function open(name){
  if(busy.value) return
  auto.value=false;panel.value=name
  if(!modal.value.open)modal.value.showModal()
  nextTick(()=>{modal.value.scrollTop=name==='history'?modal.value.scrollHeight:0})
}
async function start(games=false,index=db.value.slots.indexOf(null)){
  if(index===-1) return open(games?'newGames':'new')
  if(db.value.slots[index]&&!confirm(`覆盖晚会 ${index+1} 的所有剧情、书签和奖池？此操作不可撤销。`))return
  const value=newSlot()
  if(await update(value,index)){close();standalone.value=games;home.value=false}
}
async function load(i){
  if(await write({...db.value,active:i})){close();home.value=false;notice.value=''}
}
async function enterGames(){
  if(!slot.value) return start(true)
  if(home.value || standalone.value){
    close();standalone.value=true;home.value=false;auto.value=false;return
  }
  const s=story.value
  if(s.mode==='games') return load(db.value.active)
  if(await changeStory({...s,mode:'games',returnMode:s.mode})){close();home.value=false;auto.value=false}
}
function back(){
  if(standalone.value)return title()
  const {returnMode,...s}=story.value
  return changeStory({...s,mode:returnMode??'scene'})
}
async function advance(i,skip=false){
  if(busy.value||panel.value||mode.value!=='scene')return
  const s=story.value, n=node.value
  if(n.startsWith('group') && programme.value.items.length && i===programme.value.items.length && !confirm('确定提前离场，进入提前结束的剧情？'))return
  if(options.value.length && i==null)return
  if(outro.value && s.line>=outro.value[1]){auto.value=false;rolling.value=true;return}
  const stop=skip?(outro.value?.[0]??lines.value.length-1):s.line+1
  const add=lines.value.slice(s.line,stop).map(([actor,text])=>[actor,text])
  if(i!=null)add.push(['选择',options.value[i]])
  const saved={...s,log:[...s.log,...add].slice(-150)}
  if(!last.value)return changeStory({...saved,line:stop})
  const target=route({...slot.value,story:saved},i)
  if(target.story.mode!=='scene'||i!=null)auto.value=false
  if(await navigate(target) && target.story.e>s.e)toast('被看见  +'+(target.story.e-s.e))
}
async function bookmark(i){
  const marks=slot.value.marks.slice()
  if(marks[i]&&!confirm('覆盖这个剧情书签？'))return
  marks[i]={story:story.value,time:Date.now()}
  if(await update({...slot.value,marks})){close();toast('书签已保存 · '+(i+1))}
}
async function rewind(m){
  if(!confirm('回到该段剧情？演出和奖池记录不会回退。'))return
  if(await update({...restore(slot.value,m.story),trail:[]})){standalone.value=false;home.value=false;close()}
}
async function jump(n){if(await changeStory(goto(story.value,n))){standalone.value=false;home.value=false;close()}}
async function show(id){
  if(await changeStory({...story.value,mode:'stage',id,step:0,time:0,caption:0})){standalone.value=false;home.value=false;close()}
}
async function finish(){if(await navigate(finishShow(slot.value,story.value.id)))close()}
function setting(key,event){return write({...db.value,settings:{...db.value.settings,[key]:Number(event.target.value)}})}
const canFullscreen=document.fullscreenEnabled
async function fullscreen(){
  try{await (document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen())}
  catch{alert('浏览器不允许全屏，请在当前窗口继续游玩。')}
}
function exit(){if(confirm('进度已自动保存，退出《白羽》？')) window.close()}
const status=ref('')
let feedback
async function manual(){
  if(!db.value)return
  const time=document.querySelector('.live-stage video')?.currentTime
  const ok=slot.value?await changeStory({...story.value,...(time!=null?{time}:{})}):await write(db.value)
  status.value=ok?(slot.value?'已保存 · 晚会 0'+(db.value.active+1):'设置已保存'):'未保存，请重试'
  clearTimeout(feedback);feedback=setTimeout(()=>status.value='',1800)
}
function key(event){
  if(rolling.value)return
  if(['ArrowLeft','PageUp'].includes(event.key) && canUndo.value && !event.ctrlKey && !event.altKey && !event.metaKey && !event.target.closest?.('input,textarea,select,[contenteditable]') && !document.querySelector('dialog[open],.curtain')){
    event.preventDefault();event.stopPropagation();if(!event.repeat)previous();return
  }
  if(event.ctrlKey&&event.code==='KeyS'){event.preventDefault();if(!event.repeat)manual();return}
  if(event.key==='F8'&&!event.repeat && db.value){
    event.preventDefault()
    if(document.querySelector('dialog[open]')&&!panel.value)return
    if(panel.value)close();else open(slot.value?'host':'new')
  }
}
onMounted(async()=>{
  try{
    db.value=library(await store.read())
    volume.value=db.value.settings.volume??.35
    fontScale.value=Math.max(1,Math.min(2.4,Number(db.value.settings.fontScale)||1.6))
    document.addEventListener('keydown',key,true)
  }
  catch{error.value='无法读取存档，请检查存档文件。'}
})
onUnmounted(()=>{document.removeEventListener('keydown',key,true);clearTimeout(timer);clearTimeout(feedback)})
const headings={about:'关于《白羽》 · 致谢',load:'读取存档',new:'新建晚会',newGames:'新建互动晚会',save:'保存剧情书签',history:'对白回顾',settings:'演出设置',host:'现场控制'}
const date=t=>new Date(t).toLocaleString('zh-CN',{hour12:false})
</script>

<template>
  <template v-if="db">
    <Score :mode="score" :volume="volume"/>
    <Title v-if="home" :has-save="!!slot" subtitle="武钢三中 · 高三十五班元旦联欢" @start="start()" @resume="home=false" @games="enterGames" @load="open('load')" @settings="open('settings')" @about="open('about')" @exit="exit"/>
    <Credits v-else-if="rolling" :kind="outro[2]" :name="labels[node].split(' · ')[1]" :volume="volume" :retry="!!error" @finish="finishCredits"/>
    <Scene v-else-if="mode==='scene'" :dark="dark" :line="lines[outro?Math.min(story.line,outro[1]):story.line]" :node="node" :scene="backdrop" :e="story.e" :options="options" :menu="programme" :speed="db.settings.speed" :auto="auto" :notice="notice"
      @scare="scare=$event" @next="advance()" @choose="advance($event)" @skip="advance(undefined,true)" @auto="auto=!auto" @home="title" @save="open('save')" @load="open('load')" @settings="open('settings')" @history="open('history')"/>
    <Stage v-else-if="mode==='stage'" :key="db.active+':'+story.id" :id="story.id" :step="story.step" :time="story.time" :blocked="!!panel" :caption="story.caption" @caption="changeStory({...story,caption:$event})" @time="changeStory({...story,time:$event})" @step="(step,caption=0)=>changeStory({...story,step,time:0,caption})" @finish="finish"/>
    <Party v-else :key="db.active" :state="slot.party" :standalone="standalone" :slot-number="db.active+1" :interlude="interlude" :penguin-mode="db.settings.penguin" :busy="busy" :volume="volume" :persist="persist" @back="back" @home="title" @load="open('load')"/>
    <Corner v-if="!dark" v-model:font-scale="fontScale" v-model:volume="volume" @save-volume="saveVolume" :can-undo="canUndo" @previous="previous" :enabled="!!db.settings.penguin" :status="status" @save="manual" @toggle="write({...db,settings:{...db.settings,penguin:!db.settings.penguin}})"/>
    <dialog ref="modal" class="desk" @cancel.prevent="close" @click.self="close">
      <div class="paper">
        <div class="bar"><h2>{{headings[panel]}}</h2><button @click="close">关闭 ×</button></div>
        <p v-if="error">{{error}}</p>
        <article v-if="panel==='about'" class="about">
          <a v-if="web" class="repo" href="https://gitee.com/liuchuliang666/wgsz-2027-new-years-day-interesting-game" target="_blank" rel="noopener noreferrer">在 Gitee 查看原仓库 ↗</a>
          <p v-for="(line,i) in roster" :key="i" :class="{section:['开发组','演员'].includes(line)}">{{line}}</p>
          <h3>{{notes[0]}}</h3>
          <p v-for="line in notes.slice(1)" :key="line" class="prose">{{line}}</p>
          <h3>{{greeting}}</h3>
        </article>
        <template v-if="['load','new','newGames'].includes(panel)">
          <p>每场晚会独立自动保存。新建晚会将重新分配节目互动和奖池。</p>
          <div class="slots">
            <button v-for="(v,i) in db.slots" :key="i" :class="{active:i===db.active}" @click="v&&panel==='load'?load(i):start(standalone||panel==='newGames',i)">
              <small>晚会 0{{i+1}} {{i===db.active?' · 当前':''}}</small>
              <b>{{v?label(v.story):'＋ 新建晚会'}}</b>
              <small v-if="v">{{panel==='load'?date(v.updated):'覆盖此存档'}} · 互动 {{v.party.done.length}}/{{v.party.deck.length}}</small>
            </button>
          </div>
        </template>
        <template v-if="slot && (panel==='save'||(panel==='load'&&!standalone))">
          <h3>晚会 0{{db.active+1}} · 剧情书签</h3>
          <p>书签只回溯剧情，不退回已发的奖品或清除演出记录。</p>
          <div class="slots">
            <button v-for="(m,i) in slot.marks" :key="i" :disabled="!m&&panel==='load'" @click="panel==='save'?bookmark(i):rewind(m)">
              <small>书签 0{{i+1}}</small><b>{{m?label(m.story):'空位'}}</b>
              <small v-if="m">第 {{m.story.line+1}} 句 · {{date(m.time)}}</small>
            </button>
          </div>
        </template>
        <template v-if="panel==='settings'">
          <label>显示字号 <input type="range" min="1" max="2.4" step="0.1" v-model.number="fontScale" @change="saveVolume">{{fontScale.toFixed(1)}}×</label>
          <p class="reading">字号预览：最后一排听得见吗？</p>
          <label>文字间隔 <input type="range" min="0" max="90" :value="db.settings.speed" @change="setting('speed',$event)">{{db.settings.speed}} ms</label>
          <label>总音量 <input type="range" min="0" max="1" step="0.01" v-model.number="volume" @change="saveVolume">{{Math.round(volume*100)}}%</label>
          <button v-if="canFullscreen" @click="fullscreen">切换全屏</button> <button v-if="slot" @click="open('host')">现场控制 · F8</button>
          <p>空格 / 回车推进对白。每句自动保存，节目由现场人员手动结束。</p>
        </template>
        <template v-if="panel==='history'">
          <p class="reading" v-for="([who,text],i) in [...story.log,lines[story.line]]" :key="i"><em>{{who||'旁白'}}</em>　{{text}}</p>
        </template>
        <template v-if="panel==='host'">
          <p>晚会 0{{db.active+1}}　{{label(story)}}　·　被看见 {{story.e}} / 10　·　循环 {{story.loop}}</p>
          <h3>现场节目</h3>
          <button v-for="(name,id) in programs" :key="id" @click="show(id)">{{slot.played.includes(id)?'✓ ':''}}{{name}}</button>
          <button v-if="story.mode==='stage'" @click="finish">结束当前节目</button>
          <h3>跳转剧情</h3>
          <button v-for="(name,n) in labels" :key="n" @click="jump(n)">{{name}}</button>
          <h3>中场互动 · {{slot.party.done.length}} / {{slot.party.deck.length}}</h3>
          <p>{{slot.party.done.map(n=>`${n}号 ${prizes[slot.party.awards[n-1]]}`).join('　')}}</p>
          <button @click="enterGames">进入小游戏</button><button @click="open('save')">存书签</button><button @click="open('load')">读取存档</button><button @click="open('settings')">设置</button><button @click="title">返回标题</button>
        </template>
      </div>
    </dialog>
  </template>
  <div v-if="error" class="failure">{{error}}</div>
</template>

<style scoped>
.reading{font-size:calc(1em * var(--reading))}
.about .repo{display:inline-flex;align-items:center;min-height:44px;color:#23558b;text-underline-offset:.25em}
.desk{width:min(840px,87vw);max-height:86vh;overflow:auto;text-align:left;padding:0;background:linear-gradient(150deg,#fff,#ebf5ff);border:1px solid white;border-radius:22px;font-size:clamp(14px,1.15vw,20px)}
.paper{padding:2em}.bar{display:flex;align-items:center;justify-content:space-between;position:sticky;top:0;background:#f7fbffed;z-index:1}
.about{text-align:center;line-height:1.8;overflow-wrap:anywhere}.about p{margin:.25em 0;min-height:.6em}.about .section,.about h3{color:#943350;font-size:1.2em;font-weight:bold;margin:1.3em 0 .6em}.about .prose{text-align:justify;text-indent:2em;margin:.8em 0}
.desk h2{font:700 1.7em 'SimSun',serif;letter-spacing:.09em}.desk h3{margin-bottom:.4em}.desk p{line-height:1.7;font-weight:400;color:#526886}
.desk button{padding:.6em 1em;margin:.2em}.desk button:disabled{opacity:.45}.desk label{display:flex;align-items:center;gap:1em;margin:2em 0}.desk input{width:50%}
.slots{display:grid;grid-template-columns:repeat(2,1fr);gap:.45em}.slots button{border-radius:12px;text-align:left;display:grid;gap:.35em}.slots small{color:#567699;font-weight:400}.slots .active{border-color:#4286c7;background:#e4f1ff}
.failure{position:fixed;top:1em;left:10%;background:#821e27;color:white;padding:1em;z-index:99}
</style>
