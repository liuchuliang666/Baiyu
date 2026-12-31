<script setup>
import {ref,watch,onMounted,onBeforeUnmount,onUpdated} from 'vue'
import {roster,cards,greeting} from './credits.mjs'
import endingTrack from '../../assets/endingmusic.m4a'
const props=defineProps({kind:String,name:String,retry:Boolean,volume:{type:Number,default:.35}})
const emit=defineEmits(['finish'])
const page=ref(0)
const title=`已达成 ${props.kind}结局`
const count=ref(0),phase=ref('card'),roll=ref(null)
const fast=ref(false),root=ref(null)
const audio=ref(null)
const speed=()=>fast.value?4:1
onUpdated(()=>{
  for(const animation of root.value.getAnimations({subtree:true})){
    if(animation.playState==='running' && animation.playbackRate!==speed())animation.updatePlaybackRate(speed())
  }
})
let timer,remaining,started,callback
function wait(fn,delay){
  callback=fn
  remaining=delay
  started=performance.now()
  timer=setTimeout(fn,delay/speed())
}
function toggle(){
  const left=remaining-(performance.now()-started)*speed()
  fast.value=!fast.value
  if(phase.value==='card'){
    clearTimeout(timer)
    wait(callback,Math.max(0,left))
  }
}
function type(){
  count.value++
  if(count.value<title.length+props.name.length){
    wait(type,count.value===title.length?650:175)
  }else wait(()=>phase.value='fade',2600)
}
function syncVolume(){
  if(audio.value) audio.value.volume=Math.min(1,Math.max(0,props.volume??.35))
}
function unlock(){
  if(audio.value?.paused) audio.value.play().catch(()=>{})
}
watch(()=>props.volume,syncVolume)
onMounted(()=>{
  wait(type,450)
  syncVolume()
  audio.value?.play().catch(()=>{})
  document.addEventListener('pointerdown',unlock,true)
  document.addEventListener('keydown',unlock,true)
})
onBeforeUnmount(()=>{
  clearTimeout(timer)
  document.removeEventListener('pointerdown',unlock,true)
  document.removeEventListener('keydown',unlock,true)
  audio.value?.pause()
})
function start(){
  phase.value='roll'
  const distance=roll.value.offsetHeight+window.innerHeight
  // Keep the last credit visible even if the device rotates during the roll.
  roll.value.animate([{transform:'translateY(0)'},{transform:'translateY(calc(-100% - 100vh))'}],{
    duration:distance/(window.innerHeight*.062)*1000,fill:'forwards'
  }).onfinish=()=>phase.value='note'
}
</script>
<template>
  <section class="credits" ref="root">
    <audio ref="audio" :src="endingTrack" loop preload="auto"></audio>
    <div v-if="phase==='card'||phase==='fade'" class="card" :class="{fade:phase==='fade'}" @animationend="start">
      <small>{{title.slice(0,count)}}</small>
      <div>{{name.slice(0,Math.max(0,count-title.length))}}</div>
    </div>
    <div v-show="phase==='card'||phase==='fade'||phase==='roll'" ref="roll" class="roll">
      <p v-for="(line,i) in roster" :key="i" :class="{heading:['开发组','演员'].includes(line)}">{{line}}</p>
    </div>
    <div v-if="phase==='note'" :key="page" class="note" :class="{intro:page===0}"
      :style="{animationDuration:Math.max(4,2.5+cards[page].length/8)+'s'}"
      @animationend="++page===cards.length && (phase='greeting')">{{cards[page]}}</div>
    <div v-if="phase==='greeting'" class="greeting" @animationend="emit('finish')">{{greeting}}</div>
    <button v-if="retry" @click="emit('finish')">重试</button>
    <button v-else class="speed" :aria-pressed="fast" @click="toggle">{{fast?'恢复原速':'快进 ×4'}}</button>
  </section>
</template>
<style scoped>
.credits{position:fixed;inset:0;overflow:hidden;display:grid;place-items:center;background:#000;color:#fff;text-align:center;font-family:'STZhongsong','SimSun',serif;cursor:none}
.card{font-size:min(6vw,10vh);letter-spacing:.16em}
.card small{display:block;color:#dfc9a5;font-size:.46em;line-height:1.5;min-height:1.5em;margin-bottom:.8em}
.card div{min-height:1.5em}
.fade{animation:leave 1s both}
.roll{position:absolute;top:100%;width:82vw;font:400 calc(min(1.48vw,2.6vh) * var(--reading))/1.8 'Microsoft YaHei',sans-serif;text-wrap:balance}
p{margin:.25em 0;min-height:1em}.heading{font-size:1.36em;color:#dfc9a5;letter-spacing:.14em;margin:1.5em 0 .8em}
.note{width:80vw;font-size:calc(min(2vw,3.4vh) * min(var(--reading),1.65));line-height:1.85;text-wrap:balance;animation:message both}
.intro{color:#dfc9a5;letter-spacing:.14em}
@keyframes message{0%,100%{opacity:0}15%,85%{opacity:1}}
.greeting{font-size:min(4vw,7vh);letter-spacing:.08em;animation:wish 5s both}
button{position:absolute;color:#183661;padding:1em 2em}
.credits{cursor:auto}
.credits .speed{bottom:3vh;right:3vw;min-height:48px;padding:.65em 1.3em;font:600 clamp(16px,1.4vw,30px) 'Microsoft YaHei',sans-serif;background:#131313ed;color:#eee;border-color:#777}
.credits .speed[aria-pressed=true],.credits .speed:hover{color:#17120c;background:#dfc9a5}
@keyframes leave{to{opacity:0}}
@keyframes wish{0%,100%{opacity:0}25%,75%{opacity:1}}
</style>
