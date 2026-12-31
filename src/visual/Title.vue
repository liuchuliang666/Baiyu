<script setup>
import picture from '../art/1927.webp'
import './web.css'

defineProps({ hasSave: Boolean, subtitle: String })
const emit = defineEmits(['start', 'resume', 'load', 'settings', 'games', 'about', 'exit'])
const entries = [
  ['start', '开始游戏'], ['resume', '继续游戏'], ['load', '读取存档'],
  ['settings', '设置'], ['games', '小游戏'], ['about', '关于']
]
const web=document.documentElement.classList.contains('web')
if(!web) entries.push(['exit','退出游戏'])
else if(document.fullscreenEnabled) entries.push(['fullscreen','切换全屏'])
async function activate(action){
  if(action!=='fullscreen')return emit(action)
  try {
    if(document.fullscreenElement)await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
  } catch { alert('当前浏览器不允许切换全屏，可继续在窗口内游玩。') }
}
</script>

<template>
  <section class="opening" aria-label="白羽 · 标题界面">
    <img class="portrait" :src="picture" alt="" draggable="false">
    <div class="haze"></div>
    <div class="breeze" aria-hidden="true">
      <svg width="0" height="0"><defs><path id="plume" d="M3 59Q15 51 27 33L17 38L31 27L35 16L26 20L37 12L45 0Q12 7 7 33L15 27L6 38L4 51Q16 27 35 11Q12 36 3 59Z"/></defs></svg>
      <i v-for="n in 42" :key="n" :style="{left:`${n*47%107}%`,animationDelay:`-${n*5.21%18}s`,animationDuration:`${14+n%9}s`}">
        <svg v-if="n%7===0" viewBox="0 0 46 60" :style="{fontSize:`${1.5+n%3}vh`}"><use href="#plume"/></svg>
      </i>
    </div>

    <div class="cover">
      <div role="heading" aria-level="1" aria-label="白羽">
        <svg class="lettering" viewBox="0 0 360 302" aria-hidden="true">
          <g class="lines"><path d="M11 48V210 M168 8V260 M332 111V278"/></g>
          <text x="25" y="60">BAI</text><text x="268" y="285">YU</text>
          <g class="ink">
            <path d="M87 36L107 44L99 48Q92 63 77 77L73 76Q83 56 87 36 M35 70L51 77H139L146 69L161 80L154 86V213L141 218V82H49V217L35 222Z M44 137H145V142H44Z M44 201H145V206H44Z"/>
            <path d="M179 109H231L237 101L252 112L246 118V231Q246 247 225 250Q225 241 204 236V232L227 234Q233 235 233 228V114H181Z M184 134Q219 145 210 161Q204 167 201 159Q196 145 182 136Z M177 203Q200 194 230 170L231 174L189 211L188 218Z"/>
            <path d="M254 109H305L312 101L327 112L320 118V232Q320 248 299 250Q298 241 277 236V232L301 234Q307 234 307 228V114H256Z M257 134Q293 146 284 161Q279 166 275 159Q269 145 255 136Z M250 203Q275 193 304 170L305 174L262 211L261 218Z"/>
          </g>
          <circle cx="168" cy="269" r="4.5" fill="#a12f3f"/>
          <use href="#plume" transform="translate(214 17) rotate(22) scale(1.35)" fill="#fff"/>
        </svg>
      </div>
      <div class="sub">{{subtitle}}</div>
    </div>

    <nav aria-label="主菜单">
      <button v-for="[action,label] in entries" :key="action" :data-action="action"
         :disabled="action==='resume' && !hasSave" @click="activate(action)">{{label}}</button>
    </nav>
    <div class="edition">CLASS 15 <b>✦</b> NEW YEAR 2027</div>
  </section>
</template>

<style scoped>
.opening{position:fixed;inset:0;overflow:hidden;isolation:isolate;background:#edf0f6;color:#18233a;font-family:'STZhongsong','SimSun',serif;animation:appear .8s ease-out}
.portrait,.haze,.breeze{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
.portrait{object-fit:cover;object-position:56% 37%;animation:drift 26s ease-in-out infinite alternate}
.haze{background:linear-gradient(to top,#f7f8fc 0%,#f4f6fcdf 12%,#fafbffd9 17%,transparent 35%),radial-gradient(ellipse 48% 89% at 11% 37%,#f8f8ffeb,#e9effb98 47%,transparent 77%)}
.breeze svg{stroke:none;fill:#fffffff5;filter:drop-shadow(0 0 .4vh #a6b9e4);animation:flutter 7s infinite alternate ease-in-out}
.breeze i{position:absolute;top:-10vh;animation:fall linear infinite}
.breeze i:empty{width:.38vh;height:.38vh;border-radius:50%;box-shadow:0 0 6px 1px #fff;background:white}
.cover{position:absolute;left:3%;top:16%;width:min(25vw,45vh);text-align:center;filter:drop-shadow(0 0 1.2vh #fff9);animation:appear 1.25s ease-out}
.lettering{width:100%;height:auto;display:block;fill:currentColor;stroke:none}
.lines{stroke:currentColor;stroke-width:1.7;fill:none}
.lettering text{font:600 11px Georgia,serif;letter-spacing:4px}
.sub{font-size:min(1.48vw,2.58vh);letter-spacing:.17em;margin:1em -1em 0;white-space:nowrap}
nav{position:absolute;inset:auto 6% 12% 6%;display:flex;align-items:center;justify-content:space-between;animation:appear 1.5s ease-out}
nav button{display:flex;align-items:center;gap:.64em;padding:.55em .68em;border:0;border-radius:0;background:none;font:600 min(1.8vw,3.4vh)/1.3 'Microsoft YaHei',sans-serif;letter-spacing:.12em;text-shadow:0 0 .5em #fff;transition:color .25s,transform .25s}
nav button::before{content:'';width:.63em;height:.13em;background:currentColor;transition:transform .25s}
nav button:disabled{opacity:.36}
nav button:enabled:is(:hover,:focus-visible){background:none;color:#a11c39;transform:translateY(-.15em)}
nav button:enabled:is(:hover,:focus-visible)::before{transform:rotate(-45deg) scaleX(1.4)}
.edition{position:absolute;bottom:4.7%;left:7%;font:600 min(.83vw,1.54vh) Georgia,serif;letter-spacing:.22em;color:#566279}
.edition b{color:#ae4a56;margin:0 .55em}
@media(max-aspect-ratio:3/2){.cover{left:4%;width:33vw;top:24%}.haze{background:linear-gradient(to top,#fff 0%,#fafbffdd 16%,transparent 34%),linear-gradient(to right,#f1f6fff7,transparent 53%)}}
@keyframes appear{from{opacity:0}to{opacity:1}}
@keyframes drift{to{transform:scale(1.025)}}
@keyframes flutter{from{transform:rotate(-80deg)}to{transform:rotate(72deg) scaleX(.45)}}
@keyframes fall{0%{transform:translate(0,0)}45%{transform:translate(-10vw,54vh)}85%{opacity:.85}100%{transform:translate(-4vw,120vh);opacity:0}}
@media(prefers-reduced-motion:reduce){.opening,.opening *{animation:none!important}}
</style>
