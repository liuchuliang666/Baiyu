<script setup>
defineProps({state:Object, full:Boolean})
defineEmits(['start','resume','fullscreen'])
</script>

<template>
  <section class="opening">
    <div class="dust" aria-hidden="true"><i v-for="n in 55" :key="n" :style="{left:`${n*37%100}%`,top:`${n*n*7%100}%`,animationDelay:`-${n*.71}s`}"></i></div>
    <div class="cover">
      <div class="school">武钢三中　·　高三十五班</div>
      <div class="name" role="heading" aria-level="1">元旦联欢</div>
      <div class="subtitle">趣味小游戏</div>
      <nav>
        <button @click="$emit('start')">开始游戏 <small>START</small></button>
        <button :disabled="!state.current && !state.done.length" @click="$emit('resume')">继续游戏 <small>{{state.current ? `第 ${state.current} 号` : state.done.length ? `${state.done.length} / 30` : 'CONTINUE'}}</small></button>
        <button @click="$emit('fullscreen')">{{full?'退出全屏':'全屏显示'}} <small>{{full?'WINDOW':'FULL SCREEN'}}</small></button>
      </nav>
    </div>
    <div class="edition">CLASS 15　 /　 NEW YEAR SPECIAL　 ✧　 2027</div>
  </section>
</template>

<style scoped>
.opening{position:fixed;inset:0;background:linear-gradient(90deg,#13236080,transparent 62%),url('./dusk.svg') center/100% 100% no-repeat #45478e;color:white;overflow:hidden}
.cover{position:absolute;top:16%;left:10%;width:8.5em;font-size:min(4.8vw,8vh);text-align:center;text-shadow:0 3px 14px #2c24599c;animation:enter .85s ease-out}
.school{font-size:.33em;letter-spacing:.2em}
.name{font:italic 900 1.8em/1.4 KaiTi,STKaiti,serif;letter-spacing:.06em;transform:rotate(-4deg);margin:.04em 0 .08em}
.subtitle{display:flex;align-items:center;justify-content:center;gap:.8em;font-size:.47em;letter-spacing:.43em;text-indent:.43em}
.subtitle:before,.subtitle:after{content:'';width:3em;height:1px;background:white;box-shadow:0 0 7px white}
nav{margin:7vh auto 0;display:grid;width:72%;gap:1.3vh}
nav button{font-size:.39em;letter-spacing:.16em;display:flex;align-items:center;justify-content:space-between;padding:.42em .85em .42em 1.8em;position:relative;background:linear-gradient(90deg,transparent,#3537709c 18%,#35377080 80%,transparent);border:0;border-radius:0;text-shadow:0 1px 5px #373468}
nav button:enabled:is(:hover,:focus-visible){background:linear-gradient(90deg,transparent,#fff9ec 18%,#fff1e7de 80%,transparent);color:#404675;text-shadow:none;transform:translateX(.45em)}
nav button:enabled:before{position:absolute;left:.45em;content:'✧';color:#ffe3aa}nav button:enabled:is(:hover,:focus-visible):before{color:#df795f;content:'✦'}
nav button:disabled{opacity:.55}small{font:600 .46em Arial;letter-spacing:.14em}
.edition{position:absolute;bottom:4%;right:4%;font:500 .8em Arial;letter-spacing:.19em}
.dust i{position:absolute;width:4px;height:4px;background:#fff7cf;border-radius:50%;box-shadow:0 0 9px 2px #ffe2a8;animation:float 7s ease-in-out infinite}
@keyframes float{0%,100%{opacity:0}50%{opacity:.95;transform:translate(24px,-70px)}}
@keyframes enter{from{opacity:0;transform:translateY(18px)}}
@media(max-aspect-ratio:1/1){.cover{font-size:9vw}.opening{background-size:cover}}
@media(prefers-reduced-motion:reduce){.dust i,.cover{animation:none}}
</style>
