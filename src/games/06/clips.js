const files = import.meta.glob('../../../prompts/interesting games/06/*.{mp4,webm,MP4,WEBM}', { eager:true, query:'?url', import:'default' })
const answers = {
  '01': {answer:'命运石之门'},
  '02': {answer:'阿凡提的故事', question:'卖树荫的男子是谁？', extra:'巴依老爷'},
  '03': {answer:'天书奇谭', question:'小孩和老人分别叫什么？', extra:'小孩：蛋生，老人：袁公'},
  '04': {answer:'JOJO的奇妙冒险 星尘远征军'},
  '05': {answer:'孤独摇滚'},
  '06': {answer:'咒术回战 第二季', question:'咒术的核心是什么？', extra:'反转术式'},
  '07': {answer:'Re:从零开始的异世界生活 第四季'},
  '08': {answer:'中二病也要谈恋爱！'},
  '09': {answer:'你的名字'},
  '10': {answer:'末日时在做什么？有没有空？可以来拯救吗？'},
  '11': {answer:'鬼灭之刃', question:'主角炭治郎在与谁作战？', extra:'下弦之伍·累'}
}
export default Object.entries(files).map(([path,url])=>{
  const id=path.split('/').pop().replace(/\.[^.]+$/,'')
  return {url,answer:id,...answers[id]}
})
