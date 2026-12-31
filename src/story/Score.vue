<script setup>
import { onMounted, onUnmounted, watch } from 'vue'

const props = defineProps({ mode: String, volume: { type: Number, default: .35 } })

// 《门框上的光》：每小节六个八分音符，旋律用 [拍位, MIDI 音高] 标记。
const harmony = [
  [38,45,54,61,64], [37,45,52,59,64], [35,42,50,57,61], [31,38,47,54,57],
  [40,47,55,62,66], [42,49,57,61,64], [31,38,47,57,62], [33,40,50,55,59],
  [35,42,50,57,62], [33,40,49,54,59], [31,38,47,54,62], [30,38,45,52,57],
  [40,47,55,59,66], [33,40,49,55,62], [38,45,54,59,64], [38,45,52,57,62]
]
const melody = [
  [[1,69],[2.5,76],[4,73]], [[.5,71],[3,69]], [[1,66],[2,69],[4.5,73]], [[0,74],[3.5,71]],
  [[0,67],[2.5,69],[4,76]], [[1,73],[3,69]], [[.5,71],[3,66],[4,69]], [[1,64]],
  [[0,66],[1.5,74],[3,78],[5,76]], [[1,73],[4,71]], [[0,74],[2,71],[3.5,69]], [[1,66],[4,64]],
  [[.5,67],[2,74],[4,71]], [[0,69],[2,67],[4,73]], [[0,74],[3.5,69]], [[1,64],[3,62]]
]
const beat = { credits:.42, title:.46, story:.54, quiet:.63, good:.39, prelude:.45, waltz:.245, rag:.26, bells:.225 }
const dynamics = {prelude:.55, story:.77, waltz:.78, rag:.83, bells:.76, good:1.08}
let ctx, master, wave, impulse, current, timer
const buses = new Set()
const level = () => Math.min(1, Math.max(0, props.volume))

function init() {
  ctx = new AudioContext()
  master = ctx.createGain()
  master.gain.value = level()
  master.connect(ctx.destination)
  wave = ctx.createPeriodicWave(new Float32Array(7), new Float32Array([0,1,.35,.17,.065,.045,.014]))
  // Short stereo room, generated locally once. A separate return per cue prevents tails during video.
  impulse = ctx.createBuffer(2, Math.floor(ctx.sampleRate*1.85), ctx.sampleRate)
  for (let channel=0; channel<2; channel++) {
    const data = impulse.getChannelData(channel)
    for (let i=0; i<data.length; i++) data[i] = (Math.random()*2-1)*(1-i/data.length)**4
  }
}
function busFor(mode) {
  const input = ctx.createGain(), out = ctx.createGain()
  input.connect(out).connect(master)
  if (mode !== 'bad' && mode !== 'horror') {
    const room = ctx.createConvolver(), wet = ctx.createGain()
    room.buffer = impulse
    wet.gain.value = .24
    input.connect(room).connect(wet).connect(out)
    out.gain.setValueAtTime(0, ctx.currentTime).linearRampToValueAtTime(dynamics[mode]??1, ctx.currentTime+.85)
  }
  const bus = { mode, input, out, bar:0, time:ctx.currentTime+.06 }
  buses.add(bus)
  return bus
}
function disconnect(bus) {
  clearTimeout(bus.cleanup)
  try{ bus.stop?.() }catch{}
  bus.out.disconnect()
  buses.delete(bus)
}
function note(bus, pitch, at, strength) {
  const hz = 440 * 2**((pitch-69)/12)
  const life = bus.mode==='rag' ? .52 : bus.mode==='bells' ? .82 : bus.mode==='waltz' ? 1.36 : pitch<50 ? 3.8 : 3.1
  const key = ctx.createGain()
  key.gain.setValueAtTime(0,at).linearRampToValueAtTime(strength,at+.009)
    .exponentialRampToValueAtTime(strength*.42,at+.23)
    .exponentialRampToValueAtTime(.0001,at+life)
  key.connect(bus.input)
  // Paired strings, with the brighter partials fading before the fundamental.
  for (const cents of [-1.8,1.8]) {
    const string = ctx.createOscillator(), tone = ctx.createBiquadFilter()
    string.setPeriodicWave(wave)
    string.frequency.value = hz
    string.detune.value = cents
    tone.frequency.setValueAtTime(hz*5,at).exponentialRampToValueAtTime(hz*1.1,at+.6)
    tone.Q.value = -.5
    string.connect(tone).connect(key)
    string.start(at)
    string.stop(at+life)
  }
}
// Short bursts of fluorescent ballast noise, a falling power chime, and sustained low mains hum while staying on the outage line.
function outage(bus,at){
  for(const [delay,duration] of [[0,.08],[.13,.036],[.32,.15],[.52,.05]]){
    const noise=ctx.createBufferSource(), filter=ctx.createBiquadFilter(), gain=ctx.createGain()
    noise.buffer=impulse
    filter.type='bandpass';filter.frequency.value=1800;filter.Q.value=2
    gain.gain.setValueAtTime(.26,at+delay).exponentialRampToValueAtTime(.001,at+delay+duration)
    noise.connect(filter).connect(gain).connect(bus.input)
    noise.start(at+delay,0,duration)
  }
  for(const [delay,hz,end,len] of [[0,100,99,.47],[.6,880,880,.09],[.75,440,42,.53]]){
    const osc=ctx.createOscillator(), gain=ctx.createGain(), t=at+delay
    osc.type=delay?'sine':'sawtooth'
    osc.frequency.setValueAtTime(hz,t).exponentialRampToValueAtTime(end,t+len)
    gain.gain.setValueAtTime(0,t).linearRampToValueAtTime(delay?.145:.044,t+.008).exponentialRampToValueAtTime(.0001,t+len)
    osc.connect(gain).connect(bus.input);osc.start(t);osc.stop(t+len)
  }
  const hum=ctx.createOscillator(), lpf=ctx.createBiquadFilter(), hgain=ctx.createGain()
  hum.type='sawtooth'; hum.frequency.value=60
  lpf.type='lowpass'; lpf.frequency.value=240
  hgain.gain.setValueAtTime(0,at+.9).linearRampToValueAtTime(.032,at+1.3)
  hum.connect(lpf).connect(hgain).connect(bus.input)
  hum.start(at+.9)
  bus.stop=()=>hum.stop()
}
// Intense horror jumpscare sting: sub-bass slam, dissonant screech cluster, and glitch static with eerie reverb tail.
function horror(bus,at){
  const room=ctx.createConvolver(), wet=ctx.createGain()
  room.buffer=impulse
  wet.gain.value=.42
  room.connect(wet).connect(bus.out)

  // Deep sub-bass drop
  const sub=ctx.createOscillator(), subGain=ctx.createGain()
  sub.type='sine'
  sub.frequency.setValueAtTime(118,at).exponentialRampToValueAtTime(32,at+1.25)
  subGain.gain.setValueAtTime(0,at).linearRampToValueAtTime(.42,at+.01).exponentialRampToValueAtTime(.0001,at+1.35)
  sub.connect(subGain).connect(bus.input)
  sub.start(at); sub.stop(at+1.4)

  // Dissonant tritone / minor-second metallic screech
  for(const [hz,end,peak,dur] of [[554,510,.12,1.15],[587,565,.13,1.25],[831,790,.11,1.05],[1175,1090,.09,.85],[1244,1210,.08,.9]]){
    const osc=ctx.createOscillator(), bp=ctx.createBiquadFilter(), g=ctx.createGain()
    osc.type='sawtooth'
    osc.frequency.setValueAtTime(hz,at).exponentialRampToValueAtTime(end,at+dur)
    bp.type='bandpass'; bp.frequency.value=hz*1.3; bp.Q.value=3.2
    g.gain.setValueAtTime(0,at).linearRampToValueAtTime(peak,at+.006).exponentialRampToValueAtTime(peak*.28,at+.48).exponentialRampToValueAtTime(.0001,at+dur)
    osc.connect(bp).connect(g)
    g.connect(bus.input); g.connect(room)
    osc.start(at); osc.stop(at+dur+.05)
  }

  // Harsh flickering static bursts across the 0.5s flash
  for(const [delay,dur,freq,peak] of [[0,.09,2400,.36],[.12,.07,3200,.32],[.23,.11,1900,.38],[.38,.1,2800,.3]]){
    const noise=ctx.createBufferSource(), hp=ctx.createBiquadFilter(), g=ctx.createGain()
    noise.buffer=impulse
    hp.type='bandpass'; hp.frequency.value=freq; hp.Q.value=1.4
    g.gain.setValueAtTime(peak,at+delay).exponentialRampToValueAtTime(.001,at+delay+dur)
    noise.connect(hp).connect(g)
    g.connect(bus.input); g.connect(room)
    noise.start(at+delay,0,dur)
  }
}
function schedule() {
  const bus = current
  if (!bus || ctx.state !== 'running') return
  const {mode} = bus
  if (mode === 'bad' || mode === 'horror') {
    if (bus.bar) return
    bus.bar++
    if (mode === 'horror') horror(bus,ctx.currentTime+.01)
    else outage(bus,ctx.currentTime+.015)
    clearInterval(timer)
    return
  }
  const unit = beat[mode]
  if (!unit || bus.time>ctx.currentTime+.35) return
  const start = Math.max(bus.time,ctx.currentTime+.025)
  const bar = bus.bar%16
  const chord = harmony[bar]
  const transpose = mode==='good' ? 3 : mode==='quiet' ? -2 : 0
  const play = (n,t,v) => note(bus,n+transpose,start+t*unit,v)
  if(mode==='rag'||mode==='bells'){
    const rag=mode==='rag'
    const c=harmony[(bar*5+2)%16]
    for(let t=0;t<8;t+=2){
      play(c[t%4?1:0],t,.089)
      play(c[2],t+1,.044);play(c[3],t+1.025,.036)
    }
    const pattern=rag?[[0,2],[1.5,4],[2,3],[3.5,2],[4.5,3],[6,4],[7.5,3]]:
      [[0,4],[1,2],[2,3],[2.5,4],[3,3],[5,2],[6,4],[7,2]]
    pattern.forEach(([t,k],i)=>{
      if(bar%4===3 && t>5)return
      play(c[bar%2 && k!==3?6-k:k]+12,t,.081)
      if(!rag && i%3===0)play(c[k]+24,t+.045,.024)
    })
    bus.bar++;bus.time=start+8*unit;return
  }
  if(mode==='waltz'){
    play(chord[0],0,.096)
    for(const t of [2,4]){play(chord[2],t,.055);play(chord[3],t+.03,.042)}
    const run=bar%2?[4,3,2,3]:[2,3,4,3,2,4]
    run.forEach((k,i)=>play(chord[k]+12,i+.04,.078-i*.005))
    bus.bar++;bus.time=start+6*unit;return
  }
  if(mode==='good'){
    for(const [i,k] of [1,2,3,4,3,2].entries())play(chord[k]+12,i+.48,.03)
    play(chord[0]+12,.02,.051)
  }
  play(chord[0],0,.078)
  play(chord[2],1.04,.05)
  play(chord[3],3.02,.046)
  if (mode!=='quiet') {
    play(chord[1],.53,.043)
    play(chord[4],4.06,.039)
    if (mode==='good' || (mode==='title' && bar%2)) play(chord[2],5,.035)
  }
  if (bus.bar%32<16 || bar%2===0) {
    melody[bar].forEach(([t,n],i)=>{
      if (mode!=='quiet' || i!==1) play(n,t+.035,i===0 ? .103 : .083)
    })
  } else play(chord[4]+12,2.5,.065)
  bus.bar++
  bus.time=start+6*unit
}
function sync() {
  if (props.mode==='off' || !level() || !props.mode) {
    clearInterval(timer)
    buses.forEach(disconnect)
    current=null
    return
  }
  if (!ctx) init()
  master.gain.setTargetAtTime(level(),ctx.currentTime,.04)
  if (current?.mode===props.mode) return
  if (props.mode==='bad' || props.mode==='horror') {
    buses.forEach(disconnect)
  } else if (current) {
    const old = current
    const fade = .75
    old.out.gain.cancelAndHoldAtTime(ctx.currentTime)
    old.out.gain.linearRampToValueAtTime(0,ctx.currentTime+fade)
    old.cleanup = setTimeout(()=>disconnect(old),fade*1000+80)
  }
  current=busFor(props.mode)
  clearInterval(timer)
  timer=setInterval(schedule,120)
  unlock()
  schedule()
}
function unlock() {
  if (current && ctx?.state==='suspended') ctx.resume().catch(()=>{})
}
onMounted(()=>{
  document.addEventListener('pointerdown',unlock,true)
  document.addEventListener('keydown',unlock,true)
  sync()
})
watch(()=>[props.mode,props.volume],sync)
onUnmounted(()=>{
  document.removeEventListener('pointerdown',unlock,true)
  document.removeEventListener('keydown',unlock,true)
  clearInterval(timer)
  buses.forEach(disconnect)
  ctx?.close()
})
</script>

<template></template>
