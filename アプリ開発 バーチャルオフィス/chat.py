"""社員との会話。Claude Code をツールなしで呼び、返事を社員ごとに ~/.sv2-office/chat/ へ残す。"""
import getpass
import json
import os
import re
import shutil
import subprocess
import time
from pathlib import Path

HOME_DIR = Path.home() / '.sv2-office'
TIMEOUT_SECONDS = 120
MAX_TEXT = 2000


def find_claude():
    found = shutil.which('claude') or '/usr/local/bin/claude'
    if Path(found).exists():
        return found
    bundled = Path.home().glob('.cursor/extensions/anthropic.claude-code-*/resources/native-binary/claude')
    return str(max(bundled, default='', key=str)) or None


def task_summary():
    try:
        data = json.loads((HOME_DIR / 'dashboard.json').read_text(encoding='utf-8'))
    except (OSError, ValueError):
        return 'タスク情報はありません。'
    lines = [f"- リマインド({item['label']}): {item['text']}" for item in data['reminders'][:8]]
    lines += [f"- {task['status']}: {task['title']}" for task in data['tasks'] if task['status'] != '完了']
    lines += [f"- Notion: {row['title']}" for row in data['notionTasks'][:15]]
    return '\n'.join(lines) or 'タスクはありません。'


def system_prompt(member):
    return f"""あなたはバーチャルオフィスの社員「{member.get('name')}」、役職は{member.get('role')}です。
今やっていること: {member.get('now') or '不明'}
次にやること: {member.get('next') or '不明'}

オフィス全体のタスク状況:
{task_summary()}

話し相手は上司です。日本語で、社員らしく親しみを持って答えてください。基本は3文以内で、頼まれたときだけ長く書きます。
ファイルの読み書き、コマンド実行、外部への送信はできません。作業を頼まれたら、できる範囲の下書きや手順を返答の中で示し、やっていないことを「やりました」と言わないでください。"""


class ChatApi:
    """pywebview から window.pywebview.api として呼ばれる。"""

    def _path(self, member_id):
        return HOME_DIR / 'chat' / f"{re.sub(r'[^0-9A-Za-z_-]', '_', str(member_id))}.json"

    def _load(self, member_id):
        try:
            return json.loads(self._path(member_id).read_text(encoding='utf-8'))
        except (OSError, ValueError):
            return {'session_id': None, 'messages': []}

    def _save(self, member_id, chat):
        path = self._path(member_id)
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(json.dumps(chat, ensure_ascii=False), encoding='utf-8')

    def _ask(self, member, text, session_id):
        claude = find_claude()
        if not claude:
            raise RuntimeError('Claude Code が見つかりません')
        command = [
            claude, '-p', text,
            '--tools', '',
            '--strict-mcp-config',
            '--setting-sources', '',
            '--disable-slash-commands',
            '--model', 'haiku',
            '--output-format', 'json',
            '--system-prompt', system_prompt(member),
        ]
        if session_id:
            command += ['--resume', session_id]
        env = {**os.environ, 'USER': getpass.getuser()}
        result = subprocess.run(
            command, cwd=HOME_DIR, env=env, capture_output=True, text=True, timeout=TIMEOUT_SECONDS,
        )
        data = json.loads(result.stdout)
        if data.get('is_error'):
            raise RuntimeError(str(data.get('result')))
        return data['result'], data.get('session_id')

    def history(self, member_id):
        return self._load(member_id)['messages']

    def talk(self, member, text):
        text = str(text).strip()[:MAX_TEXT]
        if not text:
            return {'ok': False, 'error': '内容が空です'}

        chat = self._load(member.get('id'))
        chat['messages'].append({'from': 'me', 'text': text, 'at': time.time()})
        try:
            try:
                reply, session_id = self._ask(member, text, chat['session_id'])
            except RuntimeError:
                # 保存した会話が再開できないときは、新しい会話でもう一度だけ試す
                if not chat['session_id']:
                    raise
                reply, session_id = self._ask(member, text, None)
        except (OSError, ValueError, KeyError, RuntimeError, subprocess.TimeoutExpired) as error:
            self._save(member.get('id'), chat)
            return {'ok': False, 'error': str(error)[:200]}

        chat['session_id'] = session_id
        chat['messages'].append({'from': 'staff', 'text': reply, 'at': time.time()})
        self._save(member.get('id'), chat)
        return {'ok': True, 'reply': reply}
