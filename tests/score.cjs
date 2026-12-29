const {chromium}=require('playwright-core')
const assert=require('node:assert/strict')
const {pathToFileURL}=require('node:url')
async function run(){
  const {library,newSlot}=await import('../src/story/flow.mjs')
  const browser=await chromium.launch({channel:'msedge',args:['--autoplay-policy=no-user-gesture-required']})
  try{
    const page=await browser.newPage()
    page.setDefaultTimeout(4000)
    await page.addInitScript(()=>{
      const connect=AudioNode.prototype.connect
      AudioNode.prototype.connect=function(dest,...args){
        if(dest===this.context.destination){
          const meter=this.context.createAnalyser()
          connect.call(this,meter)
          window.peak=()=>{
            const a=new Float32Array(meter.fftSize)
            meter.getFloatTimeDomainData(a)
            return Math.max(...a.map(Math.abs))
          }
        }
        return connect.call(this,dest,...args)
      }
    })
    await page.goto(pathToFileURL('dist/index.html').href)
    const db=library();db.active=0;db.slots[0]=newSlot()
    for(const node of ['intro','after01','back1','back2','good','bad']){
      db.slots[0].story.node=node
      db.slots[0].story.mode=node.startsWith('back')?'games':'scene'
      await page.evaluate(v=>localStorage.setItem('class15',JSON.stringify(v)),db)
      await page.reload();await page.click('[data-action=resume]')
      await page.waitForSelector(node.startsWith('back')?'.tile':'.vn-scene')
      if(node!=='bad')await page.waitForTimeout(950)
      await page.waitForFunction(()=>window.peak?.()>.001)
      assert.equal(await page.locator('audio').evaluateAll(a=>a.some(el=>!el.paused)),false)
      if(node==='bad'){
        await page.waitForTimeout(1650)
        assert.equal(await page.evaluate(()=>window.peak()),0)
      }
      console.log(node,'OK')
    }
  }finally{await browser.close()}
}
run().catch(e=>{console.error(e);process.exitCode=1})
