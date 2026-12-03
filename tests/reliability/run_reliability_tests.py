#!/usr/bin/env python3
"""知序 ATLAS｜可靠性修复回归测试（AT-01 / AT-02 / AT-03）。

运行前提：dev server 已在 http://127.0.0.1:5180 运行。
每个场景使用独立浏览器上下文（独立 IndexedDB + localStorage），
不会影响日常使用的数据。结果写入 tests/reliability/report.json。
"""

import json
import re
import tempfile
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
TEST_DIR = ROOT / "tests" / "reliability"
REPORT_PATH = TEST_DIR / "report.json"
APP_URL = "http://127.0.0.1:5180"

RESULTS = []
DETAILS = {}
TIMINGS = {}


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

JS_DB_PUT_MANY = """([store, rows]) => new Promise((resolve, reject) => {
  const req = indexedDB.open('zhixu-atlas')
  req.onsuccess = () => {
    const db = req.result
    const tx = db.transaction(store, 'readwrite')
    rows.forEach((row) => tx.objectStore(store).put(row))
    tx.oncomplete = () => { db.close(); resolve(true) }
    tx.onerror = () => reject(tx.error)
  }
  req.onerror = () => reject(req.error)
})"""

JS_EDITOR_STATS = """() => {
  const editor = document.querySelector('.tiptap')
  if (!editor) return null
  const text = editor.innerText || ''
  return {
    text,
    chars: text.replace(/\\s+/g, '').length,
    h1: editor.querySelectorAll('h1').length,
    h2: editor.querySelectorAll('h2').length,
    h3: editor.querySelectorAll('h3').length,
    ul: editor.querySelectorAll('ul li').length,
    quote: editor.querySelectorAll('blockquote').length,
    hr: editor.querySelectorAll('hr').length,
    pre: editor.querySelectorAll('pre').length,
    preText: Array.from(editor.querySelectorAll('pre')).map((el) => el.innerText).join('\\n'),
    title: document.querySelector('input[aria-label="笔记标题"]')?.value || '',
    course: document.querySelector('main span[aria-label="所属课程"]')?.textContent?.trim() || '',
  }
}"""


def wait_home(page, timeout=15000):
    page.locator('main button[aria-label="随手记"]').wait_for(timeout=timeout)


def read_editor(page):
    return page.evaluate(JS_EDITOR_STATS) or {}


def wait_saved(page, timeout=10000):
    page.wait_for_function(
        """() => Array.from(document.querySelectorAll('span'))
          .some((el) => (el.textContent || '').trim() === '已保存')""",
        timeout=timeout,
    )


def wait_editor_text(page, needle, timeout=10000):
    page.wait_for_function(
        """(t) => {
          const el = document.querySelector('.tiptap')
          return !!el && (el.innerText || '').includes(t)
        }""",
        arg=needle,
        timeout=timeout,
    )


def open_quick_note(page):
    wait_home(page)
    page.locator('main button[aria-label="随手记"]').click()
    page.locator('input[aria-label="笔记标题"]').wait_for(timeout=10000)
    page.wait_for_timeout(300)


def set_note_title(page, title):
    field = page.locator('input[aria-label="笔记标题"]')
    field.fill(title)
    page.locator('.tiptap').click()
    # 等待标题防抖保存（600ms）完成，确保刷新后标题仍在数据库里
    page.wait_for_timeout(900)


def open_note_in_sidebar(page, course_title, note_title, timeout=15000):
    aside = page.locator('aside[aria-label="课程与笔记侧栏"]')
    aside.get_by_text(course_title, exact=True).first.click()
    page.wait_for_timeout(250)
    aside.get_by_text(note_title, exact=True).first.click()
    page.wait_for_function(
        """(t) => {
          const el = document.querySelector('input[aria-label="笔记标题"]')
          return !!el && el.value === t
        }""",
        arg=note_title,
        timeout=timeout,
    )
    page.wait_for_timeout(500)


def db_notes(page):
    return page.evaluate(JS_DB_GET_ALL, "notes")


def note_by_title(page, title):
    return next((note for note in db_notes(page) if note.get("title") == title), None)


# ---------------------------------------------------------------- AT-02 fixture

def build_at02_fixture():
    long_section = (
        "这一节把极限、导数与连续放在一起复习，重点是先识别结构，"
        "再决定用等价无穷小、洛必达法则还是直接代入。"
    )
    long_body = "\n\n".join([long_section] * 260)
    lines = [
        "# 第一章 极限与近似",
        "",
        "## 1.1 常见符号",
        "",
        "近似写作 $a \\approx b$，分式写作 $\\frac{a}{b}$，极限写作 $\\lim_{n \\to \\infty} a_n$。",
        "",
        "公式之外也必须保留原文：\\approx、\\frac、\\lim，以及集合 \\{x | x > 0\\}。",
        "",
        "### 1.1.1 注意",
        "",
        "- 公式外的反斜杠属于原文",
        "- 公式内的反斜杠原样保留",
        "",
        "#### 更深的标题",
        "",
        "> 引用：先看结构，再代公式。",
        "",
        "```python",
        "import re",
        'pattern = re.compile(r"\\d+")',
        'print("第一行\\n第二行")',
        "def square(x):",
        "    return x ** 2",
        "```",
        "",
        "## 1.2 中文章节",
        "",
        long_body,
    ]
    return "\n".join(lines)


# ---------------------------------------------------------------- AT-01

def run_at01(p, browser):
    context = browser.new_context(viewport={"width": 1440, "height": 900})
    context.grant_permissions(["clipboard-read", "clipboard-write"])
    page = context.new_page()
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(APP_URL, wait_until="domcontentloaded")
    wait_home(page)
    page.wait_for_timeout(600)

    # 场景 1：输入后立即刷新（保存计时器尚未触发）
    open_quick_note(page)
    set_note_title(page, "草稿测试A")
    editor = page.locator(".tiptap")
    editor.click()
    first_text = "立即刷新也不能丢这段文字"
    page.keyboard.type(first_text)

    status_now = page.evaluate(
        """() => Array.from(document.querySelectorAll('span'))
          .map((el) => (el.textContent || '').trim())
          .find((t) => t === '保存中' || t === '已保存') || ''"""
    )
    note_a = note_by_title(page, "草稿测试A")
    draft_raw = None
    if note_a:
        draft_raw = page.evaluate(
            """(id) => localStorage.getItem('zhixu-atlas:draft:v2:' + id)
              || localStorage.getItem('zhixu-atlas:draft:v1:' + id)""",
            note_a["id"],
        )
    add(
        "AT01-imm-draft",
        "AT-01",
        "输入后立即刷新前，草稿已同步写入本地",
        "存在草稿且状态为保存中/已保存",
        f"status={status_now}, draft={'yes' if draft_raw else 'no'}",
        bool(draft_raw) and status_now in ("保存中", "已保存"),
    )

    t0 = time.perf_counter()
    page.reload(wait_until="domcontentloaded")
    TIMINGS["immediateReloadMs"] = round((time.perf_counter() - t0) * 1000)
    wait_home(page)
    open_note_in_sidebar(page, "随手记", "草稿测试A")
    imm_text = read_editor(page).get("text", "")
    add(
        "AT01-imm-restore",
        "AT-01",
        "立即刷新后重新打开，正文完整恢复",
        first_text,
        imm_text.strip()[:60],
        first_text in imm_text,
    )

    # 场景 2：输入后约 250ms 刷新
    page.locator(".tiptap").click()
    page.keyboard.type("｜二百五十毫秒刷新")
    page.wait_for_timeout(250)
    page.reload(wait_until="domcontentloaded")
    wait_home(page)
    open_note_in_sidebar(page, "随手记", "草稿测试A")
    merged = read_editor(page).get("text", "")
    add(
        "AT01-250ms-restore",
        "AT-01",
        "约 250ms 后刷新，两段输入都在",
        "立即刷新…｜二百五十毫秒刷新",
        merged.strip()[:80],
        first_text in merged and "二百五十毫秒刷新" in merged,
    )

    # 场景 3：快速切换笔记（新建第二篇，输入后立刻切走再切回）
    page.locator('aside[aria-label="课程与笔记侧栏"]').get_by_role(
        "button", name="新建笔记"
    ).click()
    page.locator('input[aria-label="笔记标题"]').wait_for(timeout=10000)
    # 新建笔记落库后才切换编辑器，等待标题重置为新笔记，避免把标题写进上一篇
    page.wait_for_function(
        """() => document.querySelector('input[aria-label="笔记标题"]')?.value === '未命名笔记'""",
        timeout=10000,
    )
    set_note_title(page, "草稿测试B")
    page.locator(".tiptap").click()
    page.keyboard.type("B笔记切换前的内容")
    aside = page.locator('aside[aria-label="课程与笔记侧栏"]')
    aside.get_by_text("草稿测试A", exact=True).first.click()
    page.wait_for_function(
        """() => document.querySelector('input[aria-label="笔记标题"]')?.value === '草稿测试A'""",
        timeout=10000,
    )
    aside.get_by_text("草稿测试B", exact=True).first.click()
    page.wait_for_function(
        """() => document.querySelector('input[aria-label="笔记标题"]')?.value === '草稿测试B'""",
        timeout=10000,
    )
    page.wait_for_timeout(300)
    switch_text = read_editor(page).get("text", "")
    add(
        "AT01-fast-switch",
        "AT-01",
        "快速切换笔记后切回，内容仍在",
        "B笔记切换前的内容",
        switch_text.strip()[:60],
        "B笔记切换前的内容" in switch_text,
    )

    # 场景 4：直接关闭页面再重开（同一浏览器上下文）
    page.locator(".tiptap").click()
    page.keyboard.type("｜关闭重开保留")
    page.close()

    page2 = context.new_page()
    page2.on("pageerror", lambda error: errors.append(str(error)))
    page2.goto(APP_URL, wait_until="domcontentloaded")
    wait_home(page2)
    open_note_in_sidebar(page2, "随手记", "草稿测试B")
    reopened = read_editor(page2).get("text", "")
    add(
        "AT01-close-reopen",
        "AT-01",
        "关闭页面后重新打开，未保存内容被恢复",
        "关闭重开保留",
        reopened.strip()[:80],
        "关闭重开保留" in reopened,
    )

    # 场景 5：长文输入（4500+ 字符）后快速刷新
    long_text = "长文输入测试：" + "极限与连续是高等数学的基础。" * 350
    page2.locator(".tiptap").click()
    page2.keyboard.press("Control+End")
    page2.keyboard.insert_text(long_text)
    page2.wait_for_timeout(250)
    page2.reload(wait_until="domcontentloaded")
    wait_home(page2)
    open_note_in_sidebar(page2, "随手记", "草稿测试B")
    long_stats = read_editor(page2)
    add(
        "AT01-long-text",
        "AT-01",
        "4500+ 字符长文刷新后不丢失",
        f">= {len(long_text)} 字符且包含结尾标记",
        f"chars={long_stats.get('chars')}",
        long_stats.get("chars", 0) >= len(long_text.replace(" ", ""))
        and "极限与连续是高等数学的基础" in long_stats.get("text", ""),
    )

    # 场景 6：分叉草稿不覆盖较新的已保存版本
    saved_text = "这是数据库中较新的已保存版本"
    page2.evaluate(
        JS_DB_PUT_MANY,
        [
            "notes",
            [
                {
                    "id": note_a["id"],
                    "courseId": note_a["courseId"],
                    "title": "草稿测试A",
                    "content": {
                        "type": "doc",
                        "content": [
                            {
                                "type": "paragraph",
                                "content": [{"type": "text", "text": saved_text}],
                            }
                        ],
                    },
                    "text": saved_text,
                    "source": "user",
                    "createdAt": note_a["createdAt"],
                    "updatedAt": int(time.time() * 1000) + 10_000,
                }
            ],
        ],
    )
    fresh_a = note_by_title(page2, "草稿测试A")
    stale_draft = {
        "noteId": note_a["id"],
        "title": "草稿测试A",
        "content": {
            "type": "doc",
            "content": [
                {
                    "type": "paragraph",
                    "content": [{"type": "text", "text": "较旧的未保存草稿"}],
                }
            ],
        },
        "text": "较旧的未保存草稿",
        "baseUpdatedAt": fresh_a["updatedAt"] - 5000,
        "savedAt": fresh_a["updatedAt"] + 5000,
    }
    page2.evaluate(
        """([key, value]) => localStorage.setItem(key, JSON.stringify(value))""",
        [f"zhixu-atlas:draft:v1:{note_a['id']}", stale_draft],
    )
    page2.reload(wait_until="domcontentloaded")
    wait_home(page2)
    open_note_in_sidebar(page2, "随手记", "草稿测试A")
    conflict_text = read_editor(page2).get("text", "")
    prompt_visible = page2.get_by_text("检测到上次未保存的草稿", exact=False).count() > 0
    add(
        "AT01-no-newer-overwrite",
        "AT-01",
        "分叉草稿不会自动覆盖较新的已保存版本",
        "正文为已保存版本，并出现恢复提示",
        f"text={conflict_text.strip()[:40]!r}, prompt={prompt_visible}",
        saved_text in conflict_text and "较旧的未保存草稿" not in conflict_text and prompt_visible,
    )

    if prompt_visible:
        page2.get_by_role("button", name="忽略").click()
        page2.wait_for_timeout(200)
        after_ignore = page2.evaluate(JS_DB_GET_ALL, "notes")
        kept = next((n for n in after_ignore if n.get("id") == note_a["id"]), {})
        add(
            "AT01-ignore-keeps-db",
            "AT-01",
            "忽略草稿后数据库内容保持不变",
            saved_text,
            (kept.get("text") or "")[:40],
            saved_text in (kept.get("text") or ""),
        )

    # 场景 7：撤销仍然可用
    page2.locator(".tiptap").click()
    page2.keyboard.press("Control+End")
    page2.keyboard.type("撤销测试")
    page2.wait_for_timeout(300)
    undo_button = page2.get_by_role("button", name="撤销")
    undo_enabled = not undo_button.is_disabled()
    if undo_enabled:
        undo_button.click()
        page2.wait_for_timeout(200)
    after_undo = read_editor(page2).get("text", "")
    add(
        "AT01-undo",
        "AT-01",
        "自动保存改造后撤销仍正常工作",
        "撤销后不再包含「撤销测试」",
        f"enabled={undo_enabled}, text={after_undo.strip()[-20:]!r}",
        undo_enabled and "撤销测试" not in after_undo,
    )

    add(
        "AT01-no-page-errors",
        "AT-01",
        "整个流程没有未捕获的页面错误",
        "0 个错误",
        len(errors),
        len(errors) == 0,
        note="; ".join(errors[:3]),
    )

    context.close()


# ---------------------------------------------------------------- AT-02

def run_at02(p, browser):
    fixture = build_at02_fixture()
    context = browser.new_context(viewport={"width": 1440, "height": 900})
    context.grant_permissions(["clipboard-read", "clipboard-write"])
    # 记录复制调用内容，避免依赖操作系统的真实剪贴板状态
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
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(APP_URL, wait_until="domcontentloaded")
    wait_home(page)
    page.wait_for_timeout(600)

    page.locator('main button[aria-label="导入并整理"]').click()
    dialog = page.get_by_role("dialog", name="导入并整理")
    dialog.wait_for(timeout=5000)
    dialog.get_by_label("粘贴笔记内容").fill(fixture)
    dialog.get_by_role("button", name="开始整理").click()
    dialog.wait_for(state="detached", timeout=30000)
    page.locator('input[aria-label="笔记标题"]').wait_for(timeout=15000)
    page.wait_for_timeout(1200)

    stats = read_editor(page)
    text = stats.get("text", "")
    for token in ("\\approx", "\\frac", "\\lim"):
        add(
            f"AT02-keep-{token.strip(chr(92))}",
            "AT-02",
            f"公式命令 {token} 的反斜杠保留",
            token,
            token if token in text else f"缺失（text 前 80 字：{text[:80]!r}）",
            token in text,
        )

    code_ok = 'r"\\d+"' in stats.get("preText", "") and "print(" in stats.get("preText", "")
    add(
        "AT02-python-block",
        "AT-02",
        "Python 代码块原样保留（含正则与转义）",
        'r"\\d+" 与 print(...)',
        stats.get("preText", "")[:80],
        code_ok,
    )
    add(
        "AT02-headings",
        "AT-02",
        "多级标题结构识别",
        "h1>=1, h2>=2, h3>=2",
        f"h1={stats.get('h1')}, h2={stats.get('h2')}, h3={stats.get('h3')}",
        stats.get("h1", 0) >= 1
        and stats.get("h2", 0) >= 2
        and stats.get("h3", 0) >= 2,
    )
    add(
        "AT02-chinese-section",
        "AT-02",
        "中文章节与列表完整保留",
        "包含「第一章 极限与近似」与至少 2 个列表项",
        f"ul={stats.get('ul')}, quote={stats.get('quote')}",
        "第一章 极限与近似" in text and stats.get("ul", 0) >= 2 and stats.get("quote", 0) >= 1,
    )

    source_chars = len(re.sub(r"\s+", "", fixture))
    add(
        "AT02-long-4500",
        "AT-02",
        "4500+ 字符长文完整导入",
        f">= 4500 字符（原文去空白 {source_chars} 字符）",
        stats.get("chars"),
        stats.get("chars", 0) >= 4500,
    )

    note = next(
        (n for n in db_notes(page) if n.get("title") == "第一章 极限与近似"), None
    )
    raw_saved = (note or {}).get("rawMarkdown")
    add(
        "AT02-raw-preserved",
        "AT-02",
        "数据库中保存的原始 Markdown 与粘贴内容完全一致",
        True,
        raw_saved == fixture,
        raw_saved == fixture,
    )

    raw_button = page.get_by_role("button", name="原文", exact=True)
    add(
        "AT02-raw-button",
        "AT-02",
        "编辑器提供查看原文入口",
        "可见",
        raw_button.count(),
        raw_button.count() == 1 and raw_button.is_visible(),
    )
    if raw_button.count() == 1:
        raw_button.click()
        raw_dialog = page.get_by_role("dialog", name="原始 Markdown")
        raw_dialog.wait_for(timeout=5000)
        dialog_text = page.get_by_test_id("raw-markdown").inner_text()
        add(
            "AT02-raw-dialog",
            "AT-02",
            "原文弹窗展示完整粘贴内容",
            "与粘贴内容完全一致",
            f"len={len(dialog_text)}",
            dialog_text == fixture,
        )
        page.get_by_role("button", name="复制原文").click()
        page.get_by_text("已复制", exact=True).wait_for(timeout=5000)
        copied = page.evaluate("() => window.__zhixuCopied || ''")
        add(
            "AT02-raw-copy",
            "AT-02",
            "复制原文得到与粘贴内容一致的文本",
            "完全一致",
            f"len={len(copied)}",
            copied == fixture,
        )
        page.get_by_role("button", name="关闭原文").click()

    add(
        "AT02-no-page-errors",
        "AT-02",
        "导入流程没有未捕获的页面错误",
        "0 个错误",
        len(errors),
        len(errors) == 0,
        note="; ".join(errors[:3]),
    )
    context.close()


# ---------------------------------------------------------------- AT-03

def run_at03(p, browser):
    temp_dir = Path(tempfile.mkdtemp(prefix="zhixu-backup-"))
    export_path = temp_dir / "backup.json"
    bad_path = temp_dir / "bad.json"
    broken_path = temp_dir / "broken.json"

    context = browser.new_context(viewport={"width": 1440, "height": 900})
    page = context.new_page()
    page.goto(APP_URL, wait_until="domcontentloaded")
    wait_home(page)
    page.wait_for_timeout(800)

    # 入口位于侧栏（次级导航），不在首页主流程
    add(
        "AT03-entry-secondary",
        "AT-03",
        "备份入口在侧栏次级菜单，首页不出现",
        "首页 0 个，侧栏 1 个",
        f"home={page.locator('main button[aria-label=\"数据备份\"]').count()}, "
        f"sidebar={page.locator('aside button[aria-label=\"数据备份\"]').count()}",
        page.locator('main button[aria-label="数据备份"]').count() == 0
        and page.locator('aside button[aria-label="数据备份"]').count() == 1,
    )

    # 注入概念与关联，验证导出范围
    courses = page.evaluate(JS_DB_GET_ALL, "courses")
    notes = db_notes(page)
    math_course = next((c for c in courses if c.get("title") == "高等数学"), None)
    target_note = next((n for n in notes if n.get("courseId") == (math_course or {}).get("id")), None)
    now = int(time.time() * 1000)
    concept_a = {
        "id": "backup-concept-a",
        "courseId": math_course["id"],
        "name": "极限",
        "summary": "",
        "noteIds": [target_note["id"]],
        "createdAt": now,
        "updatedAt": now,
    }
    concept_b = {
        "id": "backup-concept-b",
        "courseId": math_course["id"],
        "name": "连续",
        "summary": "",
        "noteIds": [],
        "createdAt": now + 1,
        "updatedAt": now + 1,
    }
    relation = {
        "id": "backup-relation-a",
        "fromConceptId": concept_a["id"],
        "toConceptId": concept_b["id"],
        "kind": "prerequisite",
        "createdAt": now + 2,
    }
    page.evaluate(JS_DB_PUT_MANY, ["concepts", [concept_a, concept_b]])
    page.evaluate(JS_DB_PUT_MANY, ["relations", [relation]])
    page.wait_for_timeout(400)

    course_count = len(page.evaluate(JS_DB_GET_ALL, "courses"))
    note_count = len(db_notes(page))

    page.locator('aside button[aria-label="数据备份"]').click()
    dialog = page.get_by_role("dialog", name="数据备份")
    dialog.wait_for(timeout=5000)
    local_notice = page.get_by_text("本地存储不等于云同步", exact=False).count() > 0
    add(
        "AT03-cloud-notice",
        "AT-03",
        "明确说明本地存储不等于云同步",
        "可见",
        local_notice,
        local_notice,
    )

    with page.expect_download(timeout=15000) as download_info:
        page.get_by_role("button", name="导出备份文件").click()
    download = download_info.value
    download.save_as(str(export_path))
    exported = json.loads(export_path.read_text(encoding="utf-8"))
    add(
        "AT03-export-format",
        "AT-03",
        "导出文件带明确格式与版本号",
        "zhixu-atlas-backup / 1",
        f"{exported.get('format')} / {exported.get('version')}",
        exported.get("format") == "zhixu-atlas-backup"
        and exported.get("version") == 1
        and isinstance(exported.get("exportedAt"), str),
    )
    add(
        "AT03-export-scope",
        "AT-03",
        "导出包含课程、笔记、概念及关联",
        f"courses={course_count}, notes={note_count}, concepts=2, relations=1",
        f"courses={len(exported['data']['courses'])}, notes={len(exported['data']['notes'])}, "
        f"concepts={len(exported['data']['concepts'])}, relations={len(exported['data']['relations'])}",
        len(exported["data"]["courses"]) == course_count
        and len(exported["data"]["notes"]) == note_count
        and len(exported["data"]["concepts"]) == 2
        and len(exported["data"]["relations"]) == 1,
    )
    page.get_by_role("button", name="关闭数据备份").click()
    context.close()

    # 全新浏览器上下文：验证恢复
    fresh = browser.new_context(viewport={"width": 1440, "height": 900})
    fpage = fresh.new_page()
    fpage.goto(APP_URL, wait_until="domcontentloaded")
    wait_home(fpage)
    fpage.wait_for_timeout(800)
    fresh_courses_before = len(fpage.evaluate(JS_DB_GET_ALL, "courses"))
    fresh_notes_before = len(db_notes(fpage))

    fpage.locator('aside button[aria-label="数据备份"]').click()
    fpage.get_by_role("dialog", name="数据备份").wait_for(timeout=5000)
    fpage.locator('input[aria-label="备份文件"]').set_input_files(str(export_path))
    fpage.get_by_role("button", name="确认恢复").wait_for(timeout=5000)
    preview_ok = fpage.get_by_text("文件「backup.json」包含", exact=False).count() > 0
    add(
        "AT03-restore-preview",
        "AT-03",
        "恢复前展示文件内容摘要",
        "可见",
        preview_ok,
        preview_ok,
    )
    fpage.get_by_role("button", name="确认恢复").click()
    fpage.get_by_text("恢复完成", exact=False).wait_for(timeout=15000)
    fpage.wait_for_timeout(600)

    restored_courses = fpage.evaluate(JS_DB_GET_ALL, "courses")
    restored_notes = db_notes(fpage)
    restored_concepts = fpage.evaluate(JS_DB_GET_ALL, "concepts")
    restored_relations = fpage.evaluate(JS_DB_GET_ALL, "relations")
    sample_course_titles = [
        c.get("title") for c in restored_courses if c.get("source") == "sample"
    ]
    sample_note_titles = [
        n.get("title") for n in restored_notes if n.get("source") == "sample"
    ]
    add(
        "AT03-restore-counts",
        "AT-03",
        "全新浏览器中恢复且示例数据不重复生成",
        f"示例课程标题唯一、示例笔记标题唯一、notes>={fresh_notes_before}, concepts>=2, relations>=1",
        f"courses={len(restored_courses)}, notes={len(restored_notes)}, "
        f"sampleCourses={len(sample_course_titles)}, "
        f"uniqueSampleNotes={len(set(sample_note_titles))}/{len(sample_note_titles)}, "
        f"concepts={len(restored_concepts)}, relations={len(restored_relations)}",
        len(restored_courses) >= 1
        and len(restored_notes) >= fresh_notes_before
        and len(sample_course_titles) == 1
        and len(sample_note_titles) == len(set(sample_note_titles))
        and len(restored_concepts) >= 2
        and len(restored_relations) >= 1,
    )
    restored_has_note = any(
        n.get("title") == "极限：从「接近」理解变化" for n in restored_notes
    )
    add(
        "AT03-restore-content",
        "AT-03",
        "恢复后的笔记标题与正文可用",
        "示例笔记标题存在",
        restored_has_note,
        restored_has_note,
    )

    # 错误文件：不得破坏现有数据
    counts_before_bad = (
        len(restored_courses),
        len(restored_notes),
        len(restored_concepts),
        len(restored_relations),
    )
    bad_path.write_text('{"format":"unknown","version":1,"data":{}}', encoding="utf-8")
    broken_path.write_text("{ this is not json", encoding="utf-8")

    fpage.locator('input[aria-label="备份文件"]').set_input_files(str(bad_path))
    fpage.wait_for_timeout(500)
    wrong_format_error = fpage.get_by_text("这不是知序导出的备份文件", exact=False).count() > 0
    add(
        "AT03-reject-wrong-format",
        "AT-03",
        "拒绝非本应用的备份文件并提示原因",
        "出现格式错误提示",
        wrong_format_error,
        wrong_format_error,
    )

    fpage.locator('input[aria-label="备份文件"]').set_input_files(str(broken_path))
    fpage.wait_for_timeout(500)
    broken_error = fpage.get_by_text("不是有效的 JSON", exact=False).count() > 0
    add(
        "AT03-reject-broken",
        "AT-03",
        "拒绝损坏的 JSON 文件并提示原因",
        "出现损坏提示",
        broken_error,
        broken_error,
    )

    counts_after_bad = (
        len(fpage.evaluate(JS_DB_GET_ALL, "courses")),
        len(db_notes(fpage)),
        len(fpage.evaluate(JS_DB_GET_ALL, "concepts")),
        len(fpage.evaluate(JS_DB_GET_ALL, "relations")),
    )
    add(
        "AT03-bad-file-no-damage",
        "AT-03",
        "错误文件不会删除或破坏现有数据",
        counts_before_bad,
        counts_after_bad,
        counts_before_bad == counts_after_bad,
    )

    # 重复恢复幂等：不产生重复数据
    fpage.locator('input[aria-label="备份文件"]').set_input_files(str(export_path))
    fpage.get_by_role("button", name="确认恢复").wait_for(timeout=5000)
    fpage.get_by_role("button", name="确认恢复").click()
    fpage.get_by_text("恢复完成", exact=False).wait_for(timeout=15000)
    fpage.wait_for_timeout(500)
    counts_after_repeat = (
        len(fpage.evaluate(JS_DB_GET_ALL, "courses")),
        len(db_notes(fpage)),
        len(fpage.evaluate(JS_DB_GET_ALL, "concepts")),
        len(fpage.evaluate(JS_DB_GET_ALL, "relations")),
    )
    add(
        "AT03-idempotent",
        "AT-03",
        "重复恢复同一备份不会产生重复数据",
        counts_after_bad,
        counts_after_repeat,
        counts_after_bad == counts_after_repeat,
    )

    fresh.close()


def main():
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        DETAILS["environment"] = {
            "appUrl": APP_URL,
            "browser": browser.version,
            "headless": True,
        }

        run_at01(p, browser)
        run_at02(p, browser)
        run_at03(p, browser)

        browser.close()

    passed = sum(1 for item in RESULTS if item["pass"])
    report = {
        "summary": {
            "total": len(RESULTS),
            "passed": passed,
            "failed": len(RESULTS) - passed,
            "generatedAt": time.strftime("%Y-%m-%d %H:%M:%S"),
        },
        "timings": TIMINGS,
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
