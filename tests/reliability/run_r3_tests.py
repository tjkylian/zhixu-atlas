#!/usr/bin/env python3
"""知序 ATLAS｜第四轮可靠性收敛修复回归测试（R3-01 ~ R3-04 + 状态机）。

运行前提：dev server 已在 http://127.0.0.1:5180 运行。
每个场景使用独立浏览器上下文（独立 IndexedDB + localStorage），
不会影响日常使用的数据。结果写入 tests/reliability/report_r3.json。

覆盖：
- R3-01 冲突副本上限：不静默淘汰、上限提示、查看/复制/导出/删除、重试
- R3-02 冲突分支保存状态：副本失败如实提示、不覆盖数据库、可查看/复制/重试
- R3-03 草稿写入失败：独立未保存状态、立即警告、离开提醒、重试/复制
- R3-04 备份字段调整：预览说明、结果计数、区分跳过与调整
- R3-05 保存状态机：已保存 / 草稿已保留 / 内容尚未保存 / 保存冲突
"""

import json
import tempfile
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
TEST_DIR = ROOT / "tests" / "reliability"
REPORT_PATH = TEST_DIR / "report_r3.json"
APP_URL = "http://127.0.0.1:5180"

RESULTS = []
DETAILS = {}

CONFLICT_PREFIX = "zhixu-atlas:conflict:v1:"
DRAFT_V2_PREFIX = "zhixu-atlas:draft:v2:"
MAX_CONFLICTS = 6


def add(cid, category, title, expected, actual, ok, note=""):
    RESULTS.append(
        {
            "id": cid,
            "category": category,
            "title": title,
            "expected": expected,
            "actual": actual,
            "pass": bool(ok),
            "note": note,
        }
    )
    print(f"[{'PASS' if ok else 'FAIL'}] {cid} {title}")
    if not ok:
        print(f"        expected={expected!r} actual={actual!r}")


JS_DB_GET_ALL = """(store) => new Promise((resolve, reject) => {
  const req = indexedDB.open('zhixu-atlas')
  req.onsuccess = () => {
    const db = req.result
    const tx = db.transaction(store, 'readonly')
    const r = tx.objectStore(store).getAll()
    r.onsuccess = () => { db.close(); resolve(r.result) }
    r.onerror = () => reject(r.error)
  }
  req.onerror = () => reject(req.error)
})"""

JS_SAVE_ORIGINALS = """() => {
  window.__zhixuOrig = {
    put: IDBObjectStore.prototype.put,
    add: IDBObjectStore.prototype.add,
    setItem: Storage.prototype.setItem,
  }
  return true
}"""

JS_BREAK_LS = """() => {
  Storage.prototype.setItem = function () {
    throw new DOMException('quota simulated', 'QuotaExceededError')
  }
}"""

JS_BREAK_IDB_WRITES = """() => {
  const fail = function () {
    throw new DOMException('simulated write failure', 'AbortError')
  }
  IDBObjectStore.prototype.put = fail
  IDBObjectStore.prototype.add = fail
}"""

JS_RESTORE_STORAGE = """() => {
  if (!window.__zhixuOrig) return false
  IDBObjectStore.prototype.put = window.__zhixuOrig.put
  IDBObjectStore.prototype.add = window.__zhixuOrig.add
  Storage.prototype.setItem = window.__zhixuOrig.setItem
  return true
}"""

JS_RESTORE_LS = """() => {
  if (!window.__zhixuOrig) return false
  Storage.prototype.setItem = window.__zhixuOrig.setItem
  return true
}"""

JS_RESTORE_IDB = """() => {
  if (!window.__zhixuOrig) return false
  IDBObjectStore.prototype.put = window.__zhixuOrig.put
  IDBObjectStore.prototype.add = window.__zhixuOrig.add
  return true
}"""

JS_EDITOR = """() => {
  const el = document.querySelector('.tiptap')
  return {
    text: el ? (el.innerText || '') : '',
    title: document.querySelector('input[aria-label="笔记标题"]')?.value || '',
  }
}"""

JS_BEFORE_UNLOAD = """() => {
  const event = new Event('beforeunload', { cancelable: true })
  window.dispatchEvent(event)
  return { prevented: event.defaultPrevented }
}"""

CLIPBOARD_INIT = """
(() => {
  const write = async (text) => { window.__zhixuCopied = text }
  if (!navigator.clipboard) {
    try {
      Object.defineProperty(navigator, 'clipboard', {
        value: { writeText: write },
        configurable: true,
      })
    } catch (error) { /* 忽略 */ }
    return
  }
  const clipboard = navigator.clipboard
  if (!clipboard.writeText) {
    clipboard.writeText = write
    return
  }
  const original = clipboard.writeText.bind(clipboard)
  clipboard.writeText = async (text) => {
    window.__zhixuCopied = text
    try { return await original(text) } catch { return undefined }
  }
})()
"""


def wait_home(page, timeout=15000):
    page.locator('main button[aria-label="随手记"]').wait_for(timeout=timeout)


def wait_home_ready(page):
    wait_home(page)
    page.wait_for_timeout(700)


def open_quick_note(page):
    wait_home(page)
    page.locator('main button[aria-label="随手记"]').click()
    page.locator('input[aria-label="笔记标题"]').wait_for(timeout=10000)
    page.wait_for_timeout(300)


def set_note_title(page, title):
    field = page.locator('input[aria-label="笔记标题"]')
    field.fill(title)
    page.locator('.tiptap').click()
    page.wait_for_timeout(900)


def open_note_in_sidebar(page, course_title, note_title, timeout=15000):
    aside = page.locator('aside[aria-label="课程与笔记侧栏"]')
    aside.get_by_text(course_title, exact=True).first.click()
    page.wait_for_timeout(250)
    aside.get_by_text(note_title, exact=True).first.click()
    page.wait_for_function(
        """(t) => document.querySelector('input[aria-label="笔记标题"]')?.value === t""",
        arg=note_title,
        timeout=timeout,
    )
    page.wait_for_timeout(500)


def editor_text(page):
    return page.evaluate(JS_EDITOR)["text"]


def editor_title(page):
    return page.evaluate(JS_EDITOR)["title"]


def db_rows(page, store):
    return page.evaluate(JS_DB_GET_ALL, store)


def note_by_title(page, title):
    return next((n for n in db_rows(page, "notes") if n.get("title") == title), None)


def wait_status(page, label, timeout=12000):
    page.wait_for_function(
        """(t) => Array.from(document.querySelectorAll('span'))
          .some((el) => (el.textContent || '').trim() === t)""",
        arg=label,
        timeout=timeout,
    )


def wait_body_text(page, needle, timeout=12000):
    page.wait_for_function(
        """(t) => (document.body.innerText || '').includes(t)""",
        arg=needle,
        timeout=timeout,
    )


def body_text(page):
    return page.inner_text("body")


def wait_note_contains(page, title, needle, timeout=12000):
    deadline = time.time() + timeout / 1000
    while time.time() < deadline:
        note = note_by_title(page, title)
        if note and needle in (note.get("text") or ""):
            return True
        page.wait_for_timeout(200)
    return False


def draft_text(page, note_id):
    raw = page.evaluate(
        "(key) => localStorage.getItem(key)",
        DRAFT_V2_PREFIX + note_id,
    )
    if not raw:
        return None
    try:
        return json.loads(raw).get("text", "")
    except Exception:
        return None


def conflict_snapshots(page, note_id):
    raw = page.evaluate(
        "(key) => localStorage.getItem(key)",
        CONFLICT_PREFIX + note_id,
    )
    return json.loads(raw) if raw else []


def dispatch_before_unload(page):
    return page.evaluate(JS_BEFORE_UNLOAD)["prevented"]


def button_disabled(page, name):
    return page.get_by_role("button", name=name).first.is_disabled()


def seed_conflicts(page, note_id, course_id, count=MAX_CONFLICTS):
    """在 localStorage 里预先放满冲突副本，模拟长期使用后的上限状态"""
    page.evaluate(
        """([key, noteId, courseId, count]) => {
          const doc = (text) => ({
            type: 'doc',
            content: [{ type: 'paragraph', content: [{ type: 'text', text }] }],
          })
          const list = Array.from({ length: count }, (_, i) => ({
            id: 'seed-conflict-' + i,
            noteId,
            courseId,
            title: '占位旧副本 ' + i,
            content: doc('占位旧副本 ' + i),
            text: '占位旧副本 ' + i,
            side: i % 2 === 0 ? 'local' : 'remote',
            revision: i,
            savedAt: Date.now() - (i + 1) * 1000,
          }))
          localStorage.setItem(key, JSON.stringify(list))
          return list.length
        }""",
        [CONFLICT_PREFIX + note_id, note_id, course_id, count],
    )


def make_backup(courses, notes, concepts=None, relations=None):
    return {
        "format": "zhixu-atlas-backup",
        "version": 1,
        "app": "知序 ATLAS",
        "exportedAt": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
        "data": {
            "courses": courses,
            "notes": notes,
            "concepts": concepts or [],
            "relations": relations or [],
        },
    }


def doc_node(text):
    return {
        "type": "doc",
        "content": [
            {"type": "paragraph", "content": [{"type": "text", "text": text}]}
        ],
    }


def make_baseline_note(page, title, baseline):
    wait_home_ready(page)
    open_quick_note(page)
    set_note_title(page, title)
    page.locator(".tiptap").click()
    page.keyboard.type(baseline)
    wait_status(page, "已保存")
    note = note_by_title(page, title)
    return note


# ---------------------------------------------------------------- R3-01

def run_r3_01(browser):
    ctx = browser.new_context(viewport={"width": 1440, "height": 900})
    page_a = ctx.new_page()
    page_a.goto(APP_URL, wait_until="domcontentloaded")
    note = make_baseline_note(page_a, "上限笔记", "上限基线")
    assert note, "创建基线笔记失败"
    note_id = note["id"]
    course_id = note["courseId"]

    seed_conflicts(page_a, note_id, course_id)
    seeded = conflict_snapshots(page_a, note_id)
    add(
        "R3-01-seed-full",
        "R3-01",
        "构造冲突副本满额场景（模拟长期使用）",
        f"localStorage 中已有 {MAX_CONFLICTS} 份副本",
        f"count={len(seeded)}",
        len(seeded) == MAX_CONFLICTS,
    )

    page_b = ctx.new_page()
    page_b.goto(APP_URL, wait_until="domcontentloaded")
    wait_home_ready(page_b)
    open_note_in_sidebar(page_b, "随手记", "上限笔记")

    page_a.locator(".tiptap").click()
    page_a.keyboard.press("Control+End")
    page_a.keyboard.type("｜A版本")
    wait_note_contains(page_a, "上限笔记", "A版本")

    page_b.locator(".tiptap").click()
    page_b.keyboard.press("Control+End")
    page_b.keyboard.type("｜B版本")
    wait_body_text(page_b, "未能保存冲突副本", timeout=12000)
    page_b.wait_for_timeout(400)

    after_conflict = conflict_snapshots(page_b, note_id)
    ids_after = {s["id"] for s in after_conflict}
    expected_seed_ids = {f"seed-conflict-{i}" for i in range(MAX_CONFLICTS)}
    text = body_text(page_b)
    add(
        "R3-01-no-silent-eviction",
        "R3-01",
        "副本达到上限时不静默淘汰旧副本",
        "旧副本全部保留，数量仍为 6",
        f"count={len(after_conflict)}, seedsKept={expected_seed_ids <= ids_after}",
        len(after_conflict) == MAX_CONFLICTS and expected_seed_ids <= ids_after,
    )
    add(
        "R3-01-limit-notice",
        "R3-01",
        "达到上限时明确提示且不宣称已保留",
        "出现「未能保存冲突副本」与「保留版本已达上限」",
        text.replace("\n", " | ")[:160],
        "未能保存冲突副本" in text
        and "保留版本已达上限" in text
        and "都已保留为副本" not in text,
    )
    add(
        "R3-01-keep-current",
        "R3-01",
        "副本无法保存时编辑器仍保留当前输入",
        "编辑器含 B版本",
        editor_text(page_b)[-20:],
        "B版本" in editor_text(page_b),
    )
    add(
        "R3-01-actions-blocked",
        "R3-01",
        "未确认保留前禁止覆盖数据库或切换版本",
        "「保留我的修改」「使用已保存版本」均不可用",
        f"keepMineDisabled={button_disabled(page_b, '保留我的修改')}, "
        f"useSavedDisabled={button_disabled(page_b, '使用已保存版本')}",
        button_disabled(page_b, "保留我的修改")
        and button_disabled(page_b, "使用已保存版本"),
    )

    # 打开保留版本：上限提示 + 查看/复制/导出/删除
    page_b.get_by_role("button", name="查看保留版本").click()
    dialog = page_b.get_by_role("dialog", name="保留版本")
    dialog.wait_for(timeout=5000)
    items = dialog.get_by_test_id("snapshot-item")
    limit_notice = dialog.get_by_test_id("snapshot-limit")
    add(
        "R3-01-dialog-capabilities",
        "R3-01",
        "保留版本弹窗显示上限提示与查看/导出/删除入口",
        "6 份副本，含上限提示与导出/删除按钮",
        f"items={items.count()}, limit={limit_notice.count()}",
        items.count() == MAX_CONFLICTS
        and limit_notice.count() == 1
        and dialog.get_by_role("button", name="导出", exact=True).count() == MAX_CONFLICTS
        and dialog.get_by_role("button", name="删除", exact=True).count() == MAX_CONFLICTS,
    )

    with page_b.expect_download(timeout=10000) as download_info:
        items.first.get_by_role("button", name="导出", exact=True).click()
    download = download_info.value
    add(
        "R3-01-export",
        "R3-01",
        "可把旧副本导出为本地文件",
        "下载 JSON 文件",
        download.suggested_filename,
        download.suggested_filename.endswith(".json"),
    )

    items.first.get_by_role("button", name="删除", exact=True).click()
    page_b.wait_for_timeout(400)
    remaining = conflict_snapshots(page_b, note_id)
    add(
        "R3-01-manual-delete",
        "R3-01",
        "用户可主动删除旧副本，删除是显式操作",
        "副本数量降为 5，并给出删除反馈",
        f"count={len(remaining)}, message={'已删除一份保留版本' in body_text(page_b)}",
        len(remaining) == MAX_CONFLICTS - 1
        and "已删除一份保留版本" in body_text(page_b),
    )
    dialog.get_by_role("button", name="关闭", exact=True).click()
    page_b.wait_for_timeout(300)

    # 删除一份后重试：本地侧应真实写入，远端仍受上限限制
    page_b.get_by_role("button", name="重试保存副本").click()
    page_b.wait_for_timeout(500)
    after_retry = conflict_snapshots(page_b, note_id)
    local_saved = any(
        s.get("side") == "local" and "B版本" in (s.get("text") or "")
        for s in after_retry
    )
    add(
        "R3-01-retry-partial",
        "R3-01",
        "腾出空间后重试可写入本地副本，另一侧仍如实提示",
        "本地副本写入成功，远端仍提示未保存",
        f"count={len(after_retry)}, localSaved={local_saved}",
        local_saved
        and len(after_retry) == MAX_CONFLICTS
        and "数据库较新版本未能保存为副本" in body_text(page_b),
    )

    # 再腾出一份并重试：两侧都已保留
    page_b.get_by_role("button", name="查看保留版本").click()
    dialog = page_b.get_by_role("dialog", name="保留版本")
    dialog.wait_for(timeout=5000)
    dialog.get_by_test_id("snapshot-item").first.get_by_role(
        "button", name="删除", exact=True
    ).click()
    page_b.wait_for_timeout(400)
    dialog.get_by_role("button", name="关闭", exact=True).click()
    page_b.wait_for_timeout(200)
    page_b.get_by_role("button", name="重试保存副本").click()
    page_b.wait_for_timeout(500)
    final_snaps = conflict_snapshots(page_b, note_id)
    final_text = body_text(page_b)
    add(
        "R3-01-retry-complete",
        "R3-01",
        "清理空间后两侧副本都能保存，状态恢复为已保留",
        "提示「都已保留为副本」，操作按钮恢复可用",
        f"count={len(final_snaps)}",
        "都已保留为副本" in final_text
        and not button_disabled(page_b, "保留我的修改")
        and not button_disabled(page_b, "使用已保存版本"),
    )

    page_b.get_by_role("button", name="保留我的修改").click()
    kept = wait_note_contains(page_b, "上限笔记", "B版本")
    kept_note = note_by_title(page_b, "上限笔记") or {}
    snaps_after = conflict_snapshots(page_b, note_id)
    add(
        "R3-01-resolve",
        "R3-01",
        "冲突解决后写入本地版本，对方版本在副本中可找回",
        "数据库含 B版本，副本含 A版本",
        f"db={kept_note.get('text', '')[-16:]!r}",
        kept
        and "A版本" not in kept_note.get("text", "")
        and any(
            s.get("side") == "remote" and "A版本" in (s.get("text") or "")
            for s in snaps_after
        ),
    )
    ctx.close()


# ---------------------------------------------------------------- R3-02

def run_r3_02(browser):
    ctx = browser.new_context(viewport={"width": 1440, "height": 900})
    ctx.add_init_script(CLIPBOARD_INIT)
    page_a = ctx.new_page()
    page_a.goto(APP_URL, wait_until="domcontentloaded")
    note = make_baseline_note(page_a, "副本失败", "副本基线")
    note_id = note["id"]

    page_b = ctx.new_page()
    page_b.goto(APP_URL, wait_until="domcontentloaded")
    wait_home_ready(page_b)
    open_note_in_sidebar(page_b, "随手记", "副本失败")

    page_a.locator(".tiptap").click()
    page_a.keyboard.press("Control+End")
    page_a.keyboard.type("｜远程更新")
    wait_note_contains(page_a, "副本失败", "远程更新")

    page_b.evaluate(JS_SAVE_ORIGINALS)
    page_b.evaluate(JS_BREAK_LS)
    page_b.locator(".tiptap").click()
    page_b.keyboard.press("Control+End")
    page_b.keyboard.type("｜本地草稿")
    wait_body_text(page_b, "未能保存冲突副本", timeout=12000)
    page_b.wait_for_timeout(400)

    text = body_text(page_b)
    db_text = (note_by_title(page_b, "副本失败") or {}).get("text", "")
    snapshots_now = conflict_snapshots(page_b, note_id)
    add(
        "R3-02-no-false-claim",
        "R3-02",
        "localStorage 写入失败时不宣称双方已保留",
        "出现「未能保存冲突副本」，不出现「都已保留为副本」",
        text.replace("\n", " | ")[:160],
        "未能保存冲突副本" in text
        and "都已保留为副本" not in text
        and len(snapshots_now) == 0,
    )
    add(
        "R3-02-db-untouched",
        "R3-02",
        "副本写入失败时不会自动覆盖数据库较新版本",
        "数据库仍是 A 的「远程更新」，不含本地输入",
        f"db={db_text[-16:]!r}",
        "远程更新" in db_text and "本地草稿" not in db_text,
    )
    add(
        "R3-02-editor-retained",
        "R3-02",
        "副本写入失败时当前编辑器内容仍保留",
        "编辑器含「本地草稿」",
        editor_text(page_b)[-20:],
        "本地草稿" in editor_text(page_b),
    )
    add(
        "R3-02-actions-blocked",
        "R3-02",
        "未确认保留前禁止覆盖或切换",
        "两个处理按钮均不可用",
        f"keepMine={button_disabled(page_b, '保留我的修改')}, "
        f"useSaved={button_disabled(page_b, '使用已保存版本')}",
        button_disabled(page_b, "保留我的修改")
        and button_disabled(page_b, "使用已保存版本"),
    )

    page_b.get_by_role("button", name="查看数据库版本").click()
    remote_panel = page_b.get_by_test_id("remote-version")
    remote_panel.wait_for(timeout=5000)
    add(
        "R3-02-view-remote",
        "R3-02",
        "可查看数据库较新版本内容（不依赖副本写入成功）",
        "面板显示「远程更新」",
        remote_panel.inner_text().replace("\n", " | ")[:100],
        "远程更新" in remote_panel.inner_text(),
    )

    page_b.get_by_role("button", name="复制当前内容").click()
    page_b.wait_for_timeout(500)
    copied = page_b.evaluate("() => window.__zhixuCopied || ''")
    add(
        "R3-02-copy-current",
        "R3-02",
        "副本失败时提供复制当前内容",
        "复制内容含「本地草稿」",
        copied[-24:],
        "本地草稿" in copied,
    )

    page_b.evaluate(JS_RESTORE_STORAGE)
    page_b.get_by_role("button", name="重试保存副本").click()
    page_b.wait_for_timeout(600)
    recovered = conflict_snapshots(page_b, note_id)
    local_ok = any(
        s.get("side") == "local" and "本地草稿" in (s.get("text") or "")
        for s in recovered
    )
    remote_ok = any(
        s.get("side") == "remote" and "远程更新" in (s.get("text") or "")
        for s in recovered
    )
    add(
        "R3-02-retry-snapshots",
        "R3-02",
        "存储恢复后重试可真实保存两侧副本",
        "两侧副本均写入成功并提示已保留",
        f"local={local_ok}, remote={remote_ok}",
        local_ok and remote_ok and "都已保留为副本" in body_text(page_b),
    )

    page_b.get_by_role("button", name="保留我的修改").click()
    kept = wait_note_contains(page_b, "副本失败", "本地草稿")
    kept_note = note_by_title(page_b, "副本失败") or {}
    add(
        "R3-02-keep-mine-after-retry",
        "R3-02",
        "副本确认保留后才允许覆盖，并写入本地版本",
        "数据库含「本地草稿」，副本含「远程更新」",
        f"db={kept_note.get('text', '')[-16:]!r}",
        kept
        and "远程更新" not in kept_note.get("text", "")
        and any(
            s.get("side") == "remote" and "远程更新" in (s.get("text") or "")
            for s in conflict_snapshots(page_b, note_id)
        ),
    )
    ctx.close()


# ---------------------------------------------------------------- R3-03

def run_r3_03(browser):
    ctx = browser.new_context(viewport={"width": 1440, "height": 900})
    ctx.add_init_script(CLIPBOARD_INIT)
    page = ctx.new_page()
    page.goto(APP_URL, wait_until="domcontentloaded")
    note = make_baseline_note(page, "离开提醒", "提醒基线")
    note_id = note["id"]

    page.evaluate(JS_SAVE_ORIGINALS)
    page.evaluate(JS_BREAK_LS)
    page.evaluate(JS_BREAK_IDB_WRITES)

    started = time.time()
    page.locator(".tiptap").click()
    page.keyboard.press("Control+End")
    page.keyboard.type("｜完全未保存")
    wait_body_text(page, "内容尚未保存", timeout=2000)
    elapsed_ms = (time.time() - started) * 1000
    add(
        "R3-03-immediate-warning",
        "R3-03",
        "草稿写入失败后立即显示警告，而不是等数据库事务结束",
        "2 秒内出现「内容尚未保存」",
        f"elapsed={elapsed_ms:.0f}ms",
        elapsed_ms < 2000
        and page.get_by_test_id("persist-warning").count() == 1,
    )
    add(
        "R3-03-status-unsaved",
        "R3-03",
        "双存储失败时状态为「内容尚未保存」",
        "状态标签为「内容尚未保存」",
        body_text(page).replace("\n", " | ")[:120],
        "内容尚未保存" in body_text(page),
    )
    add(
        "R3-03-leave-warning",
        "R3-03",
        "存在未持久化内容时启用浏览器离开提醒",
        "beforeunload 被 preventDefault",
        f"prevented={dispatch_before_unload(page)}",
        dispatch_before_unload(page),
    )
    add(
        "R3-03-no-guarantee-claim",
        "R3-03",
        "文案不承诺浏览器一定拦截刷新或关闭",
        "出现「不能保证拦截」",
        "不能保证拦截" in body_text(page),
        "不能保证拦截" in body_text(page),
    )

    page.get_by_role("button", name="复制当前内容").click()
    page.wait_for_timeout(500)
    copied = page.evaluate("() => window.__zhixuCopied || ''")
    add(
        "R3-03-copy",
        "R3-03",
        "未保存状态下提供复制当前内容",
        "复制内容含「完全未保存」",
        copied[-24:],
        "完全未保存" in copied,
    )

    # 只恢复本地草稿存储，数据库仍不可写：重试应进入「草稿已保留」
    page.evaluate(JS_RESTORE_LS)
    page.get_by_role("button", name="重试保存").click()
    page.wait_for_timeout(1200)
    draft_after_retry = draft_text(page, note_id)
    add(
        "R3-03-retry-to-draft",
        "R3-03",
        "只恢复草稿存储后重试：数据库仍失败时保持警告并显示「草稿已保留」",
        "状态「草稿已保留」，草稿含输入，警告仍在",
        f"draft={'yes' if draft_after_retry else 'no'}",
        "草稿已保留" in body_text(page)
        and draft_after_retry is not None
        and "完全未保存" in draft_after_retry
        and page.get_by_test_id("persist-warning").count() == 1,
    )

    # 恢复数据库写入后再重试，才清除未保存警告
    page.evaluate(JS_RESTORE_IDB)
    page.get_by_role("button", name="重试保存").click()
    wait_status(page, "已保存", timeout=12000)
    page.wait_for_timeout(300)
    add(
        "R3-03-clear-after-commit",
        "R3-03",
        "数据库提交成功后才清除未保存警告",
        "警告消失、状态「已保存」、数据库含输入、beforeunload 不再拦截",
        f"warning={page.get_by_test_id('persist-warning').count()}, "
        f"prevented={dispatch_before_unload(page)}",
        page.get_by_test_id("persist-warning").count() == 0
        and "已保存" in body_text(page)
        and wait_note_contains(page, "离开提醒", "完全未保存")
        and not dispatch_before_unload(page),
    )
    add(
        "R3-03-saved-no-warning",
        "R3-03",
        "正常已保存笔记不触发离开提醒",
        "已保存状态下 beforeunload 不被拦截",
        f"prevented={dispatch_before_unload(page)}",
        not dispatch_before_unload(page),
    )

    # 草稿成功、数据库失败：独立「草稿已保留」状态
    page.evaluate(JS_BREAK_IDB_WRITES)
    page.locator(".tiptap").click()
    page.keyboard.press("Control+End")
    page.keyboard.type("｜草稿态")
    wait_status(page, "草稿已保留", timeout=12000)
    page.wait_for_timeout(300)
    draft_now = draft_text(page, note_id)
    add(
        "R3-03-draft-state",
        "R3-03",
        "草稿写入并读回成功时显示「草稿已保留」，仍启用离开提醒",
        "状态为「草稿已保留」，草稿含输入，beforeunload 被拦截",
        f"draft={'yes' if draft_now else 'no'}, prevented={dispatch_before_unload(page)}",
        "草稿已保留" in body_text(page)
        and draft_now is not None
        and "草稿态" in draft_now
        and dispatch_before_unload(page),
    )

    # 快速刷新：草稿成功后立即刷新，重开仍能恢复内容
    page.reload(wait_until="domcontentloaded")
    wait_home_ready(page)
    open_note_in_sidebar(page, "随手记", "离开提醒")
    page.wait_for_timeout(600)
    add(
        "R3-03-quick-refresh-recover",
        "R3-03",
        "草稿写入成功后快速刷新，重开仍能恢复未提交内容",
        "编辑器含「草稿态」",
        editor_text(page)[-24:],
        "草稿态" in editor_text(page),
    )
    page.wait_for_timeout(1200)
    add(
        "R3-03-refresh-commits",
        "R3-03",
        "刷新恢复后数据库最终写入，状态回到已保存",
        "数据库含「草稿态」",
        f"status={'已保存' in body_text(page)}",
        wait_note_contains(page, "离开提醒", "草稿态"),
    )
    ctx.close()


# ---------------------------------------------------------------- R3-04

def run_r3_04(browser):
    temp_dir = Path(tempfile.mkdtemp(prefix="zhixu-r3-backup-"))
    now = int(time.time() * 1000)

    mixed_path = temp_dir / "mixed.json"
    mixed = make_backup(
        courses=[
            {
                "id": "r3-adj-course",
                "title": "字段调整课程",
                "source": "user",
                "createdAt": now,
                "updatedAt": now,
            }
        ],
        notes=[
            {
                "id": "r3-adj-note",
                "courseId": "r3-adj-course",
                "title": "字段调整笔记",
                "content": doc_node("字段调整正文"),
                "text": "字段调整正文",
                "source": "user",
                "createdAt": now,
                "updatedAt": now,
            },
            {
                "id": "r3-orphan-note",
                "courseId": "r3-missing-course",
                "title": "缺课程笔记",
                "content": doc_node("缺课程正文"),
                "text": "缺课程正文",
                "source": "user",
                "createdAt": now + 1,
                "updatedAt": now + 1,
            },
        ],
        concepts=[
            {
                "id": "r3-adj-concept",
                "courseId": "r3-missing-course",
                "name": "字段调整概念",
                "summary": "",
                "noteIds": ["r3-adj-note", "r3-orphan-note"],
                "createdAt": now,
                "updatedAt": now,
            }
        ],
    )
    mixed_path.write_text(json.dumps(mixed, ensure_ascii=False), encoding="utf-8")

    only_path = temp_dir / "only-adjust.json"
    only = make_backup(
        courses=[
            {
                "id": "r3-adj2-course",
                "title": "仅调整课程",
                "source": "user",
                "createdAt": now + 10,
                "updatedAt": now + 10,
            }
        ],
        notes=[
            {
                "id": "r3-adj2-note",
                "courseId": "r3-adj2-course",
                "title": "仅调整笔记",
                "content": doc_node("仅调整正文"),
                "text": "仅调整正文",
                "source": "user",
                "createdAt": now + 11,
                "updatedAt": now + 11,
            }
        ],
        concepts=[
            {
                "id": "r3-adj2-concept",
                "courseId": "r3-missing-course-2",
                "name": "仅调整概念",
                "summary": "",
                "noteIds": ["r3-adj2-note"],
                "createdAt": now + 12,
                "updatedAt": now + 12,
            }
        ],
    )
    only_path.write_text(json.dumps(only, ensure_ascii=False), encoding="utf-8")

    ctx = browser.new_context(viewport={"width": 1440, "height": 900})
    page = ctx.new_page()
    page.goto(APP_URL, wait_until="domcontentloaded")
    wait_home_ready(page)

    page.locator('aside button[aria-label="数据备份"]').click()
    page.get_by_role("dialog", name="数据备份").wait_for(timeout=5000)
    page.locator('input[aria-label="备份文件"]').set_input_files(str(mixed_path))
    page.get_by_role("button", name="确认恢复").wait_for(timeout=8000)

    preview = page.get_by_test_id("restore-plan").inner_text()
    add(
        "R3-04-preview-adjustment",
        "R3-04",
        "恢复预览说明课程归属将被清空，并与跳过原因分开",
        "预览含「课程归属将被清空」和「缺少所属课程」",
        preview.replace("\n", " | ")[:200],
        "课程归属将被清空" in preview
        and "缺少所属课程" in preview
        and "跳过原因" in preview,
    )

    page.get_by_role("button", name="确认恢复").click()
    page.get_by_test_id("restore-result").wait_for(timeout=15000)
    page.wait_for_timeout(700)
    result = page.get_by_test_id("restore-result").inner_text()
    add(
        "R3-04-result-adjustment",
        "R3-04",
        "恢复结果列出字段调整数量，并区分跳过与调整",
        "结果含「课程归属已清空」「记录已保留」「未计入跳过」",
        result.replace("\n", " | ")[:220],
        "课程归属已清空" in result
        and "记录已保留" in result
        and "未计入跳过" in result
        and "部分恢复" in result,
    )

    concepts = db_rows(page, "concepts")
    adjusted = next((c for c in concepts if c.get("id") == "r3-adj-concept"), None)
    add(
        "R3-04-concept-retained",
        "R3-04",
        "被调整字段的概念记录仍然导入，只清空课程归属",
        "概念存在、courseId 为空、来源笔记保留可用的那篇",
        f"courseId={adjusted.get('courseId') if adjusted else 'missing'}, "
        f"noteIds={adjusted.get('noteIds') if adjusted else None}",
        adjusted is not None
        and adjusted.get("courseId") is None
        and adjusted.get("noteIds") == ["r3-adj-note"],
    )

    # 仅字段调整、无跳过：不能宣称「全部可导入记录已合并」
    page.locator('input[aria-label="备份文件"]').set_input_files(str(only_path))
    page.get_by_role("button", name="确认恢复").wait_for(timeout=8000)
    preview2 = page.get_by_test_id("restore-plan").inner_text()
    page.get_by_role("button", name="确认恢复").click()
    page.wait_for_timeout(1200)
    result2 = page.get_by_test_id("restore-result").inner_text()
    add(
        "R3-04-no-simple-success",
        "R3-04",
        "只有字段调整时也不简单显示完全恢复成功",
        "结果含字段调整说明，且不含「全部可导入记录已合并」",
        result2.replace("\n", " | ")[:220],
        "课程归属被清空" in result2
        and "全部可导入记录已合并" not in result2
        and "课程归属将被清空" in preview2,
    )
    ctx.close()


# ---------------------------------------------------------------- R3-05 状态机

def run_r3_05(browser):
    ctx = browser.new_context(viewport={"width": 1440, "height": 900})
    page = ctx.new_page()
    page.goto(APP_URL, wait_until="domcontentloaded")
    note = make_baseline_note(page, "状态机", "状态基线")
    note_id = note["id"]

    add(
        "R3-05-saved",
        "R3-05",
        "数据库事务提交成功后才显示「已保存」",
        "状态「已保存」，数据库版本与正文存在",
        f"status={'已保存' in body_text(page)}, rev={note.get('revision')}",
        "已保存" in body_text(page) and int(note.get("revision", 0)) >= 1,
    )

    page.evaluate(JS_SAVE_ORIGINALS)
    page.evaluate(JS_BREAK_IDB_WRITES)
    page.locator(".tiptap").click()
    page.keyboard.press("Control+End")
    page.keyboard.type("｜草稿状态")
    wait_status(page, "草稿已保留", timeout=12000)
    draft_ok = draft_text(page, note_id)
    add(
        "R3-05-draft",
        "R3-05",
        "草稿写入且读回成功才显示「草稿已保留」",
        "状态「草稿已保留」，草稿可读取",
        f"draft={'yes' if draft_ok else 'no'}",
        "草稿已保留" in body_text(page) and draft_ok is not None,
    )

    page.evaluate(JS_BREAK_LS)
    page.locator(".tiptap").click()
    page.keyboard.press("Control+End")
    page.keyboard.type("｜无持久化")
    wait_status(page, "内容尚未保存", timeout=12000)
    # 等自动保存定时器先真实失败一次，避免恢复存储后它自己成功、按钮消失
    page.wait_for_timeout(1200)
    add(
        "R3-05-unsaved",
        "R3-05",
        "数据库与草稿都无法写入时显示「内容尚未保存」",
        "状态「内容尚未保存」，编辑器保留输入",
        f"status={'内容尚未保存' in body_text(page)}",
        "内容尚未保存" in body_text(page)
        and "无持久化" in editor_text(page),
    )

    page.evaluate(JS_RESTORE_STORAGE)
    # 等自动保存尝试结束，避免与手动重试互相干扰
    page.wait_for_timeout(1200)
    page.get_by_role("button", name="重试保存").click()
    wait_status(page, "已保存", timeout=12000)
    page.wait_for_timeout(400)
    add(
        "R3-05-recovered",
        "R3-05",
        "重试成功后状态回到「已保存」并核对数据库",
        "状态「已保存」，数据库含最终输入",
        f"db={'无持久化' in (note_by_title(page, '状态机') or {}).get('text', '')}",
        "已保存" in body_text(page)
        and wait_note_contains(page, "状态机", "无持久化"),
    )
    ctx.close()


def main():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        DETAILS["environment"] = {
            "appUrl": APP_URL,
            "browser": browser.version,
            "headless": True,
        }

        run_r3_01(browser)
        run_r3_02(browser)
        run_r3_03(browser)
        run_r3_04(browser)
        run_r3_05(browser)

        browser.close()

    passed = sum(1 for item in RESULTS if item["pass"])
    report = {
        "summary": {
            "total": len(RESULTS),
            "passed": passed,
            "failed": len(RESULTS) - passed,
            "generatedAt": time.strftime("%Y-%m-%d %H:%M:%S"),
        },
        "environment": DETAILS.get("environment", {}),
        "results": RESULTS,
    }
    TEST_DIR.mkdir(parents=True, exist_ok=True)
    REPORT_PATH.write_text(
        json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    print(f"\n{passed}/{len(RESULTS)} passed -> {REPORT_PATH}")
    if passed != len(RESULTS):
        raise SystemExit(1)


if __name__ == "__main__":
    main()
