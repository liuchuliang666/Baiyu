<script setup>
const { scene } = defineProps({ scene: Number })
const palettes = [
  ['#76bfc6','#fff6bf','#725544'], ['#8bc8da','#f9ffe7','#776057'], ['#d38d77','#ffdf96','#814942'],
  ['#101d3f','#637897','#101936'], ['#8bcce6','#fff6cc','#5d895b'], ['#85a5bc','#ffe9b0','#5a3237'],
  ['#151639','#6b5790','#352537'], ['#101539','#826499','#151933'], ['#fca56c','#fff5ab','#638245']
]
const [sky, horizon, ground] = palettes[scene]
const night = [3,6,7].includes(scene)
const inside = [0,1,2,5,6].includes(scene)
const books = ['#8da49c','#a95039','#6b7886','#c69558','#f6dcae','#62766a','#854137']
const random = n => Math.abs(Math.sin(n*79.19)*8949)%1
</script>

<template>
  <svg class="set" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs>
      <linearGradient id="skylight" x2="0" y2="1"><stop :stop-color="sky"/><stop offset="1" :stop-color="horizon"/></linearGradient>
      <linearGradient id="floor-light" x2="0" y2="1"><stop :stop-color="ground"/><stop offset="1" stop-color="#191225" stop-opacity=".68"/></linearGradient>
      <radialGradient id="halo"><stop stop-color="#fffbe8" stop-opacity=".95"/><stop offset=".34" stop-color="#ffe4a0" stop-opacity=".5"/><stop offset="1" stop-color="#fff28c" stop-opacity="0"/></radialGradient>
      <radialGradient id="shade"><stop offset=".42" stop-color="#201529" stop-opacity="0"/><stop offset="1" stop-color="#100b20" stop-opacity=".32"/></radialGradient>
      <pattern id="windows" width="32" height="45" patternUnits="userSpaceOnUse">
        <rect width="32" height="45" fill="#313054"/><path fill="#ffda9f" d="M4 6h9v14H4zM20 25h9v14h-9z"/>
      </pattern>
      <pattern id="rainfall" width="157" height="205" patternUnits="userSpaceOnUse" patternTransform="rotate(13)">
        <path d="M10 1v65M38 90v25M55 4v29M87 87v57M135 121v25M102 180v18" stroke="#cef9ff" stroke-width="2" opacity=".52"/>
        <animateTransform attributeName="patternTransform" type="translate" from="0 0" to="0 205" dur=".46s" additive="sum" repeatCount="indefinite"/>
      </pattern>
      <g id="tree">
        <path d="M-34 0L-5-270L-136-430L-9-308L2-536L17-375L130-476L21-338L38 0Z" fill="#56443a"/>
        <g v-for="n in 45" :key="n" :transform="`translate(${(random(n)-.5)*455},${-365-random(n+5)*225})`">
          <circle :r="50+random(n)*59" :fill="['#365942','#57784a','#7b9851','#9daf56'][n%4]"/>
          <circle r="39" cy="-31" fill="#ffe477" opacity=".23"/>
        </g>
      </g>
      <g id="lamp">
        <path d="M0 0V-482q0-49 50-49h46" fill="none" stroke="#192237" stroke-width="14"/>
        <path d="M50-502q40-80 80 0Z" fill="#171d32"/><circle cx="90" cy="-496" r="16" fill="#fff1bc"/>
        <circle cx="90" cy="-487" r="180" fill="url(#halo)"/>
        <path d="M66-501L-130 12H340L120-501Z" fill="#ffe4a2" opacity=".09"/>
      </g>
    </defs>
    <rect width="1600" height="729" fill="url(#skylight)"/>
    <g v-if="night">
      <circle v-for="n in 146" :key="n" :cx="1600*random(n)" :cy="450*random(n+72)" :r=".4+2*random(n+22)" fill="#ffefd9"/>
      <g v-if="scene===7"><circle cx="1150" cy="158" r="200" fill="url(#halo)" opacity=".45"/><circle cx="1150" cy="158" r="52" fill="#ffeed8"/></g>
      <g v-for="j in 2" :key="j" :opacity="j*.38">
        <rect v-for="n in 25" :key="n" :x="(n-1)*68" :y="300+j*76+random(n+j)*222" :width="58+random(3*n)*37" height="370" fill="url(#windows)"/>
      </g>
    </g>
    <g v-else>
      <g fill="#fffce6" opacity=".55">
        <path v-for="i in 6" :key="i" :transform="`translate(${i*347-515} ${60+random(i)*285})`" d="M0 0Q65-7 127-26Q186-131 265-48Q336-32 341-14L508 0Z"/>
      </g>
      <path d="M0 522L213 392L343 450L510 327L720 462L850 401L1039 482L1320 367L1600 447V725H0Z" fill="#728f95" opacity=".5"/>
      <path d="M0 573Q360 404 761 529T1600 481V732H0Z" fill="#659775"/>
      <g v-if="scene===4" transform="translate(550 193)">
        <rect width="1050" height="510" fill="#f8d8a7"/><rect x="-12" y="-18" width="1075" height="33" fill="#9c5347"/>
        <g v-for="level in 4" :key="level" :transform="`translate(0 ${(level-1)*120})`">
          <g v-for="col in 7" :key="col" :transform="`translate(${35+(col-1)*149} 35)`">
            <rect width="101" height="78" fill="#545f72"/><path d="M3 4H97V18L3 62Z" fill="#91bdcc"/><path d="M50 0V78" stroke="#f8d8a7" stroke-width="6"/>
          </g>
          <path d="M0 103H1050" stroke="#c1795d" stroke-width="13"/>
        </g>
      </g>
      <use v-for="n in 9" :key="n" href="#tree" :transform="`translate(${n*209-175} 738) scale(${.3+random(n)*.21})`"/>
      <g :transform="scene===8?'translate(950 418)':'translate(565 147)'"><circle r="395" fill="url(#halo)"/><circle r="61" fill="#fffbd8"/></g>
    </g>
    <rect y="712" width="1600" height="188" :fill="ground"/>
    <rect y="710" width="1600" height="190" fill="url(#floor-light)" opacity=".65"/>
    <g v-if="inside">
      <path d="M0 0H1600V64H0ZM0 617H1600V718H0Z" :fill="scene===5?'#703e32':'#705247'"/>
      <g :stroke="scene===6?'#342339':'#63463c'" fill="none">
        <path v-for="n in 7" :key="n" :d="`M${n*257} 0V625`" stroke-width="23"/>
        <path d="M0 227H1600M0 609H1600" stroke-width="17"/>
      </g>
      <path v-if="!night" d="M276 634H506L108 900H-270ZM534 634H747L424 900H139ZM785 634H1005L767 900H452Z" fill="#ffeba4" opacity=".23"/>
      <g v-if="scene===0">
        <g v-for="side in [0,1]" :key="side" :transform="`translate(${side?1190:-60} -20)`">
          <rect width="470" height="805" fill="#45302f"/>
          <g v-for="row in 6" :key="row" :transform="`translate(20 ${row*128})`">
            <g v-for="i in 20" :key="i" :transform="`translate(${(i-1)*21} 0) scale(1 ${.6+.39*random(i*row+side)})`">
              <rect y="-111" rx="3" width="20" height="111" :fill="books[(i+row*2+side)%7]"/>
              <path d="M1-94H18M1-89H18M1-12H18M10-72V-33" stroke="#ffe0a3" stroke-width="2"/>
            </g>
            <rect width="470" height="14" x="-20" fill="#a3724d"/>
          </g>
          <path d="M9 0V783H460V0" stroke="#825541" stroke-width="20" fill="none"/>
        </g>
        <path d="M436 67H1033L672 900H100Z" fill="#fff5bf" opacity=".19"/>
      </g>
      <g v-else-if="scene===5">
        <path d="M0 0H470Q300 300 94 415Q174 530 176 741H0ZM1600 0H1130Q1300 300 1506 415Q1426 530 1424 741H1600Z" fill="#793041"/>
        <g v-for="x in [365,800,1235]" :key="x" :transform="`translate(${x} 0)`">
          <path d="M0 0V175" stroke="#704836" stroke-width="6"/><circle cy="204" r="150" fill="url(#halo)"/>
          <path d="M-50 158H50L93 243H-93Z" fill="#ffdc84"/><ellipse cy="243" rx="92" ry="11" fill="#fff8cd"/>
        </g>
        <g v-for="x in [260,1340]" :key="x" :transform="`translate(${x} 610)`">
          <path d="M-232 0H232L265 209Q105 248 0 218Q-99 251-265 209Z" fill="#e9c8ae"/><ellipse rx="233" ry="47" fill="#fff6e5"/>
          <path d="M0 0V-96" stroke="#ce8f47" stroke-width="17"/><path d="M0-73Q-42-125 0-158Q30-100 0-73" fill="#ffe995"/><circle cy="-121" r="100" fill="url(#halo)"/>
        </g>
      </g>
      <g v-else>
        <rect width="590" height="720" :fill="night?'#413445':'#a6886e'"/>
        <rect x="69" y="136" width="422" height="274" :fill="night?'#433149':'#4b7067'" stroke="#e1c196" stroke-width="16"/>
        <g v-for="n in 4" :key="n" :transform="`translate(${108+(n-1)*87} ${170+random(n)*90}) rotate(${n%2?8:-4})`"><rect width="76" height="108" fill="#fff1d8"/><path d="M9 34H66M9 45H55M9 57H66M9 69H44" stroke="#ba9f91" stroke-width="5"/></g>
        <rect x="58" y="507" rx="28" width="556" height="244" fill="#314151"/><rect x="89" y="615" rx="19" width="488" height="80" fill="#52677a"/>
        <path d="M850 597H1600V807H850Z" fill="#643d36"/><path d="M817 566H1600V605H817Z" fill="#bd8766"/>
        <g v-for="n in 5" :key="n" :transform="`translate(${1324+random(n)*28} ${545-n*19+19})`"><rect width="193" height="20" :fill="books[n]"/><rect x="3" y="4" width="179" height="11" fill="#eedec9"/></g>
        <g :transform="scene===2?'translate(270 610)':'translate(995 566)'"><path d="M16-88L26-148" stroke="#523435" stroke-width="8"/><path d="M-38-97H38L29 0H-29Z" fill="#f8c18e"/><path d="M-43-96H43" stroke="#fff1db" stroke-width="12"/><circle cy="-51" r="14" fill="#fcf2d8"/></g>
        <use v-if="night" href="#lamp" transform="translate(1030 665) scale(.78)"/>
      </g>
    </g>
    <g v-else-if="scene===3">
      <path d="M0 0H1600V44H278V760H0Z" fill="#20233c"/><path d="M0 46H195V735H0Z" fill="#3b435c"/>
      <use href="#lamp" transform="translate(1270 721)"/><use href="#lamp" transform="translate(976 704) scale(.58)"/>
      <ellipse v-for="n in 43" :key="n" :cx="1360+random(n)*104-52" :cy="730+random(n+40)*169" :rx="84*random(n+11)" ry="2" fill="#ffdd9f" opacity=".44"/>
      <rect width="1600" height="900" fill="url(#rainfall)"/>
    </g>
    <g v-else-if="scene===7" stroke="#21233a" stroke-width="13"><path d="M0 460H1600M0 646H1600"/><path v-for="n in 23" :key="n" :d="`M${68*n} 460V735`"/></g>
    <g v-else>
      <path d="M0 900L960 708H1213L750 900Z" :fill="scene===4?'#eed89c':'#97ac56'"/>
      <use href="#tree" transform="translate(128 786) scale(1.47)"/><use href="#tree" transform="translate(1500 815) scale(1.3)"/>
      <path v-if="scene===8" d="M860 812L1242 795L1422 899H696Z" fill="#d4805b" stroke="#fff0ae" stroke-width="12"/>
      <circle v-for="n in 108" :key="n" :cx="random(n)*1600" :cy="728+random(n+1)*133" :r="random(n+4)*4+1" fill="#ffe8b4"/>
    </g>
    <rect width="1600" height="900" fill="url(#shade)"/>
    <g v-if="!night" class="motes"><circle v-for="n in 55" :key="n" :cx="random(n)*1600" :cy="random(n+7)*900" :r="random(n+5)*4" fill="#fff6bf"/></g>
  </svg>
</template>

<style scoped>
svg.set{position:absolute;inset:0;width:100%;height:100%;fill:initial;stroke:none;stroke-width:1;animation:lights .65s ease-out}
.motes{animation:air 8s ease-in-out infinite alternate;opacity:.64}
@keyframes lights{from{opacity:.2}to{opacity:1}}
@keyframes air{to{transform:translate(11px,-26px);opacity:.23}}
@media(prefers-reduced-motion:reduce){svg.set,.motes{animation:none}}
</style>
