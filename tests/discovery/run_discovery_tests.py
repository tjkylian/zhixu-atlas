#!/usr/bin/env python3
"""知序 ATLAS｜跨笔记知识发现自动化验收。

运行前提：dev server 已在 http://127.0.0.1:5180 运行。
脚本使用独立的浏览器上下文（独立 IndexedDB），测试笔记写入独立课程，
不会覆盖用户现有笔记。结果写入 tests/discovery/report.json。
"""

import json
import re
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
TEST_DIR = ROOT / "tests" / "discovery"
FIXTURES_PATH = TEST_DIR / "fixtures.json"
REPORT_PATH = TEST_DIR / "report.json"
APP_URL = "http://127.0.0.1:5180"

RESULTS = []
TIMINGS = {}
DETAILS = {}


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
    flag = "PASS" if ok else "FAIL"
    print(f"[{flag}] {cid} {title}")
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

JS_DB_COUNT = """(store) => new Promise((resolve, reject) => {
  const req = indexedDB.open('zhixu-atlas')
  req.onsuccess = () => {
    const db = req.result
    const tx = db.transaction(store, 'readonly')
    const r = tx.objectStore(store).count()
    r.onsuccess = () => { db.close(); resolve(r.result) }
    r.onerror = () => reject(r.error)
  }
  req.onerror = () => reject(req.error)
})"""

# 读取当前「发现联系」区域。没有区域时返回 null，用于验证「无相关内容不展示」
JS_READ_CONNECTIONS = """() => {
  const panel = document.querySelector('section[aria-label="发现联系"]')
  if (!panel) return null
  return Array.from(panel.querySelectorAll('article')).map((card) => {
    const jump = card.querySelector('button[title^="回看"]')
    const titleSpan = jump ? jump.querySelector('span') : null
    const paragraphs = Array.from(card.querySelectorAll('p'))
    const chips = Array.from(card.querySelectorAll('p span.rounded-full'))
      .map((el) => (el.textContent || '').trim())
    return {
      title: titleSpan ? (titleSpan.textContent || '').trim() : '',
      reason: paragraphs[0] ? (paragraphs[0].textContent || '').trim() : '',
      text: (card.innerText || '').trim(),
      chips,
    }
  })
}"""

JS_MARK_EDITOR = """() => {
  const el = document.querySelector('.ProseMirror')
  if (!el) return false
  el.dataset.reuseMarker = '1'
  return true
}"""

JS_EDITOR_REUSED = """() => {
  const el = document.querySelector('.ProseMirror')
  return !!el && el.dataset.reuseMarker === '1'
}"""


def note_content(text: str):
    """把纯文本按行转成 Tiptap 段落，供直接写入 IndexedDB。"""
    paragraphs = []
    for line in text.splitlines():
        stripped = line.strip()
        if not stripped:
            continue
        paragraphs.append(
            {
                "type": "paragraph",
                "content": [{"type": "text", "text": stripped}],
            }
        )
    return {"type": "doc", "content": paragraphs or [{"type": "paragraph"}]}


def markdown_lines(md_text: str) -> str:
    """去掉 Markdown 标记，保留可读的纯文本，用于长文性能测试。"""
    lines = []
    in_code = False
    for raw in md_text.splitlines():
        line = raw.rstrip()
        if line.startswith("```"):
            in_code = not in_code
            continue
        if in_code:
            if line.strip():
                lines.append(line.strip())
            continue
        stripped = re.sub(r"^#+\s*", "", line.strip())
        stripped = re.sub(r"^[-*]\s+", "", stripped)
        stripped = re.sub(r"^\d+\.\s+", "", stripped)
        stripped = stripped.lstrip("> ").strip()
        if stripped:
            lines.append(stripped)
    return "\n".join(lines)


def wait_note_title(page, title, timeout=10000):
    page.wait_for_function(
        """(t) => {
          const el = document.querySelector('input[aria-label="笔记标题"]')
          return !!el && el.value === t
        }""",
        arg=title,
        timeout=timeout,
    )


def wait_saved(page, timeout=10000):
    page.wait_for_function(
        """() => Array.from(document.querySelectorAll('span'))
          .some((el) => (el.textContent || '').trim() === '已保存')""",
        timeout=timeout,
    )


def open_note(page, title, settle=1300):
    """通过侧栏搜索直接打开指定笔记，避免课程切换的 liveQuery 竞态。"""
    search = page.get_by_label("搜索笔记")
    search.fill(title)
    page.wait_for_timeout(200)
    result = page.locator('aside[aria-label="课程与笔记侧栏"]').get_by_text(
        title, exact=True
    )
    result.first.click()
    search.fill("")
    wait_note_title(page, title)
    page.wait_for_timeout(settle)


def read_connections(page):
    return page.evaluate(JS_READ_CONNECTIONS)


def install_fixtures(page, fixtures, long_text):
    """写入独立测试课程 / 笔记 / 概念，不删除任何已有数据。"""
    base = int(time.time() * 1000) - 3_600_000
    course_rows = []
    note_rows = []
    note_ids = {}
    course_ids = {}

    for index, course in enumerate(fixtures["courses"]):
        course_id = f"disc-course-{course['key']}"
        course_ids[course["key"]] = course_id
        course_rows.append(
            {
                "id": course_id,
                "title": course["title"],
                "source": "user",
                "createdAt": base + index * 100,
                "updatedAt": base + index * 100,
            }
        )

    all_notes = list(fixtures["notes"])
    long_spec = fixtures.get("longNote")
    if long_spec:
        all_notes.append(
            {
                "key": "longNote",
                "course": long_spec["course"],
                "title": long_spec["title"],
                "text": long_text,
            }
        )

    for index, note in enumerate(all_notes):
        note_id = f"disc-note-{note['key']}"
        note_ids[note["key"]] = note_id
        note_rows.append(
            {
                "id": note_id,
                "courseId": course_ids[note["course"]],
                "title": note["title"],
                "content": note_content(note["text"]),
                "text": note["text"],
                "source": "user",
                "createdAt": base + 10_000 + index * 100,
                "updatedAt": base + 10_000 + index * 100,
            }
        )

    concept_rows = []
    for index, concept in enumerate(fixtures["concepts"]):
        course_key = next(
            note["course"] for note in all_notes if note["key"] == concept["notes"][0]
        )
        concept_rows.append(
            {
                "id": f"disc-cpt-{index + 1}",
                "courseId": course_ids.get(course_key),
                "name": concept["name"],
                "summary": "",
                "noteIds": [note_ids[key] for key in concept["notes"] if key in note_ids],
                "createdAt": base + 20_000 + index * 100,
                "updatedAt": base + 20_000 + index * 100,
            }
        )

    page.evaluate(JS_DB_PUT_MANY, ["courses", course_rows])
    page.evaluate(JS_DB_PUT_MANY, ["notes", note_rows])
    page.evaluate(JS_DB_PUT_MANY, ["concepts", concept_rows])

    return note_ids, course_ids


def main():
    fixtures = json.loads(FIXTURES_PATH.read_text(encoding="utf-8"))
    long_spec = fixtures["longNote"]
    long_path = (TEST_DIR / long_spec["file"]).resolve()
    long_text = markdown_lines(long_path.read_text(encoding="utf-8"))

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        context = browser.new_context(viewport={"width": 1440, "height": 900})
        page = context.new_page()
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))

        page.goto(APP_URL, wait_until="domcontentloaded")
        page.locator('main button[aria-label="随手记"]').wait_for(timeout=15000)
        page.get_by_text("高等数学", exact=True).first.wait_for(timeout=15000)
        page.wait_for_timeout(800)

        DETAILS["environment"] = {
            "appUrl": APP_URL,
            "browser": browser.version,
            "viewport": "1440x900",
            "headless": True,
            "longNoteChars": len(re.sub(r"\s+", "", long_text)),
        }

        note_ids, course_ids = install_fixtures(page, fixtures, long_text)
        page.reload(wait_until="domcontentloaded")
        page.locator('main button[aria-label="随手记"]').wait_for(timeout=15000)
        page.wait_for_timeout(800)

        concepts_before = page.evaluate(JS_DB_COUNT, "concepts")
        relations_before = page.evaluate(JS_DB_COUNT, "relations")

        case_reports = {}

        # ---------- 一、三组跨笔记联系 ----------
        for case_key, expected in fixtures["cases"].items():
            note_title = next(
                note["title"] for note in fixtures["notes"] if note["key"] == case_key
            )
            open_note(page, note_title)
            cards = read_connections(page)
            case_reports[case_key] = {"title": note_title, "cards": cards}
            titles = [card["title"] for card in cards] if cards else []
            chips = sorted({chip for card in (cards or []) for chip in card["chips"]})

            if expected["expectTitles"]:
                missing = [
                    title for title in expected["expectTitles"] if title not in titles
                ]
                add(
                    f"B-{case_key}-hit",
                    "交叉发现",
                    f"《{note_title}》应发现相关旧笔记",
                    expected["expectTitles"],
                    titles,
                    not missing,
                )
            else:
                add(
                    f"B-{case_key}-none",
                    "负例",
                    f"《{note_title}》只有高频词时不应推荐",
                    None,
                    cards,
                    cards is None or len(cards) == 0,
                    "没有相关内容时整块不渲染",
                )

            forbidden = [
                title for title in expected.get("forbidTitles", []) if title in titles
            ]
            add(
                f"B-{case_key}-forbid",
                "负例",
                f"《{note_title}》不应推荐无关笔记",
                [],
                forbidden,
                not forbidden,
            )

            if expected["expectConcepts"]:
                missing_concepts = [
                    name for name in expected["expectConcepts"] if name not in chips
                ]
                add(
                    f"B-{case_key}-basis",
                    "匹配依据",
                    f"《{note_title}》推荐中展示匹配概念",
                    expected["expectConcepts"],
                    chips,
                    not missing_concepts,
                )

            if cards:
                add(
                    f"B-{case_key}-limit",
                    "展示规则",
                    f"《{note_title}》推荐数量 1～3 条",
                    "1..3",
                    len(cards),
                    1 <= len(cards) <= 3,
                )
                add(
                    f"B-{case_key}-unique",
                    "展示规则",
                    f"《{note_title}》推荐不重复",
                    len(titles),
                    len(set(titles)),
                    len(titles) == len(set(titles)),
                )
                semantic_words = ["前置", "必要条件", "依赖", "导致", "因果关系"]
                reasons = " ".join(card["reason"] for card in cards)
                leaked = [word for word in semantic_words if word in reasons]
                add(
                    f"B-{case_key}-reason",
                    "可解释性",
                    f"《{note_title}》推荐理由只陈述共同出现，不编造语义",
                    [],
                    leaked,
                    not leaked,
                    "理由文本：" + reasons,
                )

            excerpt_must = expected.get("excerptMustContain")
            if excerpt_must:
                found = any(excerpt_must in card["text"] for card in (cards or []))
                add(
                    f"B-{case_key}-excerpt",
                    "可核对摘录",
                    f"《{note_title}》同词异义案例展示旧笔记原文摘录",
                    excerpt_must,
                    found,
                    found,
                )

            excerpt_must_not = expected.get("excerptMustNotContain")
            if excerpt_must_not:
                leaked_excerpt = any(
                    excerpt_must_not in card["text"] for card in (cards or [])
                )
                add(
                    f"B-{case_key}-excerpt-source",
                    "可核对摘录",
                    f"《{note_title}》摘录来自旧笔记而非当前正文",
                    f"不含「{excerpt_must_not}」",
                    leaked_excerpt,
                    not leaked_excerpt,
                )

        # ---------- 二、点击推荐跳转 ----------
        open_note(page, "Python 变量与数据类型")
        cards = read_connections(page) or []
        if cards:
            target_title = cards[0]["title"]
            page.locator(
                'section[aria-label="发现联系"] article button[title^="回看"]'
            ).first.click()
            try:
                wait_note_title(page, target_title, timeout=8000)
                jumped = True
            except Exception:
                jumped = False
            add(
                "C-jump",
                "交互",
                "点击推荐打开正确的旧笔记",
                target_title,
                page.evaluate(
                    "() => document.querySelector('input[aria-label=\"笔记标题\"]')?.value"
                ),
                jumped,
            )
        else:
            add("C-jump", "交互", "点击推荐打开正确的旧笔记", "至少一条推荐", cards, False)

        # ---------- 三、忽略推荐（含刷新后保持） ----------
        open_note(page, "函数的极限")
        before_cards = read_connections(page) or []
        if before_cards:
            ignored_title = before_cards[-1]["title"]
            page.locator(
                'section[aria-label="发现联系"] article button[aria-label^="忽略来自"]'
            ).last.click()
            page.wait_for_timeout(400)
            after_cards = read_connections(page) or []
            after_titles = [card["title"] for card in after_cards]
            add(
                "D-ignore",
                "交互",
                "点击忽略后该推荐立即隐藏",
                f"不含《{ignored_title}》",
                after_titles,
                ignored_title not in after_titles,
            )

            page.reload(wait_until="domcontentloaded")
            page.locator('main button[aria-label="随手记"]').wait_for(timeout=15000)
            open_note(page, "函数的极限")
            reload_cards = read_connections(page) or []
            reload_titles = [card["title"] for card in reload_cards]
            add(
                "D-ignore-persist",
                "交互",
                "刷新后不再重复推荐已忽略的笔记",
                f"不含《{ignored_title}》",
                reload_titles,
                ignored_title not in reload_titles,
            )

            editor = page.locator(".tiptap")
            editor.click()
            page.keyboard.press("Control+End")
            length_before = len(
                page.evaluate("() => document.querySelector('.tiptap')?.innerText || ''")
            )
            page.keyboard.type("继续编辑")
            page.wait_for_timeout(300)
            length_after = len(
                page.evaluate("() => document.querySelector('.tiptap')?.innerText || ''")
            )
            add(
                "D-ignore-keeps-editing",
                "交互",
                "忽略推荐后正文仍可继续编辑",
                "正文变长",
                f"{length_before} -> {length_after}",
                length_after > length_before,
            )
        else:
            add("D-ignore", "交互", "点击忽略后该推荐立即隐藏", "至少一条推荐", before_cards, False)

        # ---------- 四、概念浮层：优先展示其他笔记 ----------
        open_note(page, "Python 变量与数据类型")
        hits = page.locator(".tiptap .concept-hit")
        if hits.count() > 0:
            hits.first.click()
            page.get_by_role("dialog", name="概念速览").wait_for(timeout=5000)
            dialog_text = page.get_by_role("dialog", name="概念速览").inner_text()
            add(
                "E-popover-occurrences",
                "概念浮层",
                "点击正文概念优先展示其他笔记与摘录",
                "含「还出现在」",
                dialog_text.replace("\n", " / "),
                "还出现在" in dialog_text,
            )
            add(
                "E-popover-no-management",
                "概念浮层",
                "浮层不先展示关系数量与管理按钮",
                "不含 已关联 / 删除概念",
                dialog_text.replace("\n", " / "),
                ("已关联" not in dialog_text) and ("删除概念" not in dialog_text),
            )
            jump_buttons = page.get_by_role("dialog", name="概念速览").locator(
                'button[title^="回看"]'
            )
            if jump_buttons.count() > 0:
                jump_title = jump_buttons.first.get_attribute("title")
                expected_title = (
                    jump_title.replace("回看《", "").rstrip("》")
                    if jump_title
                    else ""
                )
                jump_buttons.first.click()
                try:
                    wait_note_title(page, expected_title, timeout=8000)
                    ok = True
                except Exception:
                    ok = False
                add(
                    "E-popover-jump",
                    "概念浮层",
                    "浮层内点击摘录可回看旧笔记",
                    expected_title,
                    page.evaluate(
                        "() => document.querySelector('input[aria-label=\"笔记标题\"]')?.value"
                    ),
                    ok,
                )
            else:
                add(
                    "E-popover-jump",
                    "概念浮层",
                    "浮层内点击摘录可回看旧笔记",
                    "至少一条出现记录",
                    0,
                    False,
                )
        else:
            add(
                "E-popover-occurrences",
                "概念浮层",
                "点击正文概念优先展示其他笔记与摘录",
                "存在概念标记",
                0,
                False,
            )

        # ---------- 五、长文编辑与防抖性能 ----------
        open_note(page, long_spec["title"], settle=1800)
        page.evaluate(JS_MARK_EDITOR)
        page.evaluate(
            """() => {
              window.__discoveryLongTasks = []
              try {
                window.__discoveryLt = new PerformanceObserver((list) => {
                  for (const entry of list.getEntries()) {
                    window.__discoveryLongTasks.push(Math.round(entry.duration))
                  }
                })
                window.__discoveryLt.observe({ entryTypes: ['longtask'] })
              } catch (error) { window.__discoveryLt = null }
            }"""
        )

        editor = page.locator(".tiptap")
        editor.click()
        page.keyboard.press("Control+End")
        typed = "这段补充文字用于检查长文编辑是否仍然流畅。"
        input_start = time.perf_counter()
        page.keyboard.type(typed, delay=0)
        page.wait_for_timeout(1100)
        TIMINGS["longNoteInputMs"] = round((time.perf_counter() - input_start) * 1000)

        observation = page.evaluate(
            """() => {
              if (window.__discoveryLt) window.__discoveryLt.disconnect()
              return {
                longTasks: window.__discoveryLongTasks || [],
                reused: (() => {
                  const el = document.querySelector('.ProseMirror')
                  return !!el && el.dataset.reuseMarker === '1'
                })(),
                text: document.querySelector('.tiptap')?.innerText || ''
              }
            }"""
        )
        add(
            "F-long-input",
            "性能",
            "3000～5000 字长文输入仍可完成（含防抖计算）",
            "< 5000 ms",
            f"{TIMINGS['longNoteInputMs']} ms",
            TIMINGS["longNoteInputMs"] < 5000,
        )
        add(
            "F-long-not-rebuilt",
            "性能",
            "输入与发现联系计算不重建编辑器实例",
            "同一 ProseMirror 元素",
            observation["reused"],
            observation["reused"],
        )
        add(
            "F-long-longtask",
            "性能",
            "输入期间无超过 500ms 的长任务",
            "[]",
            observation["longTasks"],
            all(duration < 500 for duration in observation["longTasks"]),
        )
        add(
            "F-long-text",
            "性能",
            "补充输入后正文完整",
            "包含补充文字",
            typed in observation["text"],
            typed in observation["text"],
        )

        # 撤销 / 重做
        undo_start = len(observation["text"])
        page.keyboard.press("Control+z")
        page.wait_for_timeout(300)
        after_undo = len(page.evaluate("() => document.querySelector('.tiptap')?.innerText || ''"))
        page.keyboard.press("Control+Shift+z")
        page.wait_for_timeout(300)
        after_redo = len(page.evaluate("() => document.querySelector('.tiptap')?.innerText || ''"))
        add(
            "F-undo-redo",
            "编辑可靠性",
            "撤销 / 重做正常",
            f"undo < {undo_start} 且 redo > undo",
            f"undo={after_undo}, redo={after_redo}",
            after_undo < undo_start and after_redo > after_undo,
        )

        saved = None
        for _ in range(25):
            long_notes = page.evaluate(JS_DB_GET_ALL, "notes")
            saved = next(
                (
                    note
                    for note in long_notes
                    if note.get("title") == long_spec["title"]
                ),
                None,
            )
            if saved and typed in saved.get("text", ""):
                break
            page.wait_for_timeout(200)
        add(
            "F-autosave",
            "编辑可靠性",
            "长文自动保存落库",
            "包含补充文字",
            bool(saved and typed in saved.get("text", "")),
            bool(saved and typed in saved.get("text", "")),
        )

        # ---------- 六、数据安全与不自动建关系 ----------
        concepts_after = page.evaluate(JS_DB_COUNT, "concepts")
        relations_after = page.evaluate(JS_DB_COUNT, "relations")
        add(
            "G-no-auto-concept",
            "数据安全",
            "发现联系不创建新概念",
            concepts_before,
            concepts_after,
            concepts_before == concepts_after,
        )
        add(
            "G-no-auto-relation",
            "数据安全",
            "发现联系不自动创建正式概念关系",
            0,
            relations_after,
            relations_after == 0,
        )
        add(
            "G-existing-notes",
            "数据安全",
            "既有笔记未被覆盖（示例课程仍在）",
            True,
            page.get_by_text("高等数学", exact=True).count() > 0,
            page.get_by_text("高等数学", exact=True).count() > 0,
        )

        add(
            "G-page-errors",
            "稳定性",
            "测试期间无页面脚本异常",
            [],
            errors,
            len(errors) == 0,
        )

        # ---------- 七、右侧概念选项自动出现 ----------
        open_note(page, "函数的极限", settle=1400)
        spotlight = page.locator('aside[aria-label="概念选项"]')
        spotlight_text = spotlight.inner_text() if spotlight.count() > 0 else ""
        add(
            "H-spotlight-open",
            "概念选项",
            "打开笔记后右侧自动出现概念选项",
            "可见且含已识别概念",
            spotlight_text.replace("\n", " / "),
            spotlight.is_visible() and "已识别" in spotlight_text,
        )

        create_buttons = spotlight.get_by_role("button", name="创建")
        concepts_before_create = page.evaluate(JS_DB_COUNT, "concepts")
        if create_buttons.count() > 0:
            candidate_label = create_buttons.first.locator("xpath=..").inner_text()
            candidate_name = candidate_label.split(" ")[0]
            create_buttons.first.click()
            page.wait_for_timeout(1300)
            concepts_after_create = page.evaluate(JS_DB_COUNT, "concepts")
            spotlight_after = page.locator('aside[aria-label="概念选项"]').inner_text()
            add(
                "H-spotlight-create",
                "概念选项",
                "点击候选的「创建」才新增概念",
                f"概念数 {concepts_before_create + 1}",
                concepts_after_create,
                concepts_after_create == concepts_before_create + 1,
            )
            add(
                "H-spotlight-recognized",
                "概念选项",
                "创建后的候选立即进入已识别",
                f"含「{candidate_name}」",
                spotlight_after.replace("\n", " / "),
                candidate_name in spotlight_after,
            )
        else:
            add(
                "H-spotlight-create",
                "概念选项",
                "点击候选的「创建」才新增概念",
                "至少一个候选",
                0,
                False,
            )

        page.get_by_label("关闭概念选项").click()
        page.wait_for_timeout(250)
        add(
            "H-spotlight-close",
            "概念选项",
            "概念选项可关闭且不遮挡写作",
            False,
            page.locator('aside[aria-label="概念选项"]').is_visible(),
            not page.locator('aside[aria-label="概念选项"]').is_visible(),
        )

        page.reload(wait_until="domcontentloaded")
        page.locator('main button[aria-label="随手记"]').wait_for(timeout=15000)
        open_note(page, "函数的极限", settle=1300)
        add(
            "H-spotlight-reload",
            "概念选项",
            "重新打开应用后概念选项恢复自动出现",
            True,
            page.locator('aside[aria-label="概念选项"]').is_visible(),
            page.locator('aside[aria-label="概念选项"]').is_visible(),
        )

        DETAILS["cases"] = case_reports
        DETAILS["timings"] = TIMINGS
        DETAILS["longTaskDurations"] = observation["longTasks"]

        browser.close()

    passed = sum(1 for result in RESULTS if result["pass"])
    report = {
        "generatedAt": time.strftime("%Y-%m-%d %H:%M:%S"),
        "environment": DETAILS.get("environment"),
        "summary": {
            "total": len(RESULTS),
            "passed": passed,
            "failed": len(RESULTS) - passed,
        },
        "timings": TIMINGS,
        "details": DETAILS,
        "results": RESULTS,
    }
    REPORT_PATH.write_text(
        json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8"
    )
    print(f"\n{passed}/{len(RESULTS)} 项通过，报告：{REPORT_PATH}")
    if passed != len(RESULTS):
        raise SystemExit(1)


if __name__ == "__main__":
    main()
