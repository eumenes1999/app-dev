// Cursor / VS Code 拡張の本体。ブラウザ版の index.html をそのままWebviewに読み込む。
const { execFile } = require('child_process');
const fs = require('fs/promises');
const os = require('os');
const path = require('path');
const vscode = require('vscode');

const APP_FOLDER = 'アプリ開発 バーチャルオフィス';
const SHARED_DIR = path.join(os.homedir(), '.sv2-office');
const COLLECT_MS = 60000;
const COLLECT_TIMEOUT_MS = 180000;

let panel;
let workspaceStatus;
let collecting = false;

async function searchWorkspace() {
  for (const folder of vscode.workspace.workspaceFolders || []) {
    if (path.basename(folder.uri.fsPath) === APP_FOLDER) {
      return path.join(folder.uri.fsPath, 'status.json');
    }
  }
  const found = await vscode.workspace.findFiles(`**/${APP_FOLDER}/status.json`, '**/node_modules/**', 1);
  return found[0]?.fsPath ?? null;
}

async function resolveStatusFile(extensionPath) {
  const configured = vscode.workspace.getConfiguration('sv2Dashboard').get('statusFile', '').trim();
  if (configured) return configured;
  const shared = path.join(SHARED_DIR, 'status.json');
  if (await fs.access(shared).then(() => true, () => false)) return shared;
  if (workspaceStatus === undefined) workspaceStatus = await searchWorkspace();
  return workspaceStatus || path.join(extensionPath, 'status.json');
}

async function renderHtml(webview, extensionUri) {
  const html = await fs.readFile(path.join(extensionUri.fsPath, 'index.html'), 'utf8');
  const base = webview.asWebviewUri(extensionUri);
  const csp = `default-src 'none'; style-src ${webview.cspSource}; script-src ${webview.cspSource}; img-src ${webview.cspSource}`;
  return html
    .replace(
      '<meta charset="utf-8">',
      `<meta charset="utf-8">
  <meta http-equiv="Content-Security-Policy" content="${csp}">
  <base href="${base}/">`,
    )
    .replace(
      '<script src="scene.js"></script>',
      `<script src="webview-bridge.js"></script>
  <script src="scene.js"></script>`,
    );
}

// Webviewから渡された名前はそのまま使わず、読むファイルをこの2つに限る
async function answerStatusRequest(id, requested, extensionPath) {
  try {
    const dashboard = requested === 'dashboard.json';
    const file = dashboard ? path.join(SHARED_DIR, 'dashboard.json') : await resolveStatusFile(extensionPath);
    const text = await fs.readFile(file, 'utf8');
    panel?.webview.postMessage({ type: 'status', id, text });
  } catch {
    panel?.webview.postMessage({ type: 'status', id, text: null });
  }
}

async function openDashboard(context) {
  if (panel) {
    panel.reveal();
    return;
  }

  panel = vscode.window.createWebviewPanel('sv2Dashboard', 'SV2 ダッシュボード', vscode.ViewColumn.Beside, {
    enableScripts: true,
    retainContextWhenHidden: true,
    localResourceRoots: [context.extensionUri],
  });
  panel.onDidDispose(() => {
    panel = undefined;
    workspaceStatus = undefined;
  });
  panel.webview.onDidReceiveMessage((message) => {
    if (message.type === 'readStatus') answerStatusRequest(message.id, message.file, context.extensionUri.fsPath);
  });
  panel.webview.html = await renderHtml(panel.webview, context.extensionUri);
}

// ダウンロード内の タスク/ はCursorからなら読めるので、常駐アプリの代わりに集計を回す
function collect() {
  const script = vscode.workspace.getConfiguration('sv2Dashboard').get('collector', '').trim();
  if (collecting || !script) return;
  collecting = true;
  execFile('/usr/bin/python3', [script], { timeout: COLLECT_TIMEOUT_MS, env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' } }, () => {
    collecting = false;
  });
}

function activate(context) {
  collect();
  const timer = setInterval(collect, COLLECT_MS);
  context.subscriptions.push(
    vscode.commands.registerCommand('sv2Dashboard.open', () => openDashboard(context)),
    { dispose: () => clearInterval(timer) },
  );
}

function deactivate() {}

module.exports = { activate, deactivate };
