import {initial} from '../party.mjs'

import lineup from '../../electron/programs.json' with {type:'json'}

import {script,points} from './script.js'

export const programs = Object.fromEntries(lineup.map(p=>[p.id,p.name+(p.title??'')]))
export function menu(slot){
  const remaining=lineup.filter(p=>!slot.played.includes(p.id))
  const group=remaining.some(p=>p.group===1)?1:2
  return {group,items:remaining.filter(p=>p.group===group)}
}
export const labels = {intro:'序幕 · 班门口的报幕员',group1:'第一组 · 纸的正面',interaction1:'中场互动 Ⅰ',back1:'昨天的事',interaction2:'中场互动 Ⅱ',back2:'合照之后',group2:'第二组 · 纸的背面',interaction3:'中场互动 Ⅲ',back3:'十秒视频',finale:'第三幕 · 结束语',heart:'第四幕 · 记住我吗',finalChoice:'终幕 · 由观众决定',good:'结局 · 被看见',normal:'结局 · 仍在门口',bad:'结局 · 无人看见',quiet:'结局 · 有人来过',recall:'重新相遇 · 回忆'}
export const endings=['good','normal','bad','quiet']
export const loopEndings=['bad']
// 首句黑屏对白、末句（不含旧版 LOOP / END 按钮文案）、结局类别。
export const closing={bad:[7,9,'坏'],normal:[7,8,'普通'],good:[21,23,'好'],quiet:[9,9,'提前离场']}
export const blankStory=()=>({node:'intro',line:0,mode:'scene',step:0,e:0,answers:{},seen:[],log:[],order:[],loop:0})
export function newSlot(party=initial()) {
  return {story:blankStory(),party,played:[],marks:Array(6).fill(null),updated:Date.now()}
}
export function library(raw) {
  if(raw?.version===3){
    // 旧版按节目加分，不能换算为新问答。保留演出、书签、奖池与旧对白记录。
    for(const slot of raw.slots){
       if(!slot)continue
      slot.party=initial(slot.party)
      for(const s of [slot.story,...slot.marks.map(m=>m?.story),...(slot.trail??[]).map(t=>t.page)]){
        if(!s || s.answers)continue
        s.answers={};s.e=0;s.seen=[]
        if(s.mode!=='stage' && !endings.includes(s.node) && s.node!=='intro'){
          s.node=resume(slot,s);s.line=0
        }
        s.line=Math.min(s.line,(script[s.node]?.length??1)-1)
      }
    }
    return raw
  }
  const slots=Array(6).fill(null)
  if(raw?.version===2 || raw?.current || raw?.done?.length){
    slots[0]=newSlot(initial(raw))
    slots[0].story.mode='games'
  }
  return {version:3,active:slots[0]?0:-1,slots,settings:{speed:34,volume:.35}}
}
export function label(s){
  if(s.mode==='games') return '中场互动 · 小游戏'
  if(s.mode==='stage') return programs[s.id]+' · '+(s.step+1)
  if(s.node==='recall')return '重新相遇 · 回忆'
  return labels[s.node] || programs[s.node.slice(-2)] || (s.node.startsWith('heart')?'心结对话':'中场互动')
}
export const goto=(s,node)=>({...s,node,line:0,step:0,time:0,mode:'scene'})
function answer(s,i){
  const answers={...s.answers,[s.node]:i}
  const e=Object.entries(answers).reduce((sum,[key,index])=>sum+points[key][index],0)
  return {...s,answers,e}
}
export function finishShow(slot,id){
  const played=[...new Set([...slot.played,id])]
  const story={...slot.story,order:[...new Set([...slot.story.order,id])]}
  return {...slot,played,story:goto(story,'after'+id)}
}
export function restore(slot,story){
  // A bookmark can rewind dialogue, never a real performance or prize.
  if(story.mode==='stage' && slot.played.includes(story.id)) return finishShow({...slot,story},story.id)
  if(story.mode==='scene' && story.node.startsWith('group')){
    const node=resume(slot,story)
    if(node!==story.node)return {...slot,story:goto(story,node)}
  }
  return {...slot,story}
}
export const thresholds={normal:4,good:7}
export const outcome=e=>e>=thresholds.good?'good':e>=thresholds.normal?'normal':'bad'
export function nextGroup(slot){
  const {group,items}=menu(slot)
  return items.length?'group'+group:'finale'
}
function resume(slot,s){
  // 按实际演完的节目数触发；回溯对白不会让演过的节目重新上台。
  const count=group=>lineup.filter(p=>p.group===group && slot.played.includes(p.id)).length
  const first=count(1)
  const progress=first===4?first+count(2):first
  const due=[1,2,3].find(k=>progress>=2*k && !s.seen.includes('back'+k))
  return due?'interaction'+due:nextGroup(slot)
}
export function route(slot,i){
  let s=slot.story
  const n=s.node, letter='ABC'[i], id=n.slice(-2)
  function move(node){
    const story=goto(s,node)
    // 翻到背面时才读循环伏笔；后续选节目直接回到最后一句。
    if(node==='group2' && lineup.some(p=>p.group===2 && slot.played.includes(p.id)))story.line=script.group2.length-1
    return {...slot,story}
  }
  if(n==='intro'||n==='recall') return move(resume(slot,s))
  if(n==='group1'||n==='group2') {
    const {items}=menu(slot)
    if(!items.length)return move(resume(slot,s))
    if(i===items.length)return move('quiet')
    return items[i]?move('before'+items[i].id):slot
  }
  if(n.startsWith('before')){
    if(slot.played.includes(id)) return finishShow(slot,id)
    return {...slot,story:{...s,mode:'stage',id,step:0,caption:0}}
  }
  if(n.startsWith('after'))return move(resume(slot,s))
  if(points[n]){
    if(!letter)return slot
    s=answer(s,i)
  }
  if(n.startsWith('interaction')) return move('react'+n.at(-1)+letter)
  if(n.startsWith('react')){
    const back='back'+n[5]
    if(s.loop>0 && slot.played.length===lineup.length){
      s={...s,seen:[...s.seen,back]}
      return move(resume(slot,s))
    }
    return {...slot,story:{...goto(s,back),mode:'games'}}
  }
  if(n.startsWith('back')){
    if(!s.seen.includes(n))s={...s,seen:[...s.seen,n]}
    return move(resume(slot,s))
  }
  if(n==='finale') return move('heart')
  if(n==='heart') return move('heart'+letter)
  if(n.startsWith('heart'))return move('finalChoice')
  if(n==='finalChoice')return move(outcome(s.e))
  if(loopEndings.includes(n)) return {...slot,story:{...blankStory(),node:'recall',loop:s.loop+1}}
  return slot
}
