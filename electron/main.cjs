const { app, BrowserWindow, ipcMain, dialog } = require('electron')
const path = require('node:path')
const { storage } = require('./save.cjs')
const directory = app.isPackaged ? path.dirname(process.execPath) : app.getAppPath()
const store = storage(directory)

if (!app.requestSingleInstanceLock()) app.quit()
else app.whenReady().then(() => {
  try {
    store.write(store.read())
  } catch (error) {
    dialog.showErrorBox('无法打开存档', `请检查安装目录的写入权限及 party-save.json 格式。\n${directory}\n${error.message}`)
    app.quit()
    return
  }
  const win = new BrowserWindow({
    width: 1440, height: 900, minWidth: 900, minHeight: 600,
    autoHideMenuBar: true, backgroundColor: '#fff9e9',
    webPreferences: { preload: path.join(__dirname, 'preload.cjs'), sandbox: true, contextIsolation: true }
  })
  win.removeMenu()
  win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }))
  win.webContents.on('will-navigate', e => e.preventDefault())
  app.on('second-instance', () => { win.restore(); win.focus() })
  ipcMain.handle('progress:read', () => store.read())
  ipcMain.handle('progress:write', (_, value) => store.write(value))
  win.maximize()
  win.loadFile(path.join(app.getAppPath(), 'dist/index.html'))
})
