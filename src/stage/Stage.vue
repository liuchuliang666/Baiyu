<script setup>
import { computed, inject, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import Backdrop from './Backdrop.vue'
import script from '../../prompts/programs/03/story.md?raw'
import {parseCaptions} from './captions.mjs'
import {drawBag} from '../party.mjs'
import {programs} from '../story/flow.mjs'
import first from '../../prompts/programs/01/fjc.mp4'
import second from '../../prompts/programs/01/fjc2.mp4'
import rain from '../../prompts/programs/02/rainylove.mp4'
import portrait from '../../prompts/programs/02/figure.png'
import friendsWine from '../../prompts/programs/04/friends_wine.mp4'
import hxrHead from '../../prompts/programs/04/hxr_head.png'
import winter from '../../prompts/programs/05/winter.mp4'
import lemonade from '../../prompts/programs/06/lemonade.mp4'
import shinjuku from '../../prompts/programs/07/shinjuku.mp4'
import world from '../../prompts/programs/08/zwj 23.03.21.mp4'

const volume=inject('volume',1)
const props = defineProps({ id: String, step: Number, blocked: Boolean, time:Number, caption:{type:Number,default:0} })
const emit = defineEmits(['step','finish','time','caption'])
function checkpoint(el){
  if(el!==player.value || el.readyState<1)return
  current.value=el.currentTime
  if(Math.abs(el.currentTime-(props.time||start.value)) >= (el.paused ? 0.05 : 2)) emit('time',el.currentTime)
}
const shows = {
  '01': { name: '樊同学 · 演唱', clips: [first, second], cues: ['凤凰花开的路口', 'secret base ～君がくれたもの～'] },
  '02': { name: '丁同学 · 演唱', clips: [rain], cues: ['雨爱'], portraitAt: 20 },
  '03': { name: '霸道睿智爱上雨之', cues: [
    '1-1　图书馆', '1-2　学生会办公室', '1-3　办公室 · 蒙太奇', '1-4　教学楼雨夜',
    '2-1　宿舍楼下', '2-2　高级餐厅', '2-3　小公寓与街边', '3-1　天台', '3-3　公园草坪'
  ] },
  '04': { name: '黄同学 · 演唱', clips: [friendsWine], cues: ['朋友的酒'], headAt: [[73.3, 104.7], [191.5, 223], [235.8, 267.5]], headFade: 0.7 },
  '05': { name: '汪同学 · 演唱', clips: [winter], cues: ['当冬夜渐暖'] },
  '06': { name: '程同学 · 舞蹈表演', clips: [lemonade], cues: ['LEMONADE'] },
  '07': { name: '胡同学 · 诗朗诵', clips: [shinjuku], cues: ['新宿决战'], loop: true },
  '08': { name: '祝同学 · 游戏演示', clips: [world], cues: ['老子的世界'] }
}
const show = computed(() => shows[props.id] ?? {name:programs[props.id],cues:['现场演出'],placeholder:true})
const headOpacity = computed(() => {
  const ranges = show.value.headAt
  if (!ranges) return 0
  const fade = show.value.headFade || 1.5
  return ranges.reduce((max, [a, b]) => {
    if (current.value <= a || current.value >= b) return max
    return Math.max(max, Math.min(1, (current.value - a) / fade, (b - current.value) / fade))
  }, 0)
})
const start = computed(() => show.value.start || 0)
const last = computed(() => props.step === show.value.cues.length - 1)
const scenes=parseCaptions(script)
const tracks=Object.values(import.meta.glob('../../prompts/programs/03/bgm/*.mp3',{eager:true,import:'default'}))
const playlist=props.id==='03'?Array.from(shows['03'].cues,drawBag(tracks)):[]
const music=ref(null),musicBlocked=ref(false)
const musicReady=ref(false)
async function playMusic(){
  const el=music.value
  if(!el || !musicReady.value)return
  musicBlocked.value=false
  try{await el.play()}catch(error){
    if(el===music.value && error.name!=='AbortError')musicBlocked.value=true
  }
}
watch(music,playMusic,{flush:'post'})
const lines=computed(()=>props.id==='03'?scenes[show.value.cues[props.step].split('　')[0]]:null)
const index=computed(()=>Math.min(props.caption,(lines.value?.length??1)-1))
const atEnd=computed(()=>last.value && (!lines.value || index.value===lines.value.length-1))
function advance(delta){
  if(!lines.value)return move(delta)
  const next=index.value+delta
  if(next<0){
    if(props.step>0){
      const previous=show.value.cues[props.step-1].split('　')[0]
      emit('step',props.step-1,scenes[previous].length-1)
    }
    return
  }
  if(next>=lines.value.length){
    if(last.value)return requestExit()
    return move(1)
  }
  emit('caption',next)
}
const player = ref(null), current = ref(0), duration = ref(0), paused = ref(true)
const failed = ref(false), visible = ref(true), confirm = ref(false), ended = ref(false)
let timer
function hold() { clearTimeout(timer) }
function clock(seconds) {
  const n = Math.floor(Math.max(0, seconds))
  return `${Math.floor(n / 60)}:${String(n % 60).padStart(2,'0')}`
}
function reveal() {
  clearTimeout(timer)
  visible.value = true
  if (!lines.value && (!show.value.clips || !paused.value)) timer = setTimeout(() => { visible.value = false }, 3000)
}
watch(() => [props.id, props.step], () => {
  current.value = duration.value = start.value
  paused.value = true
  confirm.value = ended.value = failed.value = false
  reveal()
}, { immediate: true })
function move(delta) {
  if (props.step + delta < 0 || props.step + delta >= show.value.cues.length) return
  player.value?.pause()
  emit('step', props.step + delta)
}
function seek(time) {
  const target = Math.max(start.value, time)
  player.value.currentTime = target
  current.value = target
  ended.value = false
  reveal()
}
async function toggle() {
  const el = player.value
  if (!el) return
  if (!el.paused) return el.pause()
  if (failed.value) { failed.value = false; el.load() }
  if (el.ended || el.currentTime < start.value) seek(start.value)
  try { await el.play() } catch(e) {
    if (e.name !== 'AbortError' && el === player.value) failed.value = true
  }
}
function requestExit() {
  player.value?.pause()
  confirm.value = true
}
function keyboard(e) {
  if (props.blocked || confirm.value || e.defaultPrevented || e.ctrlKey || e.altKey || e.metaKey || e.target.closest?.('.corner')) return
  if (e.code==='ArrowLeft' && props.step===0 && !index.value) return
  if (!['ArrowRight','ArrowLeft','Space','KeyH'].includes(e.code)) return
  e.preventDefault()
  e.stopPropagation()
  if (e.repeat) return
  if (e.code === 'KeyH') visible.value = !visible.value
  else if (e.code === 'Space' && player.value) toggle()
  else advance(e.code === 'ArrowLeft' ? -1 : 1)
}
onMounted(() => window.addEventListener('keydown', keyboard, true))
onBeforeUnmount(() => {
  clearTimeout(timer)
  window.removeEventListener('keydown', keyboard, true)
})
</script>

<template>
  <section class="live-stage" :class="{skit:!!lines,clear:!visible && !confirm}" @mousemove="reveal" @click="reveal">
    <audio v-if="playlist[step]" :key="step" ref="music" :src="playlist[step]" :volume="volume * .45" loop />
    <div v-if="show.clips" class="screen">
      <video ref="player" :volume="volume" :loop="!!show.loop" :key="`${id}-${step}`" :src="show.clips[step]" preload="auto" playsinline
        @loadedmetadata="duration=$event.target.duration; $event.target.currentTime=Math.max(start,time||0)"
        @timeupdate="checkpoint($event.target)" @seeked="checkpoint($event.target)" @playing="paused=false; reveal()" @pause="paused=true; checkpoint($event.target); reveal()"
        @ended="ended=true; reveal()" @error="failed=true; paused=true; reveal()" />
      <img v-if="id==='02'" class="rain-portrait" :src="portrait" alt="" :style="{ opacity: Math.min(1, Math.max(0, (current - show.portraitAt) / 1.5)) }">
      <img v-if="id==='04'" class="head-swap" :src="hxrHead" alt="" :style="{ opacity: headOpacity }">
    </div>
    <div v-else-if="show.placeholder" class="stage-card">
      <small>高三十五班 · 元旦联欢</small>
      <h1>{{show.name}}</h1>
    </div>
    <template v-else>
      <Backdrop :key="step" :scene="step" />
      <div class="captions" aria-live="polite" @click.stop="advance(1)">
        <strong>{{lines[index].speaker}}</strong>
        <div>{{lines[index].text}}</div>
      </div>
    </template>
    <div v-if="visible && !confirm" class="controls" @click.stop @mousemove.stop="hold" @mouseleave="reveal">
      <div class="cue"><small>{{show.name}}　/　{{step+1}} · {{show.cues.length}}</small>{{show.cues[step]}}</div>
      <button v-if="show.cues.length>1" :disabled="step===0" @click="move(-1)">上一{{player?'首':'场'}}</button>
      <template v-if="lines">
        <button v-if="!musicReady" class="accent ready" @click="musicReady=true; playMusic()">准备好了，播放配乐</button>
        <button v-else-if="musicBlocked" @click="playMusic">重试配乐</button>
        <button :disabled="!step && !index" @click="advance(-1)">上一句</button>
        <span>{{index+1}} / {{lines.length}}</span>
        <button class="accent" @click="advance(1)">{{atEnd?'谢幕':index===lines.length-1?'换场':'下一句'}}</button>
      </template>
      <template v-if="show.clips">
        <button class="accent" @click="toggle">{{failed?'重试':ended?'重播':paused?'播放':'暂停'}}</button>
        <span v-if="failed">视频无法播放</span>
        <template v-else>
          <input type="range" aria-label="节目播放进度" :min="start" :max="duration" :value="current" step="0.1" @input="seek(Number($event.target.value))">
          <span>{{clock(current)}} / {{clock(duration)}}</span>
        </template>
      </template>
      <button v-if="show.cues.length>1" :disabled="last" :class="{accent:!show.clips||ended}" @click="move(1)">下一{{player?'首':'场'}}</button>
      <button @click="visible=false">隐藏 · H</button>
      <button @click="requestExit">结束节目</button>
    </div>
    <div v-if="confirm" class="curtain" @click.stop>
      <div role="alertdialog" aria-label="结束节目确认">
        <p>{{atEnd?'确认演出结束，回到剧情？':'还有未展示的内容，确定提前结束节目？'}}</p>
        <button @click="confirm=false; reveal()">留在舞台</button>
        <button class="accent" @click="emit('finish')">确认结束</button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.live-stage{position:fixed;inset:0;z-index:10;background:#060910;color:#f6f9ff;display:grid;place-items:center;font:500 clamp(12px,1.1vw,23px)/1.4 'Microsoft YaHei',sans-serif;overflow:hidden}
.clear{cursor:none}
.captions{position:absolute;bottom:0;left:0;width:100%;background:linear-gradient(transparent,#060910df 20%,#060910fa);padding:5vh 5vw max(6vh,46px);font-size:calc(min(2vw,3.55vh) * var(--reading));font-weight:700;line-height:1.35;text-align:center;text-shadow:0 2px 5px #000;color:white;cursor:pointer}
.clear .captions{cursor:none}
.captions strong{display:block;color:#ffdf92;font-size:.8em;margin-bottom:.2em}
.live-stage.skit{display:flex;flex-direction:column;justify-content:flex-end;padding-bottom:max(5vh,46px)}
.skit .captions{position:relative;padding-bottom:2vh}
.skit .controls{position:relative;bottom:auto;padding:.6em .9em;font-size:clamp(15px,1.25vw,26px);gap:.5em}
.skit .controls button{min-height:48px}
.skit .controls .ready{background:#ffdf92}
.skit .cue{font-size:.85em}
@media(max-width:1250px){.skit .cue small{display:none}.skit .controls button{padding:.5em .7em}}
.stage-card{position:absolute;inset:0;display:grid;align-content:center;justify-items:center;background:radial-gradient(ellipse at 50% 0%,#395a85,#101e39 65%,#080e20);font-family:'SimSun',serif}
.stage-card small{color:#edd8ae;letter-spacing:.32em;font-size:min(1.7vw,3vh);border-bottom:1px solid #edd8ae88;padding:0 1em .8em}
.stage-card h1{font-size:min(5vw,9vh);letter-spacing:.1em;margin:.6em 0 1.4em}
.screen{position:relative;width:min(100vw,177.77778vh);aspect-ratio:16/9}
.screen video{display:block;width:100%;height:100%;object-fit:contain}
.screen .rain-portrait{position:absolute;left:10.14%;top:36.5%;width:25.18%;aspect-ratio:1;object-fit:cover;object-position:72% 50%;transition:opacity .26s linear;pointer-events:none}
.screen .head-swap{position:absolute;left:47.9167%;top:0;width:19.7917%;height:37.037%;object-fit:fill;transition:opacity .15s linear;pointer-events:none}
.controls,.curtain>div{background:#0b1529e6;backdrop-filter:blur(16px);box-shadow:0 10px 50px #0005;border:1px solid #ffffff45;border-radius:1.3em;padding:1em 1.3em}
.controls{position:absolute;bottom:max(3vh,42px);display:flex;align-items:center;gap:.6em;max-width:96vw;flex-wrap:wrap;justify-content:center}
.cue{font-weight:bold;text-align:left;padding-right:1em}.cue small{display:block;color:#b5ccec;font-weight:500}
.live-stage button{font:inherit;white-space:nowrap;background:#ffffff14;color:inherit;border:1px solid #ffffff2e;border-radius:.7em;padding:.55em .9em;cursor:pointer}
.live-stage button:disabled{opacity:.3;cursor:default}.live-stage .accent{background:#d5e7ff;color:#14294a;font-weight:700}
.live-stage button:enabled:hover{background:#fff;color:#14294a}.live-stage input{width:14vw;accent-color:#a2d4ff}
.controls span{font-size:.9em;font-variant-numeric:tabular-nums}
.curtain{position:absolute;inset:0;display:grid;place-items:center;background:#04071496;text-align:center;font-size:1.2em}
.curtain p{margin:.5em 0 1.2em}.curtain button{margin:0 .5em}
</style>
