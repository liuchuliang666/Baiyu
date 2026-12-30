<script setup>
import {ref,onBeforeUnmount} from 'vue'
const large=ref(false)
function escape(event){
  if(event.key==='Escape'&&!document.querySelector('dialog[open]')) toggle()
}
function toggle(){
  large.value=!large.value
  if(large.value) window.addEventListener('keydown',escape)
  else window.removeEventListener('keydown',escape)
}
onBeforeUnmount(()=>window.removeEventListener('keydown',escape))
</script>
<template>
  <div :class="{'large-video':large}">
    <slot :large="large" :toggle="toggle"/>
  </div>
</template>
<style scoped>
.large-video{position:fixed;inset:0;z-index:1000;background:#060b14;color:white;display:grid;align-items:center;overflow:auto}
.large-video :deep(:is(.story,.film) video){width:100%;height:87vh;max-height:none;object-fit:contain;border-radius:0;background:black}
.large-video :deep(.film){width:100%;margin:0}
.large-video :deep(.film:has(strong) video){height:65vh}
</style>
