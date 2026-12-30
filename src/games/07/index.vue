<script setup>
import { ref } from 'vue'

const bank = [
  '假如你是一名数学老师，你想用棋类游戏比喻做题，可以说：“所以我说啊，学数学他就像下（象棋），你要走一步看好多步，搞不好别人一个（卒子）把你给拱死了”',
  '假如你是一名数学老师，你想强调数学大题要看前面的小问，可以说：“高考的题目不像（竞赛），前几问都是给你（送分）或者给你提示的”',
  '假如你是一名数学老师，你发现班上有神秘的数学卷子，可以说：“我怀疑这是（zzj）出的”',
  '假如你是一名数学老师，你的学生向你申诉他的数学试卷分给少了，可以说：“（自己知道就行）”',
  '假如你是一名班主任，你觉得教室的空气令你很不满意，可以说：“（教室内几大一股子臭味）”',
  '假如你是一名班主任，你发现其他班的同学对老师出言不逊，你（大为观火），评价道：“（为社会主义培养废物）”',
  '假如你是一名班主任，你看见有同学正在玩手表，于是，你“（出其不意），（主动出击）”，把他逮了个正着',
  '假如你是一名数学老师，你看见第一排的同学讲义手册全是空的，你怒骂：“你们是（想死吗）”',
  '假如你是一名化学老师，你希望训练同学们考试时的做题速度，并让他们养成良好的做选择题的习惯，你可以命令：“（三十）分钟收（第一张），（选择题答案）写在（题号的左边）”',
  '假如你是一名化学老师，你发现教室里有的座位空着，你评价：“这个伙计咧，（保送了/闭关修炼去了）？”'
]
const pool = [...bank]
const questions = ref([])
const current = ref(0)
while (pool.length && questions.value.length < 3) {
  const [text] = pool.splice(Math.floor(Math.random() * pool.length), 1)
  questions.value.push({ parts: text.split(/（([^）]+)）/), shown: false })
}
</script>

<template>
  <section class="quiz">
    <div v-for="(question, i) in questions" :key="i" v-show="current===i">
      <p><template v-for="(part, j) in question.parts" :key="j"><span v-if="j % 2">{{ question.shown ? part : '' }}</span><template v-else>{{ part }}</template></template></p>
      <nav>
      <button :disabled="i===0" @click="current--">上一题</button>
      <b>{{i+1}} / {{questions.length}}</b>
      <button class="primary" :aria-expanded="question.shown" @click="question.shown = !question.shown">
        {{ question.shown ? '隐藏答案' : '揭晓答案' }}
      </button>
      <button :disabled="i===questions.length-1" @click="current++">下一题</button>
      </nav>
    </div>
  </section>
</template>

<style scoped>
.quiz {font-size:clamp(15px,min(1.55vw,2.65vh),36px)}
nav {display:flex;justify-content:center;align-items:center;gap:2vw;margin:1.4vh 0;font-size:1.2em}
p {text-align:left;line-height:1.35;margin:0;font-size:calc(1em * var(--focus-scale));overflow-wrap:anywhere}
span {text-align:center;color:#bb3123;border-bottom:.07em solid #173960}
span:empty {display:inline-block;width:3em}
button {padding:.35em 1em}
button:disabled {opacity:.45}
</style>
