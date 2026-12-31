<script setup>
import { computed, ref, nextTick, onBeforeUnmount } from 'vue'
import './party-mobile.css'
import Wheel from './Wheel.vue'
import { games, selectGame, enterWheel } from './party.mjs'
import clips from './games/06/clips'
import original from '../assets/zgd_logo.png'
import penguin from '../assets/penguin-horn.png'
import LobbyMusic from './LobbyMusic.vue'

const pages = import.meta.glob('./games/*/index.vue', { eager: true, import: 'default' })
const num = n => String(n).padStart(2, '0')
const page = n => pages[`./games/${num(n)}/index.vue`]
const props=defineProps({state:Object,persist:Function,busy:Boolean,volume:Number,penguinMode:Boolean,interlude:Boolean,standalone:Boolean,slotNumber:Number})
const logo=computed(()=>props.penguinMode?penguin:original)
const emit=defineEmits(['back','home','load'])
const state=computed(()=>props.state)
const game = computed(()=>{
  const id=state.value.deck[state.value.current-1]
  return id===6 && !clips.length ? 1 : id
})
const direction = ref('normal')
const modal = ref(null), hero = ref(null), selected = ref(null), motion = ref(''), speed = ref('')
const full = ref(!!document.fullscreenElement)
const web=document.documentElement.classList.contains('web')
const canFullscreen=ref(!web || !!(document.fullscreenEnabled && document.documentElement.requestFullscreen))
const syncFullscreen=()=>full.value=!!document.fullscreenElement
document.addEventListener('fullscreenchange',syncFullscreen)
onBeforeUnmount(()=>document.removeEventListener('fullscreenchange',syncFullscreen))
async function fullscreen() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  } catch { if(web)canFullscreen.value=false }
}
const container=ref(null)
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
  if (await props.persist(next) && navigate) {
    modal.value?.close()
    if(web){await nextTick();container.value?.scrollTo(0,0)}
  }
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
  <main v-if="state" class="party" ref="container">
    <LobbyMusic :synth="interlude" :volume="volume" :active="!state.current || (interlude && ![2,5,6].includes(game))" :enabled="state.music !== false" :busy="busy" @change="commit({...state, music:$event}, false)" />
    <header>
      <div class="brand">武钢三中 · 高三十五班</div>
      <div class="tools">
        <button :disabled="busy" @click="emit('home')">返回标题</button>
        <button :disabled="busy" @click="emit('load')">存档管理 · 晚会 0{{slotNumber}}</button>
        <button v-if="canFullscreen" @click="fullscreen"><svg viewBox="0 0 24 24"><path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/></svg>{{full?'退出全屏':'全屏'}}</button>
      </div>
    </header>
    <template v-if="!state.current">
      <section class="title">
        <h1>{{state.done.length === state.deck.length ? '全部完成，元旦快乐！' : '元旦联欢趣味小游戏'}}</h1>
      </section>
      <section class="grid">
        <button v-for="n in state.deck.length" :key="n" class="tile" :aria-label="`${n}号`" :disabled="state.done.includes(n)" @click="choose(n,$event)">
          <img :src="logo" draggable="false" alt="">
          <b>{{state.done.includes(n)?'✓ ':''}}{{n}}</b>
        </button>
      </section>
    </template>
    <section v-else class="game">
      <Wheel v-if="state.stage!=='play' && !replay" :awards="state.awards" :award="state.awards[state.current-1]" :result="state.stage==='result'" :busy="busy" @land="commit({...state,stage:'result'},false)" @again="finish(true)" @finish="finish()" />
      <template v-else>
        <h2><em>{{num(state.current)}} · </em>{{games[game][0]}}</h2>
        <p class="hint">{{replay?'再来一次吧！ · ':''}}{{games[game][1]}}</p>
        <div class="playarea"><component :is="page(game)" /></div>
        <div class="actions" v-if="replay"><button @click="replay=false">返回转盘结果</button></div>
        <div class="actions" v-else><button :disabled="busy" @click="commit({...state,current:null})">返回重选</button><button class="primary" :disabled="busy" @click="commit(enterWheel(state))">完成，去转盘</button></div>
      </template>
    </section>
    <footer v-if="!state.current">
      <strong>已完成 <em>{{num(state.done.length)}}</em> / {{state.deck.length}}</strong>
      <div class="track"><i v-for="n in state.deck.length" :key="n" :class="{lit:n<=state.done.length}"></i></div>
      <button class="primary" :disabled="busy" @click="emit('back')">{{standalone?'返回首页':'回到剧情'}}</button>
    </footer>
    <dialog ref="modal" @cancel="busy && $event.preventDefault()">
      <template v-if="selected">
        <h2>确定选择 <em>{{selected}}</em> 号吗？</h2>
        <div class="hero" ref="hero"><img :src="logo" :class="motion" :style="{'--speed':speed,animationDirection:direction}" alt=""></div>
      </template>
      <div class="actions">
        <button autofocus :disabled="busy" @click="modal.close()">再想想</button>
        <button class="primary" :disabled="busy" @click="commit(selectGame(state,selected,penguinMode,clips.length>0))">选它！</button>
      </div>
    </dialog>
  </main>
</template>
