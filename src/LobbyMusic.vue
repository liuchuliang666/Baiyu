<script setup>
import { ref, watch, onMounted, onUnmounted } from 'vue'
import track from '../assets/lobby.ogg'

const props = defineProps({ home:Boolean, active:Boolean, enabled:Boolean, busy:Boolean, volume:Number, synth:Boolean })
defineEmits(['change'])
const audio = ref(null)
const blocked = ref(false)
const failed = ref(false)

async function sync() {
  const player = audio.value
  if (!player) return
  blocked.value = false
  if (props.synth || !props.active || !props.enabled) {
    player.pause()
    return
  }
  try {
    await player.play()
  } catch (err) {
    if (err.name === 'NotAllowedError') blocked.value = true
    else if (err.name !== 'AbortError') failed.value = true
  }
}
function unlock(event) {
  if (blocked.value && !event.target.closest('.music')) sync()
}
watch(() => [props.active, props.enabled, props.synth], sync)
watch(() => props.volume, v=>audio.value.volume=v)
onMounted(() => {
  audio.value.volume = props.volume ?? .35
  sync()
  document.addEventListener('click', unlock, true)
})
onUnmounted(() => document.removeEventListener('click', unlock, true))
</script>

<template>
  <audio ref="audio" :src="track" loop preload="auto" @error="failed=true"></audio>
  <button v-if="active" class="music" :class="{cover:home}" :disabled="busy || failed"
    title="背景音乐设置" :aria-pressed="enabled && !blocked && !failed"
    @click="blocked ? sync() : $emit('change', !enabled)">
    <span aria-hidden="true">♫</span> {{failed ? '音乐不可用' : enabled && !blocked ? '暂停音乐' : '播放音乐'}}
  </button>
</template>

<style scoped>
.music{position:absolute;z-index:2;left:2.5vw;bottom:1vh;display:flex;gap:.45em;align-items:center;padding:.3em .9em;background:#ffffffde;font-size:.92em}
.music span{font-size:1.2em}
.music.cover{position:fixed;left:auto;right:3vw;top:4vh;bottom:auto;background:#17245266;border-color:#ffffff80;color:white;padding:.5em 1em}
.music.cover:hover{background:#16265baa}
</style>
