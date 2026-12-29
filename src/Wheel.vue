<script setup>
import {ref} from 'vue'
import {prizes, makeSectors} from './party.mjs'
const props=defineProps({awards:Array,award:Number,result:Boolean,busy:Boolean})
const counts=prizes.map((_,i)=>props.awards.filter(n=>n===i).length)
const sectors=makeSectors(counts)
const emit=defineEmits(['land','finish','again'])
const disc=ref(null), spinning=ref(false)
const colors=['#ffd052','#ff836c','#a9adff','#91d5ff','#91e5ce']
const background=`conic-gradient(${sectors.map(({start,end},i)=>`${colors[i]} ${start}deg ${end-.5}deg, white ${end-.5}deg ${end}deg`).join(',')})`
const angle=()=>`rotate(${1800-sectors[props.award].center}deg)`
async function spin(){
  if(spinning.value || props.result) return
  spinning.value=true
  const animation=disc.value.animate([{transform:'rotate(-108deg)'},{transform:angle()}],{
    duration:matchMedia('(prefers-reduced-motion: reduce)').matches?100:4200,easing:'cubic-bezier(.12,.62,.12,1)',fill:'forwards'})
  await animation.finished
  emit('land')
  spinning.value=false
}
</script>
<template>
  <h2 aria-live="polite">{{result?`恭喜获得${prizes[award]}！`:'幸运大转盘'}}</h2>
  <div class="rim">
    <div class="disc" ref="disc" :style="{background,transform:result?angle():'rotate(-108deg)'}">
      <b v-for="(name,i) in prizes" :key="name" :class="{thin:counts[i]<=2}" :style="{transform:`rotate(${sectors[i].center}deg)`}">{{name}}</b>
    </div>
    <span>✦</span>
  </div>
  <div class="actions">
    <template v-if="result"><button :disabled="busy" @click="emit('again')">再来一次</button><button class="primary" :disabled="busy" @click="emit('finish')">完成并返回</button></template>
    <button v-else class="primary" :disabled="busy||spinning" @click="spin">{{spinning?'抽奖中…':'开始抽奖'}}</button>
  </div>
</template>
<style scoped>
.rim{width:min(52vh,60vw);aspect-ratio:1;border-radius:50%;background:#213c78;position:relative;margin:3vh auto 1vh;padding:1.4vh;box-shadow:0 1vh 0 #102955,0 2vh 4vh #16245230;display:grid;place-items:center}
.disc{width:100%;height:100%;border-radius:50%;position:relative;border:.45vh solid white}
.disc .thin{writing-mode:vertical-rl;text-align:start;display:flex;align-items:center;padding-top:9%;font-size:2.8vh}
b{position:absolute;inset:0;padding-top:11%;font-size:3.5vh;letter-spacing:.05em}
.rim:before{content:'';position:absolute;z-index:1;top:-1.5vh;border:3vh solid transparent;border-top:6vh solid #e73648;filter:drop-shadow(0 .4vh .1vh #6c253b66)}
span{position:absolute;width:21%;aspect-ratio:1;border-radius:50%;display:grid;place-items:center;background:#213c78;color:#ffda79;font-size:6vh;border:.6vh solid white}
</style>
