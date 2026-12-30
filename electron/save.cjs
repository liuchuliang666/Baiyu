const fs = require('node:fs')
const path = require('node:path')
const programIds = new Set(require('./programs.json').map(p=>p.id))

function valid(s) {
  if (s?.version===3) {
    const story = v => typeof v?.node==='string' && Number.isInteger(v.line) && v.line>=0 &&
      ['scene','stage','games'].includes(v.mode) && Number.isInteger(v.e) && v.e>=0 &&
      Array.isArray(v.seen) && Array.isArray(v.order) && Array.isArray(v.log) &&
      (v.mode!=='stage' || programIds.has(v.id))
    return Number.isInteger(s.active) && s.active>=-1 && s.active<6 &&
      Array.isArray(s.slots) && s.slots.length===6 && (s.active===-1 || !!s.slots[s.active]) &&
      Number.isFinite(s.settings?.speed) && Number.isFinite(s.settings?.volume) &&
      s.slots.every(slot=>slot===null || (slot?.party?.version===2 && valid(slot.party) &&
        Array.isArray(slot.played) && slot.played.every(id=>programIds.has(id)) &&
        story(slot.story) && Array.isArray(slot.marks) && slot.marks.length===6 &&
        slot.marks.every(m=>m===null || story(m?.story))))
  }
  const id = n => Number.isInteger(n) && n >= 1 && n <= (s.version===1?30:s.deck.length)
  if (s?.version===2) {
    const pools=s.deck?.length===30?[[1,1,3,8,12,5]]:[[1,1,2,7,9],[1,1,1,6,11]]
    if (!Array.isArray(s.deck) || ![20,30].includes(s.deck.length) || !s.deck.every(n=>[1,2,4,5,6,7,8,9].includes(n)) ||
        !Array.isArray(s.awards) || s.awards.length!==s.deck.length || !s.awards.every(Number.isInteger) ||
        !pools.some(pool=>pool.every((count,i)=>s.awards.filter(n=>n===i).length===count)) ||
        !['play','wheel','result'].includes(s.stage) || (!s.current && s.stage!=='play')) return false
  } else if(s?.version!==1) return false
  return Array.isArray(s.done) && s.done.every(id) &&
    (s.music === undefined || typeof s.music === 'boolean') &&
    new Set(s.done).size === s.done.length &&
    (s.current === null || (id(s.current) && !s.done.includes(s.current)))
}

function storage(directory) {
  const file = path.join(directory, 'party-save.json')
  return {
    read() {
      if (!fs.existsSync(file)) return { version: 1, current: null, done: [] }
      const value = JSON.parse(fs.readFileSync(file, 'utf8'))
      if (!valid(value)) throw Error('存档格式不正确')
      return value
    },
    write(value) {
      if (!valid(value)) throw Error('无效的游戏进度')
      fs.writeFileSync(file + '.tmp', JSON.stringify(value, null, 2))
      fs.renameSync(file + '.tmp', file)
    }
  }
}
module.exports = { storage }
