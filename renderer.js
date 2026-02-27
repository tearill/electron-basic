const fs = window.require('fs');
// console.log('---window.fs', fs);
// 通过 remote 模块引用只能在主进程中使用的 dialog
// docs: https://www.electronjs.org/zh/docs/latest/api/dialog
const { dialog } = window.require('@electron/remote');

const info = document.querySelector('#info');
const counter = document.querySelector('#counter');
// info.textContent = `Node: v${window.versions.node}, Chrome: v${window.versions.chrome}`;

// 单向通信：send + on
const btn = document.querySelector('#btn');
const titleInput = document.querySelector('#title');
btn.addEventListener('click', () => {
    const title = titleInput.value;

    // 通过 ipc 通信进行传递
    window.electron.setTitle(title);

    // 打开文件选择器
    dialog.showOpenDialog({
        properties: ['openFile', 'multiSelections'],
    });
});

// 双向通信：invoke + handle
const btn2 = document.querySelector('#btn2');
const contentInput = document.querySelector('#content');
btn2.addEventListener('click', async () => {
    const content = contentInput.value;

    // 通过 ipc 通信进行传递
    // 派发事件，双向通信返回的是一个 Promise
    const size = await window.electron.writeFile(content);
    console.log('size: ', size);
    // 显示文件大小
    info.innerHTML = `File size: ${size} bytes`;
    // 直接读取文件内容(集成了 node 环境之后可以直接使用 fs 模块)
    // const fileContent = await window.electron.readFile('test.txt', { encoding: 'utf-8' });
    const fileContent = await fs.promises.readFile('test.txt', { encoding: 'utf-8' });
    // console.log('fileContent: ', fileContent.toString());
    info.innerHTML += `<br>File content: ${fileContent.toString()}`;
});

// ipc 通信：渲染进程 => 主进程
window.electron.onUpdateCounter((event, count) => {
    counter.textContent = `Counter: ${count}`;
});

