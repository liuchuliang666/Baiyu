import {preview} from 'vite'
import {chromium} from 'playwright-core'
import assert from 'node:assert/strict'
import {library,newSlot} from '../src/story/flow.mjs'
import {script} from '../src/story/script.js'

const server=await preview({base:'/party/',build:{outDir:'release/web'},preview:{host:'127.0.0.1',port:0}})
let browser
try{
  browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge'})
  const url=`http://127.0.0.1:${server.httpServer.address().port}/party/`
  for(const [width,height] of [[320,568],[390,844],[844,390],[768,1024],[1024,768],[1366,768]]){
    const p=await browser.newPage({viewport:{width,height},isMobile:true,hasTouch:true,reducedMotion:'reduce'})
    const errors=[]
    p.on('pageerror',e=>errors.push(e.message))
    p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
    p.setDefaultTimeout(6500)
    await p.goto(url)
    const tap=selector=>p.locator(selector).tap()
    const check=async selector=>{
      await p.waitForSelector(selector)
      const bad=await p.locator(selector).evaluateAll(els=>els.filter(e=>{
        const r=e.getBoundingClientRect()
        return r.left< -1 || r.right>innerWidth+1 || r.width===0
      }).map(e=>e.textContent.slice(0,20)))
      assert.deepEqual(bad,[],`${width} ${selector}: ${bad}`)
    }
    await check('.opening nav button:not(:disabled)')
    await tap('[data-action=settings]');await tap('.desk .bar button')
    await tap('[data-action=games]');await check('.tile');assert.equal(await p.locator('.tile').count(),30)
    await tap('.tile:last-child');await p.getByText('选它！').tap();await check('.game')
    await p.getByText('完成，去转盘').tap();await check('.rim');await p.getByText('开始转动').tap()
    await p.getByText('完成并返回').tap();await p.getByText('返回首页').tap();await p.reload()
    await tap('[data-action=games]');await p.waitForSelector('.tile:disabled')
    const db=library(null),s=newSlot();db.active=0;db.slots[0]=s;db.settings.speed=0
    for(const node of ['interaction1','group1','stage']){
      if(node==='stage')Object.assign(s.story,{mode:'stage',id:'03',step:0,caption:0})
      else Object.assign(s.story,{node,line:script[node].length-1})
      await p.evaluate(db=>localStorage.setItem('class15',JSON.stringify(db)),db);await p.reload();await tap('[data-action=resume]')
      if(node==='stage'){await check('.controls button:not(:disabled)');await tap('.ready');await p.getByText('下一句',{exact:true}).tap()}
      else {await check('.vn-choices button');await p.locator('.vn-choices button').first().tap()}
    }
    assert.deepEqual(errors,[]);console.log(width,height,'OK');await p.close()
  }
}finally{await browser?.close();server.httpServer.close()}
