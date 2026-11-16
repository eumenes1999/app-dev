"""SV2オフィスを、どの画面の上にも出せるメニューバー常駐アプリとして開く。"""
import json
import plistlib
import threading
import time
from pathlib import Path

import objc
import webview
from AppKit import (
    NSApp,
    NSApplicationActivationPolicyAccessory,
    NSMenu,
    NSMenuItem,
    NSObject,
    NSSound,
    NSStatusBar,
    NSVariableStatusItemLength,
)
from PyObjCTools import AppHelper

from chat import HOME_DIR, ChatApi

APP_DIR = Path(__file__).resolve().parent
STATE_FILE = HOME_DIR / 'window.json'
SHOW_FLAG = HOME_DIR / 'show'
APP_PATH = Path.home() / 'Applications' / 'SV2 Office.app'
DASHBOARD_FILE = HOME_DIR / 'dashboard.json'
NOTIFIED_FILE = HOME_DIR / 'notified.json'
REMIND_CHECK_SECONDS = 60
PAGE_READY_SECONDS = 4
REMIND_SOUND = 'Glass'
LOGIN_ITEM = Path.home() / 'Library' / 'LaunchAgents' / 'local.eumenes1999.sv2-office.plist'

TITLE_BAR = 28
ASPECT = 1056 / 1876
SIZES = [('小', 520), ('中', 720), ('大', 1040)]

# NSWindowCollectionBehavior: すべての操作スペースと全画面アプリの上に出す
ALL_SPACES = 1 << 0
FULL_SCREEN_AUXILIARY = 1 << 8


def load_state():
    try:
        return json.loads(STATE_FILE.read_text(encoding='utf-8'))
    except (OSError, ValueError):
        return {}


def save_state(window):
    STATE_FILE.parent.mkdir(exist_ok=True)
    STATE_FILE.write_text(json.dumps({
        'x': window.x,
        'y': window.y,
        'width': window.width,
        'on_top': window.on_top,
    }), encoding='utf-8')


def on_screen(x, y):
    # 前回のモニターが外れていると、画面の外に開いて見失う
    return any(
        screen.x <= x < screen.x + screen.width and screen.y <= y < screen.y + screen.height
        for screen in webview.screens
    )


def window_height(width):
    return round(width * ASPECT) + TITLE_BAR


def apply_on_top(window, enabled):
    window.on_top = enabled
    behavior = ALL_SPACES | FULL_SCREEN_AUXILIARY if enabled else 0
    AppHelper.callAfter(window.native.setCollectionBehavior_, behavior)
    save_state(window)


def set_login_item(enabled):
    if not enabled:
        LOGIN_ITEM.unlink(missing_ok=True)
        return
    LOGIN_ITEM.parent.mkdir(parents=True, exist_ok=True)
    LOGIN_ITEM.write_bytes(plistlib.dumps({
        'Label': LOGIN_ITEM.stem,
        'ProgramArguments': ['/usr/bin/open', str(APP_PATH)],
        'RunAtLoad': True,
    }))


def unannounced_reminders():
    """期限切れと当日のリマインドのうち、今日まだ知らせていないものを返す。"""
    try:
        reminders = json.loads(DASHBOARD_FILE.read_text(encoding='utf-8'))['reminders']
    except (OSError, ValueError, KeyError):
        return []
    sent = sent_today()
    return [item for item in reminders if item['level'] in ('overdue', 'today') and reminder_key(item) not in sent]


def reminder_key(item):
    return f"{item['date']}:{item['text']}"


def sent_today():
    try:
        notified = json.loads(NOTIFIED_FILE.read_text(encoding='utf-8'))
    except (OSError, ValueError):
        return set()
    return set(notified.get('keys', [])) if notified.get('date') == time.strftime('%Y-%m-%d') else set()


def mark_announced(items):
    keys = sent_today() | {reminder_key(item) for item in items}
    NOTIFIED_FILE.write_text(
        json.dumps({'date': time.strftime('%Y-%m-%d'), 'keys': sorted(keys)}, ensure_ascii=False),
        encoding='utf-8',
    )


class StatusMenu(NSObject):
    """メニューバーの「SV2」。ウィンドウを閉じても、ここから呼び戻せる。"""

    def initWithOffice_(self, office):
        self = objc.super(StatusMenu, self).init()
        self.office = office
        self.item = NSStatusBar.systemStatusBar().statusItemWithLength_(NSVariableStatusItemLength)
        self.item.button().setTitle_('SV2')

        menu = NSMenu.alloc().init()
        menu.setAutoenablesItems_(False)
        self.add(menu, 'オフィスを表示', 'showOffice:')
        self.add(menu, 'オフィスを隠す', 'hideOffice:')
        menu.addItem_(NSMenuItem.separatorItem())
        self.top_item = self.add(menu, '常に最前面', 'toggleTop:')
        for index, (name, _) in enumerate(SIZES):
            self.add(menu, f'サイズ: {name}', 'resize:').setTag_(index)
        menu.addItem_(NSMenuItem.separatorItem())
        self.login_item = self.add(menu, 'ログイン時に起動', 'toggleLogin:')
        menu.addItem_(NSMenuItem.separatorItem())
        self.add(menu, '終了', 'quit:')
        self.item.setMenu_(menu)
        self.refresh()
        return self

    @objc.python_method
    def add(self, menu, title, action):
        entry = NSMenuItem.alloc().initWithTitle_action_keyEquivalent_(title, action, '')
        entry.setTarget_(self)
        menu.addItem_(entry)
        return entry

    @objc.python_method
    def refresh(self):
        self.top_item.setState_(1 if self.office.window.on_top else 0)
        self.login_item.setState_(1 if LOGIN_ITEM.exists() else 0)

    def showOffice_(self, _):
        self.office.show()

    def hideOffice_(self, _):
        self.office.hide()

    def toggleTop_(self, _):
        apply_on_top(self.office.window, not self.office.window.on_top)
        self.refresh()

    def resize_(self, sender):
        width = SIZES[sender.tag()][1]
        self.office.show()
        self.office.window.resize(width, window_height(width))

    def toggleLogin_(self, _):
        set_login_item(not LOGIN_ITEM.exists())
        self.refresh()

    def quit_(self, _):
        self.office.quit()


class Office:
    def __init__(self):
        state = load_state()
        width = state.get('width', SIZES[1][1])
        x, y = state.get('x'), state.get('y')
        if x is None or y is None or not on_screen(x, y):
            x, y = None, None

        self.quitting = False
        self.on_top = state.get('on_top', True)
        self.window = webview.create_window(
            'SV2 オフィス',
            str(APP_DIR / 'index.html'),
            js_api=ChatApi(),
            x=x,
            y=y,
            width=width,
            height=window_height(width),
            min_size=(360, 230),
            background_color='#0d1526',
        )

        def remember():
            save_state(self.window)

        self.window.events.moved += remember
        self.window.events.resized += remember
        self.window.events.closing += self.on_closing
        self.window.events.shown += self.on_shown

    def on_shown(self):
        AppHelper.callAfter(self.setup_native)
        threading.Thread(target=self.watch_show_flag, daemon=True).start()
        threading.Thread(target=self.watch_reminders, daemon=True).start()

    def setup_native(self):
        # Dockから外す。通常のアプリのままだと全画面アプリの上に出られない
        NSApp.setActivationPolicy_(NSApplicationActivationPolicyAccessory)
        apply_on_top(self.window, self.on_top)
        self.menu = StatusMenu.alloc().initWithOffice_(self)
        NSApp.activateIgnoringOtherApps_(True)

    def watch_show_flag(self):
        # 起動済みのときにアプリを開き直すと、ランチャーがこの印を置く
        while True:
            if SHOW_FLAG.exists():
                SHOW_FLAG.unlink(missing_ok=True)
                self.show()
            time.sleep(0.5)

    def watch_reminders(self):
        time.sleep(PAGE_READY_SECONDS)
        while True:
            items = unannounced_reminders()
            if items:
                self.announce(items)
            time.sleep(REMIND_CHECK_SECONDS)

    def announce(self, items):
        # macOSの通知は許可設定で消えることがあるので、窓と音で直接知らせる
        self.show()
        AppHelper.callAfter(lambda: NSSound.soundNamed_(REMIND_SOUND).play())
        self.window.evaluate_js(f'showReminderToast({json.dumps(items, ensure_ascii=False)})')
        mark_announced(items)

    def on_closing(self):
        if self.quitting:
            return True
        self.hide()
        return False

    def show(self):
        self.window.show()
        AppHelper.callAfter(NSApp.activateIgnoringOtherApps_, True)

    def hide(self):
        self.window.hide()

    def quit(self):
        self.quitting = True
        save_state(self.window)
        self.window.destroy()


def main():
    SHOW_FLAG.unlink(missing_ok=True)
    Office()
    webview.start(http_server=True)


if __name__ == '__main__':
    main()
