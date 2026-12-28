const { _electron } = require('playwright-core')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const temp = path.resolve(require('node:os').tmpdir())
const folder = fs.mkdtempSync(path.join(temp,'class15-smoke-'))
const exe = path.join(folder,'十五班元旦联欢.exe')
delete process.env.ELECTRON_RUN_AS_NODE
let app
async function launch() {
  app = await _electron.launch({executablePath:exe, args:[`--user-data-dir=${folder}/profile`], timeout:12000})
  const p = await app.firstWindow()
  p.setDefaultTimeout(4000)
  await p.waitForSelector('.opening')
  return p
}
async function run() {
  fs.cpSync('release/Class15',folder,{recursive:true,filter:f=>!f.endsWith('party-save.json')})
  let p = await launch()
  await p.getByText('开始游戏').click()
  assert.equal(await p.locator('.tile').count(),30)
  for (const [width,height] of [[1366,768],[1920,1080],[1024,768]]) {
    await p.setViewportSize({width,height})
    const layout = await p.evaluate(()=>[document.body.scrollWidth,document.body.scrollHeight, document.querySelector('.tile:last-child').getBoundingClientRect().bottom])
    console.log(width,height,layout)
    assert.ok(layout[0]<=width && layout[1]<=height && layout[2]<=height)
  }
  await p.locator('.tile').first().click()
  await p.getByText('再想想').click()
  await p.locator('.tile').last().click()
  await p.waitForTimeout(520)
  console.log(await p.locator('.hero img').evaluate(el=>getComputedStyle(el).animationName))
  await p.getByText('选它！').click()
  await p.waitForSelector('.empty')
  assert.equal(JSON.parse(fs.readFileSync(path.join(folder,'party-save.json'))).current,30)
  await app.close()
  p = await launch()
  await p.getByText('继续游戏').click()
  assert.match(await p.locator('.game h2').innerText(),/30/)
  await p.getByText('完成并返回').click()
  await p.waitForSelector('.tile:disabled')
  await p.getByRole('button',{name:'重新开始'}).click()
  await p.getByText('确认清空').click()
  await p.waitForSelector('dialog',{state:'hidden'})
  assert.equal(await p.locator('.tile:enabled').count(),30)
  console.log('desktop OK')
}
run().catch(e=>{console.error(e);process.exitCode=1}).finally(async()=>{
  await app?.close()
  if(path.dirname(folder)===temp && path.basename(folder).startsWith('class15-smoke-')) fs.rmSync(folder,{recursive:true,maxRetries:4})
})
