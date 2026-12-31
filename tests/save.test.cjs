const test = require('node:test')
const assert = require('node:assert/strict')
const { storage } = require('../electron/save.cjs')
const fs = require('node:fs')
const path = require('node:path')
const os = require('node:os')

test('按实际选择顺序覆盖玩法，企鹅模式排除目录 01 和 07，奖品不变',async()=>{
  const {initial,selectGame,drawBag}=await import('../src/party.mjs')
  for(const penguin of [false,true])for(const films of [false,true]){
    const ids=[1,2,4,5,6,7,8,9].filter(id=>(films||id!==6)&&(!penguin||![1,7].includes(id)))
    let s=initial({},films)
    const awards=[...s.awards],seen=[]
    for(let i=0;i<30;i++){
      const number=i*7%30+1
      s=selectGame(s,number,penguin,films)
      const id=s.deck[number-1]
      assert.ok(ids.includes(id))
      assert.notEqual(id,seen.at(-1))
      if(i>=2 && ids.filter(x=>![4,8].includes(x)).length>=4)assert.notEqual(id,seen.at(-2))
      if(i<ids.length||[4,8].includes(id))assert.ok(!seen.includes(id))
      seen.push(id)
      s={...s,current:null,done:[...s.done,number]}
    }
    // 30 次游玩后，猜猜我是谁(2)和故事重现(5)次数高于常规可重复玩法，且整体均匀无失衡
    const freq=Object.fromEntries(ids.map(id=>[id,seen.filter(x=>x===id).length]))
    const regulars=ids.filter(id=>![2,5,4,8].includes(id))
    for(const hi of [2,5])for(const reg of regulars)assert.ok(freq[hi]>freq[reg],`expected ${hi}(${freq[hi]}) > ${reg}(${freq[reg]})`)
    assert.deepEqual(s.awards,awards)
  }
  const draw=drawBag(Array(5).keys()),items=Array.from({length:15},draw)
  for(let i=0;i<15;i+=5)assert.equal(new Set(items.slice(i,i+5)).size,5)
  assert.ok(items.every((v,i)=>v!==items[i-1]))
})

test('新节目舞台和已演队列可保存恢复',async t=>{
  const {library,newSlot,finishShow}=await import('../src/story/flow.mjs')
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'class15-'))
  t.after(()=>fs.rmSync(dir,{recursive:true}))
  const store=storage(dir),db=library(null)
  db.active=0
  db.slots[0]=newSlot()
  for(const id of ['04','05','06','07','08']){
    Object.assign(db.slots[0].story,{mode:'stage',id})
    store.write(db)
    db.slots[0]=finishShow(store.read().slots[0],id)
  }
  store.write(db)
  assert.deepEqual(store.read().slots[0].played,['04','05','06','07','08'])
  db.slots[0].played.push('99')
  assert.throws(()=>store.write(db))
})

test('前八次按实际顺序集齐四等，已抽结果不变',async()=>{
  const {initial,enterWheel,counts}=await import('../src/party.mjs')
  for(let run=0;run<100;run++){
    let s=initial(),seen=[]
    const order=s.awards.map((_,i)=>i+1).sort((a,b)=>s.awards[b-1]-s.awards[a-1])
    for(const current of order){
      s=enterWheel({...s,current})
      assert.deepEqual(s.done.map(n=>s.awards[n-1]),seen)
      assert.deepEqual(enterWheel(s),s)
      seen.push(s.awards[current-1])
      if(seen.length===8)assert.ok([2,3,4,5].every(id=>seen.includes(id)))
      s={...s,current:null,stage:'play',done:[...s.done,current]}
    }
    assert.deepEqual(counts.map((_,i)=>seen.filter(a=>a===i).length),counts)
  }
})

test('30 框固定奖池，读档不重抽，拒绝重复特别奖', async t=>{
  const { initial }=await import('../src/party.mjs')
  const dir=fs.mkdtempSync(path.join(os.tmpdir(),'class15-'))
  t.after(()=>fs.rmSync(dir,{recursive:true}))
  const store=storage(dir), s=initial()
  assert.equal(new Set(s.deck).size,8)
  const decks=Array.from({length:100},()=>initial({},false).deck)
  assert.ok(decks.every(deck=>deck.length===30 && !deck.includes(6)))
  for(let i=0;i<30;i++) assert.ok(new Set(decks.map(deck=>deck[i])).size>1)
  assert.deepEqual([0,1,2,3,4,5].map(id=>s.awards.filter(a=>a===id).length),[1,1,3,8,12,5])
  for(const pool of [[1,1,1,6,11],[1,1,2,7,9]]){
    const old={...s,deck:s.deck.slice(0,20),awards:pool.flatMap((n,i)=>Array(n).fill(i))}
    store.write(old)
    const expanded=initial(store.read())
    assert.deepEqual(expanded.awards.slice(0,20),old.awards)
    store.write(expanded)
  }
  store.write(s)
  assert.deepEqual(initial(store.read()),s)
  assert.throws(()=>store.write({...s,awards:s.awards.map(a=>a===1?0:a)}))
  assert.throws(()=>store.write({...s,current:31}))
})

test('恢复当前页和已完成编号，拒绝无效存档', t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'class15-'))
  t.after(() => fs.rmSync(dir, {recursive:true}))
  const store = storage(dir)
  assert.deepEqual(store.read(), {version:1, current:null, done:[]})
  const progress = {version:1, done:[1,5], current:30}
  store.write(progress)
  for (const current of [0,31,1,'7']) assert.throws(() => store.write({...progress,current}))
  assert.deepEqual(storage(dir).read(), progress)
  store.write({...progress,music:false})
  assert.throws(() => store.write({...progress,music:'false'}))
  assert.equal(storage(dir).read().music,false)
  store.write({...progress,current:null,done:[1,5,30]})
  assert.deepEqual(storage(dir).read().done,[1,5,30])
  fs.writeFileSync(path.join(dir,'party-save.json'), '!!!')
  assert.throws(() => store.read())
})
