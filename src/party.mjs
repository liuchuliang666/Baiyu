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
// 只在确认选择时确定玩法。完成记录按实际游玩顺序统计。
export function selectGame(state,number,penguinMode,hasFilms=true){
  const played=state.done.map(n=>state.deck[n-1])
  const eligible=Object.keys(games).map(Number).filter(id=>
    !(penguinMode && [1,7].includes(id)) && (hasFilms || id!==6))
  const unseen=eligible.filter(id=>!played.includes(id))
  // 固定九宫格和掰手腕只安排一次，其他玩法可换题。
  const pool=unseen.length?unseen:eligible.filter(id=>![4,8].includes(id))
  const different=pool.filter(id=>id!==played.at(-1) && id!==state.lastDraw)
  const choices=different.length?different:pool
  const count=id=>played.filter(x=>x===id).length
  const min=Math.min(...choices.map(count))
  const id=shuffle(choices.filter(id=>count(id)===min))[0]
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
