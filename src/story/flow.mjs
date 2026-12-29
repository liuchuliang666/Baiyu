import {initial} from '../party.mjs'

export const programs = {'01':'樊同学 · 歌曲联唱','02':'丁同学 · 歌曲表演','03':'小品 · 霸道睿智爱上雨之'}
export const labels = {intro:'序幕 · 班门口的报幕员',group1:'第一幕 · 空白节目单',group2:'第二幕 · 计划之外',interaction1:'中场互动 Ⅰ',interaction2:'中场互动 Ⅱ',back1:'节目单的背面',back2:'纸会记得',finale:'第三幕 · 最后一页',heart:'第四幕 · 你知道我在哪儿吗',finalChoice:'终幕 · 由观众决定',good:'结局 · 被看见',quiet:'结局 · 有人来过',bad:'结局 · 下一场晚会'}
export const endings=['good','bad','quiet']
export const blankStory=()=>({node:'intro',line:0,mode:'scene',step:0,e:0,seen:[],log:[],order:[],loop:0})
export function newSlot(party=initial()) {
  return {story:blankStory(),party,played:[],marks:Array(6).fill(null),updated:Date.now()}
}
export function library(raw) {
  if(raw?.version===3) return raw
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
  return labels[s.node] || programs[s.node.slice(-2)] || (s.node.startsWith('heart')?'心结对话':'中场互动')
}
export const goto=(s,node)=>({...s,node,line:0,step:0,time:0,mode:'scene'})
export function credit(s,key){
  return s.seen.includes(key)?s:{...s,e:s.e+1,seen:[...s.seen,key]}
}
export function finishShow(slot,id){
  const played=[...new Set([...slot.played,id])]
  return {...slot,played,story:goto({...slot.story,order:[...new Set([...slot.story.order,id])]},'after'+id)}
}
export function restore(slot,story){
  // A bookmark can rewind dialogue, never a real performance or prize.
  if(story.mode==='stage' && slot.played.includes(story.id)) return finishShow({...slot,story},story.id)
  return {...slot,story}
}
export function outcome(e,i){return i===1 || e<3?'bad':'good'}
export function nextGroup(slot){
  if(slot.played.length===Object.keys(programs).length) return 'finale'
  return slot.played.length?'group2':'group1'
}
export function route(slot,i){
  let s=slot.story
  const n=s.node, letter='ABC'[i], id=n.slice(-2)
  const move=node=>({...slot,story:goto(s,node)})
  if(n==='intro') return move(nextGroup(slot))
  if(n==='group1'||n==='group2') {
    const pick=Object.keys(programs).filter(k=>!slot.played.includes(k))[i]
    return move(pick?'before'+pick:'finale')
  }
  if(n.startsWith('before')){
    if(slot.played.includes(id)) return finishShow(slot,id)
    return {...slot,story:{...s,mode:'stage',id,step:0}}
  }
  if(n.startsWith('after')){
    const k=slot.played.length
    s=credit(s,'show'+id)
    return move(k<3?'interaction'+k:'finale')
  }
  if(n.startsWith('interaction')) return move('react'+n.at(-1)+letter)
  if(n.startsWith('react')) return {...slot,story:{...goto(s,'back'+n[5]),mode:'games'}}
  if(n.startsWith('back')){s=credit(s,n);return move(nextGroup(slot))}
  if(n==='finale') return move('heart')
  if(n==='heart') return move('heart'+letter)
  if(n.startsWith('heart')){s=credit(s,'heart');return move('finalChoice')}
  if(n==='finalChoice'){
    const result=outcome(s.e,i)
    if(result==='good') s=credit(s,'good')
    return move(result)
  }
  if(n==='bad') return {...slot,story:{...blankStory(),loop:s.loop+1,e:s.e,seen:s.seen}}
  return slot
}
