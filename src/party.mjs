export const games = {
  1:['我学你猜','模仿老师们小游戏，船新版本，来了！'],
  2:['猜猜我是谁','看给出的图片，这可能是谁呢？'],
  4:['模仿表情包 2.0','来模仿一下吧！'],
  5:['故事重现','观看《好的故事》片段，接下来的情节你记得吗？'],
  6:['猜片名','你知道下面的片段出自哪里吗？'],
  7:['名“篇”名句默写','补全下面句子的空缺内容（本题共3小题，6分）'],
  8:['掰手腕大赛','抽中者需要作为擂主，迎接同学们的挑战！'],
  9:['表情包 3.0','模仿下面的表情包']
}
export const prizes = ['特别奖','超级奖','一等','二等','三等','四等']
export const counts = [1,1,3,8,12,5]
export const makeSectors = counts => counts.map((count,i)=>{
  const unit=360/counts.reduce((a,b)=>a+b,0)
  const start=counts.slice(0,i).reduce((a,b)=>a+b,0)*unit
  return {start,end:start+count*unit,center:start+count*unit/2}
})
function shuffle(items) {
  for(let i=items.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1))
    ;[items[i],items[j]]=[items[j],items[i]]
  }
  return items
}
// 玩法相对权重：猜猜我是谁(2)、故事重现(5)出现频率高于其他可重复玩法；固定九宫格(4)与掰手腕(8)只出现一次。
const gameWeights = { 1: 1, 2: 1.6, 4: 1, 5: 1.6, 6: 1, 7: 1, 8: 1, 9: 1 }

// 只在确认选择时确定玩法。按加权进度均衡调度，避免同一玩法短期内反复扎堆。
export function selectGame(state,number,penguinMode,hasFilms=true){
  const played=state.done.map(n=>state.deck[n-1])
  const eligible=Object.keys(games).map(Number).filter(id=>
    !(penguinMode && [1,7].includes(id)) && (hasFilms || id!==6))
  const unseen=eligible.filter(id=>!played.includes(id))
  // 固定九宫格和掰手腕只安排一次，其他玩法可换题。
  const pool=unseen.length?unseen:eligible.filter(id=>![4,8].includes(id))
  // 当可重复池足够大（≥4种）时避开最近 2 次玩法，否则避开最近 1 次，防止后期同一游戏扎堆同时不破坏权重比例。
  const recent1=new Set([played.at(-1), state.lastDraw].filter(Boolean))
  const recent2=pool.length>=4?new Set([...played.slice(-2), state.lastDraw].filter(Boolean)):recent1
  const choices=pool.filter(id=>!recent2.has(id))
  const candidates=choices.length?choices:pool.filter(id=>!recent1.has(id))
  const finalPool=candidates.length?candidates:pool
  const count=id=>played.filter(x=>x===id).length
  // 按“已出现次数 / 权重”最低的候选优先，保证整体均匀且 2/5 比例更高
  const ratio=id=>count(id)/(gameWeights[id]||1)
  const min=Math.min(...finalPool.map(ratio))
  const id=shuffle(finalPool.filter(id=>Math.abs(ratio(id)-min)<1e-6))[0]
  const deck=state.deck.slice()
  deck[number-1]=id
  return {...state,deck,current:number,lastDraw:id}
}

// 在转盘出现前锁定本格，前八次只在剩余位置不足时调换未发出的名额。
export function enterWheel(state){
  if(state.stage!=='play'||!state.current)return state
  const {done,current}=state,awards=state.awards.slice()
  const missing=[2,3,4,5].filter(id=>!done.some(n=>awards[n-1]===id))
  if(done.length<8 && missing.length>=8-done.length && !missing.includes(awards[current-1])){
    const id=shuffle(missing)[0]
    const other=awards.indexOf(id)
    if(other>=0)[awards[current-1],awards[other]]=[awards[other],awards[current-1]]
  }
  return {...state,awards,stage:'wheel'}
}

export function drawBag(items){
  const pool=[...items]
  let remaining=[],last
  return ()=>{
    if(!remaining.length){
      remaining=shuffle([...pool])
      if(remaining.length>1 && remaining.at(-1)===last)remaining.unshift(remaining.pop())
    }
    last=remaining.pop()
    return last
  }
}

export function initial(old={}, hasFilms=true) {
  if(old.version===2 && old.deck.length===30)return old
  const pool=Object.keys(games).map(Number).filter(id=>hasFilms||id!==6)
  const base=old.version===2?old:{version:2,music:old.music??true,current:old.current??null,
    done:old.done??[],stage:'play',deck:[],awards:[]}
  const extra=counts.flatMap((count,i)=>Array(count-base.awards.filter(a=>a===i).length).fill(i))
  return {...base,deck:[...base.deck,...Array.from(extra,drawBag(pool))],
    awards:[...base.awards,...shuffle(extra)]}
}
