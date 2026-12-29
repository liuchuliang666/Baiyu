export const games = {
  1:['我学你猜','模仿老师们小游戏，船新版本，来了！'],
  2:['猜猜我是谁','看给出的图片，这可能是谁呢？'],
  4:['模仿表情包 2.0','来模仿一下吧！'],
  5:['回忆故事','观看《好的故事》片段，接下来的情节你记得吗？'],
  6:['猜片名','你知道下面的片段出自哪里吗？'],
  7:['名“篇”名句默写','补充下面句子的空缺内容（本题共3小题，6分）'],
  8:['掰手腕大赛','抽中者需要作为擂主，迎接同学们的挑战！'],
  9:['表情包 3.0','模仿下面的表情包']
}
export const prizes = ['特别奖','超级奖','一等奖','二等奖','三等奖']
export const counts = [1,1,2,7,9]
export const makeSectors = counts => counts.map((count,i)=>{
  const start=counts.slice(0,i).reduce((a,b)=>a+b,0)*18
  return {start,end:start+count*18,center:start+count*9}
})
function shuffle(items) {
  for(let i=items.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1))
    ;[items[i],items[j]]=[items[j],items[i]]
  }
  return items
}
export function initial(old={}, hasFilms=true) {
  if(old.version===2) return old
  return {version:2, music:old.music??true, current:old.current<=20?old.current??null:null,
    done:old.done?.filter(n=>n<=20)??[], stage:'play',
    deck:shuffle([1,1,1,1,2,2,2,4,5,5,5,5,...(hasFilms?[6,6,6]:[1,5,9]),7,8,9,9,9]),
    awards:shuffle(counts.flatMap((count,i)=>Array(count).fill(i)))}
}
