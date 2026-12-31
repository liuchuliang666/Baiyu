const test=require('node:test')
const assert=require('node:assert/strict')
const flow=import('../src/story/flow.mjs')
const dialogue=import('../src/story/script.js')

test('两组各四场，穷举组内顺序；每两场互动，任何节目单都能离场',async()=>{
  const {newSlot,menu,route,finishShow,restore}=await flow
  const {script}=await dialogue
  const groups=[['01','07','02','08'],['05','06','03','04']]
  let paths=0
  function visit(slot){
    const k=slot.played.length
    if(k===8){assert.equal(slot.story.node,'finale');assert.equal(slot.story.seen.length,3);paths++;return}
    const {group,items}=menu(slot)
    assert.equal(group,k<4?1:2)
    assert.equal(slot.story.node,'group'+group)
    if(group===2){
      assert.equal(slot.story.line,k===4?0:script.group2.length-1)
      assert.equal(restore(slot,slot.story).story.line,slot.story.line)
    }
    assert.deepEqual(items.map(p=>p.id),groups[group-1].filter(id=>!slot.played.includes(id)))
    assert.equal(route(slot,items.length).story.node,'quiet')
    items.forEach(({id},i)=>{
      let s=route(slot,i)
      assert.equal(s.story.node,'before'+id);assert.ok(script[s.story.node]?.length)
      s=route(s)
      assert.equal(s.story.mode,'stage');assert.equal(s.story.id,id)
      const mark=s.story
      s=finishShow(s,id)
      assert.equal(s.story.node,'after'+id);assert.ok(script[s.story.node]?.length)
      assert.equal(restore(s,mark).story.mode,'scene')
      assert.equal(s.story.e,slot.story.e)
      s=route(s)
      if([2,4,6].includes(k+1)){
        const n=(k+1)/2
        assert.equal(s.story.node,'interaction'+n)
        s=route(route(s,0))
        assert.equal(s.story.mode,'games');assert.equal(s.story.node,'back'+n)
        assert.equal(s.party,slot.party)
        s.story.mode='scene';s=route(s)
      }
      visit(s)
    })
  }
  visit(route(newSlot()))
  assert.equal(paths,576)
})

test('开场、演出、回忆和结局均使用对应 CG，所有场景文件存在',async()=>{
  const {script}=await dialogue
  const {backdropFor}=await import('../src/story/scenes.mjs')
  const frames=new Set()
  for(const [node,lines] of Object.entries(script)){
    lines.forEach((_,line)=>frames.add(backdropFor({node,line})))
  }
  for(const name of frames)if(name!=='black')assert.ok(require('node:fs').existsSync(`src/art/${name}.webp`),name)
  for(const id of [1917,1918,1920,1921,1922,1923,1924,1925,1926,1927])assert.ok(frames.has(String(id)),String(id))
  assert.equal(backdropFor({node:'intro',line:0}),'black')
  assert.equal(backdropFor({node:'intro',line:2}),'black')
  assert.equal(backdropFor({node:'intro',line:3}),'1927')
  assert.equal(backdropFor({node:'recall',line:0}),'black')
  assert.equal(backdropFor({node:'recall',line:2}),'black')
  assert.equal(backdropFor({node:'recall',line:3}),'1921')
  for(const [node,image] of [['bad','1926'],['normal','1922']]){
    const system=script[node].findIndex(([speaker])=>speaker==='系统')
    assert.equal(backdropFor({node,line:system-1}),image)
  }
  assert.equal(backdropFor({node:'good',line:script.good.findIndex(([,t])=>t.includes('袖口'))}),'1924')
  assert.equal(backdropFor({node:'quiet',line:script.quiet.length-1}),'1923')
})

test('五题全部 243 种答案按三档累计值判定，只有坏结局轮回重答',async()=>{
  const {newSlot,route,programs,outcome}=await flow
  const {script,choices,points}=await dialogue
  const expected=e=>e>=7?'good':e>=4?'normal':'bad'
  for(const node of ['normal','quiet','good']){
    const s=newSlot();s.story.node=node;assert.equal(route(s),s)
  }
  for(const startNode of ['bad']){
    const slot=newSlot();slot.played=Object.keys(programs);slot.story.node=startNode
    slot.story.e=5;slot.story.answers={interaction1:1}
    const recall=route(slot)
    assert.equal(recall.story.node,'recall')
    assert.equal(recall.story.e,0);assert.equal(recall.story.loop,1)
    let paths=0
    function visit(s,total,depth){
      const {node,mode,e}=s.story
      assert.equal(s.party,slot.party);assert.equal(s.played,slot.played)
      assert.equal(mode,'scene');assert.ok(script[node]?.length,node);assert.equal(e,total)
      if(['good','normal','bad'].includes(node)){
        assert.equal(depth,5);assert.equal(node,expected(total));paths++;return
      }
      if(!choices[node])return visit(route(s),total,depth)
      assert.deepEqual([...points[node]].sort(),[0,1,2])
      choices[node].forEach((_,i)=>visit(route(s,i),total+points[node][i],depth+1))
    }
    visit(recall,0,0);assert.equal(paths,243)
  }
  for(let e=0;e<=10;e++)assert.equal(outcome(e),expected(e))
})

test('旧存档混合演出顺序按未完成组恢复，重新回答不叠分',async()=>{
  const {library,newSlot,route,menu,goto}=await flow
  const db=library(null),slot=newSlot()
  db.active=0;db.slots[0]=slot;slot.played=['01','02','03']
  delete slot.story.answers
  Object.assign(slot.story,{node:'group2',line:5,e:6,seen:['show01','back1']})
  slot.marks[0]={story:structuredClone(slot.story)}
  const restored=library(db).slots[0]
  assert.deepEqual(menu(restored).items.map(p=>p.id),['07','08'])
  assert.equal(restored.story.node,'interaction1');assert.equal(restored.story.e,0)
  assert.equal(restored.marks[0].story.line,0)
  const a=route(restored,1);assert.equal(a.story.e,2)
  assert.equal(route({...a,story:goto(a.story,'interaction1')},0).story.e,1)
})
