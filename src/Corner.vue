<script setup>
import {onMounted,onUnmounted,shallowRef} from 'vue'
defineProps({enabled:Boolean,status:String,canUndo:Boolean})
defineEmits(['toggle','save','previous','save-volume'])
const volume=defineModel('volume',{type:Number,required:true})
const fontScale=defineModel('fontScale',{type:Number,required:true})
const target=shallowRef(document.body)
// A modal dialog makes its siblings inert, regardless of z-index.
const observer=new MutationObserver(()=>{
  target.value=document.querySelector('dialog[open]')||document.body
})
onMounted(()=>observer.observe(document.body,{subtree:true,attributes:true,attributeFilter:['open'],childList:true}))
onUnmounted(()=>observer.disconnect())
</script>
<template>
  <Teleport :to="target">
    <div class="corner" @click.stop @keydown.stop>
      <span v-if="status" role="status">{{status}}</span>
      <details class="size">
        <summary>字号 {{fontScale.toFixed(1)}}×</summary>
        <label>小<input type="range" aria-label="显示字号" min="1" max="2.4" step="0.1" v-model.number="fontScale" @change="$emit('save-volume')">大</label>
      </details>
      <div class="volume" title="总音量">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h4l5-5v16l-5-5H3z"/><path v-if="volume" d="M15 8q4 4 0 8M18 5q7 7 0 14"/><path v-else d="m16 9 6 6m0-6-6 6"/></svg>
        <input type="range" aria-label="总音量" :aria-valuetext="`${Math.round(volume*100)}%`" min="0" max="1" step="0.01" v-model.number="volume" @change="$emit('save-volume')">
        <output>{{Math.round(volume*100)}}%</output>
      </div>
      <button v-if="canUndo && target.tagName==='BODY'" title="回到上一步 (← / PageUp)" @click="$emit('previous')">↶ 上一步</button>
      <button title="立即保存 (Ctrl+S)" aria-label="立即保存" @click="$emit('save')"><svg viewBox="0 0 24 24"><path d="M4 3h13l4 4v14H4zM8 3v6h8V3M8 21v-8h9v8"/></svg></button>
      <button role="switch" aria-label="Penguin Mode" :aria-checked="enabled" @click="$emit('toggle')">Penguin Mode <i/></button>
    </div>
  </Teleport>
</template>
<style scoped>
.size{position:relative;color:white;font:600 12px Arial,sans-serif;white-space:nowrap}
.size summary{list-style:none;cursor:pointer;padding:5px 7px}
.corner .size label{position:absolute;bottom:130%;left:0;display:flex;align-items:center;gap:10px;margin:0;padding:12px 16px;border-radius:12px;background:#122641f5;box-shadow:0 3px 14px #10284935}
.corner .size input{width:180px;margin:0;accent-color:#49ddc4;cursor:pointer}
.corner{position:fixed;inset:auto 10px 7px auto;z-index:2147483647;display:flex;align-items:center;gap:3px;background:#122641dc;border-radius:18px;padding:2px 5px;box-shadow:0 1px 7px #10284940;cursor:auto}
.corner button,.corner span{display:flex;align-items:center;gap:6px;font:600 12px/1.2 Arial,sans-serif;letter-spacing:0;color:white;background:none;border:0;padding:5px;box-shadow:none;margin:0;transform:none;min-width:0;height:auto}
.corner span{position:absolute;bottom:110%;right:0;background:#122641ed;border-radius:6px;white-space:nowrap}
.corner .volume{display:flex;align-items:center;gap:5px;padding:0 7px;color:white;font:600 12px Arial,sans-serif;border-right:1px solid #ffffff40}
.corner .volume input{width:clamp(65px,8vw,125px);height:22px;margin:0;accent-color:#49ddc4;cursor:pointer}
.volume output{width:4ch;text-align:right;font-variant-numeric:tabular-nums}
.corner button:hover{background:#ffffff24}.corner svg{width:15px;height:15px;fill:none;stroke:currentColor;stroke-width:2}
.corner i{width:26px;height:14px;background:#8795a4;border-radius:8px;padding:2px;box-sizing:border-box}
.corner i:before{content:'';display:block;width:10px;height:10px;border-radius:50%;background:white;transition:transform .16s}
.corner [aria-checked=true] i{background:#12b89f}.corner [aria-checked=true] i:before{transform:translateX(12px)}
</style>
