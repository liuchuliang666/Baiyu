const fs = require('node:fs')
const path = require('node:path')
const { execFileSync } = require('node:child_process')
const { version } = require('../package.json')
if (process.platform !== 'win32' || process.arch !== 'x64') throw Error('请使用 Windows x64 和 x64 版 Node.js')
const release = path.resolve(__dirname, '../release')
fs.mkdirSync(release, { recursive: true })
const installer = process.argv.includes('--installer')
const out = installer ? fs.mkdtempSync(path.join(release, 'stage-')) : path.join(release, 'Class15')
try {
  const app = path.join(out, 'resources/app')
  fs.cpSync(path.dirname(require('electron')), out, { recursive: true, filter: p => path.basename(p) !== 'default_app.asar' })
  fs.renameSync(path.join(out, 'electron.exe'), path.join(out, '十五班元旦联欢.exe'))
  fs.mkdirSync(app, { recursive: true })
  for (const name of ['package.json', 'electron', 'dist']) fs.cpSync(name, path.join(app, name), { recursive: true })
  if (installer) {
    const compiler = process.env.ISCC || 'ISCC.exe'
    execFileSync(compiler, ['/Q', `/DSourceRoot=${out}`, `/DAppVersion=${version}`, `/O${release}`, path.join(__dirname, 'setup.iss')], { stdio: 'inherit' })
    console.log(path.join(release, `Class15-Setup-${version}-x64.exe`))
  } else console.log(out)
} finally {
  if (installer && path.dirname(out) === release && path.basename(out).startsWith('stage-')) {
    fs.rmSync(out, { recursive: true, maxRetries: 3 })
  }
}
