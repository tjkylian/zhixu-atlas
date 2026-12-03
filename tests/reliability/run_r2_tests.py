#!/usr/bin/env python3
"""知序 ATLAS｜第三轮可靠性定点修复回归测试（R2-01 ~ R2-06）。

运行前提：dev server 已在 http://127.0.0.1:5180 运行。
每个场景使用独立浏览器上下文（独立 IndexedDB + localStorage），
不会影响日常使用的数据。结果写入 tests/reliability/report_r2.json。
"""

import json
import tempfile
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
TEST_DIR = ROOT / "tests" / "reliability"
REPORT_PATH = TEST_DIR / "report_r2.json"
APP_URL = "http://127.0.0.1:5180"

RESULTS = []
DETAILS = {}

CONFLICT_PREFIX = "zhixu-atlas:conflict:v1:"
DRAFT_V2_PREFIX = "zhixu-atlas:draft:v2:"
DRAFT_V1_PREFIX = "zhixu-atlas:draft:v1:"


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

JS_EDITOR = """() => {
  const el = document.querySelector('.tiptap')
  return {
    text: el ? (el.innerText || '') : '',
    title: document.querySelector('input[aria-label="笔记标题"]')?.value || '',
  }
}"""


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


def conflict_snapshots(page, note_id):
    raw = page.evaluate(
        "(id) => localStorage.getItem('zhixu-atlas:conflict:v1:' + id)",
        note_id,
    )
    return json.loads(raw) if raw else []


def wait_note_contains(page, title, needle, timeout=12000):
    deadline = time.time() + timeout / 1000
    while time.time() < deadline:
        note = note_by_title(page, title)
        if note and needle in (note.get("text") or ""):
            return True
        page.wait_for_timeout(200)
    return False


def wait_any_note_contains(page, title, needle, timeout=12000):
    deadline = time.time() + timeout / 1000
    while time.time() < deadline:
        rows = [
            n for n in db_rows(page, "notes")
            if n.get("title") == title and needle in (n.get("text") or "")
        ]
        if rows:
            return True
        page.wait_for_timeout(200)
    return False


def draft_text(page, note_id):
    raw = page.evaluate(
        """([v2, v1]) => localStorage.getItem(v2) || localStorage.getItem(v1)""",
        [DRAFT_V2_PREFIX + note_id, DRAFT_V1_PREFIX + note_id],
    )
    if not raw:
        return None
    try:
        return json.loads(raw).get("text", "")
    except Exception:
        return None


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


# ---------------------------------------------------------------- R2-01

def run_r2_01(browser):
    context = browser.new_context(viewport={"width": 1440, "height": 900})
    page_a = context.new_page()
    page_a.goto(APP_URL, wait_until="domcontentloaded")
    wait_home_ready(page_a)

    # A 建立基线
    open_quick_note(page_a)
    set_note_title(page_a, "并发笔记")
    page_a.locator(".tiptap").click()
    page_a.keyboard.type("基线内容")
    wait_status(page_a, "已保存")
    note = note_by_title(page_a, "并发笔记")
    note_id = note["id"] if note else ""
    base_rev = note.get("revision", 0) if note else -1

    # B 打开同一篇（加载到基线版本）
    page_b = context.new_page()
    page_b.goto(APP_URL, wait_until="domcontentloaded")
    wait_home_ready(page_b)
    open_note_in_sidebar(page_b, "随手记", "并发笔记")
    b_text_at_load = editor_text(page_b)

    # A 先保存新内容（版本前进）
    page_a.locator(".tiptap").click()
    page_a.keyboard.press("Control+End")
    page_a.keyboard.type("｜A更新")
    a_saved = wait_note_contains(page_a, "并发笔记", "A更新")
    a_note = note_by_title(page_a, "并发笔记")

    # B 基于旧版本保存 → 必须检测到冲突，且不覆盖 A
    page_b.locator(".tiptap").click()
    page_b.keyboard.press("Control+End")
    page_b.keyboard.type("｜B更新")
    wait_body_text(page_b, "这篇笔记在另一个标签页中被更新", timeout=12000)
    page_b.wait_for_timeout(400)

    db_text_after_b = (note_by_title(page_b, "并发笔记") or {}).get("text", "")
    add(
        "R2-01-conflict-detect",
        "R2-01",
        "旧标签页保存不会覆盖另一标签页已保存正文",
        "数据库保留 A 更新并出现冲突提示",
        f"db={db_text_after_b[-24:]!r}, rev={a_note.get('revision') if a_note else None}",
        "A更新" in db_text_after_b
        and "B更新" not in db_text_after_b
        and page_b.get_by_text("保存冲突", exact=True).count() > 0,
    )
    add(
        "R2-01-load-baseline",
        "R2-01",
        "第二个标签页从数据库基线加载",
        "基线内容",
        b_text_at_load.strip()[:40],
        "基线内容" in b_text_at_load,
    )

    snaps = conflict_snapshots(page_b, note_id)
    local_texts = [s["text"] for s in snaps if s.get("side") == "local"]
    remote_texts = [s["text"] for s in snaps if s.get("side") == "remote"]
    add(
        "R2-01-both-sides-kept",
        "R2-01",
        "冲突时同时保留本地未提交内容与数据库较新内容",
        "local 含 B更新，remote 含 A更新",
        f"local={len(local_texts)}, remote={len(remote_texts)}",
        any("B更新" in t for t in local_texts)
        and any("A更新" in t for t in remote_texts),
    )

    # 用户选择保留我的修改
    page_b.get_by_role("button", name="保留我的修改").click()
    b_kept = wait_note_contains(page_b, "并发笔记", "B更新")
    page_b.wait_for_timeout(400)
    kept = note_by_title(page_b, "并发笔记") or {}
    snap_after_keep = conflict_snapshots(page_b, note_id)
    add(
        "R2-01-keep-mine",
        "R2-01",
        "保留我的修改会写入本地内容，并保存对方版本为副本",
        "数据库含 B更新，副本仍含 A更新",
        f"db={kept.get('text', '')[-24:]!r}, rev={kept.get('revision')}",
        "B更新" in kept.get("text", "")
        and b_kept
        and int(kept.get("revision", 0)) > base_rev + 1
        and any(
            s.get("side") == "remote" and "A更新" in s.get("text", "")
            for s in snap_after_keep
        ),
    )

    # A 仍停留在旧基线，再次保存 → 再次冲突
    page_a.locator(".tiptap").click()
    page_a.keyboard.press("Control+End")
    page_a.keyboard.type("｜A二次")
    wait_body_text(page_a, "这篇笔记在另一个标签页中被更新", timeout=12000)
    a_db_before_use = (note_by_title(page_a, "并发笔记") or {}).get("text", "")
    add(
        "R2-01-second-conflict",
        "R2-01",
        "A/B/A 交替编辑时后续保存仍能检测冲突",
        "A 出现冲突且数据库未被 A 二次覆盖",
        f"db={a_db_before_use[-24:]!r}",
        page_a.get_by_text("保存冲突", exact=True).count() > 0
        and "A二次" not in a_db_before_use,
    )

    page_a.get_by_role("button", name="使用已保存版本").click()
    page_a.wait_for_timeout(500)
    use_saved_text = editor_text(page_a)
    snaps_a = conflict_snapshots(page_a, note_id)
    add(
        "R2-01-use-saved",
        "R2-01",
        "选择使用已保存版本后正文切换为较新内容，本地内容保留为副本",
        "编辑器含 B更新，本地副本含 A二次",
        f"text={use_saved_text[-24:]!r}",
        "B更新" in use_saved_text
        and "A二次" not in use_saved_text
        and any(
            s.get("side") == "local" and "A二次" in s.get("text", "")
            for s in snaps_a
        ),
    )

    # 撤销 + 搜索基本回归
    page_a.locator(".tiptap").click()
    page_a.keyboard.press("Control+End")
    page_a.keyboard.type("撤销检查")
    page_a.wait_for_timeout(250)
    undo_button = page_a.get_by_role("button", name="撤销")
    undo_ok = not undo_button.is_disabled()
    if undo_ok:
        undo_button.click()
        page_a.wait_for_timeout(250)
    add(
        "R2-reg-undo",
        "回归",
        "并发改造后撤销仍正常工作",
        "撤销后不再包含「撤销检查」",
        f"enabled={undo_ok}",
        undo_ok and "撤销检查" not in editor_text(page_a),
    )

    page_a.locator('input[aria-label="搜索笔记"]').fill("并发笔记")
    page_a.wait_for_timeout(400)
    search_ok = page_a.get_by_text("搜索结果", exact=False).count() > 0
    add(
        "R2-reg-search",
        "回归",
        "搜索仍可按标题与正文命中",
        "出现搜索结果",
        search_ok,
        search_ok,
    )
    page_a.locator('input[aria-label="搜索笔记"]').fill("")
    context.close()

    # 近乎同时保存
    ctx2 = browser.new_context(viewport={"width": 1440, "height": 900})
    pa = ctx2.new_page()
    pa.goto(APP_URL, wait_until="domcontentloaded")
    wait_home_ready(pa)
    open_quick_note(pa)
    set_note_title(pa, "同时保存")
    pa.locator(".tiptap").click()
    pa.keyboard.type("起点")
    wait_status(pa, "已保存")

    pb = ctx2.new_page()
    pb.goto(APP_URL, wait_until="domcontentloaded")
    wait_home_ready(pb)
    open_note_in_sidebar(pb, "随手记", "同时保存")

    pa.locator(".tiptap").click()
    pa.keyboard.press("Control+End")
    pa.keyboard.type("｜AAA")
    pb.locator(".tiptap").click()
    pb.keyboard.press("Control+End")
    pb.keyboard.type("｜BBB")
    pa.wait_for_timeout(2200)

    sim_note = note_by_title(pa, "同时保存") or {}
    sim_text = sim_note.get("text", "")
    sim_id = sim_note.get("id", "")
    conflict_pages = pa.get_by_text("这篇笔记在另一个标签页中被更新", exact=False).count() > 0
    conflict_pages = conflict_pages or (
        pb.get_by_text("这篇笔记在另一个标签页中被更新", exact=False).count() > 0
    )
    sim_snaps = conflict_snapshots(pa, sim_id)
    loser_texts = [s.get("text", "") for s in sim_snaps]
    add(
        "R2-01-simultaneous",
        "R2-01",
        "两个标签页近乎同时保存时只有一个成功，另一个冲突且内容可找回",
        "数据库只含一方内容，另一方在副本中",
        f"db={sim_text[-20:]!r}, rev={sim_note.get('revision')}, snaps={len(sim_snaps)}",
        ("AAA" in sim_text) != ("BBB" in sim_text)
        and conflict_pages
        and any("AAA" in t or "BBB" in t for t in loser_texts),
    )
    ctx2.close()

    # 关闭页面时保留草稿
    ctx3 = browser.new_context(viewport={"width": 1440, "height": 900})
    pc = ctx3.new_page()
    pc.goto(APP_URL, wait_until="domcontentloaded")
    wait_home_ready(pc)
    open_quick_note(pc)
    set_note_title(pc, "关闭草稿")
    close_note = note_by_title(pc, "关闭草稿")
    pc.locator(".tiptap").click()
    pc.keyboard.type("关闭前的未保存输入")
    pc.close()

    pd = ctx3.new_page()
    pd.goto(APP_URL, wait_until="domcontentloaded")
    wait_home_ready(pd)
    saved_draft = draft_text(pd, close_note["id"]) if close_note else None
    open_note_in_sidebar(pd, "随手记", "关闭草稿")
    pd.wait_for_timeout(800)
    reopened_text = editor_text(pd)
    add(
        "R2-01-close-draft",
        "R2-01",
        "页面关闭后草稿保留，重开可恢复",
        "草稿存在或正文已恢复「关闭前的未保存输入」",
        f"draft={bool(saved_draft)}, text={reopened_text[-20:]!r}",
        "关闭前的未保存输入" in reopened_text
        or (saved_draft is not None and "关闭前的未保存输入" in saved_draft),
    )
    ctx3.close()


# ---------------------------------------------------------------- R2-02

def run_r2_02(browser):
    context = browser.new_context(viewport={"width": 1440, "height": 900})
    context.add_init_script(
        """
        (() => {
          const clipboard = navigator.clipboard
          if (!clipboard || !clipboard.writeText) return
          const original = clipboard.writeText.bind(clipboard)
          clipboard.writeText = async (text) => {
            window.__zhixuCopied = text
            try { return await original(text) } catch { return undefined }
          }
        })()
        """
    )
    page = context.new_page()
    page.goto(APP_URL, wait_until="domcontentloaded")
    wait_home_ready(page)
    open_quick_note(page)
    set_note_title(page, "存储失败测试")
    page.locator(".tiptap").click()
    page.keyboard.type("基线")
    wait_status(page, "已保存")
    note = note_by_title(page, "存储失败测试")
    note_id = note["id"]

    page.evaluate(JS_SAVE_ORIGINALS)

    # 1) IndexedDB 成功，localStorage 失败 → 仍应显示已保存
    page.evaluate(JS_BREAK_LS)
    page.locator(".tiptap").click()
    page.keyboard.press("Control+End")
    page.keyboard.type("｜LS失败")
    ls_saved = wait_note_contains(page, "存储失败测试", "LS失败")
    page.wait_for_timeout(300)
    db_after_ls = (note_by_title(page, "存储失败测试") or {}).get("text", "")
    status_ok_ls = page.get_by_text("已保存", exact=True).count() > 0
    add(
        "R2-02-idb-ok-ls-fail",
        "R2-02",
        "IndexedDB 成功、localStorage 失败时提示以真实结果为准",
        "显示已保存且数据库包含 LS失败",
        f"db={db_after_ls[-20:]!r}, statusSaved={status_ok_ls}",
        "LS失败" in db_after_ls and ls_saved and status_ok_ls,
    )
    page.evaluate(JS_RESTORE_STORAGE)

    # 2) IndexedDB 失败，localStorage 成功 → 草稿已保留
    page.evaluate(JS_BREAK_IDB_WRITES)
    page.locator(".tiptap").click()
    page.keyboard.press("Control+End")
    page.keyboard.type("｜IDB失败")
    wait_body_text(page, "草稿已保留在本地", timeout=12000)
    page.wait_for_timeout(300)
    draft_after_idb = draft_text(page, note_id)
    add(
        "R2-02-idb-fail-ls-ok",
        "R2-02",
        "IndexedDB 失败、localStorage 成功时明确提示草稿已保留",
        "出现草稿已保留提示且草稿包含输入",
        f"draft={'yes' if draft_after_idb else 'no'}",
        draft_after_idb is not None and "IDB失败" in draft_after_idb,
    )
    page.evaluate(JS_RESTORE_STORAGE)
    page.get_by_role("button", name="重试保存").click()
    retry_idb_ok = wait_note_contains(page, "存储失败测试", "IDB失败")
    page.wait_for_timeout(400)
    db_after_retry = (note_by_title(page, "存储失败测试") or {}).get("text", "")
    add(
        "R2-02-retry-after-idb",
        "R2-02",
        "存储恢复后重试保存成功并核对数据库",
        "数据库包含 IDB失败，出现核对提示",
        f"db={db_after_retry[-20:]!r}",
        "IDB失败" in db_after_retry
        and retry_idb_ok
        and page.get_by_text("核对数据库内容", exact=False).count() > 0,
    )

    # 3) 双存储同时失败
    page.evaluate(JS_BREAK_LS)
    page.evaluate(JS_BREAK_IDB_WRITES)
    page.locator(".tiptap").click()
    page.keyboard.press("Control+End")
    page.keyboard.type("｜双失败")
    wait_body_text(page, "内容尚未保存", timeout=12000)
    page.wait_for_timeout(300)
    body_text = page.inner_text("body")
    editor_now = editor_text(page)
    no_draft = draft_text(page, note_id) is None
    add(
        "R2-02-both-fail",
        "R2-02",
        "双存储同时失败时明确显示内容尚未保存且不清空编辑器",
        "提示内容尚未保存、编辑器保留输入、不承诺草稿已保留",
        f"text={editor_now[-16:]!r}, draftAbsent={no_draft}",
        "内容尚未保存" in body_text
        and "双失败" in editor_now
        and no_draft
        and "草稿已保留" not in body_text,
    )

    page.evaluate(JS_RESTORE_STORAGE)
    page.get_by_role("button", name="重试保存").click()
    retry_both_ok = wait_note_contains(page, "存储失败测试", "双失败")
    page.wait_for_timeout(400)
    db_final = (note_by_title(page, "存储失败测试") or {}).get("text", "")
    add(
        "R2-02-retry-both-recovered",
        "R2-02",
        "双存储恢复后允许重新保存并核对数据库内容",
        "数据库包含双失败",
        f"db={db_final[-20:]!r}",
        "双失败" in db_final
        and retry_both_ok
        and page.get_by_text("核对数据库内容", exact=False).count() > 0,
    )

    # 4) 复制当前内容：重新制造一次双存储失败来验证复制按钮
    page.evaluate(JS_SAVE_ORIGINALS)
    page.evaluate(JS_BREAK_LS)
    page.evaluate(JS_BREAK_IDB_WRITES)
    page.locator(".tiptap").click()
    page.keyboard.press("Control+End")
    page.keyboard.type("｜复制内容")
    wait_body_text(page, "内容尚未保存", timeout=12000)
    page.get_by_role("button", name="复制当前内容").click()
    page.wait_for_timeout(500)
    copied = page.evaluate("() => window.__zhixuCopied || ''")
    add(
        "R2-02-copy-current",
        "R2-02",
        "双存储失败时提供复制当前内容且复制到完整正文",
        "复制内容包含「复制内容」",
        f"copied={copied[-24:]!r}",
        "复制内容" in copied,
    )
    page.evaluate(JS_RESTORE_STORAGE)
    context.close()


# ---------------------------------------------------------------- R2-03 / R2-05

def run_r2_03_05(browser):
    temp_dir = Path(tempfile.mkdtemp(prefix="zhixu-r2-backup-"))
    export_path = temp_dir / "sample-backup.json"

    # 源环境：导出含示例数据与概念的备份
    src_ctx = browser.new_context(viewport={"width": 1440, "height": 900})
    spage = src_ctx.new_page()
    spage.goto(APP_URL, wait_until="domcontentloaded")
    wait_home_ready(spage)
    courses = db_rows(spage, "courses")
    notes = db_rows(spage, "notes")
    math = next((c for c in courses if c.get("title") == "高等数学"), None)
    sample_note = next((n for n in notes if n.get("courseId") == (math or {}).get("id")), None)
    now = int(time.time() * 1000)
    concept = {
        "id": "r2-concept-limit",
        "courseId": math["id"],
        "name": "极限",
        "summary": "",
        "noteIds": [sample_note["id"]],
        "createdAt": now,
        "updatedAt": now,
    }
    concept_b = {
        "id": "r2-concept-continuity",
        "courseId": math["id"],
        "name": "连续",
        "summary": "",
        "noteIds": [],
        "createdAt": now + 1,
        "updatedAt": now + 1,
    }
    relation = {
        "id": "r2-relation-a",
        "fromConceptId": concept["id"],
        "toConceptId": concept_b["id"],
        "kind": "prerequisite",
        "createdAt": now + 2,
    }
    spage.evaluate(
        """([concepts, relations]) => new Promise((resolve, reject) => {
          const req = indexedDB.open('zhixu-atlas')
          req.onsuccess = () => {
            const db = req.result
            const tx = db.transaction(['concepts', 'relations'], 'readwrite')
            concepts.forEach((c) => tx.objectStore('concepts').put(c))
            relations.forEach((r) => tx.objectStore('relations').put(r))
            tx.oncomplete = () => { db.close(); resolve(true) }
            tx.onerror = () => reject(tx.error)
          }
          req.onerror = () => reject(req.error)
        })""",
        [[concept, concept_b], [relation]],
    )
    spage.wait_for_timeout(400)

    spage.locator('aside button[aria-label="数据备份"]').click()
    spage.get_by_role("dialog", name="数据备份").wait_for(timeout=5000)
    with spage.expect_download(timeout=15000) as download_info:
        spage.get_by_role("button", name="导出备份文件").click()
    download_info.value.save_as(str(export_path))
    backup = json.loads(export_path.read_text(encoding="utf-8"))
    src_ctx.close()

    # 目标环境：自带示例 + 用户同名课程/笔记
    ctx = browser.new_context(viewport={"width": 1440, "height": 900})
    page = ctx.new_page()
    page.goto(APP_URL, wait_until="domcontentloaded")
    wait_home_ready(page)

    aside = page.locator('aside[aria-label="课程与笔记侧栏"]')
    aside.get_by_role("button", name="新建课程").click()
    aside.get_by_label("新课程名称").fill("高等数学")
    aside.get_by_label("新课程名称").press("Enter")
    page.wait_for_timeout(500)
    aside.get_by_text("高等数学", exact=True).last.click()
    page.wait_for_timeout(300)
    aside.get_by_role("button", name="新建笔记").click()
    page.locator('input[aria-label="笔记标题"]').wait_for(timeout=8000)
    set_note_title(page, "极限：从「接近」理解变化")
    page.locator(".tiptap").click()
    page.keyboard.type("用户自己的同名笔记")
    wait_any_note_contains(page, "极限：从「接近」理解变化", "用户自己的同名笔记")

    before_courses = db_rows(page, "courses")
    before_notes = db_rows(page, "notes")

    page.locator('aside button[aria-label="数据备份"]').click()
    dialog = page.get_by_role("dialog", name="数据备份")
    dialog.wait_for(timeout=5000)
    page.locator('input[aria-label="备份文件"]').set_input_files(str(export_path))
    page.get_by_role("button", name="确认恢复").wait_for(timeout=8000)
    preview_text = page.get_by_test_id("restore-plan").inner_text()
    page.get_by_role("button", name="确认恢复").click()
    page.get_by_test_id("restore-result").wait_for(timeout=15000)
    page.wait_for_timeout(800)

    after_courses = db_rows(page, "courses")
    after_notes = db_rows(page, "notes")
    after_concepts = db_rows(page, "concepts")
    after_relations = db_rows(page, "relations")

    sample_courses = [c for c in after_courses if c.get("title") == "高等数学"]
    sample_course_count = sum(1 for c in sample_courses if c.get("source") == "sample")
    user_course_count = sum(1 for c in sample_courses if c.get("source") != "sample")
    add(
        "R2-03-sample-course-dedupe",
        "R2-03",
        "恢复完整备份不会重复生成示例课程",
        "示例课程 1 门，用户同名课程保留 1 门",
        f"sample={sample_course_count}, user={user_course_count}",
        sample_course_count == 1 and user_course_count == 1,
    )

    same_title_notes = [n for n in after_notes if n.get("title") == "极限：从「接近」理解变化"]
    sample_note_count = sum(1 for n in same_title_notes if n.get("source") == "sample")
    user_note = next((n for n in same_title_notes if n.get("source") != "sample"), None)
    add(
        "R2-03-sample-note-dedupe",
        "R2-03",
        "恢复完整备份不会重复生成示例笔记，也不误删用户同名笔记",
        "示例笔记 1 篇，用户同名笔记仍在且正文不变",
        f"sample={sample_note_count}, userNote={'yes' if user_note else 'no'}, "
        f"text={(user_note or {}).get('text', '')[:24]!r}",
        sample_note_count == 1
        and user_note is not None
        and "用户自己的同名笔记" in (user_note.get("text") or ""),
    )
    add(
        "R2-03-existing-counts-stable",
        "R2-03",
        "示例去重后现有课程与笔记数量不增加",
        f"courses={len(before_courses)}, notes={len(before_notes)}",
        f"courses={len(after_courses)}, notes={len(after_notes)}",
        len(after_courses) == len(before_courses)
        and len(after_notes) == len(before_notes),
    )

    note_ids = {n["id"] for n in after_notes}
    concept_ids = {c["id"] for c in after_concepts}
    refs_ok = all(
        all(note_id in note_ids for note_id in c.get("noteIds", []))
        for c in after_concepts
    ) and all(
        r.get("fromConceptId") in concept_ids and r.get("toConceptId") in concept_ids
        for r in after_relations
    )
    add(
        "R2-03-references-valid",
        "R2-03",
        "示例与其他记录的引用在恢复后仍然有效",
        "概念引用的笔记存在、关联的概念存在",
        f"concepts={len(after_concepts)}, relations={len(after_relations)}",
        refs_ok and len(after_concepts) >= 2 and len(after_relations) >= 1,
    )

    # R2-04 预览透明化
    add(
        "R2-04-preview-visible",
        "R2-04",
        "恢复前展示新增/更新/冲突/跳过数量",
        "预览包含四类计数",
        preview_text.replace("\n", " | ")[:120],
        all(token in preview_text for token in ("新增", "更新", "冲突", "跳过")),
    )

    result_text = page.get_by_test_id("restore-result").inner_text()
    add(
        "R2-04-result-visible",
        "R2-04",
        "恢复后展示实际处理结果而非笼统成功",
        "结果包含课程/笔记等实际计数",
        result_text.replace("\n", " | ")[:120],
        "恢复完成" in result_text and "新增" in result_text and "更新" in result_text,
    )

    # R2-05 从旧备份恢复单篇笔记为独立副本
    select = page.get_by_label("选择备份中的笔记")
    option_values = select.locator("option").evaluate_all(
        "(opts) => opts.map((o) => ({value: o.value, text: o.textContent}))"
    )
    target = next(
        (o for o in option_values if "常用公式速记" in (o["text"] or "")),
        None,
    )
    if target:
        select.select_option(value=target["value"])
        page.wait_for_timeout(300)
    confirm_copy = page.get_by_role("button", name="确认恢复为独立副本")
    add(
        "R2-05-preview-confirm",
        "R2-05",
        "从旧备份取回单篇笔记前提供预览与确认",
        "显示恢复副本预览与确认按钮",
        f"target={'yes' if target else 'no'}, confirm={confirm_copy.count()}",
        target is not None and confirm_copy.count() == 1,
    )

    source_note = next(
        (n for n in backup["data"]["notes"] if n["title"] == "常用公式速记"), None
    )
    source_text_before = (
        note_by_title(page, "常用公式速记") or {}
    ).get("text", "")
    confirm_copy.click()
    page.wait_for_timeout(1500)
    copy_note = next(
        (
            n
            for n in db_rows(page, "notes")
            if "（恢复副本）" in (n.get("title") or "")
            and "常用公式速记" in (n.get("title") or "")
        ),
        None,
    )
    original_after = note_by_title(page, "常用公式速记") or {}
    add(
        "R2-05-note-copy-created",
        "R2-05",
        "旧备份中的笔记恢复为新的独立副本，原笔记保持不变",
        "新 ID、标题标记恢复副本、正文一致、原笔记不变",
        f"id={copy_note.get('id') if copy_note else None}, "
        f"title={copy_note.get('title') if copy_note else None}",
        copy_note is not None
        and copy_note["id"] != original_after.get("id")
        and copy_note.get("text") == source_text_before
        and original_after.get("text") == source_text_before,
    )
    same_course = (
        copy_note is not None
        and original_after.get("courseId") == copy_note.get("courseId")
    )
    add(
        "R2-05-course-assignment",
        "R2-05",
        "恢复副本正确归属原课程",
        "副本与源笔记同课程",
        f"copy={copy_note.get('courseId') if copy_note else None}, "
        f"src={original_after.get('courseId')}",
        same_course,
    )
    concepts_after_copy = db_rows(page, "concepts")
    copied_refs = [
        c
        for c in concepts_after_copy
        if copy_note and copy_note["id"] in c.get("noteIds", [])
    ]
    add(
        "R2-05-no-concept-links",
        "R2-05",
        "恢复副本不复制概念关联",
        "没有概念引用副本",
        f"refs={len(copied_refs)}",
        len(copied_refs) == 0
        and len(concepts_after_copy) == len(after_concepts),
    )
    open_copy = page.get_by_role("button", name="打开副本")
    if open_copy.count() > 0:
        open_copy.click()
        page.wait_for_timeout(1000)
    add(
        "R2-05-open-copy",
        "R2-05",
        "可打开恢复出的副本",
        "编辑器标题含恢复副本",
        editor_title(page),
        "恢复副本" in editor_title(page),
    )
    ctx.close()


# ---------------------------------------------------------------- R2-04 孤儿记录

def run_r2_04(browser):
    temp_dir = Path(tempfile.mkdtemp(prefix="zhixu-r2-orphan-"))
    backup_path = temp_dir / "orphan-backup.json"
    now = int(time.time() * 1000)

    courses = [
        {
            "id": "r2-orphan-course",
            "title": "孤儿测试课程",
            "source": "user",
            "createdAt": now,
            "updatedAt": now,
        }
    ]
    notes = [
        {
            "id": "r2-orphan-ok-note",
            "courseId": "r2-orphan-course",
            "title": "可恢复笔记",
            "content": doc_node("可恢复笔记正文"),
            "text": "可恢复笔记正文",
            "source": "user",
            "createdAt": now,
            "updatedAt": now,
        },
        {
            "id": "r2-orphan-missing-note",
            "courseId": "r2-not-exist-course",
            "title": "缺少课程的笔记",
            "content": doc_node("孤儿笔记正文"),
            "text": "孤儿笔记正文",
            "source": "user",
            "createdAt": now + 1,
            "updatedAt": now + 1,
        },
    ]
    concepts = [
        {
            "id": "r2-orphan-concept",
            "courseId": "r2-not-exist-course",
            "name": "孤儿概念",
            "summary": "",
            "noteIds": ["r2-orphan-ok-note", "r2-orphan-missing-note"],
            "createdAt": now,
            "updatedAt": now,
        }
    ]
    relations = [
        {
            "id": "r2-orphan-relation",
            "fromConceptId": "r2-orphan-concept",
            "toConceptId": "r2-missing-concept",
            "kind": "related",
            "createdAt": now,
        }
    ]
    backup_path.write_text(
        json.dumps(
            make_backup(courses, notes, concepts, relations), ensure_ascii=False
        ),
        encoding="utf-8",
    )

    ctx = browser.new_context(viewport={"width": 1440, "height": 900})
    page = ctx.new_page()
    page.goto(APP_URL, wait_until="domcontentloaded")
    wait_home_ready(page)
    before = {
        "notes": len(db_rows(page, "notes")),
        "concepts": len(db_rows(page, "concepts")),
        "relations": len(db_rows(page, "relations")),
    }

    page.locator('aside button[aria-label="数据备份"]').click()
    page.get_by_role("dialog", name="数据备份").wait_for(timeout=5000)
    page.locator('input[aria-label="备份文件"]').set_input_files(str(backup_path))
    page.get_by_role("button", name="确认恢复").wait_for(timeout=8000)
    preview = page.get_by_test_id("restore-plan").inner_text()
    add(
        "R2-04-preview-skip-reasons",
        "R2-04",
        "恢复预览明确列出跳过数量与原因",
        "预览含「缺少所属课程」与「关联的概念缺失」",
        preview.replace("\n", " | ")[:160],
        "缺少所属课程" in preview and "关联的概念缺失" in preview,
    )

    page.get_by_role("button", name="确认恢复").click()
    page.get_by_test_id("restore-result").wait_for(timeout=15000)
    page.wait_for_timeout(600)
    result = page.get_by_test_id("restore-result").inner_text()
    add(
        "R2-04-partial-not-full",
        "R2-04",
        "部分跳过时明确说明是部分恢复",
        "结果含「部分恢复」且不宣称全部成功",
        result.replace("\n", " | ")[:160],
        "部分恢复" in result and "全部可导入记录已合并" not in result,
    )

    after_notes = db_rows(page, "notes")
    orphan_present = any(
        n.get("title") == "缺少课程的笔记" for n in after_notes
    )
    ok_present = any(n.get("title") == "可恢复笔记" for n in after_notes)
    add(
        "R2-04-orphan-skipped",
        "R2-04",
        "缺少所属课程的笔记确实被跳过，可恢复笔记正常导入",
        "孤儿笔记不存在，可恢复笔记存在",
        f"orphan={orphan_present}, ok={ok_present}",
        (not orphan_present) and ok_present and len(after_notes) == before["notes"] + 1,
    )
    ctx.close()


# ---------------------------------------------------------------- R2-06

def run_r2_06(browser):
    temp_dir = Path(tempfile.mkdtemp(prefix="zhixu-r2-error-"))
    backup_path = temp_dir / "new-data.json"
    now = int(time.time() * 1000)
    courses = [
        {
            "id": "r2-error-course",
            "title": "错误提示课程",
            "source": "user",
            "createdAt": now,
            "updatedAt": now,
        }
    ]
    notes = [
        {
            "id": "r2-error-note",
            "courseId": "r2-error-course",
            "title": "错误提示笔记",
            "content": doc_node("错误提示正文"),
            "text": "错误提示正文",
            "source": "user",
            "createdAt": now,
            "updatedAt": now,
        }
    ]
    backup_path.write_text(
        json.dumps(make_backup(courses, notes), ensure_ascii=False), encoding="utf-8"
    )

    ctx = browser.new_context(viewport={"width": 1440, "height": 900})
    page = ctx.new_page()
    page.goto(APP_URL, wait_until="domcontentloaded")
    wait_home_ready(page)
    page.evaluate(JS_SAVE_ORIGINALS)

    page.locator('aside button[aria-label="数据备份"]').click()
    page.get_by_role("dialog", name="数据备份").wait_for(timeout=5000)
    page.locator('input[aria-label="备份文件"]').set_input_files(str(backup_path))
    page.get_by_role("button", name="确认恢复").wait_for(timeout=8000)

    page.evaluate(JS_BREAK_IDB_WRITES)
    page.get_by_role("button", name="确认恢复").click()
    wait_body_text(page, "恢复已中止", timeout=15000)
    page.wait_for_timeout(400)
    error_text = page.locator('[role="alert"]').first.inner_text()
    add(
        "R2-06-friendly-message",
        "R2-06",
        "底层数据库错误转换为中文提示，不暴露英文堆栈",
        "包含中文原因，不含 AbortError",
        error_text.replace("\n", " | ")[:120],
        "AbortError" not in error_text
        and ("写入被中断" in error_text or "本地数据库" in error_text),
    )
    page.evaluate(JS_RESTORE_STORAGE)
    ctx.close()


def main():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        DETAILS["environment"] = {
            "appUrl": APP_URL,
            "browser": browser.version,
            "headless": True,
        }

        run_r2_01(browser)
        run_r2_02(browser)
        run_r2_03_05(browser)
        run_r2_04(browser)
        run_r2_06(browser)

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
