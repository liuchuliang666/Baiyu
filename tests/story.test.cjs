const test=require('node:test')
const assert=require('node:assert/strict')
test('六种演出顺序、互动回流、三个终选和跨演出书签',async()=>{
  const {newSlot,route,finishShow,restore,outcome}=await import('../src/story/flow.mjs')
  const {script}=await import('../src/story/script.js')
  for(const first of [0,1,2])for(const second of [0,1])for(const final of [0,1,2]){
    let slot=newSlot(),games=0,mark
    for(let count=0;count<40;count++){
      const s=slot.story
      assert.ok(script[s.node]?.length,s.node)
      if(s.node==='good'||s.node==='bad')break
      if(s.mode==='stage'){
        mark??=s
        slot=finishShow(slot,s.id)
      }else if(s.mode==='games'){
        games++;slot.story={...s,mode:'scene'}
      }else slot=route(slot,({group1:first,group2:slot.played.length===1?second:0,finalChoice:final})[s.node]??first)
    }
    assert.equal(slot.story.node,final===1?'bad':'good')
    assert.equal(games,2)
    assert.equal(slot.played.length,3)
    assert.equal(restore(slot,mark).story.mode,'scene')
    assert.equal(restore(slot,mark).party,slot.party)
  }
  assert.equal(outcome(2,0),'bad');assert.equal(outcome(3,2),'good')
})
