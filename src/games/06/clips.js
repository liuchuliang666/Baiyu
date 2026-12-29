const files = import.meta.glob('../../../prompts/interesting games/06/*.{mp4,webm,MP4,WEBM}', { eager:true, query:'?url', import:'default' })
const answers = {
  '01': {answer:'命运石之门'},
  '02': {answer:'阿凡提的故事', question:'卖树荫的男子是谁？', extra:'巴依老爷'},
  '03': {answer:'天书奇谭', question:'小孩和老人分别叫什么？', extra:'小孩：蛋生，老人：袁公'},
  '04': {answer:'JOJO的奇妙冒险 星尘远征军'},
  '05': {answer:'孤独摇滚'}
}
export default Object.entries(files).map(([path,url])=>{
  const id=path.split('/').pop().replace(/\.[^.]+$/,'')
  return {url,answer:id,...answers[id]}
})
