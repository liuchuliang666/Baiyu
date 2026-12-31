<script setup>
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { endings } from '../story/flow.mjs'

const props = defineProps({
  line: {type:Array,default:()=>[]}, scene:String, node:String, e:Number, dark:Boolean,
  options: {type:Array,default:()=>[]}, menu:Object, speed:{type:Number,default:38}, auto:Boolean, notice:String
})
const emit = defineEmits(['next','choose','history','settings','home','auto','save','load','skip','scare'])
const pictures = import.meta.glob('../art/*.webp', {eager:true,import:'default'})
const art = name => pictures[`../art/${name}.webp`]
const isBlack = computed(()=>frame.value==='black')
const speaker = computed(()=>props.line?.[0] || '')
const text = computed(()=>props.line?.[1] || '')
// 剧本表情：1 平静，2 微笑，3 害羞。源图 2、3 顺序相反。
const face = computed(()=>props.node==='back3' && text.value.includes('报幕员那段数据') ? '1866' : ({1:1,2:3,3:2})[props.line?.[2]] || 1)
const portrait = computed(()=>['bg1','bg2'].includes(props.scene))
const controls = [
  ['history','回看'], ['save','存档'], ['load','读档'], ['auto','自动'],
  ['skip','快进'], ['hide','隐藏'], ['settings','设置'], ['home','标题']
]
const hidden = ref(false), count = ref(0), badStage = ref('')
const complete = computed(()=>count.value>=text.value.length)
const frame = computed(()=>props.scene==='1923' && !complete.value ? 'quiet' : props.scene)
const choosing = computed(()=>complete.value && !!props.options?.length)
const programme = computed(()=>props.node==='group1'||props.node==='group2')
const paused = ()=>hidden.value || document.hidden || !!document.querySelector('dialog[open]')
// 好感度 0..10 映射到立绘不透明度 0.65..0.95（0 为自然的轻度半透，10 几乎实体仍隐约透背景）
const actorOpacity = computed(()=>0.65 + Math.min(10, Math.max(0, props.e || 0)) * 0.03)
let typing, advance, scareTimers = []
function setBadStage(stage){
  badStage.value=stage
  emit('scare', stage)
}
function clearScare(){
  scareTimers.forEach(clearTimeout)
  scareTimers=[]
  if(badStage.value) setBadStage('')
}
function runBadScare(){
  clearScare()
  // 坏结局进入黑屏提示前：good ending 1s → 闪黑一瞬(0.12s) → bad ending 0.5s(闪烁+恐怖音效) → 正常黑屏后续
  fading.value=true
  setBadStage('good')
  scareTimers=[
    setTimeout(()=>setBadStage('black'), 1000),
    setTimeout(()=>setBadStage('bad'), 1120),
    setTimeout(()=>{
      setBadStage('')
      fading.value=false
      type()
    }, 1620)
  ]
}
function type(){
  if(!paused()) count.value=props.speed>0 ? count.value+1 : text.value.length
  if(!complete.value) typing=setTimeout(type,props.speed||40)
}
const fading=ref(false)
let wasDark=false
watch([()=>props.line,()=>props.node],(_,previous)=>{
  clearTimeout(typing)
  hidden.value=false
  count.value=0
  const enterDark=props.dark && (!previous?.[0] || !wasDark)
  wasDark=props.dark
  if(props.node==='bad' && enterDark){
    runBadScare()
  }else{
    clearScare()
    fading.value=enterDark
    if(fading.value)typing=setTimeout(()=>{fading.value=false;type()},500)
    else type()
  }
},{immediate:true})
function autoplay(){
  if(paused()) advance=setTimeout(autoplay,300)
  else emit('next')
}
watch([()=>props.line,()=>props.auto,complete,choosing],()=>{
  clearTimeout(advance)
  if(props.auto && complete.value && !choosing.value) advance=setTimeout(autoplay,1400+text.value.length*34)
},{immediate:true})
function next(){
  if(fading.value)return
  if(hidden.value) hidden.value=false
  else if(!complete.value) count.value=text.value.length
  else if(!choosing.value) emit('next')
}
function command(action){
  if(action==='hide') hidden.value=true
  else if(action==='skip' && props.options?.length) count.value=text.value.length
  else emit(action)
}
function keydown(event){
  if(event.defaultPrevented || event.repeat || event.altKey || event.ctrlKey || event.metaKey || document.querySelector('dialog[open]')) return
  if(event.target instanceof HTMLElement && event.target.matches('input,textarea,select,[contenteditable]')) return
  if(event.code==='KeyH') hidden.value=!hidden.value
  else if(event.key==='Enter'||event.code==='Space'){
    if(event.target instanceof HTMLElement && event.target.matches('button:focus-visible')) return
    next()
  } else if(choosing.value && !hidden.value && /^[1-9]$/.test(event.key) && +event.key<=props.options.length){
    emit('choose',Number(event.key)-1)
  } else return
  event.preventDefault()
}
onMounted(()=>window.addEventListener('keydown',keydown))
onBeforeUnmount(()=>{
  clearTimeout(typing)
  clearTimeout(advance)
  clearScare()
  window.removeEventListener('keydown',keydown)
})
</script>

<template>
  <section class="vn-scene" @click="next" @contextmenu.prevent="hidden=!hidden">
    <Transition name="dissolve">
      <div v-if="isBlack" :key="frame" class="vn-bg vn-pure-black"></div>
      <img v-else class="vn-bg" :key="frame" :src="art(frame) || art('bg1')" alt="" draggable="false">
    </Transition>
    <div class="vn-light"></div>
    <Transition name="dissolve">
      <div v-if="portrait" class="actor" :class="{listening:speaker!=='白羽'}" :style="{opacity:actorOpacity}">
        <Transition name="expression">
          <img :key="face" :src="art(face==='1866'?face:`bai${face}`)" :class="`face${face}`" alt="白羽" draggable="false">
        </Transition>
      </div>
    </Transition>
    <Transition name="dissolve">
      <div v-if="dark && !badStage" class="final-words">
        <div v-if="!fading && !hidden"><strong v-if="speaker">{{speaker}}</strong>{{speaker?'「':''}}{{text.slice(0,count)}}<span>{{text.slice(count)}}</span><span v-if="speaker" :style="{visibility:complete?'visible':'hidden'}">」</span></div>
      </div>
    </Transition>
    <div v-if="node==='bad'" class="bad-scare" :class="badStage">
      <img v-show="badStage==='good'" class="vn-bg" :src="art('good')" alt="" draggable="false">
      <img v-show="badStage==='bad'" class="vn-bg scare-flash" :src="art('bad')" alt="" draggable="false">
    </div>
    <template v-if="!dark && !hidden">
      <Transition name="print">
        <div v-if="notice" :key="notice" class="notice">{{notice}}</div>
      </Transition>
      <Transition name="programme-fade" appear>
        <div v-if="choosing && programme" class="vn-choices" @click.stop>
          <div class="paper">
            <div class="paper-title">第{{menu.group===1?'一':'二'}}组 · 节目单<small>剩余 {{menu.items.length}} 场</small></div>
            <button v-for="(label,i) in options" :key="label" @click="emit('choose',i)">
              <span>{{String.fromCharCode(65+i)}}</span><div>{{label}}<small v-if="menu.items[i]?.title">{{menu.items[i].title}}</small></div>
            </button>
          </div>
        </div>
      </Transition>
      <Transition name="print">
        <div v-if="choosing && !programme" class="vn-choices" :class="{ending:endings.includes(node)}" @click.stop>
          <div class="responses">
            <button v-for="(label,i) in options" :key="label" @click="emit('choose',i)">
              <span>{{String.fromCharCode(65+i)}}</span><div>{{label}}</div>
            </button>
          </div>
        </div>
      </Transition>
      <div class="speech">
        <div class="who">{{speaker || '旁白'}}<small>{{speaker==='白羽'?'BAI YU':speaker==='我'?'ME':speaker?'VOICE':'NARRATION'}}</small></div>
        <div class="vn-text" :key="text" :aria-label="text">{{text.slice(0,count)}}<span aria-hidden="true">{{text.slice(count)}}</span></div>
        <div v-if="complete&&!choosing" class="more" aria-hidden="true"></div>
        <nav class="vn-tools" aria-label="剧情操作" @click.stop>
          <button v-for="[action,label] in controls" :key="action" :data-action="action"
            :class="{active:action==='auto' && auto}" :title="action==='hide'?'隐藏 / 显示对话框 (H 或右键)':label"
            @click="command(action)">{{label}}</button>
        </nav>
      </div>
    </template>
  </section>
</template>

<style scoped>
.final-words{position:absolute;inset:0;display:grid;place-items:center;background:black;color:#fff;text-align:center;animation:lights-out .5s ease both;font:500 calc(min(2vw,3.5vh) * var(--reading))/1.55 'STZhongsong','SimSun',serif;padding:0 7vw;text-wrap:balance}
.final-words strong{display:block;color:#e8d6b8;font-size:.78em;letter-spacing:.16em;margin-bottom:.65em}
.final-words span{visibility:hidden}
@keyframes lights-out{from{opacity:0}to{opacity:1}}
.vn-scene{position:fixed;inset:0;isolation:isolate;overflow:hidden;background:#151926;color:#1c2838;cursor:pointer;font-family:'STZhongsong','Songti SC','SimSun',serif;animation:enter .45s ease-out}
.vn-bg,.vn-light,.bad-scare,.actor{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.vn-bg{object-fit:cover;object-position:50% 35%}
.vn-pure-black{background:#000}
.bad-scare{z-index:2;opacity:0;background:#000}
.bad-scare.good,.bad-scare.black,.bad-scare.bad{opacity:1}
.bad-scare.bad .scare-flash{animation:horror-flicker .5s steps(1,end) both}
@keyframes horror-flicker{
  0%{opacity:1;filter:contrast(1.35) brightness(1.15);transform:scale(1.02) translate(0,0)}
  12%{opacity:.15;filter:contrast(1.6) invert(.12);transform:scale(1.04) translate(-6px,3px)}
  22%{opacity:1;filter:contrast(1.45) brightness(1.25);transform:scale(1.03) translate(5px,-4px)}
  36%{opacity:.08;filter:brightness(.3);transform:scale(1.02) translate(-4px,-2px)}
  46%{opacity:1;filter:contrast(1.5) saturate(1.4);transform:scale(1.05) translate(6px,4px)}
  62%{opacity:.22;filter:contrast(1.8) brightness(1.3);transform:scale(1.02) translate(-5px,2px)}
  74%{opacity:1;filter:contrast(1.4) brightness(1.1);transform:scale(1.03) translate(3px,-3px)}
  88%{opacity:.12;filter:brightness(.2);transform:scale(1.01) translate(-2px,1px)}
  100%{opacity:1;filter:contrast(1.3);transform:scale(1.02) translate(0,0)}
}
.vn-light{box-shadow:inset 0 0 12vh 1vh #24264026}
.actor{transition:filter .4s,opacity .5s;filter:drop-shadow(0 0 2.6vh #fcfcff61);animation:breathe 7s infinite ease-in-out}
.actor.listening{filter:brightness(.94)}
.actor img{position:absolute;width:auto;height:121vh;top:-9vh;left:50%;transform:translateX(-50%)}
.actor .face1{left:61%}.actor .face2{left:56%}.actor .face3{height:112vh;top:0}
.actor .face1866{top:3vh;height:118vh}
.speech{position:absolute;bottom:0;left:0;right:0;padding:2.5vh 9vw 2vh 6.5vw;display:grid;grid-template-columns:13vw 1fr;column-gap:2.7vw;row-gap:1.5vh;min-height:23vh;background:linear-gradient(180deg,#ffffffd9,white 86%);box-shadow:0 .2vh 0 #fff7}
.speech::before{content:'';position:absolute;bottom:100%;left:0;right:0;height:10vh;background:linear-gradient(transparent,#ffffffd9)}
.who{text-align:right;letter-spacing:.08em;font-size:min(2.36vw,4.1vh);line-height:1.43;overflow-wrap:anywhere}
.who small{display:block;font:600 min(.83vw,1.5vh) Georgia,serif;letter-spacing:.21em;color:#697284;margin-top:.68em}
.vn-text{font:500 calc(min(1.82vw,3.4vh) * var(--reading))/clamp(1.3,2.1 - .42 * var(--reading),1.68) 'Microsoft YaHei',sans-serif;letter-spacing:.04em;white-space:pre-wrap;overflow-wrap:anywhere}
.vn-text span{visibility:hidden}
.more{position:absolute;right:6.2vw;bottom:10vh;width:1.6vh;height:1.6vh;border:solid #55647b;border-width:0 .35vh .35vh 0;animation:prompt 1.7s infinite ease-in-out}
.vn-tools{grid-column:1/-1;display:flex;justify-content:flex-end;align-self:end;gap:1.3vw;padding-right:max(0px,460px - 9vw)}
@media(max-width:1250px){.vn-tools{padding-right:0;padding-bottom:36px}}
.vn-tools button,.vn-choices button{border:0;border-radius:0;background:none;transition:color .2s,background .2s,transform .2s}
.vn-tools button{font:500 min(1.17vw,2.2vh) 'Microsoft YaHei',sans-serif;padding:.35em .2em;letter-spacing:.08em;color:#515e72}
.vn-tools button::before{content:'−';margin-right:.38em}
.vn-tools button:is(:enabled:hover,.active){color:#aa263f;background:none}
.vn-tools .active::before{content:'▶'}
.vn-choices{position:absolute;inset:0 0 33vh;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1.7vh;background:linear-gradient(#0b1d352b,#0b1d3559 70%,transparent);cursor:default}
.vn-choices button{display:grid;grid-template-columns:2em 1fr;align-items:center;gap:1.2em;text-align:left;line-height:1.55;width:min(75vw,135vh);font-size:min(1.68vw,3vh);padding:.86em 1.55em;background:linear-gradient(92deg,#fffffff0,#f5f7fff0);box-shadow:0 5px 2.5vh #14213825;border-inline:3px solid transparent}
.vn-choices button span{font:italic 1.12em Georgia,serif;color:#8e4454;border-right:1px solid #a8b1bf}
.vn-choices button:enabled:is(:hover,:focus-visible){background:white;transform:translateX(.65vw);color:#8e2137;border-inline-start-color:currentColor}
.responses{display:grid;gap:1.7vh}
.vn-choices.ending{inset:auto 6vw 33vh auto;background:none}
.ending .responses{display:flex;gap:1vw}
.ending button{width:auto;font-size:min(1.5vw,2.55vh);padding:.65em 1.2em;gap:.7em}
.paper{padding:3.5vh 3vw 4.5vh;transform:rotate(-1deg);background:linear-gradient(102deg,#fffff5,#fff9ec 75%,#f8efdf);box-shadow:0 1.5vh 4vh #1915225e,inset 0 0 0 1.2vh #fffbf0;outline:1px solid #b4a082;outline-offset:-1.2vh}
.paper-title{text-align:center;font-size:min(2.1vw,3.7vh);letter-spacing:.3em;border-bottom:3px double #b8ad9c;padding-bottom:.55em}
.paper-title small{display:inline-block;vertical-align:middle;margin-left:1em;padding:.3em .7em;border:1px solid #aa263f66;border-radius:2em;color:#95263b;font:500 .57em 'Microsoft YaHei',sans-serif;letter-spacing:.06em}
.paper button{width:min(59vw,106vh);grid-template-columns:2em 1fr 1em;background:none;border-bottom:1px solid #c1b6a6;box-shadow:none;padding:.62em 1.2em;font-size:min(1.55vw,2.75vh)}
.paper button small{font-size:.76em;color:#675e54;margin-left:.55em;letter-spacing:0}
.paper button::after{content:'';width:1em;height:1em;line-height:1;border:1px solid #aa9f8d}
.paper button:enabled:is(:hover,:focus-visible){transform:none;background:#c7a87518}
.paper button:enabled:is(:hover,:focus-visible)::after{content:'✓';color:#a52435}
.vn-scene{display:flex;flex-direction:column;justify-content:flex-end}
.speech{position:relative;flex:none;padding-right:5vw;padding-left:3vw;grid-template-columns:13vw minmax(0,1fr)}
.who{font-size:calc(min(2.36vw,4.1vh) * var(--reading));line-height:1.18;letter-spacing:0}
.vn-choices{position:relative;inset:auto;min-height:0;flex:1;overflow:auto;justify-content:safe center;padding:2vh 0 5vh}
.vn-choices.ending{inset:auto;align-items:flex-end;justify-content:flex-end;padding-right:5vw}
.responses{max-width:96vw;gap:1vh;flex:none}
.responses button{font:700 calc(min(1.68vw,3vh) * var(--focus-scale))/1.15 'Microsoft YaHei',sans-serif;width:96vw;gap:1vw;padding:.7vh 1vw;grid-template-columns:1.15em 1fr}
.vn-choices:not(.ending){padding:1vh 0;z-index:1}
.vn-choices:not(.ending)~.speech{padding:1vh 3vw;row-gap:.5vh;min-height:0;column-gap:1vw;grid-template-columns:11vw 1fr}
.vn-choices:not(.ending)~.speech .who{font-size:calc(min(1.82vw,3.4vh) * var(--reading))}
.vn-choices:not(.ending)~.speech .who small{display:none}
.ending button{font-size:calc(min(1.5vw,2.55vh) * var(--reading));width:auto}
.paper{padding:1.5vh 2vw;flex:none;transform:none}
.paper button{width:92vw;font-size:calc(min(1.55vw,2.75vh) * var(--focus-scale));padding:.4vh 1vw;line-height:1.16;gap:1vw;grid-template-columns:1.4em 1fr 1em}
.paper button small{overflow-wrap:anywhere}
.vn-tools{padding-right:max(0px,550px - 5vw);gap:1vw}
@media(max-width:1450px){.vn-tools{padding-right:0;padding-bottom:36px}}
.notice{position:absolute;z-index:1;top:4.5%;right:4%;padding:.6em 1.6em;font-size:min(1.48vw,2.6vh);color:#763f52;background:#fffef1e0;letter-spacing:.13em;box-shadow:0 .5em 2em #080c1e18;pointer-events:none;transform:rotate(-2deg)}
.dissolve-enter-active,.dissolve-leave-active{transition:opacity .65s}.expression-enter-active,.expression-leave-active{transition:opacity .2s}
.programme-fade-enter-active,.programme-fade-leave-active{transition:opacity .95s ease}
.programme-fade-leave-active{pointer-events:none}
.programme-fade-enter-from,.programme-fade-leave-to{opacity:0}
.print-enter-active,.print-leave-active{transition:opacity .28s,translate .28s}
.print-enter-from,.print-leave-to{opacity:0;translate:0 1.2vh}
.dissolve-enter-from,.dissolve-leave-to,.expression-enter-from,.expression-leave-to{opacity:0!important}
@keyframes breathe{0%,100%{transform:translateY(0)}50%{transform:translateY(-.42vh)}}
@keyframes prompt{0%,100%{opacity:.36;transform:rotate(45deg)}50%{opacity:.9;transform:translateY(.66vh) rotate(45deg)}}
@keyframes enter{from{opacity:0}to{opacity:1}}
@media(max-aspect-ratio:3/2){.vn-tools button{font-size:1.6vw}.vn-text{font-size:2.06vw}.vn-choices button{font-size:2vw;width:83vw}.who{font-size:2.55vw}}
@media(prefers-reduced-motion:reduce){.vn-scene,.vn-scene *{animation:none!important;transition:none!important}}
</style>
