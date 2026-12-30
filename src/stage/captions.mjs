// 剧本中的括号是表演提示，不是朗读内容。长句按标点分屏。
export function parseCaptions(source){
  const scenes={}
  let scene
  for(const raw of source.split(/\r?\n/)){
    const line=raw.trim().replace(/（[^）]*）/g,'').trim()
    const heading=line.match(/^### (\d+-\d+) /)
    if(heading){scene=scenes[heading[1]]=[];continue}
    if(!scene)continue
    const match=line.match(/^([\p{Script=Han}]+(?:OS)?)：(.+)$/u)
    const speaker=match?.[1]??'旁白'
    let text=match?.[2]??(line.startsWith('△')?line.slice(1).trim():'')
    while(text){
      let end=text.length
      if(end>32){
        const head=text.slice(0,32)
        end=Math.max(head.lastIndexOf('。'),head.lastIndexOf('！'),head.lastIndexOf('？'))+1
        if(end<12)end=Math.max(end,head.lastIndexOf('，')+1,head.lastIndexOf('；')+1)||32
      }
      scene.push({speaker,text:text.slice(0,end)})
      text=text.slice(end)
    }
  }
  return scenes
}
