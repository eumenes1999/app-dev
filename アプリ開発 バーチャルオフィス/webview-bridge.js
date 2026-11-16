// Webview内では app.js の fetch('status.json') を拡張本体への問い合わせに置き換える。
// ブラウザ版では読み込まれず、app.js はどちらでも同じコードで動く。
(() => {
  const vscode = acquireVsCodeApi();
  const pending = new Map();
  let nextId = 0;

  window.addEventListener('message', ({ data }) => {
    if (data.type !== 'status' || !pending.has(data.id)) return;
    const resolve = pending.get(data.id);
    pending.delete(data.id);
    resolve({
      ok: data.text !== null,
      status: data.text !== null ? 200 : 404,
      json: async () => JSON.parse(data.text),
    });
  });

  window.fetch = (url) => new Promise((resolve) => {
    nextId += 1;
    pending.set(nextId, resolve);
    vscode.postMessage({ type: 'readStatus', id: nextId, file: String(url) });
  });
})();
