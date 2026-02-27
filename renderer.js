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
    info.textContent = `File size: ${size} bytes`;
});

// ipc 通信：渲染进程 => 主进程
window.electron.onUpdateCounter((event, count) => {
    counter.textContent = `Counter: ${count}`;
});
