<script setup>
import { ref } from 'vue'
import { drawBag } from '../../party.mjs'

const scenes = [
  '你的数学老师上课批评同学赶作业，强调要听讲，并将答案抄到大屏上。',
  '你的数学老师上课时走到台下，查看第一排同学的讲义手册。',
  '你的数学老师一边发数学卷子，一边强调其他科目的重要性。',
  '你的化学老师走到台下，挑了几位“幸运儿”拍他们的肩膀，振振有词。',
  '你的化学老师非常高兴，一边说“我要把你的头踩爆”一边做动作。',
  '你的英语老师在报听写，突然发现台下某张姓同学有小动作，人赃并获。',
  '你的生物老师刚开始上课，他需要在调试扩音器的同时叫醒同学。'
]
const current = ref('')
const hidden = ref(false)
const nextScene = drawBag(scenes)
function draw() { current.value = nextScene(); hidden.value = false }
</script>

<template>
  <section class="scene">
    <div class="card" aria-live="polite">
      <strong>{{ hidden ? '提示词已隐藏' : current ? '请模仿这个场景' : '准备环节' }}</strong>
      <p>{{ hidden ? '请开始表演！' : current || '请挑战者背对大屏，接下来将抽取一位老师的上课场景。' }}</p>
    </div>
    <div>
      <button v-if="current" @click="hidden=!hidden">{{hidden?'显示提示词':'隐藏提示词'}}</button>
      <button class="primary" @click="draw">{{ current ? '再玩一次' : '准备好了！' }}</button>
    </div>
  </section>
</template>

<style scoped>
.scene { display: grid; justify-items: center; gap: 2vh; padding: 2vh 0; }
.scene > div:last-child { display:flex; gap:1em; }
.card { width: min(100%, 64vw); background: #eef5ff; padding: 3vh 3vw; border-radius: 1.2em; }
strong { color: #1765ab; font-size: clamp(16px, 2.6vh, 32px); letter-spacing: .14em; }
p { font-size: clamp(20px, min(2.6vw, 4.2vh), 56px); line-height: 1.55; margin: 1.5vh 0 0; text-wrap: balance; }
button { padding: .55em 1.8em; font-size: clamp(16px, 2.8vh, 34px); }
</style>
