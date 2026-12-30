<script setup>
import {ref, computed, inject} from 'vue'
import clips from './clips'
const volume=inject('volume',1)
const index=ref(-1), ended=ref(false), shown=ref(false), error=ref(false), extra=ref(false)
const clip=computed(()=>clips[index.value])
let remaining=[]
function next(){
  ended.value=shown.value=error.value=extra.value=false
  if(!remaining.length) remaining=clips.map((_,i)=>i)
  const choices=remaining.length>1?remaining.filter(i=>i!==index.value):remaining
  index.value=choices[Math.floor(Math.random()*choices.length)]
  remaining=remaining.filter(i=>i!==index.value)
}
</script>
<template>
  <div class="film">
    <video v-if="clip" :volume="volume" :key="index" :src="clip.url" autoplay controls @ended="ended=true" @error="error=true"/>
    <p v-if="error">视频无法播放，请换一个片段。</p>
    <strong v-if="shown">《{{clip.answer}}》</strong>
    <button v-else-if="ended" @click="shown=true">揭晓答案</button>
    <button @click="next">{{index<0?'开始播放':'再来一次'}}</button>
    <div v-if="shown && clip.question" class="bonus">追问：{{clip.question}}
      <em v-if="extra">{{clip.extra}}</em>
      <button v-else @click="extra=true">揭晓追问答案</button>
    </div>
  </div>
</template>
<style scoped>
.film{margin:auto;font-size:min(1.6vw,2.8vh)}.film video{display:block;width:64vw;height:41vh;background:#101d33;margin:0 auto 1vh;border-radius:16px}.film button{padding:.4em 1.3em;margin:0 .5em}
.bonus{margin-top:1vh;font-size:.9em}
</style>
