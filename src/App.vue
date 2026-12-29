<script setup>
import { computed, ref, shallowRef, onMounted, nextTick } from 'vue'
import Wheel from './Wheel.vue'
import { games, initial as makeSave } from './party.mjs'
import clips from './games/06/clips'
import logo from '../assets/zgd_logo.png'
import TitleScreen from './TitleScreen.vue'
import LobbyMusic from './LobbyMusic.vue'

const pages = import.meta.glob('./games/*/index.vue', { eager: true, import: 'default' })
const num = n => String(n).padStart(2, '0')
const page = n => pages[`./games/${num(n)}/index.vue`]
const initial = old => makeSave(old, clips.length>0)
const store = window.party ?? {
  read: () => JSON.parse(localStorage.getItem('class15')) ?? initial(),
  write: value => localStorage.setItem('class15', JSON.stringify(value))
}
const state = shallowRef(null)
const game = computed(()=>{
  const id=state.value.deck[state.value.current-1]
  return id===6 && !clips.length ? 1 : id
})
const home = ref(true), direction = ref('normal')
const modal = ref(null), hero = ref(null), selected = ref(null), motion = ref(''), speed = ref('')
const busy = ref(false), full = ref(false)
onMounted(async () => {
  state.value = initial(await store.read())
  document.onfullscreenchange = () => { full.value = !!document.fullscreenElement }
})
function fullscreen() {
  if (document.fullscreenElement) document.exitFullscreen()
  else document.documentElement.requestFullscreen()
}
async function choose(n, event) {
  const from = event?.currentTarget.querySelector('img').getBoundingClientRect()
  selected.value = n
  motion.value = ['hop', 'spin', 'flip', 'vertical'][Math.floor(Math.random() * 4)]
  direction.value = Math.random() < .5 ? 'normal' : 'reverse'
  speed.value = `${320 + Math.random() * 780}ms`
  await nextTick()
  modal.value.showModal()
  if (!n || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const to = hero.value.getBoundingClientRect()
  const dx = from.x + from.width / 2 - to.x - to.width / 2
  const dy = from.y + from.height / 2 - to.y - to.height / 2
  hero.value.animate([{transform:`translate(${dx}px,${dy}px) scale(${from.width/to.width})`}, {transform:'none'}], {duration:440, easing:'cubic-bezier(.2,.7,.2,1)'})
}
async function commit(next, navigate = true) {
  if (busy.value) return
  busy.value = true
  try {
    const saved = { music: state.value.music ?? true, ...next }
    await store.write(saved)
    state.value = saved
    if (navigate) {
      home.value = false
      modal.value.close()
    }
  } catch {
    alert('保存失败，请检查安装目录是否可写，进度未更改。')
  } finally { busy.value = false }
}
function finish(again=false) {
  const {done, current} = state.value
  if(again) {
    replay.value=true
    return
  }
  commit({...state.value, stage:'play', current:null, done:[...done, current]})
}
const replay=ref(false)
</script>

<template>
  <main v-if="state">
    <LobbyMusic :home="home" :active="home || !state.current" :enabled="state.music !== false" :busy="busy" @change="commit({...state, music:$event}, false)" />
    <TitleScreen v-if="home" :state="state" :full="full" @fullscreen="fullscreen" @resume="home=false" @start="state.current || state.done.length ? choose(null) : commit(initial())" />
    <template v-else>
    <header>
      <div class="brand">武钢三中 · 高三十五班</div>
      <div class="tools">
        <button @click="home=true;replay=false">返回标题</button>
        <button v-if="!state.current" @click="choose(null)" :disabled="!state.done.length">
          <svg viewBox="0 0 24 24"><path d="M3 4v6h6M4 9a9 9 0 1 1 0 7"/></svg>重新开始
        </button>
        <button @click="fullscreen"><svg viewBox="0 0 24 24"><path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/></svg>{{full?'退出全屏':'全屏'}}</button>
      </div>
    </header>
    <template v-if="!state.current">
      <section class="title">
        <h1>{{state.done.length === 20 ? '全部完成，元旦快乐！' : '元旦联欢趣味小游戏'}}</h1>
      </section>
      <section class="grid">
        <button v-for="n in 20" :key="n" class="tile" :aria-label="`${n}号`" :disabled="state.done.includes(n)" @click="choose(n,$event)">
          <img :src="logo" draggable="false" alt="">
          <b>{{state.done.includes(n)?'✓ ':''}}{{n}}</b>
        </button>
      </section>
      <footer><strong>已完成 <em>{{num(state.done.length)}}</em> / 20</strong><div class="track"><i v-for="n in 20" :key="n" :class="{lit:n<=state.done.length}"></i></div></footer>
    </template>
    <section v-else class="game">
      <Wheel v-if="state.stage!=='play' && !replay" :awards="state.awards" :award="state.awards[state.current-1]" :result="state.stage==='result'" :busy="busy" @land="commit({...state,stage:'result'},false)" @again="finish(true)" @finish="finish()" />
      <template v-else>
        <h2><em>{{num(state.current)}} · </em>{{games[game][0]}}</h2>
        <p class="hint">{{replay?'再来一次吧！ · ':''}}{{games[game][1]}}</p>
        <div class="playarea"><component :is="page(game)" /></div>
        <div class="actions" v-if="replay"><button @click="replay=false">返回抽奖结果</button></div>
        <div class="actions" v-else><button :disabled="busy" @click="commit({...state,current:null})">返回重选</button><button class="primary" :disabled="busy" @click="commit({...state,stage:'wheel'})">完成，去抽奖</button></div>
      </template>
    </section>
    </template>
    <dialog ref="modal" @cancel="busy && $event.preventDefault()">
      <template v-if="selected">
        <h2>确定选择 <em>{{selected}}</em> 号吗？</h2>
        <div class="hero" ref="hero"><img :src="logo" :class="motion" :style="{'--speed':speed,animationDirection:direction}" alt=""></div>
      </template>
      <template v-else><h2>重新开始？</h2><p>将清空当前选择和所有已完成的记录。</p></template>
      <div class="actions">
        <button autofocus :disabled="busy" @click="modal.close()">再想想</button>
        <button class="primary" :disabled="busy" @click="commit(selected ? {...state,current:selected} : initial())">{{selected?'选它！':'确认清空'}}</button>
      </div>
    </dialog>
  </main>
</template>
