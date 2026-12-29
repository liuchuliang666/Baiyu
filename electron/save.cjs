const fs = require('node:fs')
const path = require('node:path')

function valid(s) {
  const id = n => Number.isInteger(n) && n >= 1 && n <= (s.version===1?30:20)
  if (s?.version===2) {
    if (!Array.isArray(s.deck) || s.deck.length!==20 || !s.deck.every(n=>[1,2,4,5,6,7,8,9].includes(n)) ||
        !Array.isArray(s.awards) || s.awards.length!==20 || !s.awards.every(Number.isInteger) ||
        ![[1,1,2,7,9],[1,1,1,6,11]].some(pool=>pool.every((count,i)=>s.awards.filter(n=>n===i).length===count)) ||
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
