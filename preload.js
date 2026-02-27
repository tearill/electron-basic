const { contextBridge, ipcRenderer } = require('electron');

// 暴露一个方法给渲染进程调用，会被挂载到 window 对象上
contextBridge.exposeInMainWorld('versions', {
    node: process.versions.node,
    chrome: process.versions.chrome,
});

// 获取方式
// window.versions.node
// window.versions.chrome

contextBridge.exposeInMainWorld('electron', {
    // 单向通信
    setTitle: (title) => ipcRenderer.send('set-title', title),
    // 双向通信
    writeFile: (content) => ipcRenderer.invoke('write-file', content),
    onUpdateCounter: (callback) => ipcRenderer.on('update-counter', callback),
});