const { _electron } = require('playwright-core')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const folder = fs.mkdtempSync(path.join(require('node:os').tmpdir(),'class15-films-'))
delete process.env.ELECTRON_RUN_AS_NODE
async function run(){
  const { initial } = await import('../src/party.mjs')
  const save=initial()
  save.current=save.deck.indexOf(6)+1
  fs.cpSync('release/Class15',folder,{recursive:true,filter:f=>!f.endsWith('party-save.json')})
  require('../electron/save.cjs').storage(folder).write(save)
  const app=await _electron.launch({executablePath:path.join(folder,'十五班元旦联欢.exe'),args:[`--user-data-dir=${folder}/profile`]})
  try {
    const p=await app.firstWindow()
    p.setDefaultTimeout(9000)
    await p.getByText('继续游戏').click()
    const names=[
      '命运石之门','阿凡提的故事','天书奇谭','JOJO的奇妙冒险 星尘远征军','孤独摇滚',
      '咒术回战 第二季','Re:从零开始的异世界生活 第四季','中二病也要谈恋爱！',
      '你的名字','末日时在做什么？有没有空？可以来拯救吗？','鬼灭之刃'
    ]
    const extras={2:'巴依老爷',3:'小孩：蛋生，老人：袁公',6:'反转术式',11:'下弦之伍·累'}
    const seen=new Set()
    for(let i=0;i<names.length;i++){
      await p.getByText(i?'再来一次':'开始播放',{exact:true}).click()
      const video=p.locator('.film video')
      const id=await video.evaluate(v=>{v.playbackRate=8;return Number(v.src.split('/').pop().slice(0,2))})
      assert.equal(await p.locator('.film strong').count(),0)
      await p.getByText('揭晓答案').click()
      assert.equal(await p.locator('.film strong').innerText(),`《${names[id-1]}》`)
      if(extras[id]){
        await p.getByText('揭晓追问答案').click()
        assert.equal(await p.locator('.bonus em').innerText(),extras[id])
      }
      seen.add(id)
      console.log(id,names[id-1],'OK')
    }
    assert.equal(seen.size,names.length)
  } finally {await app.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>fs.rmSync(folder,{recursive:true,maxRetries:4}))
