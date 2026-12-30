<script setup>
import { inject, ref, onBeforeUnmount } from 'vue'
import clip from './body.webm'
import poster from './poster.jpg'

import { drawBag } from '../../party.mjs'
const images = import.meta.glob('../../../prompts/interesting games/02/*.{in,ans}.png', { eager: true, import: 'default' })
const pairs = Object.keys(images).filter(path=>path.endsWith('.in.png')).map(path=>({
  hint:images[path], answer:images[path.replace('.in.png','.ans.png')]
})).filter(pair=>pair.answer)
const nextPair = drawBag(pairs)
const volume = inject('volume',1)
const video = ref(null)
const zoom = ref(null)
const round = ref(0)
const phase = ref('ready')
const time = ref(0)
let frame
const fade = (start, end) => Math.min(1, Math.max(0, (time.value - start) / (end - start)))

function sync() {
  const player = video.value
  time.value = player.currentTime
  if (phase.value === 'intro' && time.value >= 5) {
    player.pause()
    phase.value = 'guess'
    return
  }
  if (!player.paused) frame = requestAnimationFrame(sync)
}
function play(reveal = false) {
  const player = video.value
  cancelAnimationFrame(frame)
  if (!reveal) {
    round.value = nextPair()
    time.value = player.currentTime = 0
  }
  phase.value = reveal ? 'answer' : 'intro'
  player.play().then(sync).catch(error => {
    if (error.name !== 'AbortError') phase.value = 'error'
  })
}
onBeforeUnmount(() => {
  cancelAnimationFrame(frame)
  video.value.pause()
})
</script>

<template>
  <section class="guess">
    <div class="screen">
      <video ref="video" :volume="volume" :src="clip" :poster="poster" playsinline preload="auto" @error="phase='error'" />
      <button v-if="round" class="picture" aria-label="放大图片" :disabled="phase!=='guess' && time<7.2" @click="zoom.showModal()">
        <img :src="round.hint" :style="{ opacity: fade(2, 5) * (1 - fade(5, 6.4)) }" alt="剪影">
        <img :src="round.answer" :style="{ opacity: fade(6.55, 7.2) }" alt="正面照">
      </button>
    </div>
    <dialog ref="zoom" class="zoom" aria-label="图片大图" @click="zoom.close()">
      <img v-if="round" :src="phase==='guess'?round.hint:round.answer" alt="放大图">
      <button>点击收起 · Esc</button>
    </dialog>
    <div class="guess-actions">
    <button v-if="phase==='guess' || time>=7.2" @click="zoom.showModal()">放大图片</button>
    <button v-if="phase === 'ready'" class="primary" @click="play()">开始</button>
    <button v-else-if="phase === 'intro'" disabled>仔细观察剪影…</button>
    <button v-else-if="phase === 'guess'" class="primary" @click="play(true)">揭晓答案</button>
    <button v-else-if="phase === 'error'" @click="play()">播放失败，点击重试</button>
    <button v-else @click="play()">再玩一次</button>
    </div>
  </section>
</template>

<style scoped>
.guess{display:grid;justify-items:center;gap:1vh}
.screen{width:min(58.1vh,90%);aspect-ratio:996/720;position:relative;border-radius:1.2vh;overflow:hidden;background:#325978}
video,.picture img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.guess-actions{display:flex;gap:1vw}
.picture,.picture:enabled:hover{position:absolute;left:8.65%;top:10.65%;width:30.3%;height:48.5%;border-radius:8%;border:0;padding:0;background:none;transform:none}
.picture:enabled,.zoom{cursor:zoom-in}
.zoom{max-width:none;max-height:none;width:100vw;height:100dvh;margin:0;border:0;border-radius:0;padding:1vh;background:#101a2c;cursor:zoom-out}
.zoom img{display:block;width:100%;height:89vh;object-fit:contain}
.zoom button{color:white;background:#243958}
.picture img{border-radius:5%;object-position:center 35%}
button{padding:.45em 1.8em;font-size:clamp(14px,2.4vh,28px)}
</style>
