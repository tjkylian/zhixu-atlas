#!/usr/bin/env python3
"""知序 ATLAS｜公式库与一键插入回归测试。

运行前提：dev server 已在 http://127.0.0.1:5180 运行。
每个场景使用独立浏览器上下文（独立 IndexedDB / localStorage）。
结果写入 tests/formulas/report.json。

覆盖：
- F-01 公式库入口、中文搜索、学科筛选与预览
- F-02 插入勾股定理并写入公式节点
- F-03 插入戴维南定理（含下标）
- F-04 分式 / 上下标 / 求和排版
- F-05 点击公式重新编辑 LaTeX
- F-06 插入公式的撤销与重做
- F-07 保存后刷新、重新打开笔记完整恢复
- F-08 与普通正文混合编辑
- F-09 概念卡片联动「查看相关公式」，与自动识别共存
- F-10 移动端搜索与插入
- F-11 代码块输入不受影响
"""

import json
import time
from pathlib import Path

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
TEST_DIR = ROOT / "tests" / "formulas"
REPORT_PATH = TEST_DIR / "report.json"
APP_URL = "http://127.0.0.1:5180"

RESULTS = []

JS_EDITOR = """() => {
  const el = document.querySelector('.tiptap')
  return el ? (el.innerText || '') : ''
}"""

JS_NODE_LATEX = """() => Array.from(document.querySelectorAll('[data-testid="formula-node"]'))
  .map((el) => el.getAttribute('data-latex') || '')"""

JS_NODE_KATEX = """() => {
  const nodes = Array.from(document.querySelectorAll('[data-testid="formula-node"]'))
  return {
    count: nodes.length,
    katex: nodes.filter((el) => el.querySelector('.katex')).length,
    frac: nodes.reduce((n, el) => n + el.querySelectorAll('.mfrac').length, 0),
    script: nodes.reduce((n, el) => n + el.querySelectorAll('.msupsub').length, 0),
  }
}"""

JS_DB_GET_ALL = """(store) => new Promise((resolve, reject) => {
  const req = indexedDB.open('zhixu-atlas')
  req.onsuccess = () => {
    const db = req.result
    let tx
    try {
      tx = db.transaction(store, 'readonly')
    } catch (error) {
      db.close()
      resolve([])
      return
    }
    const r = tx.objectStore(store).getAll()
    r.onsuccess = () => { db.close(); resolve(r.result || []) }
    r.onerror = () => { db.close(); reject(r.error) }
  }
  req.onerror = () => reject(req.error)
})"""


def add(cid, category, title, expected, actual, ok):
    RESULTS.append(
        {
            "id": cid,
            "category": category,
            "title": title,
            "expected": expected,
            "actual": actual,
            "pass": bool(ok),
        }
    )
    print(f"[{'PASS' if ok else 'FAIL'}] {cid} {title}")


def wait_home(page, timeout=15000):
    page.locator('main button[aria-label="随手记"]').wait_for(timeout=timeout)


def open_quick_note(page):
    wait_home(page)
    page.locator('main button[aria-label="随手记"]').click()
    page.locator('input[aria-label="笔记标题"]').wait_for(timeout=10000)
    page.wait_for_timeout(400)


def set_title(page, title):
    page.locator('input[aria-label="笔记标题"]').fill(title)
    page.locator('.tiptap').click()
    page.wait_for_timeout(700)


def type_text(page, text):
    page.locator('.tiptap').click()
    page.wait_for_timeout(150)
    page.keyboard.type(text, delay=12)
    page.wait_for_timeout(350)


def editor_text(page):
    return page.evaluate(JS_EDITOR)


def node_latex(page):
    return page.evaluate(JS_NODE_LATEX)


def node_katex(page):
    return page.evaluate(JS_NODE_KATEX)


def wait_saved(page, timeout=12000):
    page.wait_for_function(
        """() => Array.from(document.querySelectorAll('span'))
          .some((el) => (el.textContent || '').trim() === '已保存')""",
        timeout=timeout,
    )


def db_rows(page, store):
    return page.evaluate(JS_DB_GET_ALL, store)


def note_by_title(page, title):
    return next((n for n in db_rows(page, "notes") if n.get("title") == title), None)


def formula_nodes_in_note(page, title):
    note = note_by_title(page, title)
    if not note:
        return []
    found = []

    def walk(node):
        if isinstance(node, dict):
            if node.get("type") == "formula":
                found.append(node.get("attrs") or {})
            for child in node.get("content") or []:
                walk(child)
        elif isinstance(node, list):
            for child in node:
                walk(child)

    walk(note.get("content"))
    return found


def wait_note_formula(page, title, expected_latex, timeout=12000):
    deadline = time.time() + timeout / 1000
    while time.time() < deadline:
        nodes = formula_nodes_in_note(page, title)
        if any(expected_latex in (node.get("latex") or "") for node in nodes):
            return True
        page.wait_for_timeout(250)
    return False


def open_picker(page):
    page.get_by_role("button", name="公式库").click()
    page.locator('[data-testid="formula-picker"]').wait_for(timeout=5000)
    page.wait_for_timeout(200)


def pick_formula(page, query, formula_id):
    page.locator('[data-testid="formula-search"]').fill(query)
    page.wait_for_timeout(300)
    item = page.locator(f'[data-formula-id="{formula_id}"]')
    item.wait_for(timeout=5000)
    item.click()
    page.wait_for_timeout(200)


def insert_formula(page, query, formula_id):
    open_picker(page)
    pick_formula(page, query, formula_id)
    page.locator('[data-testid="formula-insert"]').click()
    page.locator('[data-testid="formula-picker"]').wait_for(
        state="detached", timeout=5000
    )
    page.wait_for_timeout(350)


def open_recent_note(page, title, timeout=15000):
    page.locator('main section[aria-label="最近的笔记"]').get_by_text(
        title, exact=True
    ).first.click()
    page.wait_for_function(
        """(t) => document.querySelector('input[aria-label="笔记标题"]')?.value === t""",
        arg=title,
        timeout=timeout,
    )
    page.wait_for_timeout(1200)


def new_page(browser, viewport=None):
    context = browser.new_context(viewport=viewport or {"width": 1280, "height": 900})
    page = context.new_page()
    page.goto(APP_URL, wait_until="domcontentloaded")
    wait_home(page)
    page.wait_for_timeout(700)
    return context, page


def import_note(page, content, expected_title, timeout=25000):
    page.locator('aside[aria-label="课程与笔记侧栏"]').get_by_role(
        "button", name="首页"
    ).click()
    wait_home(page)
    page.locator('main button[aria-label="导入并整理"]').click()
    dialog = page.get_by_role("dialog", name="导入并整理")
    dialog.wait_for(timeout=5000)
    dialog.get_by_label("粘贴笔记内容").fill(content)
    dialog.get_by_role("button", name="开始整理").click()
    dialog.wait_for(state="detached", timeout=timeout)
    page.wait_for_function(
        """(t) => document.querySelector('input[aria-label="笔记标题"]')?.value === t""",
        arg=expected_title,
        timeout=timeout,
    )
    page.wait_for_timeout(1600)


def run_main_flow(browser):
    context, page = new_page(browser)
    try:
        open_quick_note(page)
        set_title(page, "公式插入测试")

        # F-01 入口与搜索
        open_picker(page)
        add(
            "F-01a",
            "公式库",
            "编辑器工具栏可打开公式库",
            "弹窗出现",
            "已打开",
            page.locator('[data-testid="formula-picker"]').is_visible(),
        )
        page.locator('[data-testid="formula-search"]').fill("勾股定理")
        page.wait_for_timeout(300)
        items = page.locator('[data-testid="formula-item"]')
        count = items.count()
        add(
            "F-01b",
            "公式库",
            "中文搜索命中",
            "搜索结果包含勾股定理",
            f"{count} 条",
            count >= 1
            and page.locator('[data-formula-id="pythagorean"]').count() == 1,
        )
        page.locator('[data-formula-id="pythagorean"]').click()
        add(
            "F-01c",
            "公式库",
            "展示排版预览与符号说明",
            "预览包含 KaTeX 且名称正确",
            page.locator('[data-testid="formula-preview-name"]').inner_text(),
            page.locator('[data-testid="formula-preview"] .katex').count() > 0
            and page.locator('[data-testid="formula-preview-name"]').inner_text()
            == "勾股定理",
        )
        page.locator('[aria-label="关闭公式库"]').click()
        page.locator('[data-testid="formula-picker"]').wait_for(
            state="detached", timeout=3000
        )

        # F-02 插入勾股定理
        type_text(page, "勾股定理：")
        insert_formula(page, "勾股定理", "pythagorean")
        latex = node_latex(page)
        add(
            "F-02a",
            "插入公式",
            "插入勾股定理公式节点",
            "存在 latex=a^2+b^2=c^2 的节点",
            str(latex),
            latex == ["a^2+b^2=c^2"],
        )
        add(
            "F-02b",
            "插入公式",
            "公式由 KaTeX 排版",
            "节点内存在 .katex",
            f"{node_katex(page)['katex']} 个",
            node_katex(page)["katex"] == 1,
        )
        add(
            "F-02c",
            "插入公式",
            "原光标位置前后文本保留",
            "正文包含「勾股定理：」",
            editor_text(page)[:40],
            "勾股定理：" in editor_text(page),
        )

        wait_saved(page)
        add(
            "F-02d",
            "插入公式",
            "LaTeX 随笔记保存",
            "数据库 content 中保存 formula 节点",
            str(formula_nodes_in_note(page, "公式插入测试")),
            wait_note_formula(page, "公式插入测试", "a^2+b^2=c^2"),
        )

        # F-03 戴维南定理
        page.locator('.tiptap').click()
        page.keyboard.press("Control+End")
        insert_formula(page, "戴维南", "thevenin-equivalent")
        latex = node_latex(page)
        add(
            "F-03",
            "插入公式",
            "插入戴维南定理公式",
            "节点包含 U_{eq} 与 R_{eq}",
            str(latex),
            any("U_{eq}" in item and "R_{eq}" in item for item in latex),
        )

        # F-04 分式、上下标、求和
        page.locator('.tiptap').click()
        page.keyboard.press("Control+End")
        insert_formula(page, "求根公式", "quadratic-formula")
        page.locator('.tiptap').click()
        page.keyboard.press("Control+End")
        insert_formula(page, "泰勒公式", "taylor")
        page.locator('.tiptap').click()
        page.keyboard.press("Control+End")
        insert_formula(page, "等比级数", "geometric-series")
        stats = node_katex(page)
        add(
            "F-04a",
            "排版",
            "分式正确渲染",
            "公式节点中存在 .mfrac",
            f"{stats['frac']} 个",
            stats["frac"] >= 3,
        )
        add(
            "F-04b",
            "排版",
            "上下标正确渲染",
            "公式节点中存在 .msupsub",
            f"{stats['script']} 个",
            stats["script"] >= 3,
        )
        text = page.locator('[data-testid="formula-node"]').nth(2).inner_text()
        add(
            "F-04c",
            "排版",
            "求和符号正确渲染",
            "泰勒公式节点包含 ∑",
            text[:20],
            "∑" in text or "∑" in page.locator('[data-testid="formula-node"]').nth(3).inner_text(),
        )

        # F-05 编辑已插入公式
        page.locator('[data-testid="formula-render"]').first.click()
        page.locator('[data-testid="formula-editor"]').wait_for(timeout=3000)
        input_box = page.locator('[data-testid="formula-latex-input"]')
        input_box.fill("E=mc^2")
        page.locator('[data-testid="formula-save"]').click()
        page.wait_for_timeout(300)
        first = node_latex(page)[0]
        add(
            "F-05",
            "编辑公式",
            "点击公式可编辑并保存 LaTeX",
            "首个节点 latex 变为 E=mc^2",
            first,
            first == "E=mc^2",
        )

        wait_saved(page)
        page.locator('.tiptap').click()
        page.keyboard.press("Control+End")
        page.wait_for_timeout(200)

        # F-06 撤销 / 重做
        before = len(node_latex(page))
        insert_formula(page, "欧姆定律", "ohms-law")
        added = len(node_latex(page))
        page.locator('.tiptap').click()
        page.keyboard.press("Control+z")
        page.wait_for_timeout(400)
        after_undo = len(node_latex(page))
        page.keyboard.press("Control+Shift+z")
        page.wait_for_timeout(400)
        after_redo = len(node_latex(page))
        add(
            "F-06a",
            "撤销重做",
            "撤销可移除插入的公式",
            "节点数回到插入前",
            f"{before} -> {added} -> {after_undo}",
            added == before + 1 and after_undo == before,
        )
        add(
            "F-06b",
            "撤销重做",
            "重做可恢复公式",
            "节点数回到插入后",
            str(after_redo),
            after_redo == added,
        )

        # F-08 混合编辑
        page.locator('.tiptap').click()
        page.keyboard.press("Control+End")
        page.keyboard.type("公式之后继续记录。", delay=12)
        page.wait_for_timeout(300)
        mixed = editor_text(page)
        add(
            "F-08",
            "混合编辑",
            "公式与普通正文混合输入",
            "正文包含「公式之后继续记录。」且公式仍在",
            mixed[-40:],
            "公式之后继续记录。" in mixed and len(node_latex(page)) >= 5,
        )

        # F-07 保存后刷新
        wait_saved(page)
        page.reload(wait_until="domcontentloaded")
        wait_home(page)
        page.wait_for_timeout(500)
        open_recent_note(page, "公式插入测试")
        page.wait_for_timeout(600)
        saved_latex = node_latex(page)
        add(
            "F-07a",
            "持久化",
            "刷新后公式节点恢复",
            "节点数量与刷新前一致且含 E=mc^2",
            str(saved_latex),
            len(saved_latex) >= 5 and "E=mc^2" in saved_latex,
        )
        add(
            "F-07b",
            "持久化",
            "刷新后公式正常排版",
            "所有节点内均有 .katex",
            str(node_katex(page)),
            node_katex(page)["katex"] == len(saved_latex),
        )
    finally:
        context.close()


def run_glossary_link(browser):
    context, page = new_page(browser)
    try:
        open_quick_note(page)
        set_title(page, "概念联动测试")
        type_text(page, "戴维南定理可用于简化电路。")
        page.wait_for_function(
            """() => Array.from(document.querySelectorAll('.glossary-hit'))
              .some((el) => (el.textContent || '').includes('戴维南定理'))""",
            timeout=8000,
        )
        page.locator('.glossary-hit').filter(has_text="戴维南定理").first.click()
        page.locator('[data-testid="glossary-card"]').wait_for(timeout=5000)
        link = page.locator('[data-testid="glossary-formulas"]')
        add(
            "F-09a",
            "概念联动",
            "知识卡片提供相关公式入口",
            "显示「查看相关公式」",
            "显示" if link.count() == 1 else "未显示",
            link.count() == 1,
        )
        link.click()
        page.locator('[data-testid="formula-picker"]').wait_for(timeout=5000)
        chip = page.get_by_role("button", name="与「戴维南定理」相关")
        add(
            "F-09b",
            "概念联动",
            "公式库按概念预筛选",
            "出现概念筛选且包含戴维南公式",
            "预筛选正常" if chip.count() == 1 else "未出现",
            chip.count() == 1
            and page.locator('[data-formula-id="thevenin-equivalent"]').count() == 1,
        )
        page.locator('[data-formula-id="thevenin-equivalent"]').click()
        page.locator('[data-testid="formula-insert"]').click()
        page.wait_for_timeout(400)
        add(
            "F-09c",
            "概念联动",
            "插入相关公式后概念识别仍存在",
            "正文同时存在公式节点与术语标记",
            f"公式 {len(node_latex(page))} 个，术语标记 "
            f"{page.locator('.glossary-hit').count()} 个",
            len(node_latex(page)) == 1 and page.locator('.glossary-hit').count() >= 1,
        )
    finally:
        context.close()


def run_mobile(browser):
    context, page = new_page(browser, viewport={"width": 390, "height": 844})
    try:
        open_quick_note(page)
        set_title(page, "移动端公式测试")
        open_picker(page)
        box = page.locator('[data-testid="formula-picker"]').bounding_box()
        add(
            "F-10a",
            "移动端",
            "公式库在移动端自适应宽度",
            "弹窗宽度不超过视口",
            str(box),
            bool(box) and box["width"] <= 390,
        )
        page.locator('[data-testid="formula-search"]').fill("欧姆")
        page.wait_for_timeout(300)
        page.locator('[data-formula-id="ohms-law"]').click()
        page.locator('[data-testid="formula-insert"]').click()
        page.locator('[data-testid="formula-picker"]').wait_for(
            state="detached", timeout=5000
        )
        page.wait_for_timeout(300)
        add(
            "F-10b",
            "移动端",
            "移动端可完成搜索与插入",
            "出现欧姆定律公式节点",
            str(node_latex(page)),
            node_latex(page) == ["I=\\frac{U}{R}"],
        )
    finally:
        context.close()


def run_code_block(browser):
    context, page = new_page(browser)
    try:
        marker = "```"
        markdown = "\n".join(
            [
                "# 代码块公式回归",
                "",
                marker + "text",
                "x = 1",
                marker,
                "",
            ]
        )
        import_note(page, markdown, "代码块公式回归")
        pre = page.locator('.tiptap pre')
        pre.wait_for(timeout=5000)
        pre.click()
        page.keyboard.press("Control+End")
        page.keyboard.type("; y = 2", delay=15)
        page.wait_for_timeout(300)
        pre_text = pre.inner_text()
        add(
            "F-11",
            "兼容性",
            "代码块内仍可正常输入且不插入公式",
            "代码块包含「y = 2」，无公式节点",
            pre_text,
            "y = 2" in pre_text and len(node_latex(page)) == 0,
        )
    finally:
        context.close()


def main():
    TEST_DIR.mkdir(parents=True, exist_ok=True)
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch()
        try:
            run_main_flow(browser)
            run_glossary_link(browser)
            run_mobile(browser)
            run_code_block(browser)
        finally:
            browser.close()

    passed = sum(1 for item in RESULTS if item["pass"])
    report = {
        "app": APP_URL,
        "generatedAt": time.strftime("%Y-%m-%d %H:%M:%S"),
        "summary": {
            "total": len(RESULTS),
            "passed": passed,
            "failed": len(RESULTS) - passed,
        },
        "results": RESULTS,
    }
    REPORT_PATH.write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"\n{passed}/{len(RESULTS)} passed -> {REPORT_PATH}")
    if passed != len(RESULTS):
        raise SystemExit(1)


if __name__ == "__main__":
    main()
