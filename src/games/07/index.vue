<script setup>
import { ref } from 'vue'

const bank = [
  '假如你是一名数学老师，你想用棋类游戏比喻做题，可以说：“所以我说啊，学数学他就像下（象棋），你要走一步看好多步，搞不好别人一个（卒子）把你给拱死了”',
  '假如你是一名数学老师，你想强调数学大题要看前面的小问，可以说：“高考的题目不像（竞赛），前几问都是给你（送分）或者给你提示的”',
  '假如你是一名数学老师，你发现班上有神秘的数学卷子，可以说：“我怀疑这是（zzj）出的”'
]
const pool = [...bank]
const questions = ref([])
while (pool.length && questions.value.length < 3) {
  const [text] = pool.splice(Math.floor(Math.random() * pool.length), 1)
  questions.value.push({ parts: text.split(/（([^）]+)）/), shown: false })
}
</script>

<template>
  <ol>
    <li v-for="(question, i) in questions" :key="i">
      <b>{{ i + 1 }}</b>
      <p><template v-for="(part, j) in question.parts" :key="j"><span v-if="j % 2">{{ question.shown ? part : '' }}</span><template v-else>{{ part }}</template></template></p>
      <button :aria-expanded="question.shown" @click="question.shown = !question.shown">
        {{ question.shown ? '隐藏答案' : '揭晓答案' }}
      </button>
    </li>
  </ol>
</template>

<style scoped>
ol { margin: 1.5vh auto; padding: 0; counter-reset: none; }
li { display: flex; gap: 1vw; align-items: center; text-align: left; padding: 1.35vh 1vw; font-size: clamp(15px, min(1.55vw, 2.65vh), 36px); }
li + li { border-top: 1px dashed #b4cbed; }
b { border-radius: 50%; background: #dcecff; color: #135691; flex: 0 0 1.65em; text-align: center; line-height: 1.65; }
p { flex: 1; line-height: 1.62; margin: 0; }
span { display: inline-block; text-align: center; color: #cc4825; min-width: 3.25em; border-bottom: 2px solid #173960; line-height: 1.1; }
button { padding: .55em 1em; font-size: .92em; color: #12619f; background: #eef5ff; }
</style>
