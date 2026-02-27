// 整个 App/程序的 主进程
const { app, BrowserWindow, ipcMain } = require('electron');
const remote = require('@electron/remote/main');
const path = require('path');
const fs = require('fs');

// bridge，允许在渲染进程中直接使用主进程的属性和方法
remote.initialize();
function createWindow() {
    const win = new BrowserWindow({
        width: 850,
        height: 600,
        webPreferences: {
            // 添加 preload 脚本
            preload: path.resolve(__dirname, 'preload.js'),
            // 集成 Node 环境，打破沙盒环境
            nodeIntegration: true
        }
    });
    win.loadFile('index.html');
    win.webContents.openDevTools();
    return win;
}

function createAnotherWindow(parent) {
    const win = new BrowserWindow({
        width: 600,
        height: 300,
        // 父窗口
        parent,
    });
    win.loadFile('second.html');
}

function handleSetTitle(event, title) {
    console.log('event: ', event);

    // 获取触发事件的窗口
    const webContents = event.sender;
    const win = BrowserWindow.fromWebContents(webContents);
    win.setTitle(title);
}

async function handleWriteFile(event, content) {
    console.log('content: ', content);
    // 写入文件 + 返回结果
    await fs.promises.writeFile('test.txt', content);
    // 返回文件大小
    const stats = await fs.promises.stat('test.txt');
    return stats.size;
}

app.on('ready', () => {
    // const parent = createWindow();
    // createAnotherWindow(parent);
    console.log('app ready');

    // 监听 ipc 事件
    ipcMain.on('set-title', handleSetTitle);

    // 处理 write-file 事件(双向通信)
    ipcMain.handle('write-file', handleWriteFile);

    // ipc 通信：主进程 => 渲染进程
    let count = 1;
    const win = createWindow();
    // 激活 remote 模块，允许在渲染进程中直接使用主进程的属性和方法
    remote.enable(win.webContents);
    // 等渲染进程加载完成后再发送，避免首次消息在监听注册前丢失
    win.webContents.once('did-finish-load', () => {
        win.webContents.send('update-counter', count);
        // setInterval(() => {
        //     count += 3;

        //     // 向渲染进程发送事件
        //     win.webContents.send('update-counter', count);
        // }, 3000);
    });
});
