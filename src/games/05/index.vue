<script setup>
import { inject, ref, onBeforeUnmount } from 'vue'
import clip1 from './clip1.webm'
import clip2 from './clip2.webm'
import clip3 from './clip3.webm'
import clip4 from './clip4.webm'
import clip5 from './clip5.webm'
import { drawBag } from '../../party.mjs'
import VideoView from '../VideoView.vue'

const volume = inject('volume',1)

// 每段的暂停点相对裁剪后的起点，单位为秒。
const clips = [clip1, clip2, clip3, clip4, clip5]
const nextClip = drawBag(clips.keys())
const stops = [8, 5, 13, 15, 17]
const player = ref(null)
const stage = ref('ready')
const paused = ref(true)
let index = -1
let frame

function checkStop() {
  const video = player.value
  if (stage.value === 'question' && video.currentTime >= stops[index]) {
    stage.value = 'guess'
    video.pause()
  }
}
function monitor() {
  cancelAnimationFrame(frame)
  checkStop()
  if (stage.value === 'question' && !player.value.paused) frame = requestAnimationFrame(monitor)
}
async function play() {
  try {
    await player.value.play()
  } catch (error) {
    if (error.name !== 'AbortError') stage.value = 'error'
  }
}
function draw() {
  index = nextClip()
  player.value.src = clips[index]
  stage.value = 'question'
  play()
}
function replay() {
  player.value.currentTime = 0
  stage.value = 'question'
  play()
}
function reveal() {
  stage.value = 'answer'
  play()
}
onBeforeUnmount(() => {
  cancelAnimationFrame(frame)
  player.value.pause()
})
</script>

<template>
  <VideoView v-slot="{large,toggle}">
  <section class="story">
      <video ref="player" :volume="volume" v-show="!['ready', 'error'].includes(stage)" playsinline
      @play="paused = false; monitor()" @pause="paused = true" @timeupdate="checkStop"
      @ended="stage = 'ended'" @error="stage = 'error'" />
    <div class="controls">
      <button v-if="stage === 'ready'" class="primary" @click="draw">开始播放</button>
      <template v-else-if="stage === 'guess'">
        <button @click="replay">没看清</button>
        <button class="primary" @click="reveal">揭晓答案</button>
      </template>
      <template v-else-if="stage === 'ended'">
        <button @click="replay">重看本段</button>
        <button class="primary" @click="draw">再玩一次</button>
      </template>
      <template v-else-if="stage === 'error'">
        视频播放失败，请检查本地素材。<button @click="draw">换一段</button>
      </template>
      <button v-else @click="paused ? play() : player.pause()">{{ paused ? '继续播放' : '暂停' }}</button>
      <button v-if="large || !['ready','error'].includes(stage)" @click="toggle">{{large?'缩小 · Esc':'放大观看'}}</button>
    </div>
  </section>
  </VideoView>
</template>

<style scoped>
.story { display: grid; justify-items: center; align-content: center; gap: 1vh; min-height: 25vh; }
video { width: min(100%, 76vh); max-height: 43vh; aspect-ratio: 16/9; border-radius: 12px; background: #10182d; }
.controls { display: flex; align-items: center; gap: 1em; }
button { padding: .45em 1.4em; font-size: clamp(16px, 2.4vh, 36px); }
</style>
