<script setup>
import { computed, ref } from 'vue'

const results = ref([])
const streak = computed(() => {
  const lastChange = results.value.lastIndexOf('挑战者')
  return lastChange < 0 ? results.value.length : results.value.length - lastChange
})
</script>

<template>
  <section class="arena">
    <p>谁能成为最终赢家呢？</p>
    <div class="score" aria-live="polite">
      <div>第 <b>{{ results.length + 1 }}</b> 轮</div>
      <div>当前擂主 <b>{{ streak }}</b> 连胜</div>
    </div>
    <p v-if="results.length">上轮：{{ results.at(-1) === '挑战者' ? '挑战者获胜，成为新擂主！' : '擂主守擂成功！' }}</p>
    <p v-else>每轮胜者留在擂台，迎接下一位挑战者。</p>
    <div class="controls">
      <button class="primary" @click="results.push('擂主')">擂主胜</button>
      <button @click="results.push('挑战者')">挑战者胜</button>
      <button :disabled="!results.length" @click="results.pop()">撤销上轮</button>
    </div>
    <small>自愿参加，量力而行，感到不适立即停止。</small>
  </section>
</template>

<style scoped>
.arena { font-size: clamp(16px, 2.8vh, 36px); }
p { margin: 1.6vh 0; }
.score, .controls { display: flex; align-items: center; justify-content: center; gap: 1em; }
.score > div { background: #edf5ff; border-radius: .65em; padding: 1.5vh 2vw; min-width: 23vw; }
b { color: #096fba; font-size: 2em; vertical-align: middle; }
button { font-size: .95em; padding: .55em 1.3em; }
button:disabled { opacity: .5; }
small { display: block; margin-top: 2vh; color: #5d6a81; }
</style>
