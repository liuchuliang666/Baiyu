const { contextBridge, ipcRenderer } = require('electron')
contextBridge.exposeInMainWorld('party', {
  read: () => ipcRenderer.invoke('progress:read'),
  write: state => ipcRenderer.invoke('progress:write', state)
})
