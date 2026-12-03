#!/usr/bin/env python3
"""知序 ATLAS｜随手记 + 一键整理 自动化验收。

运行前提：dev server 已在 http://127.0.0.1:5180 运行。
使用独立浏览器上下文（独立 IndexedDB），不会影响日常使用的数据。
三篇原创课堂笔记位于 tests/import/fixtures/。
结果写入 tests/import/report.json。
"""

import json
import re
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
TEST_DIR = ROOT / "tests" / "import"
FIXTURE_DIR = TEST_DIR / "fixtures"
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

JS_EDITOR_STATS = """() => {
  const editor = document.querySelector('.tiptap')
  if (!editor) return null
  const text = editor.innerText || ''
  const codes = Array.from(editor.querySelectorAll('code'))
  return {
    text,
    chars: text.replace(/\\s+/g, '').length,
    h1: editor.querySelectorAll('h1').length,
    h2: editor.querySelectorAll('h2').length,
    h3: editor.querySelectorAll('h3').length,
    ul: editor.querySelectorAll('ul li').length,
    ol: editor.querySelectorAll('ol li').length,
    quote: editor.querySelectorAll('blockquote').length,
    strong: editor.querySelectorAll('strong').length,
    hr: editor.querySelectorAll('hr').length,
    pre: editor.querySelectorAll('pre').length,
    katex: editor.querySelectorAll('.katex').length,
    latex: Array.from(editor.querySelectorAll('[data-testid="formula-node"]'))
      .map((el) => el.getAttribute('data-latex') || '')
      .join('\\n'),
    preText: Array.from(editor.querySelectorAll('pre')).map((el) => el.innerText).join('\\n'),
    inlineCode: codes.filter((el) => !el.closest('pre')).length,
    title: document.querySelector('input[aria-label="笔记标题"]')?.value || '',
    course: document.querySelector('main span[aria-label="所属课程"]')?.textContent?.trim() || '',
  }
}"""

JS_READ_CONNECTIONS = """() => {
  const panel = document.querySelector('section[aria-label="发现联系"]')
  if (!panel) return []
  return Array.from(panel.querySelectorAll('article')).map((card) => {
    const jump = card.querySelector('button[title^="回看"]')
    const titleSpan = jump ? jump.querySelector('span') : null
    return {
      title: titleSpan ? (titleSpan.textContent || '').trim() : '',
      text: (card.innerText || '').trim(),
    }
  })
}"""


def wait_home(page, timeout=15000):
    page.locator('main button[aria-label="随手记"]').wait_for(timeout=timeout)


def go_home(page):
    page.locator('aside[aria-label="课程与笔记侧栏"]').get_by_role(
        "button", name="首页"
    ).click()
    wait_home(page)


def wait_note_title(page, title, timeout=15000):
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


def open_note(page, title, settle=1200):
    search = page.get_by_label("搜索笔记")
    search.fill(title)
    page.wait_for_timeout(250)
    page.locator('aside[aria-label="课程与笔记侧栏"]').get_by_text(
        title, exact=True
    ).first.click()
    search.fill("")
    wait_note_title(page, title)
    page.wait_for_timeout(settle)


def read_editor(page):
    return page.evaluate(JS_EDITOR_STATS) or {}


def import_note(page, content, expected_title, timeout=25000):
    """从首页打开导入弹窗，粘贴并整理，等待自动打开笔记。"""
    go_home(page)
    page.locator('main button[aria-label="导入并整理"]').click()
    dialog = page.get_by_role("dialog", name="导入并整理")
    dialog.wait_for(timeout=5000)
    dialog.get_by_label("粘贴笔记内容").fill(content)
    start = time.perf_counter()
    dialog.get_by_role("button", name="开始整理").click()
    dialog.wait_for(state="detached", timeout=timeout)
    elapsed = round((time.perf_counter() - start) * 1000)
    wait_note_title(page, expected_title, timeout=timeout)
    page.wait_for_timeout(1700)
    return elapsed


def main():
    fixtures = {
        "math": (FIXTURE_DIR / "math_limits.md").read_text(encoding="utf-8"),
        "electrical": (FIXTURE_DIR / "electrical_circuits.md").read_text(
            encoding="utf-8"
        ),
        "python": (FIXTURE_DIR / "python_basics.md").read_text(encoding="utf-8"),
    }
    source_chars = {
        key: len(re.sub(r"\s+", "", value)) for key, value in fixtures.items()
    }

    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        context = browser.new_context(viewport={"width": 1440, "height": 900})
        page = context.new_page()
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))

        page.goto(APP_URL, wait_until="domcontentloaded")
        wait_home(page)
        page.get_by_text("高等数学", exact=True).first.wait_for(timeout=15000)
        page.wait_for_timeout(700)

        DETAILS["environment"] = {
            "appUrl": APP_URL,
            "browser": browser.version,
            "viewport": "1440x900",
            "headless": True,
            "sourceChars": source_chars,
        }

        # ---------- A. 首页双入口 ----------
        add(
            "A-home-quick",
            "首页",
            "首页提供「随手记」入口",
            "可见",
            page.locator('main button[aria-label="随手记"]').is_visible(),
            page.locator('main button[aria-label="随手记"]').is_visible(),
        )
        add(
            "A-home-import",
            "首页",
            "首页提供「导入并整理」入口",
            "可见",
            page.locator('main button[aria-label="导入并整理"]').is_visible(),
            page.locator('main button[aria-label="导入并整理"]').is_visible(),
        )
        home_nav = page.locator('aside[aria-label="课程与笔记侧栏"]').get_by_role(
            "button", name="首页"
        )
        add(
            "A-sidebar-home",
            "首页",
            "侧栏保留「首页」次级入口并标记当前位置",
            "page",
            home_nav.get_attribute("aria-current"),
            home_nav.get_attribute("aria-current") == "page",
        )

        # ---------- B. 随手记：无需先建课程 ----------
        courses_before_quick = page.evaluate(JS_DB_GET_ALL, "courses")
        page.locator('main button[aria-label="随手记"]').click()
        page.locator('input[aria-label="笔记标题"]').wait_for(timeout=10000)
        quick_stats = read_editor(page)
        add(
            "B-quick-open",
            "随手记",
            "点击随手记直接打开空白笔记，无需先创建课程",
            "所属课程=随手记",
            quick_stats.get("course"),
            quick_stats.get("course") == "随手记",
        )

        title_input = page.locator('input[aria-label="笔记标题"]')
        title_input.fill("随手记测试")
        page.locator(".tiptap").click()
        quick_text = "随手记下今天课堂的两个关键词，明天补充例子。"
        page.keyboard.type(quick_text)
        wait_saved(page)
        page.wait_for_timeout(400)

        quick_notes = page.evaluate(JS_DB_GET_ALL, "notes")
        quick_note = next(
            (note for note in quick_notes if note.get("title") == "随手记测试"), None
        )
        add(
            "B-quick-autosave",
            "随手记",
            "随手记内容自动保存到 IndexedDB",
            "正文包含输入内容",
            bool(quick_note and quick_text in quick_note.get("text", "")),
            bool(quick_note and quick_text in quick_note.get("text", "")),
        )

        page.reload(wait_until="domcontentloaded")
        wait_home(page)
        page.wait_for_timeout(700)
        recent = page.locator('section[aria-label="最近的笔记"]')
        add(
            "B-quick-persist-home",
            "随手记",
            "刷新后首页「最近的笔记」保留随手记",
            True,
            recent.get_by_text("随手记测试", exact=True).count() > 0,
            recent.get_by_text("随手记测试", exact=True).count() > 0,
        )
        recent.get_by_role("button").filter(has_text="随手记测试").first.click()
        wait_note_title(page, "随手记测试")
        page.wait_for_timeout(900)
        persisted_stats = read_editor(page)
        add(
            "B-quick-persist-content",
            "随手记",
            "刷新后重新打开，随手记正文完整",
            quick_text,
            quick_text in persisted_stats.get("text", ""),
            quick_text in persisted_stats.get("text", ""),
        )

        # ---------- C. 注入旧笔记与已有概念，供知识联系验证 ----------
        courses = page.evaluate(JS_DB_GET_ALL, "courses")
        math_course = next(
            (course for course in courses if course.get("title") == "高等数学"), None
        )
        assert math_course is not None, "示例课程「高等数学」应在首次启动时写入"

        base = int(time.time() * 1000) - 7_200_000
        old_note_id = "import-old-note-1"
        concept_id = "import-concept-1"
        old_note_text = (
            "数列极限的 ε–δ 定义：对任意 ε > 0，存在 N，当 n > N 时，"
            "|aₙ − L| < ε。极限存在时，函数的左右极限也必须相等。"
        )
        page.evaluate(
            JS_DB_PUT_MANY,
            [
                "notes",
                [
                    {
                        "id": old_note_id,
                        "courseId": math_course["id"],
                        "title": "旧笔记：极限的 ε–δ 定义",
                        "content": {
                            "type": "doc",
                            "content": [
                                {
                                    "type": "paragraph",
                                    "content": [{"type": "text", "text": old_note_text}],
                                }
                            ],
                        },
                        "text": old_note_text,
                        "source": "user",
                        "createdAt": base,
                        "updatedAt": base,
                    }
                ],
            ],
        )
        page.evaluate(
            JS_DB_PUT_MANY,
            [
                "concepts",
                [
                    {
                        "id": concept_id,
                        "courseId": math_course["id"],
                        "name": "极限",
                        "summary": "",
                        "noteIds": [old_note_id],
                        "createdAt": base + 100,
                        "updatedAt": base + 100,
                    }
                ],
            ],
        )

        page.reload(wait_until="domcontentloaded")
        wait_home(page)
        page.wait_for_timeout(700)

        # ---------- D. 一键整理：高等数学 Markdown ----------
        notes_before_math = page.evaluate(JS_DB_GET_ALL, "notes")
        courses_before_math = page.evaluate(JS_DB_GET_ALL, "courses")
        math_course_before = next(
            course
            for course in courses_before_math
            if course.get("id") == math_course["id"]
        )
        math_ms = import_note(
            page, fixtures["math"], "高等数学 · 极限与连续"
        )
        TIMINGS["mathImportMs"] = math_ms
        math_stats = read_editor(page)

        add(
            "D-math-title",
            "导入整理",
            "高等数学笔记自动生成标题",
            "高等数学 · 极限与连续",
            math_stats.get("title"),
            math_stats.get("title") == "高等数学 · 极限与连续",
        )
        add(
            "D-math-course",
            "导入整理",
            "高等数学笔记匹配现有课程",
            "高等数学",
            math_stats.get("course"),
            math_stats.get("course") == "高等数学",
        )
        add(
            "D-math-headings",
            "格式兼容",
            "Markdown 标题层级被识别",
            "h1>=1 且 h2>=8 且 h3>=4",
            f"h1={math_stats.get('h1')} h2={math_stats.get('h2')} h3={math_stats.get('h3')}",
            math_stats.get("h1", 0) >= 1
            and math_stats.get("h2", 0) >= 8
            and math_stats.get("h3", 0) >= 4,
        )
        add(
            "D-math-lists",
            "格式兼容",
            "有序列表与无序列表被识别",
            "ul>=10 且 ol>=6",
            f"ul={math_stats.get('ul')} ol={math_stats.get('ol')}",
            math_stats.get("ul", 0) >= 10 and math_stats.get("ol", 0) >= 6,
        )
        add(
            "D-math-quote-bold",
            "格式兼容",
            "引用与粗体被识别",
            "quote>=2 且 strong>=1",
            f"quote={math_stats.get('quote')} strong={math_stats.get('strong')}",
            math_stats.get("quote", 0) >= 2 and math_stats.get("strong", 0) >= 1,
        )

        math_expect = [
            "极限研究的是「无限接近」",
            "先判断趋势，再计算数值",
            "任意给定的 ε > 0",
            "左极限与右极限都存在且相等时",
            "| 概念 | 含义 | 典型写法 |",
            "当 a < b 且 b > 0 时",
            "[课程讲义](https://example.com/calculus)",
            "无穷小的比较",
            "课后延伸",
        ]
        math_text = math_stats.get("text", "")
        missing_math = [item for item in math_expect if item not in math_text]
        add(
            "D-math-fidelity",
            "内容完整性",
            "公式 / 表格 / 链接 / 不等式原文完整保留",
            math_expect,
            missing_math,
            not missing_math,
            f"未找到：{missing_math}",
        )
        add(
            "D-math-formula",
            "内容完整性",
            "$$...$$ 转为真实 KaTeX 公式节点，原文可核对",
            "katex>=1 且 LaTeX 源码命中",
            f"katex={math_stats.get('katex')} latex={math_stats.get('latex')}",
            math_stats.get("katex", 0) >= 1
            and "\\lim_{x \\to 0}" in math_stats.get("latex", ""),
        )
        add(
            "D-math-no-escape",
            "内容完整性",
            "Markdown 没有被重复转义",
            "不含 &amp; / &lt;",
            "包含" if ("&amp;" in math_text or "&lt;" in math_text) else "不含",
            "&amp;" not in math_text and "&lt;" not in math_text,
        )

        math_notes = page.evaluate(JS_DB_GET_ALL, "notes")
        math_note = next(
            (
                note
                for note in math_notes
                if note.get("title") == "高等数学 · 极限与连续"
            ),
            None,
        )
        math_stored_chars = len(
            re.sub(r"\s+", "", (math_note or {}).get("text", ""))
        )
        add(
            "D-math-long",
            "长文",
            "3000～5000 字长文可正常导入（原文 3000 字以上）",
            f"原文 {source_chars['math']} 字，落库 {math_stored_chars} 字",
            f"原文 {source_chars['math']} 字，落库 {math_stored_chars} 字",
            3000 <= source_chars["math"] <= 5000 and math_stored_chars >= 2500,
        )
        add(
            "D-math-import-speed",
            "长文",
            "长文导入耗时在可接受范围",
            "< 8000 ms",
            f"{math_ms} ms",
            math_ms < 8000,
        )
        add(
            "D-math-one-note",
            "数据安全",
            "一次导入只新增一篇笔记",
            len(notes_before_math) + 1,
            len(math_notes),
            len(math_notes) == len(notes_before_math) + 1,
        )

        courses_after_math = page.evaluate(JS_DB_GET_ALL, "courses")
        math_course_after = next(
            course
            for course in courses_after_math
            if course.get("id") == math_course["id"]
        )
        add(
            "D-math-course-untouched",
            "数据安全",
            "匹配课程时不修改原有课程数据",
            math_course_before.get("updatedAt"),
            math_course_after.get("updatedAt"),
            math_course_before.get("updatedAt") == math_course_after.get("updatedAt")
            and len(courses_after_math) == len(courses_before_math),
        )

        # 知识联系：已有概念 + 旧笔记
        spotlight = page.locator('aside[aria-label="概念选项"]')
        spotlight_text = spotlight.inner_text() if spotlight.count() > 0 else ""
        add(
            "D-math-spotlight",
            "知识联系",
            "导入后自动识别已有概念",
            "含「极限」",
            spotlight_text.replace("\n", " / "),
            spotlight.is_visible() and "已识别" in spotlight_text and "极限" in spotlight_text,
        )

        connections = page.evaluate(JS_READ_CONNECTIONS)
        connection_titles = [item["title"] for item in connections]
        add(
            "D-math-connections",
            "知识联系",
            "导入后自动推荐相关旧笔记",
            "旧笔记：极限的 ε–δ 定义",
            connection_titles,
            "旧笔记：极限的 ε–δ 定义" in connection_titles,
            "推荐卡片：" + "、".join(connection_titles),
        )
        add(
            "D-math-connection-excerpt",
            "知识联系",
            "推荐旧笔记时展示可核对摘录",
            "含「趋于」或原文片段",
            "、".join(item["text"] for item in connections)[:160],
            any("数列极限" in item["text"] for item in connections),
        )

        concepts_after_math = page.evaluate(JS_DB_GET_ALL, "concepts")
        linked_concept = next(
            (concept for concept in concepts_after_math if concept.get("name") == "极限"),
            None,
        )
        add(
            "D-math-concept-linked",
            "知识联系",
            "导入后把新笔记挂到已有概念上（不新建概念）",
            "noteIds 增加 1 且概念总数仍为 1",
            f"noteIds={len((linked_concept or {}).get('noteIds', []))} 概念数={len(concepts_after_math)}",
            bool(linked_concept)
            and len(linked_concept.get("noteIds", [])) == 2
            and len(concepts_after_math) == 1,
        )

        # ---------- E. 一键整理：电工电子 ----------
        import_note(page, fixtures["electrical"], "电工电子 · 直流电路分析")
        elec_stats = read_editor(page)
        add(
            "E-elec-title",
            "导入整理",
            "电工电子笔记自动生成标题",
            "电工电子 · 直流电路分析",
            elec_stats.get("title"),
            elec_stats.get("title") == "电工电子 · 直流电路分析",
        )
        add(
            "E-elec-course",
            "归档",
            "无法可靠判断课程时放入「未分类」",
            "未分类",
            elec_stats.get("course"),
            elec_stats.get("course") == "未分类",
        )
        add(
            "E-elec-structure",
            "格式兼容",
            "结构化笔记的标题 / 列表 / 引用 / 分隔线被识别",
            "h2>=5 且 ol>=5 且 quote>=1 且 hr>=1",
            f"h2={elec_stats.get('h2')} ol={elec_stats.get('ol')} quote={elec_stats.get('quote')} hr={elec_stats.get('hr')}",
            elec_stats.get("h2", 0) >= 5
            and elec_stats.get("ol", 0) >= 5
            and elec_stats.get("quote", 0) >= 1
            and elec_stats.get("hr", 0) >= 1,
        )
        elec_expect = [
            "电流是电荷定向移动形成的",
            "U = I · R",
            "| 方法 | 适用场景 | 注意事项 |",
            "戴维南定理",
            "功率平衡",
        ]
        elec_missing = [item for item in elec_expect if item not in elec_stats.get("text", "")]
        add(
            "E-elec-fidelity",
            "内容完整性",
            "电工电子笔记表格与公式原文保留",
            elec_expect,
            elec_missing,
            not elec_missing,
        )

        # ---------- F. 一键整理：Python 中英文混合 ----------
        import_note(page, fixtures["python"], "Python 基础：变量与数据类型")
        py_stats = read_editor(page)
        add(
            "F-python-title",
            "导入整理",
            "Python 笔记自动生成标题",
            "Python 基础：变量与数据类型",
            py_stats.get("title"),
            py_stats.get("title") == "Python 基础：变量与数据类型",
        )
        add(
            "F-python-course",
            "归档",
            "Python 笔记同样归档到「未分类」",
            "未分类",
            py_stats.get("course"),
            py_stats.get("course") == "未分类",
        )
        add(
            "F-python-codeblock",
            "格式兼容",
            "常见代码块被识别并保留缩进",
            "pre>=6 且含 def normalize_scores",
            f"pre={py_stats.get('pre')}",
            py_stats.get("pre", 0) >= 6
            and "def normalize_scores" in py_stats.get("preText", ""),
        )
        add(
            "F-python-inline",
            "格式兼容",
            "行内代码被识别",
            ">=6",
            py_stats.get("inlineCode"),
            py_stats.get("inlineCode", 0) >= 6,
        )
        py_expect = [
            "Dynamic typing does not mean no types",
            "user_name",
            "平均分：{average:.1f}",
            "默认参数在函数定义时求值",
            "| 错误 | 现象 | 修正方式 |",
        ]
        py_missing = [item for item in py_expect if item not in py_stats.get("text", "")]
        add(
            "F-python-fidelity",
            "内容完整性",
            "中英文混排与代码内容完整保留",
            py_expect,
            py_missing,
            not py_missing,
        )

        courses_now = page.evaluate(JS_DB_GET_ALL, "courses")
        uncategorized = [
            course for course in courses_now if course.get("title") == "未分类"
        ]
        add(
            "F-uncategorized-single",
            "归档",
            "多次无法判断时不重复创建「未分类」",
            "1",
            len(uncategorized),
            len(uncategorized) == 1,
        )

        # ---------- G. 重复导入防护 ----------
        notes_before_dup = page.evaluate(JS_DB_GET_ALL, "notes")
        go_home(page)
        page.locator('main button[aria-label="导入并整理"]').click()
        dialog = page.get_by_role("dialog", name="导入并整理")
        dialog.wait_for(timeout=5000)
        dialog.get_by_label("粘贴笔记内容").fill(fixtures["python"])
        dialog.get_by_role("button", name="开始整理").click()
        dialog.wait_for(state="detached", timeout=25000)
        wait_note_title(page, "Python 基础：变量与数据类型")
        page.wait_for_timeout(900)
        toast_text = ""
        toast = page.locator('[role="status"]')
        if toast.count() > 0:
            toast_text = toast.first.inner_text()
        notes_after_dup = page.evaluate(JS_DB_GET_ALL, "notes")
        python_notes = [
            note for note in notes_after_dup if note.get("title") == "Python 基础：变量与数据类型"
        ]
        add(
            "G-duplicate-no-new-note",
            "可靠性",
            "重复点击 / 重复粘贴不会重复导入",
            len(notes_before_dup),
            len(notes_after_dup),
            len(notes_after_dup) == len(notes_before_dup) and len(python_notes) == 1,
        )
        add(
            "G-duplicate-opens-existing",
            "可靠性",
            "重复导入时直接打开原笔记并提示",
            "提示已导入",
            toast_text,
            "之前已经导入过" in toast_text,
        )

        # ---------- H. 失败 / 关闭时保留粘贴内容 ----------
        go_home(page)
        page.locator('main button[aria-label="导入并整理"]').click()
        dialog = page.get_by_role("dialog", name="导入并整理")
        dialog.wait_for(timeout=5000)
        draft = "临时内容：幂级数的收敛半径，不应在关闭后丢失。"
        dialog.get_by_label("粘贴笔记内容").fill(draft)
        dialog.get_by_role("button", name="取消", exact=True).click()
        dialog.wait_for(state="detached", timeout=5000)
        page.locator('main button[aria-label="导入并整理"]').click()
        dialog = page.get_by_role("dialog", name="导入并整理")
        dialog.wait_for(timeout=5000)
        kept = dialog.get_by_label("粘贴笔记内容").input_value()
        add(
            "H-draft-kept",
            "可靠性",
            "关闭弹窗后重新打开，粘贴内容仍保留",
            draft,
            kept,
            kept == draft,
        )
        dialog.get_by_label("粘贴笔记内容").fill("   ")
        add(
            "H-empty-disabled",
            "可靠性",
            "空白内容不能提交整理",
            "disabled",
            dialog.get_by_role("button", name="开始整理").is_disabled(),
            dialog.get_by_role("button", name="开始整理").is_disabled(),
        )
        dialog.get_by_role("button", name="取消", exact=True).click()
        dialog.wait_for(state="detached", timeout=5000)

        # ---------- I. 刷新后持久化 & 既有数据安全 ----------
        page.reload(wait_until="domcontentloaded")
        wait_home(page)
        page.wait_for_timeout(800)

        persist_cases = {
            "高等数学 · 极限与连续": "无穷小的比较",
            "电工电子 · 直流电路分析": "戴维南定理",
            "Python 基础：变量与数据类型": "def normalize_scores",
        }
        for title, checkpoint in persist_cases.items():
            open_note(page, title)
            stats = read_editor(page)
            add(
                f"I-persist-{title[:6]}",
                "持久化",
                f"刷新后《{title}》内容仍完整",
                checkpoint,
                checkpoint in stats.get("text", ""),
                checkpoint in stats.get("text", ""),
            )

        all_notes = page.evaluate(JS_DB_GET_ALL, "notes")
        sample_note = next(
            (
                note
                for note in all_notes
                if note.get("title") == "极限：从「接近」理解变化"
            ),
            None,
        )
        add(
            "I-sample-untouched",
            "数据安全",
            "导入不覆盖示例笔记",
            "示例正文仍在",
            bool(sample_note and "极限不关心" in sample_note.get("text", "")),
            bool(sample_note and "极限不关心" in sample_note.get("text", "")),
        )

        relations_count = page.evaluate(JS_DB_COUNT, "relations")
        concepts_count = page.evaluate(JS_DB_COUNT, "concepts")
        add(
            "I-no-auto-relation",
            "数据安全",
            "导入不自动创建正式概念关系",
            0,
            relations_count,
            relations_count == 0,
        )
        add(
            "I-no-auto-concept",
            "数据安全",
            "导入不自动生成新概念",
            1,
            concepts_count,
            concepts_count == 1,
        )

        add(
            "J-page-errors",
            "稳定性",
            "测试期间无页面脚本异常",
            [],
            errors,
            len(errors) == 0,
        )

        DETAILS["timings"] = TIMINGS
        DETAILS["storedChars"] = {
            "math": math_stored_chars,
            "python": len(re.sub(r"\s+", "", py_stats.get("text", ""))),
            "electrical": len(re.sub(r"\s+", "", elec_stats.get("text", ""))),
        }
        DETAILS["connectionTitles"] = connection_titles
        DETAILS["sourceChars"] = source_chars
        DETAILS["uncaughtErrors"] = errors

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
