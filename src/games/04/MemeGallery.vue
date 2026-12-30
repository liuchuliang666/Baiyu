<script setup>
import { ref } from 'vue'

const props = defineProps({ trio: Boolean })
const all = Object.values(props.trio
  ? import.meta.glob('../../../prompts/interesting games/08/*.{jpg,jpeg,png,gif,webp}', { eager: true, import: 'default' })
  : import.meta.glob('./assets/*.jpg', { eager: true, import: 'default' }))
const cards = ref([])
const viewer = ref(null)
const index = ref(0)

function redraw() {
  const pool = all.filter(photo => !cards.value.includes(photo))
  const next = []
  while (next.length < 3) next.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0])
  cards.value = next
  index.value = 0
}
if (props.trio) redraw()
else cards.value = all

function enlarge(n) {
  index.value = n
  viewer.value.showModal()
}
function step(delta) {
  index.value = (index.value + delta + cards.value.length) % cards.value.length
}
</script>

<template>
  <div class="album" :class="{ trio }">
    <div class="photos">
      <button v-for="(url, i) in cards" :key="url" class="photo" :aria-label="`放大第 ${i+1} 张表情包`" @click="enlarge(i)">
        <img :src="url" alt="" draggable="false">
        <span>{{ i+1 }}</span>
      </button>
    </div>
    <div class="tools-row">
      点击图片查看大图
      <button v-if="trio" @click="redraw">重选三张</button>
    </div>
    <dialog class="viewer" ref="viewer" aria-label="表情包大图" @keydown.left.prevent="step(-1)" @keydown.right.prevent="step(1)" @click.self="viewer.close()">
      <img :src="cards[index]" :alt="`第 ${index+1} 张表情包`" @click="viewer.close()">
      <div class="tools-row">
        <button @click="step(-1)">上一张</button>
        {{ index+1 }} / {{ cards.length }}
        <button @click="step(1)">下一张</button>
        <button autofocus @click="viewer.close()">关闭</button>
      </div>
    </dialog>
  </div>
</template>

<style scoped>
.album { width:min(100%,64vh); margin:auto; display:grid; gap:1vh }
.trio { width:min(100%,115vh) }
.photos { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); grid-auto-rows:15vh; gap:1vh }
.trio .photos { grid-auto-rows:41vh }
.photo { position:relative; min-width:0; min-height:0; padding:0; background:#edf4ff; border:1px solid #c1d9ff; border-radius:1.4vh; cursor:zoom-in; overflow:hidden }
.photo img { display:block; width:100%; height:100%; object-fit:contain }
.photo span { position:absolute; top:.5vh; left:.5vh; border-radius:50%; width:1.6em; line-height:1.6; font:bold clamp(12px,1.9vh,28px)/1.6 Arial; color:white; background:#164788d9 }
.tools-row { display:flex; justify-content:center; align-items:center; gap:1em; font-size:clamp(13px,2vh,24px); color:#466086 }
.tools-row button { padding:.45em 1.2em; color:var(--ink) }
.viewer { padding:1vh; border-radius:2vh; border:0; max-width:98vw; max-height:98vh; overflow:auto }
.viewer img { display:block; width:90vw; height:84vh; margin:0 auto 1vh; object-fit:contain; cursor:zoom-out }
</style>
